import type { ReactNode } from "react";
import Link from "next/link";
import LogoLockup from "@/components/brand/LogoLockup";
import LogoMark from "@/components/brand/LogoMark";

/** Two-column auth shell; stacks below 900px (matches design/redesign). */
export function PublicAuthSplitLayout({
  left,
  right,
}: {
  left: ReactNode;
  right: ReactNode;
}) {
  return (
    <div className="auth-split-root">
      {left}
      <div className="auth-split-right">{right}</div>
    </div>
  );
}

/** Login marketing column — light gradient (aligned with RDLogin). */
export function AuthBrandingLogin() {
  return (
    <div className="auth-split-left auth-split-left--light">
      <div className="auth-split-left__stripes" aria-hidden />
      <div className="auth-split-left__watermark" aria-hidden>
        <LogoMark size={440} color="oklch(0.15 0.006 300)" accent="oklch(0.58 0.22 5)" />
      </div>
      <div className="auth-split-left__relative">
        <Link href="/" style={{ textDecoration: "none" }}>
          <LogoLockup height={30} color="oklch(0.15 0.006 300)" accent="oklch(0.58 0.22 5)" />
        </Link>
      </div>
      <div className="auth-split-left__relative">
        <h2 className="auth-split-headline">
          Conta Catraca.
          <br />
          Um lugar só.
        </h2>
        <p className="auth-split-subhead">
          Gerencie dados pessoais, preferências e segurança. Compre ingressos, acesse seus QR codes e use a revenda com a mesma identidade verificada.
        </p>
      </div>
      <div className="auth-split-left__footer">© {new Date().getFullYear()} Catraca</div>
    </div>
  );
}

/** Signup marketing column — dark panel (aligned with RDSignup). */
export function AuthBrandingSignup() {
  return (
    <div className="auth-split-left auth-split-left--dark">
      <div className="auth-split-left__relative" style={{ marginBottom: 28 }}>
        <Link href="/" style={{ textDecoration: "none" }}>
          <LogoLockup height={26} color="var(--fg-0)" accent="var(--brand-magenta)" />
        </Link>
      </div>
      <div className="t-eyebrow" style={{ marginBottom: 12 }}>
        Por que criar conta
      </div>
      <h2 className="auth-split-headline auth-split-headline--dark">
        Histórico,
        <br />
        alertas,
        <br />
        <span style={{ color: "var(--brand-magenta)" }}>revenda</span>.
      </h2>
      <p className="auth-split-subhead auth-split-subhead--dark">
        Uma conta unifica compras, ingressos digitais e anúncios na revenda com a mesma identidade verificada.
      </p>
    </div>
  );
}

/** Admin login marketing column — light gradient, "PAINEL ADMINISTRATIVO". */
export function AuthBrandingAdminLogin() {
  return (
    <div className="auth-split-left auth-split-left--light">
      <div className="auth-split-left__stripes" aria-hidden />
      <div className="auth-split-left__watermark" aria-hidden>
        <LogoMark size={440} color="oklch(0.15 0.006 300)" accent="oklch(0.58 0.22 5)" />
      </div>
      <div className="auth-split-left__relative">
        <Link href="/" style={{ textDecoration: "none" }}>
          <LogoLockup height={30} color="oklch(0.15 0.006 300)" accent="oklch(0.58 0.22 5)" />
        </Link>
      </div>
      <div className="auth-split-left__relative">
        <h2 className="auth-split-headline">
          Painel
          <br />
          Admini
          <br />
          strativo.
        </h2>
        <p className="auth-split-subhead">
          Acesso restrito a administradores e organizadores de eventos. Use suas credenciais de administrador.
        </p>
      </div>
      <div className="auth-split-left__footer">© {new Date().getFullYear()} Catraca · catraca.io/admin/login</div>
    </div>
  );
}

export function AuthFormInner({ children }: { children: ReactNode }) {
  return <div className="auth-split-form-inner">{children}</div>;
}
