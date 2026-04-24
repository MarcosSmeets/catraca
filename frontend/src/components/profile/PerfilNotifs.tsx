"use client";

import { useNotificationPrefs, useUpdateNotificationGroup, type NotificationGroup, type NotificationPref } from "@/lib/notifications-api";
import { toast } from "sonner";

interface GroupMeta {
  key: NotificationGroup;
  title: string;
  desc: string;
}

const GROUPS: GroupMeta[] = [
  { key: "teams", title: "Meus times & clubes", desc: "Novos jogos, mudanças de data, ingressos à venda." },
  { key: "price", title: "Preço & revenda", desc: "Alertas quando surgir um ingresso no setor que você favoritou." },
  { key: "reminders", title: "Lembretes de jogo", desc: "Contagem regressiva 24h e 2h antes do evento." },
  { key: "promos", title: "Promoções & novidades", desc: "Boletim mensal. Você pode desativar a qualquer momento." },
];

const CHANNELS: { key: keyof Omit<NotificationPref, "group">; label: string }[] = [
  { key: "email", label: "E-mail" },
  { key: "push", label: "Push" },
  { key: "sms", label: "SMS" },
];

function ToggleSwitch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer" }}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={onChange}
        style={{
          width: 40,
          height: 22,
          borderRadius: 11,
          background: on ? "var(--brand-magenta)" : "var(--bg-4)",
          position: "relative",
          padding: 0,
          border: 0,
          cursor: "pointer",
          transition: "background .2s",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 2,
            left: on ? 20 : 2,
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: "white",
            transition: "left .2s",
          }}
        />
      </button>
      <span
        style={{
          fontSize: 10,
          color: "var(--fg-2)",
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          fontWeight: 600,
        }}
      >
        {label}
      </span>
    </label>
  );
}

export function PerfilNotifs() {
  const { data: prefs = [], isLoading } = useNotificationPrefs();
  const update = useUpdateNotificationGroup();

  const byGroup = new Map<NotificationGroup, NotificationPref>();
  for (const p of prefs) byGroup.set(p.group, p);

  function toggle(group: NotificationGroup, channel: "email" | "push" | "sms") {
    const current = byGroup.get(group) ?? { group, email: true, push: true, sms: false };
    const next = { ...current, [channel]: !current[channel] };
    update.mutate(
      {
        group,
        data: { email: next.email, push: next.push, sms: next.sms },
      },
      {
        onError: () => toast.error("Não foi possível atualizar a preferência."),
      },
    );
  }

  if (isLoading) {
    return <div className="card" style={{ padding: 24, color: "var(--fg-3)" }}>Carregando…</div>;
  }

  return (
    <div className="card" style={{ padding: 0, overflow: "hidden", maxWidth: 820 }}>
      {GROUPS.map((g, gi) => {
        const pref = byGroup.get(g.key);
        const values = {
          email: pref?.email ?? true,
          push: pref?.push ?? true,
          sms: pref?.sms ?? false,
        };
        return (
          <div
            key={g.key}
            style={{
              padding: "22px 28px",
              borderBottom: gi < GROUPS.length - 1 ? "1px solid var(--line)" : 0,
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: 40,
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{g.title}</div>
              <div style={{ fontSize: 12, color: "var(--fg-2)", marginTop: 4, lineHeight: 1.5 }}>{g.desc}</div>
            </div>
            <div style={{ display: "flex", gap: 18 }}>
              {CHANNELS.map((c) => (
                <ToggleSwitch
                  key={c.key}
                  on={values[c.key as "email" | "push" | "sms"]}
                  onChange={() => toggle(g.key, c.key as "email" | "push" | "sms")}
                  label={c.label}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
