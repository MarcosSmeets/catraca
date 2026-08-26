"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import type { Messages } from "@/lib/i18n";
import { Icon } from "@/components/ui/Icon";

export type ProfileTab =
  | "dados"
  | "interesses"
  | "pedidos"
  | "metodos"
  | "dependentes"
  | "seguranca"
  | "privacidade";

interface TabDef {
  key: ProfileTab;
  label: string;
  icon: keyof typeof Icon;
}

function profileTabs(m: Messages): TabDef[] {
  return [
    { key: "dados", label: m.account.dataTab, icon: "user" },
    { key: "interesses", label: m.account.interestsTab, icon: "heart" },
    { key: "pedidos", label: m.account.ordersTab, icon: "ticket" },
    { key: "metodos", label: m.account.paymentTab, icon: "lock" },
    { key: "dependentes", label: m.account.dependentsTab, icon: "user" },
    { key: "seguranca", label: m.account.security, icon: "shield" },
    { key: "privacidade", label: m.account.privacyTab, icon: "lock" },
  ];
}

export function ProfileTabs({ active, onChange }: { active: ProfileTab; onChange: (t: ProfileTab) => void }) {
  const { m } = useTranslations();
  const TABS = profileTabs(m);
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
