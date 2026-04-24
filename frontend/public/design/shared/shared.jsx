/* ============================================================
   CATRACA — Shared React helpers (JSX)
   Logo, Header, Icons, Sport metadata, small primitives.
   Attaches everything to window so other Babel scripts can use.
   ============================================================ */

const { useState, useEffect, useRef, useMemo, useCallback, Fragment } = React;

/* ---------- SPORTS META ---------- */
const SPORTS = {
  futebol:  { label: "Futebol",  color: "var(--sport-futebol)",  soft: "var(--sport-futebol-soft)",  icon: "football" },
  basquete: { label: "Basquete", color: "var(--sport-basquete)", soft: "var(--sport-basquete-soft)", icon: "basketball" },
  volei:    { label: "Vôlei",    color: "var(--sport-volei)",    soft: "var(--sport-volei-soft)",    icon: "volleyball" },
  futsal:   { label: "Futsal",   color: "var(--sport-futsal)",   soft: "var(--sport-futsal-soft)",   icon: "futsal" },
};

/* ---------- ICONS (stroke 1.8, 24px) ---------- */
const icon = (paths) => ({ size = 20, stroke = 1.8, ...props } = {}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
       stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" {...props}>
    {paths}
  </svg>
);

const Icon = {
  search:    icon(<><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></>),
  calendar:  icon(<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></>),
  map:       icon(<><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></>),
  ticket:    icon(<><path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V9z"/><path d="M13 7v2M13 11v2M13 15v2"/></>),
  qr:        icon(<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/></>),
  chevron:   icon(<path d="m9 6 6 6-6 6"/>),
  chevronDown: icon(<path d="m6 9 6 6 6-6"/>),
  user:      icon(<><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>),
  menu:      icon(<><path d="M4 7h16M4 12h16M4 17h16"/></>),
  close:     icon(<><path d="M6 6l12 12M18 6 6 18"/></>),
  plus:      icon(<><path d="M12 5v14M5 12h14"/></>),
  minus:     icon(<><path d="M5 12h14"/></>),
  heart:     icon(<path d="M12 21s-8-5.2-8-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5.8-8 11-8 11z"/>),
  share:     icon(<><circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="m8.6 10.5 6.8-3M8.6 13.5l6.8 3"/></>),
  pin:       icon(<><path d="M12 22s7-7.5 7-13a7 7 0 0 0-14 0c0 5.5 7 13 7 13z"/><circle cx="12" cy="9" r="2.5"/></>),
  clock:     icon(<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>),
  check:     icon(<path d="M5 12l4 4 10-10"/>),
  filter:    icon(<path d="M4 5h16l-6 8v6l-4-2v-4z"/>),
  sun:       icon(<><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></>),
  moon:      icon(<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>),
  arrow:     icon(<><path d="M5 12h14M13 6l6 6-6 6"/></>),
  spark:     icon(<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>),
  tag:       icon(<><path d="M3 12V4h8l10 10-8 8z"/><circle cx="8" cy="8" r="1.5"/></>),
  trash:     icon(<><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></>),
  refresh:   icon(<><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></>),
  lock:      icon(<><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></>),
  shield:    icon(<><path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/></>),
  football:  icon(<><circle cx="12" cy="12" r="9"/><path d="M12 3l3 4-1 5h-4l-1-5zM3.5 9 7 11M20.5 9 17 11M5 18l3-1M19 18l-3-1M12 21v-5"/></>),
  basketball: icon(<><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3.2 3.2 3.2 9.6 0 12.8M18.4 5.6c-3.2 3.2-3.2 9.6 0 12.8"/></>),
  volleyball: icon(<><circle cx="12" cy="12" r="9"/><path d="M12 3c3 3 4.5 6 4.5 9s-1.5 6-4.5 9M3 12c4-1 7-1 10 1s5 5 5 9M3 12c4 1 7 1 10-1s5-5 5-9"/></>),
  futsal:    icon(<><circle cx="12" cy="12" r="9"/><path d="m12 6 4 3-1.5 5h-5L8 9zM12 6V3M16 9l3-1M8 9l-3-1M9.5 14l-2 3M14.5 14l2 3"/></>),
};

/* ---------- LOGO ---------- */
// Refreshed Catraca mark: stylized turnstile (catraca) — three arms rotating through a pill,
// plus the wordmark "CATRACA" in condensed caps with a subtle dot.
function LogoMark({ size = 32, color = "currentColor", accent = "var(--brand-magenta)" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {/* base column */}
      <rect x="14" y="22" width="4" height="8" rx="1.5" fill={color}/>
      {/* turnstile hub */}
      <circle cx="16" cy="16" r="3" fill={accent}/>
      {/* three arms */}
      <rect x="15" y="4"  width="2" height="9" rx="1" fill={color} transform="rotate(0 16 16)"/>
      <rect x="15" y="4"  width="2" height="9" rx="1" fill={color} transform="rotate(120 16 16)"/>
      <rect x="15" y="4"  width="2" height="9" rx="1" fill={color} transform="rotate(240 16 16)"/>
      {/* tip caps */}
      <circle cx="16" cy="5"  r="1.3" fill={color}/>
      <circle cx="6.5" cy="21.5" r="1.3" fill={color} transform="rotate(0 16 16)"/>
      <circle cx="25.5" cy="21.5" r="1.3" fill={color}/>
    </svg>
  );
}

function LogoLockup({ height = 24, color = "var(--fg-0)", accent = "var(--brand-magenta)" }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, height }}>
      <LogoMark size={height * 1.15} color={color} accent={accent}/>
      <span style={{
        fontFamily: "var(--font-display)",
        fontSize: height * 0.92,
        letterSpacing: "0.04em",
        fontWeight: 500,
        lineHeight: 1,
        color,
        textTransform: "uppercase",
        display: "inline-flex",
        alignItems: "center",
        gap: 2,
      }}>
        Catraca<span style={{ color: accent }}>.</span>
      </span>
    </div>
  );
}

