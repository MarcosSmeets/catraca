"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export function AdminTopbar() {
  const { m } = useTranslations();
  return (
    <div className="admin-topbar">
      <div className="admin-topbar__search">
        <Icon.search size={15} className="admin-topbar__search-icon" />
        <input
          className="input"
          style={{ height: 38, paddingLeft: 38, fontSize: 13, background: "var(--bg-2)" }}
          placeholder={m.admin.buscarEventoEstadioPedido}
          aria-label={m.admin.buscaGlobal}
        />
        <kbd className="admin-topbar__kbd">⌘K</kbd>
      </div>
      <div style={{ flex: 1 }} />
      <button type="button" className="btn btn-ghost btn-sm" title={m.admin.documentacao} aria-label="Docs">
        <Icon.shield size={16} />
      </button>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        title={m.admin.notificacoes}
        aria-label={m.admin.notificacoes}
        style={{ position: "relative" }}
      >
        <Icon.spark size={16} />
        <span className="admin-topbar__bell-dot" aria-hidden />
      </button>
      <Link href="/admin/events/new" className="btn btn-primary btn-sm">
        <Icon.plus size={14} /> {m.admin.novoEvento2}
      </Link>
    </div>
  );
}
