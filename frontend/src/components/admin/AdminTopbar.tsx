"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export function AdminTopbar() {
  return (
    <div className="admin-topbar">
      <div className="admin-topbar__search">
        <Icon.search size={15} className="admin-topbar__search-icon" />
        <input
          className="input"
          style={{ height: 38, paddingLeft: 38, fontSize: 13, background: "var(--bg-2)" }}
          placeholder="Buscar evento, estádio, pedido…"
          aria-label="Busca global"
        />
        <kbd className="admin-topbar__kbd">⌘K</kbd>
      </div>
      <div style={{ flex: 1 }} />
      <button type="button" className="btn btn-ghost btn-sm" title="Documentação" aria-label="Docs">
        <Icon.shield size={16} />
      </button>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        title="Notificações"
        aria-label="Notificações"
        style={{ position: "relative" }}
      >
        <Icon.spark size={16} />
        <span className="admin-topbar__bell-dot" aria-hidden />
      </button>
      <Link href="/admin/events/new" className="btn btn-primary btn-sm">
        <Icon.plus size={14} /> Novo evento
      </Link>
    </div>
  );
}