/* ---------- NAV / HEADER ---------- */
function Header({ active = "inicio", onNav = () => {}, variant = "solid" }) {
  const items = [
    { id: "inicio", label: "Início" },
    { id: "explorar", label: "Explorar" },
    { id: "revenda", label: "Revenda" },
    { id: "ingressos", label: "Meus Ingressos" },
  ];
  const solid = variant === "solid";
  return (
    <header style={{
      position: "sticky",
      top: 0,
      zIndex: 50,
      background: solid ? "oklch(0.14 0.008 300 / 0.88)" : "transparent",
      backdropFilter: solid ? "saturate(140%) blur(14px)" : "none",
      borderBottom: solid ? "1px solid var(--line)" : "1px solid transparent",
    }}>
      <div style={{
        maxWidth: 1280, margin: "0 auto", padding: "14px 28px",
        display: "flex", alignItems: "center", gap: 32,
      }}>
        <a onClick={() => onNav("inicio")} style={{ cursor: "pointer" }}>
          <LogoLockup height={22}/>
        </a>
        <nav style={{ display: "flex", gap: 4, marginLeft: 12 }}>
          {items.map(it => (
            <a key={it.id} onClick={() => onNav(it.id)}
               style={{
                 padding: "8px 14px",
                 fontSize: 13,
                 letterSpacing: "0.04em",
                 textTransform: "uppercase",
                 fontWeight: 600,
                 color: active === it.id ? "var(--brand-magenta)" : "var(--fg-1)",
                 borderRadius: "var(--r-pill)",
                 cursor: "pointer",
                 transition: "color .15s, background .15s",
               }}
               onMouseEnter={e => { if (active !== it.id) e.currentTarget.style.color = "var(--fg-0)"; }}
               onMouseLeave={e => { if (active !== it.id) e.currentTarget.style.color = "var(--fg-1)"; }}>
              {it.label}
            </a>
          ))}
        </nav>
        <div style={{ flex: 1 }}/>
        <button className="btn btn-ghost btn-sm" title="Buscar"><Icon.search size={18}/></button>
        <button className="btn btn-ghost btn-sm">Entrar</button>
        <button className="btn btn-primary btn-sm">Criar conta</button>
      </div>
    </header>
  );
}

/* ---------- SPORT BADGE ---------- */
function SportBadge({ sport, variant = "soft" }) {
  const s = SPORTS[sport];
  if (!s) return null;
  const SportIcon = Icon[s.icon];
  if (variant === "dot") {
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--fg-1)" }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color }}/>
        {s.label}
      </span>
    );
  }
  return (
    <span className={`badge badge-${sport}`} style={{ color: s.color, background: s.soft }}>
      {SportIcon && <SportIcon size={12}/>}
      {s.label}
    </span>
  );
}

/* ---------- PLACEHOLDER IMAGE (sport-specific, striped) ---------- */
function SportImage({ sport = "futebol", label, aspect = "16/9", radius = 12, children }) {
  const s = SPORTS[sport];
  const color = s?.color || "var(--brand-magenta)";
  return (
    <div style={{
      position: "relative",
      aspectRatio: aspect,
      width: "100%",
      borderRadius: radius,
      overflow: "hidden",
      background: `linear-gradient(135deg, ${s?.soft || "var(--bg-3)"} 0%, var(--bg-2) 100%)`,
      border: "1px solid var(--line)",
    }}>
      {/* stripes */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `repeating-linear-gradient(135deg, ${color}18 0 2px, transparent 2px 14px)`,
      }}/>
      {/* center glyph */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        opacity: 0.22, color: color,
      }}>
        {s && Icon[s.icon] && React.createElement(Icon[s.icon], { size: 120, stroke: 1.2 })}
      </div>
      {label && (
        <div style={{
          position: "absolute", left: 12, bottom: 12,
          fontFamily: "var(--font-mono)", fontSize: 10,
          color: "var(--fg-2)", letterSpacing: "0.08em", textTransform: "uppercase",
          background: "oklch(0 0 0 / 0.5)", padding: "4px 8px", borderRadius: 4,
        }}>
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

/* ---------- EXPORT ---------- */
Object.assign(window, {
  useState, useEffect, useRef, useMemo, useCallback, Fragment,
  SPORTS, Icon, LogoMark, LogoLockup, Header, SportBadge, SportImage,
});
