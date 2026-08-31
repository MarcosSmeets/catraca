"use client";

import { useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import Icon from "@/components/ui/Icon";
import { apiFetch } from "@/lib/api";
import { resolveApiError } from "@/lib/api-error";
import styles from "./organizers.module.css";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import type { Messages } from "@/lib/i18n";

function capabilities(m: Messages) {
  return [
    ["ticket", m.organizers.capSalesTitle, m.organizers.capSalesBody],
    ["map", m.organizers.capOpsTitle, m.organizers.capOpsBody],
    ["qr", m.organizers.capGateTitle, m.organizers.capGateBody],
    ["refresh", m.organizers.capResaleTitle, m.organizers.capResaleBody],
  ] as const;
}

export default function ParaOrganizadoresPage() {
  const { m } = useTranslations();
  const [form, setForm] = useState({ name: "", email: "", org: "", phone: "", notes: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      await apiFetch<void>("/leads/organizer", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          organization: form.org,
          phone: form.phone,
          description: form.notes,
        }),
      });
      setStatus("success");
    } catch (err) {
      setError(resolveApiError(err, m));
      setStatus("error");
    }
  }

  return <MainLayout><div className={styles.page}>
    <section className={styles.hero} aria-labelledby="org-title">
      <div><h1 id="org-title"><span className={styles.orgTitleLine}>{m.organizers.titleLine1}</span><span className={styles.orgTitleLine}>{m.organizers.titleLine2}</span></h1><p>{m.organizers.intro}</p><div className={styles.offer}><Icon.check size={18} /><strong>{m.organizers.offerStrong}</strong><span>{m.organizers.offerDetail}</span></div><div className={styles.heroCtas}><Link href="/para-organizadores/cadastro" className="btn btn-primary btn-lg">{m.organizers.signupCta} <Icon.arrow size={17} /></Link><a href="#contato" className="btn btn-outline btn-lg">{m.organizers.heroCta}</a></div></div>
      <div className={styles.console} aria-label={m.organizers.consoleAria}><div className={styles.consoleTop}><span>{m.organizers.consoleTitle}</span><span className="badge badge-success">{m.organizers.consoleLive}</span></div><div className={styles.consoleValue}><small>{m.organizers.consoleMetric}</small><strong>{m.organizers.consoleMetricValue}</strong></div><div className={styles.consoleBars}><i /><i /><i /><i /><i /><i /><i /></div><dl><div><dt>{m.organizers.consoleTickets}</dt><dd>{m.organizers.consoleTicketsValue}</dd></div><div><dt>{m.organizers.consoleGate}</dt><dd>{m.organizers.consoleGateValue}</dd></div><div><dt>{m.organizers.consoleResale}</dt><dd>{m.organizers.consoleResaleValue}</dd></div></dl><span className={styles.demoLabel}>{m.organizers.consoleDemoLabel}</span></div>
    </section>

    <section className={styles.capabilities} aria-labelledby="control-title"><div className={styles.sectionTitle}><h2 id="control-title">{m.organizers.capabilitiesTitle}</h2><p>{m.organizers.capabilitiesIntro}</p></div><div className={styles.capabilityList}>{capabilities(m).map(([icon, title, copy]) => { const I = Icon[icon as keyof typeof Icon]; return <article key={title}><I size={24} /><div><h3>{title}</h3><p>{copy}</p></div></article>; })}</div></section>

    <section className={styles.steps} aria-labelledby="start-title"><h2 id="start-title">{m.organizers.stepsTitle}</h2><ol><li><span>1</span><div><strong>{m.organizers.step1Title}</strong><p>{m.organizers.step1Body}</p></div></li><li><span>2</span><div><strong>{m.organizers.step2Title}</strong><p>{m.organizers.step2Body}</p></div></li><li><span>3</span><div><strong>{m.organizers.step3Title}</strong><p>{m.organizers.step3Body}</p></div></li></ol></section>

    <section id="contato" className={styles.contact} aria-labelledby="contact-title"><div><h2 id="contact-title">{m.organizers.contactTitle}</h2><p>{m.organizers.contactIntro}</p><div className={styles.feeNote}><strong>{m.organizers.feeTitle}</strong><span>{m.organizers.feeDetail}</span></div><Link href="/ajuda" className={styles.helpLink}>{m.organizers.helpLink} <Icon.arrow size={14} /></Link></div>
      {status === "success"
        ? <div className={styles.success} role="status"><Icon.check size={40} /><h3>{m.organizers.successTitle}</h3><p>{m.organizers.successBody}</p><button className="btn btn-outline" onClick={() => setStatus("idle")}>{m.organizers.sendAnother}</button></div>
        : <form className={styles.form} onSubmit={handleSubmit} aria-busy={status === "loading"}><h3>{m.organizers.formTitle}</h3><div className={styles.formGrid}><Field id="org-name" label={m.organizers.fieldName} value={form.name} onChange={v => setForm(p => ({ ...p, name: v }))} /><Field id="org-email" label={m.auth.emailLabel} type="email" value={form.email} onChange={v => setForm(p => ({ ...p, email: v }))} /><Field id="org-company" label={m.organizers.fieldOrg} value={form.org} onChange={v => setForm(p => ({ ...p, org: v }))} /><Field id="org-phone" label={m.common.phone} type="tel" value={form.phone} onChange={v => setForm(p => ({ ...p, phone: v }))} /></div><label htmlFor="org-notes" className="field-label">{m.organizers.fieldNotes}</label><textarea id="org-notes" className="input" rows={4} value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder={m.organizers.fieldNotesPlaceholder} />{status === "error" && <div className={styles.error} role="alert"><Icon.shield size={17} /><span>{error}</span></div>}<button type="submit" className="btn btn-primary btn-lg" disabled={status === "loading"}>{status === "loading" ? m.common.sending : m.organizers.submit}{status !== "loading" && <Icon.arrow size={16} />}</button></form>}
    </section>
  </div></MainLayout>;
}

function Field({ id, label, type = "text", value, onChange }: { id: string; label: string; type?: string; value: string; onChange: (value: string) => void }) {
  return <div><label htmlFor={id} className="field-label">{label}</label><input id={id} type={type} className="input" required value={value} onChange={e => onChange(e.target.value)} autoComplete={type === "email" ? "email" : type === "tel" ? "tel" : "name"} /></div>;
}
