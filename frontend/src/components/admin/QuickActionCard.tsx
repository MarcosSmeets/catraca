"use client";

import { useTranslations } from "@/components/i18n/LocaleProvider";
import Link from "next/link";
import type { ComponentType } from "react";
import { Icon, type IconProps } from "@/components/ui/Icon";

export function QuickActionCard({
  title,
  desc,
  icon: I,
  href,
  featured,
}: {
  title: string;
  desc: string;
  icon: ComponentType<IconProps>;
  href: string;
  featured?: boolean;
}) {
  const { m } = useTranslations();
  return (
    <Link href={href} className={`card admin-quick-action${featured ? " admin-quick-action--featured" : ""}`}>
      <div className="admin-quick-action__icon">
        <I size={22} />
      </div>
      <div style={{ flex: 1 }}>
        <div className="t-eyebrow" style={{ fontSize: 10 }}>
          {m.admin.acaoRapida}
        </div>
        <div className="admin-quick-action__title">
          {title} <Icon.arrow size={16} style={{ display: "inline-block", verticalAlign: "middle" }} />
        </div>
        <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 4 }}>{desc}</div>
      </div>
    </Link>
  );
}
