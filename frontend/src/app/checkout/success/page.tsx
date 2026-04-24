"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MainLayout from "@/components/features/MainLayout";
import Button from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { apiFetch } from "@/lib/api";
import { PENDING_CHECKOUT_ORDER_ID_KEY } from "@/lib/checkout-storage";
import { useTickets } from "@/lib/tickets-api";
import { downloadIcs } from "@/lib/ics";
import { share } from "@/lib/share";
import { formatCurrency, formatDate, type Order } from "@/lib/mock-data";

type Phase = "loading" | "paid" | "timeout" | "missing";

export default function CheckoutSuccessPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("loading");
  const [order, setOrder] = useState<Order | null>(null);
  const { data: allTickets = [] } = useTickets();

  const orderTickets = useMemo(
    () => (order ? allTickets.filter((t) => t.orderId === order.id) : []),
    [allTickets, order],
  );
  const firstTicket = orderTickets[0];
  const event = firstTicket?.event;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = sessionStorage.getItem(PENDING_CHECKOUT_ORDER_ID_KEY);
    if (!id) {
      setPhase("missing");
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 45;

    const tick = async () => {
      if (cancelled) return;
      attempts += 1;
      try {
        const o = await apiFetch<Order>(`/me/orders/${id}`);
        if (o.status === "PAID") {
          sessionStorage.removeItem(PENDING_CHECKOUT_ORDER_ID_KEY);
          setOrder(o);
          setPhase("paid");
          return;
        }
      } catch {
        /* retry */
      }
      if (attempts >= maxAttempts) {
        setPhase("timeout");
        return;
      }
      setTimeout(tick, 2000);
    };
    void tick();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleAddToCalendar() {
    if (!event || !order) return;
    downloadIcs({
      uid: `catraca-${order.id}@catraca.app`,
      title: `${event.homeTeam} × ${event.awayTeam}`,
      description: `Catraca · ${event.league}\nPedido ${order.id}`,
      location: `${event.venueName}, ${event.venueCity}`,
      start: event.startsAt,
      url: `${window.location.origin}/tickets`,
    });
    toast.success("Arquivo .ics baixado.");
  }

  async function handleShare() {
    if (!event) return;
    const url = typeof window !== "undefined" ? window.location.origin : "";
    const result = await share({
      title: "Eu vou!",
      text: `Comprei ingresso pra ${event.homeTeam} × ${event.awayTeam} na Catraca.`,
      url,
    });
    if (result === "copied") toast.success("Link copiado.");
    else if (result === "shared") toast.success("Compartilhado.");
    else toast.error("Não foi possível compartilhar.");
  }

  if (phase === "missing") {
    return (
      <MainLayout>
        <div className="max-w-lg mx-auto px-6 py-20 text-center">
          <h1 className="font-display font-black text-2xl uppercase tracking-tight text-on-surface mb-4">
            Nenhum pedido em andamento
          </h1>
          <p className="text-sm font-body text-on-surface/50 mb-8">
            Abra esta página após concluir o pagamento, ou acesse seus pedidos no perfil.
          </p>
          <div className="flex flex-col gap-3">
            <Button fullWidth onClick={() => router.push("/tickets")}>Meus ingressos</Button>
            <Button fullWidth variant="secondary" onClick={() => router.push("/profile")}>Meus pedidos</Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (phase === "loading") {
    return (
      <MainLayout>
        <div className="max-w-lg mx-auto px-6 py-24 text-center">
          <p className="text-xs font-body uppercase tracking-widest text-on-surface/40 mb-3">Pagamento</p>
          <h1 className="font-display font-black text-2xl uppercase tracking-tight text-on-surface mb-2">
            Confirmando seu pedido…
          </h1>
          <p className="text-sm font-body text-on-surface/50">
            Isso leva alguns segundos após o Stripe confirmar o pagamento.
          </p>
        </div>
      </MainLayout>
    );
  }

  if (phase === "timeout" || !order) {
    return (
      <MainLayout>
        <div className="max-w-lg mx-auto px-6 py-20 text-center">
          <h1 className="font-display font-black text-2xl uppercase tracking-tight text-on-surface mb-4">
            Ainda processando
          </h1>
          <p className="text-sm font-body text-on-surface/50 mb-8">
            O pagamento pode levar um pouco mais. Acompanhe em &quot;Meus pedidos&quot;.
          </p>
          <div className="flex flex-col gap-3">
            <Button fullWidth onClick={() => router.push("/tickets")}>Meus ingressos</Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: 980, margin: "0 auto", padding: "48px 24px 96px" }}>
        {/* Hero */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "48px 40px 40px",
            background: "linear-gradient(135deg, var(--brand-magenta-soft) 0%, var(--bg-1) 60%)",
            border: "1px solid var(--brand-magenta-border)",
            borderRadius: "var(--r-5)",
            marginBottom: 24,
          }}
        >
          <Confetti />
          <div
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: 28,
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                background: "var(--success)",
                color: "oklch(0.08 0 0)",
                display: "grid",
                placeItems: "center",
                boxShadow: "0 0 0 8px oklch(0.72 0.17 150 / 0.2)",
              }}
            >
              <Icon.check size={40} stroke={3} />
            </div>
            <div>
              <div className="t-eyebrow" style={{ color: "var(--success)" }}>
                Pagamento confirmado
              </div>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(36px, 6vw, 64px)",
                  textTransform: "uppercase",
                  margin: "6px 0 6px",
                  letterSpacing: "0.02em",
                  fontWeight: 500,
                  lineHeight: 0.9,
                }}
              >
                Pedido confirmado
              </h1>
              <p style={{ color: "var(--fg-1)", fontSize: 15, margin: 0 }}>
                {orderTickets.length}{" "}
                {orderTickets.length === 1 ? "ingresso emitido" : "ingressos emitidos"} · Pedido{" "}
                <b style={{ fontFamily: "var(--font-mono)", color: "var(--fg-0)" }}>
                  #{order.id.slice(-8).toUpperCase()}
                </b>
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
          {/* Ticket preview */}
          <div>
            {event && (
              <div
                style={{
                  padding: 24,
                  background: "var(--bg-2)",
                  border: "1px solid var(--line)",
                  borderRadius: 14,
                  marginBottom: 20,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
                  <div>
                    <div className="t-eyebrow" style={{ color: "var(--fg-2)" }}>
                      {event.league}
                    </div>
                    <h2
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 28,
                        textTransform: "uppercase",
                        letterSpacing: "0.02em",
                        fontWeight: 500,
                        margin: "6px 0 8px",
                        lineHeight: 1,
                      }}
                    >
                      {event.homeTeam} × {event.awayTeam}
                    </h2>
                    <div style={{ color: "var(--fg-1)", fontSize: 13 }}>
                      {event.venueName}, {event.venueCity} · {formatDate(event.startsAt)}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 20,
                    paddingTop: 16,
                    borderTop: "1px dashed var(--line)",
                    display: "grid",
                    gap: 8,
                  }}
                >
                  {orderTickets.map((t) => (
                    <div
                      key={t.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontSize: 13,
                      }}
                    >
                      <span style={{ color: "var(--fg-1)" }}>
                        Setor <b style={{ color: "var(--fg-0)" }}>{t.seat?.section ?? "—"}</b>
                        {t.seat?.row && t.seat?.number ? (
                          <>
                            {" "}
                            · Fila {t.seat.row}, Assento {t.seat.number}
                          </>
                        ) : null}
                      </span>
                      <span style={{ fontFamily: "var(--font-mono)", color: "var(--fg-0)" }}>
                        {t.seat ? formatCurrency(t.seat.priceCents) : ""}
                      </span>
                    </div>
                  ))}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: 8,
                      paddingTop: 8,
                      borderTop: "1px solid var(--line)",
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: 14 }}>Total</span>
                    <span style={{ fontWeight: 700, fontSize: 14, fontFamily: "var(--font-mono)" }}>
                      {formatCurrency(order.totalCents)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <Link
              href="/tickets"
              className="btn btn-primary btn-lg"
              style={{ width: "100%", justifyContent: "center" }}
            >
              Ver meus ingressos <Icon.arrow size={16} />
            </Link>
          </div>

          {/* Actions sidebar */}
          <div style={{ display: "grid", gap: 10, alignContent: "start" }}>
            <ActionCard
              icon={<Icon.calendar size={18} />}
              title="Adicionar à agenda"
              description="Baixe um .ics compatível com Google, Apple e Outlook."
              onClick={handleAddToCalendar}
            />
            <ActionCard
              icon={<Icon.share size={18} />}
              title="Eu vou!"
              description="Compartilhe nas redes ou copie o link."
              onClick={handleShare}
            />
            <ActionCard
              icon={<Icon.ticket size={18} />}
              title="Apple Wallet"
              description="Em breve — vamos enviar por e-mail quando estiver disponível."
              disabled
            />
            <ActionCard
              icon={<Icon.ticket size={18} />}
              title="Google Wallet"
              description="Em breve — vamos enviar por e-mail quando estiver disponível."
              disabled
            />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

function Confetti() {
  const colors = ["var(--brand-magenta)", "var(--sport-futebol)", "var(--warn)", "var(--info)"];
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 24 }).map((_, i) => (
        <span
          key={i}
          aria-hidden
          style={{
            position: "absolute",
            left: `${(i * 47) % 100}%`,
            top: `${(i * 23) % 100}%`,
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: colors[i % 4],
            opacity: 0.45 + (i % 3) * 0.15,
            transform: `rotate(${i * 17}deg)`,
          }}
        />
      ))}
    </div>
  );
}

function ActionCard({
  icon,
  title,
  description,
  onClick,
  disabled,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "grid",
        gridTemplateColumns: "32px 1fr",
        gap: 12,
        alignItems: "flex-start",
        padding: 14,
        background: "var(--bg-2)",
        border: "1px solid var(--line)",
        borderRadius: 12,
        textAlign: "left",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: "var(--bg-3)",
          display: "grid",
          placeItems: "center",
          color: "var(--brand-magenta)",
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, color: "var(--fg-0)" }}>{title}</div>
        <div style={{ fontSize: 11, color: "var(--fg-2)", marginTop: 2, lineHeight: 1.45 }}>{description}</div>
      </div>
    </button>
  );
}
