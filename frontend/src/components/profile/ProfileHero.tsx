import { Icon } from "@/components/ui/Icon";

interface Props {
  name: string;
  email: string;
  memberSince: string; // formatted "Abr · 2026"
  stats: { tickets: number; games: number; clubs: number };
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("") || "?";
}

export function ProfileHero({ name, email, memberSince, stats }: Props) {
  return (
    <div className="profile-hero">
      <div className="profile-hero__avatar">
        {initials(name)}
        <button type="button" className="profile-hero__avatar-edit" aria-label="Trocar foto">
          <Icon.plus size={15} />
        </button>
      </div>

      <div className="profile-hero__title">
        <div className="t-eyebrow">Sua conta</div>
        <h1 className="profile-hero__name">{name || "—"}</h1>
        <div className="profile-hero__meta">
          <span className="profile-hero__meta-item">
            <Icon.user size={13} /> {email}
          </span>
          <span className="profile-hero__dot" />
          <span className="profile-hero__meta-item">
            <Icon.calendar size={13} /> Membro desde {memberSince}
          </span>
        </div>
      </div>

      <div className="profile-hero__stats">
        <div>
          <div className="t-eyebrow" style={{ fontSize: 10 }}>Ingressos</div>
          <div className="profile-hero__stat-value">{String(stats.tickets).padStart(2, "0")}</div>
        </div>
        <div>
          <div className="t-eyebrow" style={{ fontSize: 10 }}>Jogos</div>
          <div className="profile-hero__stat-value">{String(stats.games).padStart(2, "0")}</div>
        </div>
        <div>
          <div className="t-eyebrow" style={{ fontSize: 10 }}>Clubes</div>
          <div className="profile-hero__stat-value">{String(stats.clubs).padStart(2, "0")}</div>
        </div>
      </div>
    </div>
  );
}
