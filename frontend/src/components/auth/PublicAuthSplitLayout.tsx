"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import LogoLockup from "@/components/brand/LogoLockup";
import LogoMark from "@/components/brand/LogoMark";
import { useTranslations } from "@/components/i18n/LocaleProvider";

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
  const { m } = useTranslations();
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
          {m.auth.loginBrandLine1}
          <br />
          {m.auth.loginBrandLine2}
        </h2>
        <p className="auth-split-subhead">
          {m.auth.loginBrandBody}
        </p>
      </div>
      <div className="auth-split-left__footer">© {new Date().getFullYear()} Catraca</div>
    </div>
  );
}

/** Signup marketing column — dark panel (aligned with RDSignup). */
export function AuthBrandingSignup() {
  const { m } = useTranslations();
  return (
    <div className="auth-split-left auth-split-left--dark">
      <div className="auth-split-left__relative" style={{ marginBottom: 28 }}>
        <Link href="/" style={{ textDecoration: "none" }}>
          <LogoLockup height={26} color="var(--fg-0)" accent="var(--brand-magenta)" />
        </Link>
      </div>
      <div className="t-eyebrow" style={{ marginBottom: 12 }}>
        {m.auth.signupBrandEyebrow}
      </div>
      <h2 className="auth-split-headline auth-split-headline--dark">
        {m.auth.signupBrandLine1}
        <br />
        {m.auth.signupBrandLine2}
        <br />
        <span style={{ color: "var(--brand-magenta)" }}>{m.auth.signupBrandLine3}</span>.
      </h2>
      <p className="auth-split-subhead auth-split-subhead--dark">
        {m.auth.signupBrandBody}
      </p>
    </div>
  );
}

/** Admin login marketing column — light gradient, "PAINEL ADMINISTRATIVO". */
export function AuthBrandingAdminLogin() {
  const { m } = useTranslations();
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
          {m.auth.adminBrandLine1}
          <br />
          {m.auth.adminBrandLine2}
          <br />
          {m.auth.adminBrandLine3}
        </h2>
        <p className="auth-split-subhead">
          {m.auth.adminBrandBody}
        </p>
      </div>
      <div className="auth-split-left__footer">© {new Date().getFullYear()} Catraca · catraca.io/admin/login</div>
    </div>
  );
}

/** Organizer signup marketing column — dark panel, organization-facing copy. */
export function AuthBrandingOrganizerSignup() {
  const { m } = useTranslations();
  return (
    <div className="auth-split-left auth-split-left--dark">
      <div className="auth-split-left__relative" style={{ marginBottom: 28 }}>
        <Link href="/" style={{ textDecoration: "none" }}>
          <LogoLockup height={26} color="var(--fg-0)" accent="var(--brand-magenta)" />
        </Link>
      </div>
      <div className="t-eyebrow" style={{ marginBottom: 12 }}>
        {m.organizers.signupBrandEyebrow}
      </div>
      <h2 className="auth-split-headline auth-split-headline--dark">
        {m.organizers.signupBrandLine1}
        <br />
        {m.organizers.signupBrandLine2}
        <br />
        <span style={{ color: "var(--brand-magenta)" }}>{m.organizers.signupBrandLine3}</span>.
      </h2>
      <p className="auth-split-subhead auth-split-subhead--dark">
        {m.organizers.signupBrandBody}
      </p>
    </div>
  );
}

export function AuthFormInner({ children }: { children: ReactNode }) {
  return <div className="auth-split-form-inner">{children}</div>;
}
