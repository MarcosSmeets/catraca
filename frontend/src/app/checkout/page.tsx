"use client";

import { useState, useCallback, useEffect, useRef, useMemo, Suspense } from "react";
import { eventHeadline } from "@/lib/event-format";
import { useRouter, useSearchParams } from "next/navigation";
import MainLayout from "@/components/features/MainLayout";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { type Order } from "@/lib/mock-data";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { formatCurrencyLocale, formatDateLocale, t } from "@/lib/i18n";
import { resolveApiError } from "@/lib/api-error";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { apiFetch, ApiError } from "@/lib/api";
import {
  PENDING_CHECKOUT_ORDER_ID_KEY,
  clearCheckoutDraft,
  readCheckoutDraft,
  writeCheckoutDraft,
  type CheckoutDraft,
} from "@/lib/checkout-storage";
import { createPayment, regeneratePixPayment, type CreatePaymentResponse } from "@/lib/payment-api";
import { confirmFreeOrder } from "@/lib/orders-api";
import { toast } from "sonner";
import { useCountries, useEventCapabilities } from "@/lib/markets-api";

type Step = "payment" | "confirm" | "pix";
type PaymentMethod = "PIX" | "CREDIT_CARD";

function formatCpf(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatCep(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.replace(/(\d{5})(\d)/, "$1-$2");
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

function validateCpf(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(digits[i]) * (10 - i);
  let rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(digits[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(digits[i]) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  return rest === parseInt(digits[10]);
}

// Luhn check for card PAN.
function validatePan(pan: string): boolean {
  const digits = pan.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

interface AddressData {
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

function CheckoutPageFallback() {
  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="h-8 w-48 bg-surface-dim rounded-sm mb-6 animate-pulse" />
        <div className="h-64 bg-surface-lowest rounded-md animate-pulse" />
      </div>
    </MainLayout>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutPageFallback />}>
      <CheckoutPageInner />
    </Suspense>
  );
}

function CheckoutPageInner() {
  const { locale, m } = useTranslations();
  const router = useRouter();
  const searchParams = useSearchParams();
  const canceled = searchParams.get("canceled") === "1";
  const resaleOrderId = searchParams.get("resaleOrderId");
  const isResaleCheckout = !!resaleOrderId;
  const { items, event, clearCart } = useCartStore();
  const reservationIds = useCartStore((s) => s.reservationIds);
  const organizationSlug = useCartStore((s) => s.organizationSlug);
  const accessToken = useAuthStore((s) => s.accessToken);
  const currentUser = useAuthStore((s) => s.user);

  const seats = items.map((i) => i.seat);
  const subtotal = seats.reduce((s, seat) => s + seat.priceCents, 0);
  const fee = event ? Math.round(subtotal * (event.serviceFeePercent / 100)) : 0;
  const total = subtotal + fee;
  const currency = event?.currency ?? "BRL";
  const minorUnit = event?.minorUnit ?? 2;
  const { data: countries } = useCountries();
  const [resaleTotalCents, setResaleTotalCents] = useState<number | null>(null);

  const [step, setStep] = useState<Step>("payment");
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("PIX");
  const [installments, setInstallments] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pixPayload, setPixPayload] = useState<{
    payload: string;
    encodedImage: string;
    expirationDate?: string;
    orderId: string;
  } | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const canceledToastShown = useRef(false);

  useEffect(() => {
    if (!isResaleCheckout || !resaleOrderId || !accessToken) return;
    let cancelled = false;
    void apiFetch<Order>(`/me/orders/${resaleOrderId}`, { accessToken }).then((order) => { if (!cancelled) setResaleTotalCents(order.totalCents); }).catch(() => { if (!cancelled) setSubmitError(m.checkout.resaleTotalFailed); });
    return () => { cancelled = true; };
  }, [isResaleCheckout, resaleOrderId, accessToken, m]);

  useEffect(() => {
    if (!canceled || canceledToastShown.current) return;
    canceledToastShown.current = true;
    toast.message(m.checkout.paymentCancelled);
  }, [canceled, m]);

  const [form, setForm] = useState({
    name: "",
    cpf: "",
    email: "",
    phone: "",
    cep: "",
    street: "",
    neighborhood: "",
    city: "",
    state: "",
    countryCode: currentUser?.countryCode ?? "",
  });
  const { data: eventCapabilities, isLoading: capabilitiesLoading } = useEventCapabilities(event?.id, event?.countryCode, form.countryCode || undefined);
  const legacyBrazilCheckout = !eventCapabilities && event?.countryCode === "BR";
  const checkoutEnabled = eventCapabilities?.checkoutEnabled ?? (event?.commerce?.status === "available" || legacyBrazilCheckout);
  const paymentsEnabled = total === 0 || (eventCapabilities?.paymentsEnabled ?? legacyBrazilCheckout);
  const paymentMethods = (eventCapabilities?.paymentMethods ?? (legacyBrazilCheckout ? ["PIX", "CREDIT_CARD"] : [])).map((method) => method.toUpperCase());
  const supportsPix = paymentMethods.includes("PIX");
  const supportsCard = paymentMethods.includes("CREDIT_CARD") || paymentMethods.includes("CARD");
  const cpfDocument = eventCapabilities?.documents.find((document) => document.type === "CPF");
  const requiresCpf = cpfDocument?.required ?? (legacyBrazilCheckout && form.countryCode === "BR");
  const isBrazilianBuyer = form.countryCode === "BR";
  const [card, setCard] = useState({
    holderName: "",
    number: "",
    expiry: "",
    ccv: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cepLoading, setCepLoading] = useState(false);

  useEffect(() => {
    if (!supportsPix && supportsCard) {
      setPaymentMethod("CREDIT_CARD");
      setInstallments(1);
    }
  }, [supportsPix, supportsCard]);

  useEffect(() => {
    if (form.countryCode || !countries?.length) return;
    const preferred = currentUser?.countryCode;
    updateField("countryCode", countries.some((country) => country.code === preferred) ? preferred! : countries[0].code);
  }, [countries, currentUser?.countryCode, form.countryCode]);

  // Hydrate `step`, buyer form, payment method, and PIX payload from a session
  // draft when the user returns to /checkout while an order is still pending.
  // Without this, React state resets and the user is sent back to the first
  // step even though their order/cart is intact.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const draft = readCheckoutDraft();
      const pendingId =
        typeof window !== "undefined"
          ? window.sessionStorage.getItem(PENDING_CHECKOUT_ORDER_ID_KEY)
          : null;

      if (!draft || !pendingId || draft.orderId !== pendingId) {
        if (draft) clearCheckoutDraft();
        setHydrated(true);
        return;
      }

      // Verify the pending order is still PENDING before restoring UI state.
      // If it's already paid, /checkout redirects to /tickets via ensureOrder
      // on the next confirm; here we just bail on hydration.
      if (accessToken) {
        try {
          const existing = await apiFetch<Order>(`/me/orders/${pendingId}`, { accessToken });
          if (cancelled) return;
          if (existing.status !== "PENDING") {
            clearCheckoutDraft();
            setHydrated(true);
            return;
          }
        } catch {
          if (cancelled) return;
          clearCheckoutDraft();
          setHydrated(true);
          return;
        }
      }

      setForm((current) => ({ ...current, ...draft.form, countryCode: draft.form.countryCode ?? current.countryCode }));
      setPaymentMethod(draft.paymentMethod);
      setInstallments(draft.installments);

      if (draft.step === "pix" && draft.pixPayload) {
        const exp = draft.pixPayload.expirationDate
          ? new Date(draft.pixPayload.expirationDate).getTime()
          : null;
        if (exp && exp <= Date.now()) {
          // QR expired — drop the user back on the payment step so they can regenerate.
          clearCheckoutDraft();
          setStep("payment");
          toast.message(m.ui.oPixExpirouGereUm);
        } else {
          setPixPayload(draft.pixPayload);
          setStep("pix");
        }
      } else {
        setStep(draft.step);
      }
      setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
    // Run once on mount; deps intentionally empty.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist the in-flight checkout state once an order has been created. We
  // gate on the pending order id (set by ensureOrder) so we don't write a
  // draft for someone who hasn't started a real order yet.
  useEffect(() => {
    if (!hydrated) return;
    if (typeof window === "undefined") return;
    const pendingId = window.sessionStorage.getItem(PENDING_CHECKOUT_ORDER_ID_KEY);
    if (!pendingId) return;
    const draft: CheckoutDraft = {
      orderId: pendingId,
      step,
      paymentMethod,
      installments,
      form,
      pixPayload: pixPayload ?? undefined,
    };
    writeCheckoutDraft(draft);
  }, [hydrated, step, paymentMethod, installments, form, pixPayload]);

  function updateField(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }
  function updateCard<K extends keyof typeof card>(key: K, value: string) {
    setCard((c) => ({ ...c, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  const lookupCep = useCallback(async (rawCep: string) => {
    const digits = rawCep.replace(/\D/g, "");
    if (digits.length !== 8) return;
    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data: AddressData = await res.json();
      if (!data.erro) {
        setForm((f) => ({
          ...f,
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf,
        }));
      } else {
        toast.error(m.checkout.zipNotFound);
      }
    } catch {
      toast.error(m.checkout.zipLookupFailed);
    } finally {
      setCepLoading(false);
    }
  }, [m]);

  function handleCepChange(value: string) {
    const formatted = formatCep(value);
    updateField("cep", formatted);
    if (formatted.replace(/\D/g, "").length === 8) {
      lookupCep(formatted);
    }
  }

  function validatePayment(): boolean {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = m.checkout.nameRequired;
    if (!form.email.trim()) next.email = m.checkout.emailRequired;
    if (!form.countryCode) next.countryCode = m.auth.countryLabel;
    if (requiresCpf && !form.cpf.trim()) {
      next.cpf = m.checkout.cpfRequired;
    } else if (requiresCpf && !validateCpf(form.cpf)) {
      next.cpf = m.checkout.cpfInvalid;
    }
    if (!form.cep.trim()) next.cep = m.checkout.zipRequired;
    if (!form.street.trim()) next.street = m.checkout.streetLabel;
    if (!form.city.trim()) next.city = m.checkout.cityLabel;
    if (total > 0 && paymentMethod === "CREDIT_CARD") {
      if (!card.holderName.trim()) next.holderName = m.checkout.holderRequired;
      if (!validatePan(card.number)) next.number = m.checkout.cardNumberInvalid;
      const expDigits = card.expiry.replace(/\D/g, "");
      if (expDigits.length !== 4) next.expiry = "Validade MM/AA";
      if (!/^\d{3,4}$/.test(card.ccv.replace(/\D/g, ""))) next.ccv = m.checkout.cvvInvalid;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  const installmentOptions = useMemo(() => {
    const opts: { value: number; label: string }[] = [];
    for (let i = 1; i <= 12; i++) {
      const part = Math.ceil(total / i);
      opts.push({
        value: i,
        label: i === 1
          ? `1x ${m.checkout.installmentOf} ${formatCurrencyLocale(total, locale, currency, minorUnit)} ${m.checkout.inCash}`
          : `${i}x ${m.checkout.installmentOf} ${formatCurrencyLocale(part, locale, currency, minorUnit)}`,
      });
    }
    return opts;
  }, [total, m, locale, currency, minorUnit]);

  async function ensureOrder(): Promise<{ orderId: string; paymentEnabled: boolean; status: string } | null> {
    const pendingId =
      typeof window !== "undefined" ? sessionStorage.getItem(PENDING_CHECKOUT_ORDER_ID_KEY) : null;
    if (pendingId && accessToken) {
      try {
        const existing = await apiFetch<Order>(`/me/orders/${pendingId}`, { accessToken });
        if (existing.status === "PAID") {
          sessionStorage.removeItem(PENDING_CHECKOUT_ORDER_ID_KEY);
          router.replace("/tickets?paid=1");
          return null;
        }
        if (existing.status === "PENDING") {
          return { orderId: pendingId, paymentEnabled: true, status: "PENDING" };
        }
        sessionStorage.removeItem(PENDING_CHECKOUT_ORDER_ID_KEY);
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) {
          sessionStorage.removeItem(PENDING_CHECKOUT_ORDER_ID_KEY);
        } else {
          throw e;
        }
      }
    }
    if (!organizationSlug) {
      toast.error(m.checkout.invalidCart);
      return null;
    }
    const orderRes = await apiFetch<{
      orderId: string;
      totalCents: number;
      status: string;
      paymentEnabled: boolean;
    }>("/orders", {
      method: "POST",
      accessToken,
      body: JSON.stringify({
        orgSlug: organizationSlug,
        reservationIds,
        buyerName: form.name,
        buyerEmail: form.email,
        buyerCpf: form.cpf,
        buyerCountryCode: form.countryCode,
        buyerDocumentType: requiresCpf ? "CPF" : "",
        buyerPhone: form.phone,
        buyerCep: form.cep,
        buyerStreet: form.street,
        buyerNeighborhood: form.neighborhood,
        buyerCity: form.city,
        buyerState: form.state,
      }),
    });
    sessionStorage.setItem(PENDING_CHECKOUT_ORDER_ID_KEY, orderRes.orderId);
    return { orderId: orderRes.orderId, paymentEnabled: orderRes.paymentEnabled, status: orderRes.status };
  }

  async function handleConfirm() {
    setLoading(true);
    setSubmitError(null);
    try {
      const ord = await ensureOrder();
      if (!ord) return;

      // Free order: skip the payment gateway entirely. The user explicitly
      // clicked "Confirmar pedido grátis" — the backend marks PAID and
      // issues tickets only on this call, never automatically at order
      // creation.
      if (total === 0) {
        try {
          await confirmFreeOrder(ord.orderId, accessToken);
          sessionStorage.removeItem(PENDING_CHECKOUT_ORDER_ID_KEY);
          clearCheckoutDraft();
          clearCart();
          router.push("/checkout/success");
        } catch {
          setSubmitError(m.checkout.freeOrderFailed);
        }
        return;
      }

      // Dev path: gateway disabled.
      if (!ord.paymentEnabled) {
        try {
          await apiFetch(`/dev/orders/${ord.orderId}/pay`, {
            method: "POST",
            accessToken,
          });
          clearCheckoutDraft();
          clearCart();
          router.push("/checkout/success");
        } catch {
          setSubmitError(m.checkout.devPaymentFailed);
        }
        return;
      }

      const expDigits = card.expiry.replace(/\D/g, "");
      const expiryMonth = expDigits.slice(0, 2);
      const expiryYearShort = expDigits.slice(2, 4);
      const expiryYear = expiryYearShort.length === 2 ? `20${expiryYearShort}` : expiryYearShort;

      const result: CreatePaymentResponse = await createPayment(ord.orderId, {
        method: paymentMethod,
        installments: paymentMethod === "CREDIT_CARD" ? installments : undefined,
        card:
          paymentMethod === "CREDIT_CARD"
            ? {
                holderName: card.holderName.trim(),
                number: card.number.replace(/\s/g, ""),
                expiryMonth,
                expiryYear,
                ccv: card.ccv.trim(),
              }
            : undefined,
      });

      if (paymentMethod === "PIX") {
        if (!result.pixEncodedImage || !result.pixPayload) {
          setSubmitError(m.checkout.pixGenerateFailed);
          return;
        }
        setPixPayload({
          payload: result.pixPayload,
          encodedImage: result.pixEncodedImage,
          expirationDate: result.pixExpirationDate,
          orderId: ord.orderId,
        });
        setStep("pix");
        return;
      }

      // Credit card: status CONFIRMED is captured immediately. Webhook fulfills the order.
      clearCheckoutDraft();
      clearCart();
      router.push("/checkout/success");
    } catch (err) {
      setSubmitError(resolveApiError(err, m));
    } finally {
      setLoading(false);
    }
  }

  // Poll order status while showing PIX QR; when paid, advance to success.
  useEffect(() => {
    if (step !== "pix" || !pixPayload || !accessToken) return;
    let cancelled = false;
    const interval = window.setInterval(async () => {
      try {
        const order = await apiFetch<Order>(`/me/orders/${pixPayload.orderId}`, { accessToken });
        if (cancelled) return;
        if (order.status === "PAID") {
          clearCheckoutDraft();
          clearCart();
          router.push("/checkout/success");
        }
        if (order.status === "FAILED") {
          setSubmitError(m.checkout.paymentFailedOrExpired);
          setPixPayload(null);
          clearCheckoutDraft();
          setStep("payment");
        }
      } catch {
        /* ignore polling errors */
      }
    }, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [step, pixPayload, accessToken, clearCart, router, m]);

  if (!hydrated) {
    return <CheckoutPageFallback />;
  }

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div style={{ marginBottom: 32 }}>
          <div className="t-eyebrow">{m.checkout.checkoutEyebrow}</div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(40px, 6vw, 64px)",
              textTransform: "uppercase",
              margin: "10px 0 0",
              letterSpacing: "0.02em",
              fontWeight: 500,
              lineHeight: 0.95,
            }}
          >
            {m.checkout.checkoutTitle}
          </h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 min-w-0">
            {step === "payment" && (
              <div className="flex flex-col gap-8">
                <section className="catraca-section">
                  <h2 className="font-display font-bold text-sm uppercase tracking-tight text-on-surface mb-5">
                    {m.checkout.buyerData}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <Input
                        label={m.auth.nameLabel}
                        placeholder={m.checkout.namePlaceholder}
                        value={form.name}
                        onChange={(e) => updateField("name", e.target.value)}
                        error={errors.name}
                      />
                    </div>
                    <div className="sm:col-span-2 flex flex-col gap-1.5">
                      <label htmlFor="checkout-buyer-country" className="text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60">{m.auth.countryLabel}</label>
                      <select id="checkout-buyer-country" value={form.countryCode} onChange={(e) => updateField("countryCode", e.target.value)} className="w-full bg-surface-high border border-outline-variant rounded-md px-3 py-3 text-sm font-body text-on-surface focus:outline-none focus:ring-1 focus:ring-accent">
                        <option value="" disabled>{m.auth.countryLabel}</option>
                        {countries?.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
                      </select>
                      {errors.countryCode && <span className="text-xs text-error font-body">{errors.countryCode}</span>}
                    </div>
                    <Input
                      label={m.auth.emailLabel}
                      type="email"
                      placeholder="rafael@exemplo.com"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      error={errors.email}
                    />
                    {requiresCpf && <Input
                      label="CPF"
                      placeholder="000.000.000-00"
                      value={form.cpf}
                      onChange={(e) => updateField("cpf", formatCpf(e.target.value))}
                      error={errors.cpf}
                      inputMode="numeric"
                    />}
                    <Input
                      label={m.common.phone}
                      type="tel"
                      placeholder={m.checkout.phonePlaceholder}
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                    />
                  </div>
                </section>

                <section className="catraca-section">
                  <h2 className="font-display font-bold text-sm uppercase tracking-tight text-on-surface mb-5">
                    {m.checkout.billingAddress}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative">
                      <Input
                        label={m.common.zipCode}
                        placeholder={m.checkout.zipPlaceholder}
                        value={form.cep}
                        onChange={(e) => isBrazilianBuyer ? handleCepChange(e.target.value) : updateField("cep", e.target.value)}
                        error={errors.cep}
                        inputMode={isBrazilianBuyer ? "numeric" : "text"}
                      />
                      {isBrazilianBuyer && cepLoading && (
                        <span className="absolute right-3 top-9 text-xs text-on-surface/40 font-body animate-pulse">
                          Buscando…
                        </span>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <Input
                        label={m.checkout.streetLabel}
                        placeholder={m.checkout.streetPlaceholder}
                        value={form.street}
                        onChange={(e) => updateField("street", e.target.value)}
                        error={errors.street}
                      />
                    </div>
                    <Input
                      label={m.checkout.districtLabel}
                      placeholder={m.checkout.districtLabel}
                      value={form.neighborhood}
                      onChange={(e) => updateField("neighborhood", e.target.value)}
                    />
                    <Input
                      label={m.checkout.cityLabel}
                      placeholder={m.checkout.cityPlaceholder}
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      error={errors.city}
                    />
                    {!isBrazilianBuyer && <Input
                      label="Province"
                      placeholder="Gauteng"
                      value={form.state}
                      onChange={(e) => updateField("state", e.target.value)}
                    />}
                  </div>
                </section>

                <section className="catraca-section">
                  <h2 className="font-display font-bold text-sm uppercase tracking-tight text-on-surface mb-5">
                    {total === 0 ? m.checkout.freeOrder : m.checkout.paymentMethod}
                  </h2>

                  {total === 0 ? (
                    <p className="text-sm font-body text-on-surface/60">
                      {m.checkout.freeOrderNote}
                    </p>
                  ) : (
                    <div className="flex gap-2 mb-6">
                      {supportsPix && <button
                        type="button"
                        onClick={() => setPaymentMethod("PIX")}
                        className={[
                          "flex-1 py-2.5 px-4 rounded-md text-sm font-display font-semibold tracking-tight transition-all duration-150 cursor-pointer",
                          paymentMethod === "PIX"
                            ? "bg-accent text-on-accent"
                            : "bg-surface-high text-on-surface/50 hover:text-on-surface",
                        ].join(" ")}
                      >
                        PIX
                      </button>}
                      {supportsCard && <button
                        type="button"
                        onClick={() => setPaymentMethod("CREDIT_CARD")}
                        className={[
                          "flex-1 py-2.5 px-4 rounded-md text-sm font-display font-semibold tracking-tight transition-all duration-150 cursor-pointer",
                          paymentMethod === "CREDIT_CARD"
                            ? "bg-accent text-on-accent"
                            : "bg-surface-high text-on-surface/50 hover:text-on-surface",
                        ].join(" ")}
                      >
                        {m.checkout.creditCard}
                      </button>}
                    </div>
                  )}

                  {total > 0 && !capabilitiesLoading && supportsCard && paymentsEnabled && paymentMethod === "CREDIT_CARD" && (
                    <div className="flex flex-col gap-4">
                      <Input
                        label={m.checkout.cardHolder}
                        placeholder={m.checkout.cardHolderPlaceholder}
                        value={card.holderName}
                        onChange={(e) => updateCard("holderName", e.target.value.toUpperCase())}
                        error={errors.holderName}
                      />
                      <Input
                        label={m.checkout.cardNumber}
                        placeholder="0000 0000 0000 0000"
                        value={card.number}
                        onChange={(e) => updateCard("number", formatCardNumber(e.target.value))}
                        error={errors.number}
                        inputMode="numeric"
                        autoComplete="cc-number"
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          label={m.checkout.cardExpiry}
                          placeholder="12/29"
                          value={card.expiry}
                          onChange={(e) => {
                            const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                            const v = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
                            updateCard("expiry", v);
                          }}
                          error={errors.expiry}
                          inputMode="numeric"
                          autoComplete="cc-exp"
                        />
                        <Input
                          label="CVV"
                          placeholder="123"
                          value={card.ccv}
                          onChange={(e) => updateCard("ccv", e.target.value.replace(/\D/g, "").slice(0, 4))}
                          error={errors.ccv}
                          inputMode="numeric"
                          autoComplete="cc-csc"
                        />
                      </div>
                      {legacyBrazilCheckout && <div>
                        <label className="block text-xs font-display font-semibold uppercase tracking-tight text-on-surface/60 mb-2">
                          Parcelas
                        </label>
                        <select
                          value={installments}
                          onChange={(e) => setInstallments(Number(e.target.value))}
                          className="w-full bg-surface-high border border-outline-variant rounded-md px-3 py-3 text-sm font-body text-on-surface appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent"
                        >
                          {installmentOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>}
                    </div>
                  )}
                  {total > 0 && !capabilitiesLoading && (!checkoutEnabled || !paymentsEnabled || paymentMethods.length === 0) && (
                    <p className="mb-5 rounded-md bg-warning/10 px-4 py-3 text-sm font-body text-on-surface" role="status">
                      {m.checkout.marketUnavailable}
                    </p>
                  )}
                  {total > 0 && paymentMethod === "PIX" && (
                    <p className="text-sm font-body text-on-surface/60">
                      {m.checkout.pixNote}
                    </p>
                  )}
                </section>

                <Button
                  fullWidth
                  size="lg"
                  disabled={capabilitiesLoading || !checkoutEnabled || !paymentsEnabled || (total > 0 && paymentMethods.length === 0)}
                  onClick={() => {
                    if (validatePayment()) setStep("confirm");
                  }}
                >
                  {m.checkout.reviewOrder}
                </Button>
              </div>
            )}

            {step === "confirm" && (
              <div className="flex flex-col gap-6">
                <section className="catraca-section">
                  <h2 className="font-display font-bold text-sm uppercase tracking-tight text-on-surface mb-4">
                    {m.checkout.orderReview}
                  </h2>
                  <div className="flex flex-col gap-3">
                    <div className="flex justify-between text-sm">
                      <span className="font-body text-on-surface/50">{m.checkout.buyer}</span>
                      <span className="font-body text-on-surface">{form.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-body text-on-surface/50">{m.auth.emailLabel}</span>
                      <span className="font-body text-on-surface">{form.email}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-body text-on-surface/50">{m.checkout.paymentEyebrow}</span>
                      <span className="font-body text-on-surface text-right max-w-[14rem]">
                        {total === 0
                          ? m.checkout.freeOrder
                          : paymentMethod === "PIX"
                          ? "PIX"
                          : `${m.checkout.creditCard}${
                              installments > 1
                                ? ` — ${installments}x ${m.checkout.installmentOf} ${formatCurrencyLocale(Math.ceil(total / installments), locale, currency, minorUnit)}`
                                : ""
                            }`}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm border-t border-outline-variant pt-3 mt-1">
                      <span className="font-display font-bold uppercase tracking-tight text-on-surface">
                        {m.common.total}
                      </span>
                      <span className="font-display font-black text-on-surface tracking-tight">
                        {formatCurrencyLocale(total, locale, currency, minorUnit)}
                      </span>
                    </div>
                  </div>
                </section>

                {submitError && <p className="text-sm font-body text-red-400">{submitError}</p>}

                <div className="flex gap-3">
                  <Button variant="secondary" size="lg" onClick={() => setStep("payment")}>
                    {m.checkout.goBack}
                  </Button>
                  <Button fullWidth size="lg" onClick={handleConfirm} disabled={loading}>
                    {loading
                      ? m.checkout.processing
                      : total === 0
                      ? m.checkout.confirmFreeOrder
                      : `Pagar ${formatCurrencyLocale(total, locale, currency, minorUnit)}`}
                  </Button>
                </div>
              </div>
            )}

            {step === "pix" && pixPayload && (
              <PixPanel
                orderId={pixPayload.orderId}
                payload={pixPayload.payload}
                encodedImage={pixPayload.encodedImage}
                expirationDate={pixPayload.expirationDate}
                onRegenerated={(next) => {
                  setPixPayload({
                    payload: next.pixPayload!,
                    encodedImage: next.pixEncodedImage!,
                    expirationDate: next.pixExpirationDate,
                    orderId: pixPayload.orderId,
                  });
                }}
                onReservationLost={() => {
                  clearCheckoutDraft();
                  clearCart();
                  toast.error(m.checkout.reservationExpiredToast);
                  router.push("/cart");
                }}
              />
            )}
          </div>

          <aside className="w-full lg:w-72 shrink-0">
            <div className="catraca-section sticky top-20">
              <h3 className="font-display font-bold text-xs uppercase tracking-tight text-on-surface/50 mb-4">
                {isResaleCheckout ? m.checkout.resaleOrder : m.checkout.primaryOrder}
              </h3>
              {isResaleCheckout && <div className="mb-5 rounded-md border border-accent/30 bg-accent/10 px-3 py-3 text-xs text-on-surface/70"><strong className="text-on-surface">{m.checkout.verifiedTicketStrong}</strong><br/>{m.checkout.resaleFeeNote}</div>}
              {event && (
                <>
                  <p className="font-display font-bold text-sm text-on-surface tracking-tight mb-0.5">
                    {eventHeadline(event)}
                  </p>
                  <p className="text-xs text-on-surface/40 font-body mb-5">{formatDateLocale(event.startsAt, locale, event.timeZone)}</p>
                </>
              )}

              <div className="flex flex-col gap-2.5 mb-5">
                {seats.map((seat) => (
                  <div key={seat.id} className="flex justify-between text-sm">
                    <span className="font-body text-on-surface/60">
                      {seat.section} · {seat.row}
                      {seat.number}
                    </span>
                    <span className="font-body text-on-surface">{formatCurrencyLocale(seat.priceCents, locale, currency, minorUnit)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-outline-variant pt-4 flex flex-col gap-2">
                {!isResaleCheckout && <div className="flex justify-between text-sm">
                  <span className="font-body text-on-surface/40">{m.common.subtotal}</span>
                  <span className="font-body text-on-surface">{formatCurrencyLocale(subtotal, locale, currency, minorUnit)}</span>
                </div>}
                {!isResaleCheckout && <div className="flex justify-between text-sm">
                  <span className="font-body text-on-surface/40">{t(m.checkout.buyerServiceFee, { percent: event?.serviceFeePercent ?? 8 })}</span>
                  <span className="font-body text-on-surface">{formatCurrencyLocale(fee, locale, currency, minorUnit)}</span>
                </div>}
                <div className="flex justify-between">
                  <span className="font-display font-bold uppercase tracking-tight text-on-surface text-sm">{m.common.total}</span>
                  <span className="font-display font-black text-on-surface tracking-tight">
                    {formatCurrencyLocale(isResaleCheckout ? (resaleTotalCents ?? 0) : total, locale, currency, minorUnit)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </MainLayout>
  );
}

// PIX QR codes are configured to expire in 5 minutes via the Asaas dashboard.
// We mirror the cart's reservation timer style here: 5 segments, MM:SS, urgent
// at ≤ 60s. When the QR expires the user can request a fresh charge — the seat
// reservation (10min) outlives a single QR cycle, so they don't lose their seat.
const PIX_TIMER_SEGMENTS = 5;
const PIX_URGENT_THRESHOLD_SEC = 60;

function PixPanel({
  orderId,
  payload,
  encodedImage,
  expirationDate,
  onRegenerated,
  onReservationLost,
}: {
  orderId: string;
  payload: string;
  encodedImage: string;
  expirationDate?: string;
  onRegenerated: (next: CreatePaymentResponse) => void;
  onReservationLost: () => void;
}) {
  const { locale, m } = useTranslations();
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  // Compute total window from `expirationDate - now` at mount/refresh — Asaas
  // reports an absolute timestamp, not a duration, so deriving the segment
  // ratio from (remaining / initial) gives a smooth bar that matches reality
  // even if the client clock drifts a bit.
  const initialMs = useMemo(() => {
    if (!expirationDate) return null;
    const ms = new Date(expirationDate).getTime() - Date.now();
    return ms > 0 ? ms : null;
  }, [expirationDate]);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const expiresAtMs = expirationDate ? new Date(expirationDate).getTime() : null;
  const remainingMs = expiresAtMs ? Math.max(0, expiresAtMs - now) : null;
  const secondsLeft = remainingMs !== null ? Math.floor(remainingMs / 1000) : null;
  const isExpired = secondsLeft !== null && secondsLeft <= 0;
  const isUrgent = secondsLeft !== null && secondsLeft > 0 && secondsLeft <= PIX_URGENT_THRESHOLD_SEC;

  const mins = secondsLeft !== null ? Math.floor(secondsLeft / 60) : 0;
  const secs = secondsLeft !== null ? secondsLeft % 60 : 0;
  const display = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const filledSegments =
    secondsLeft !== null && initialMs && !isExpired
      ? Math.max(1, Math.ceil((secondsLeft / (initialMs / 1000)) * PIX_TIMER_SEGMENTS))
      : 0;

  function copyPayload() {
    navigator.clipboard.writeText(payload).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  }

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      const next = await regeneratePixPayment(orderId);
      if (!next.pixPayload || !next.pixEncodedImage) {
        toast.error(m.checkout.pixRegenerateFailed);
        return;
      }
      onRegenerated(next);
    } catch (err) {
      if (err instanceof ApiError && err.status === 410) {
        onReservationLost();
        return;
      }
      toast.error(resolveApiError(err, m));
    } finally {
      setRegenerating(false);
    }
  }

  return (
    <section className="catraca-section flex flex-col items-center text-center gap-5">
      <h2 className="font-display font-bold text-sm uppercase tracking-tight text-on-surface">
        Pague com PIX
      </h2>
      <p className="text-sm font-body text-on-surface/60 max-w-md">
        {m.checkout.pixInstructions}
      </p>
      <div className="relative">
        <img
          src={`data:image/png;base64,${encodedImage}`}
          alt="QR Code PIX"
          className={`w-64 h-64 bg-white rounded-md p-2 transition-opacity ${isExpired ? "opacity-30 grayscale" : ""}`}
        />
        {isExpired && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display font-bold text-xs uppercase tracking-tight bg-on-surface text-surface px-3 py-1 rounded-md">
              {m.ui.qrExpirado}
            </span>
          </div>
        )}
      </div>

      {!isExpired && (
        <>
          <Button onClick={copyPayload} variant="secondary" size="md">
            {copied ? m.checkout.pixCodeCopied : m.checkout.pixCopyCode}
          </Button>
          <textarea
            readOnly
            value={payload}
            className="w-full max-w-md text-xs font-mono bg-surface-high border border-outline-variant rounded-md p-3 text-on-surface/70"
            rows={3}
          />
        </>
      )}

      {secondsLeft !== null && (
        <div className="flex flex-col items-center gap-2 w-full max-w-md">
          <div className="flex gap-1.5 w-full">
            {Array.from({ length: PIX_TIMER_SEGMENTS }).map((_, i) => {
              const filled = i < filledSegments;
              return (
                <span
                  key={i}
                  className={`flex-1 h-1.5 rounded-full transition-colors ${
                    filled
                      ? isUrgent
                        ? "bg-error"
                        : "bg-on-surface"
                      : "bg-outline-variant/40"
                  }`}
                />
              );
            })}
          </div>
          <p
            className={`font-display font-bold text-sm tracking-tight tabular-nums ${
              isExpired ? "text-error" : isUrgent ? "text-error" : "text-on-surface/70"
            }`}
          >
            {isExpired ? m.ui.qrExpirado : `Expira em ${display}`}
          </p>
        </div>
      )}

      {isExpired ? (
        <Button onClick={handleRegenerate} disabled={regenerating} size="lg">
          {regenerating ? "Gerando…" : m.ui.gerarNovoQr}
        </Button>
      ) : (
        <p className="text-xs font-body text-on-surface/40">
          {m.checkout.awaitingPayment}
        </p>
      )}
    </section>
  );
}
