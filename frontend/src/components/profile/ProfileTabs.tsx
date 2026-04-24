"use client";

import { Icon } from "@/components/ui/Icon";

export type ProfileTab =
  | "dados"
  | "pedidos"
  | "metodos"
  | "dependentes"
  | "notifs"
  | "seguranca"
  | "privacidade";

interface TabDef {
  key: ProfileTab;
  label: string;
  icon: keyof typeof Icon;
}

const TABS: TabDef[] = [
  { key: "dados", label: "Dados pessoais", icon: "user" },
  { key: "pedidos", label: "Pedidos", icon: "ticket" },
  { key: "metodos", label: "Pagamento", icon: "lock" },
  { key: "dependentes", label: "Dependentes", icon: "heart" },
  { key: "notifs", label: "Notificações", icon: "spark" },
  { key: "seguranca", label: "Segurança", icon: "shield" },
  { key: "privacidade", label: "Privacidade", icon: "lock" },
];

export function ProfileTabs({ active, onChange }: { active: ProfileTab; onChange: (t: ProfileTab) => void }) {
  return (
    <div className="profile-tabs">
      {TABS.map((t) => {
        const I = Icon[t.icon];
        const isActive = active === t.key;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onChange(t.key)}
            className={`profile-tabs__btn${isActive ? " profile-tabs__btn--active" : ""}`}
          >
            <I size={15} /> {t.label}
          </button>
        );
      })}
    </div>
  );
}
