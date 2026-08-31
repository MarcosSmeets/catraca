"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { useAdminAuthStore } from "@/store/admin-auth";
import { useMyOrganization } from "@/lib/organization-api";

const ORGANIZATION_PATH = "/admin/organizacao";

/**
 * Says out loud what the publish gate would otherwise only say at the moment an
 * event is put on sale: a paid event cannot go live until the organization has
 * declared who gets paid.
 *
 * Only the people who can act on it see it — the owner and the organizer — and
 * it stays out of the way once they are already on the page that fixes it.
 */
export function PayoutPendingBanner() {
  const { m } = useTranslations();
  const pathname = usePathname();
  const role = useAdminAuthStore((s) => s.adminUser?.role);
  const organizationId = useAdminAuthStore((s) => s.adminUser?.organizationId ?? null);

  const canSee = (role === "admin" || role === "organizer") && !!organizationId;
  const { data } = useMyOrganization(canSee && pathname !== ORGANIZATION_PATH);

  if (!data || data.payout.complete) return null;

  return (
    <div
      role="status"
      className="card"
      style={{
        display: "flex",
        gap: 16,
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        padding: "16px 20px",
        marginBottom: 24,
        background: "var(--warn-soft)",
        borderColor: "transparent",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <strong style={{ display: "block" }}>{m.admin.bannerRecebimentoTitulo}</strong>
        <span style={{ color: "var(--fg-1)", fontSize: 13 }}>{m.admin.bannerRecebimentoCorpo}</span>
      </div>
      <Link href={ORGANIZATION_PATH} className="btn btn-secondary">
        {m.admin.bannerRecebimentoCta}
      </Link>
    </div>
  );
}
