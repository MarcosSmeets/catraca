"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { toast } from "sonner";
import { useTranslations } from "@/components/i18n/LocaleProvider";

function RedefinirSenhaForm() {
  const { m } = useTranslations();
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const next: Partial<typeof form> = {};
    if (!form.password) next.password = m.auth.passwordRequired;
    else if (form.password.length < 8) next.password = m.auth.passwordMin8;
    if (!form.confirm) next.confirm = m.auth.confirmRequired;
    else if (form.confirm !== form.password) next.confirm = m.auth.passwordsDoNotMatch;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 1000));
      toast.success(m.auth.resetSuccessToast);
      router.push("/login");
    } catch {
      toast.error(m.auth.invalidLinkShort);
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="bg-surface-lowest rounded-md p-8 text-center">
        <p className="font-display font-bold text-on-surface/40 uppercase tracking-tight mb-3">
          {m.auth.invalidLinkTitle}
        </p>
        <p className="text-sm font-body text-on-surface/40 mb-5">
          {m.auth.invalidLinkBody}
        </p>
        <Link href="/esqueci-senha">
          <Button variant="secondary">{m.auth.requestNewLink}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-surface-lowest rounded-md p-8">
      <p className="text-sm font-body text-on-surface/50 mb-6">
        {m.auth.resetIntro}
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <Input
          label={m.auth.newPassword}
          type="password"
          placeholder={m.auth.passwordPlaceholder}
          value={form.password}
          onChange={(e) => {
            setForm((f) => ({ ...f, password: e.target.value }));
            setErrors((err) => ({ ...err, password: "" }));
          }}
          error={errors.password}
          aria-describedby={errors.password ? "password-error" : undefined}
        />
        <Input
          label={m.auth.confirmNewPassword}
          type="password"
          placeholder={m.auth.passwordPlaceholder}
          value={form.confirm}
          onChange={(e) => {
            setForm((f) => ({ ...f, confirm: e.target.value }));
            setErrors((err) => ({ ...err, confirm: "" }));
          }}
          error={errors.confirm}
          aria-describedby={errors.confirm ? "confirm-error" : undefined}
        />
        <Button type="submit" fullWidth size="lg" disabled={loading}>
          {loading ? m.auth.resetting : m.auth.resetSubmit}
        </Button>
      </form>
    </div>
  );
}

export default function RedefinirSenhaPage() {
  const { m } = useTranslations();
  return (
    <MainLayout>
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <p className="text-xs font-body uppercase tracking-widest text-on-surface/40 mb-1">
              {m.auth.recoveryEyebrow}
            </p>
            <h1 className="font-display font-black text-3xl text-on-surface tracking-tight uppercase">
              {m.auth.newPasswordTitle}
            </h1>
          </div>
          <Suspense fallback={<div className="h-40 bg-surface-lowest rounded-md animate-pulse" />}>
            <RedefinirSenhaForm />
          </Suspense>
        </div>
      </div>
    </MainLayout>
  );
}
