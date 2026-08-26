"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { useAdminAuthStore } from "@/store/admin-auth";
import { adminAddOrgMember } from "@/lib/admin-api";
import { Button, Input } from "@/components/ui";
import { toast } from "sonner";

export default function AdminEquipePage() {
  const { m } = useTranslations();
  const adminUser = useAdminAuthStore((s) => s.adminUser);
  const role = adminUser?.role;
  const organizationId = adminUser?.organizationId ?? null;

  const [email, setEmail] = useState("");

  const mut = useMutation({
    mutationFn: () =>
      adminAddOrgMember(organizationId!, {
        email: email.trim().toLowerCase(),
        role: "staff",
      }),
    onSuccess: () => {
      toast.success(m.admin.membroAdicionadoComPapelDe);
      setEmail("");
    },
    onError: (e: Error) => toast.error(e.message || m.admin.naoFoiPossivelAdicionar),
  });

  if (role === "platform_admin") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display font-black text-3xl text-on-surface tracking-tight">{m.admin.equipe}</h1>
        <p className="text-sm font-body text-on-surface/50">
          {m.admin.administradoresDaPlataformaGerenciamMembros}{" "}
          <Link href="/admin/organizacoes" className="text-accent hover:underline">
            {m.admin.organizacoes}
          </Link>
          .
        </p>
      </div>
    );
  }

  if (role === "staff") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display font-black text-3xl text-on-surface tracking-tight">{m.admin.equipe}</h1>
        <p className="text-sm font-body text-on-surface/50">
          {m.admin.suaContaNaoTemPermissao}{" "}
          <Link href="/admin/tickets/scan" className="text-accent hover:underline">
            {m.admin.validarIngresso}
          </Link>
          .
        </p>
      </div>
    );
  }

  if (role !== "admin" && role !== "organizer") {
    return (
      <p className="text-sm font-body text-on-surface/50">
        <Link href="/admin" className="text-accent hover:underline">
          {m.admin.voltarAoDashboard}
        </Link>
      </p>
    );
  }

  if (!organizationId) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display font-black text-3xl text-on-surface tracking-tight">{m.admin.equipe}</h1>
        <p className="text-sm font-body text-error">
          {m.admin.suaContaNaoEstaVinculada}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-lg">
      <div>
        <h1 className="font-display font-black text-3xl text-on-surface tracking-tight">{m.admin.equipe}</h1>
        <p className="text-on-surface/50 font-body text-sm mt-1">
          {m.admin.adicionePessoasQueSoValidam}
        </p>
      </div>

      <section className="bg-surface-low rounded-md p-6 border border-outline-variant flex flex-col gap-4">
        <Input
          label={m.admin.eMailDoMembro}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={m.admin.operadorEmpresaCom}
          autoComplete="email"
        />
        <Button
          type="button"
          disabled={!email.trim() || mut.isPending}
          onClick={() => mut.mutate()}
        >
          {m.admin.adicionarComoValidadorStaff}
        </Button>
      </section>
    </div>
  );
}
