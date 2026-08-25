"use client";

import { useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import Icon from "@/components/ui/Icon";
import { apiFetch, ApiError } from "@/lib/api";
import styles from "./organizers.module.css";
import { useTranslations } from "@/components/i18n/LocaleProvider";

const capabilities = [
  ["ticket", "Venda online", "Publique eventos, setores e lotes em um só lugar."],
  ["map", "Operação visível", "Acompanhe vendas, ocupação e repasses pelo painel."],
  ["qr", "Entrada organizada", "Valide ingressos e acompanhe a portaria em tempo real."],
  ["refresh", "Revenda integrada", "Dê ao torcedor um caminho seguro quando os planos mudarem."],
] as const;

export default function ParaOrganizadoresPage() {
  const { locale } = useTranslations(); const en = locale === "en";
  const [form, setForm] = useState({ name: "", email: "", org: "", phone: "", notes: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setStatus("loading"); setError("");
    try { await apiFetch<void>("/leads/organizer", { method: "POST", body: JSON.stringify({ name: form.name, email: form.email, organization: form.org, phone: form.phone, description: form.notes }) }); setStatus("success"); }
    catch (err) { setError(err instanceof ApiError ? err.message : en ? "We couldn't send this right now. Review your details and try again." : "Não foi possível enviar agora. Revise os dados e tente novamente."); setStatus("error"); }
  }

  return <MainLayout><div className={styles.page}>
    <section className={styles.hero} aria-labelledby="org-title">
      <div><h1 id="org-title"><span className={styles.orgTitleLine}>{en?"Your fans are ready.":"Sua torcida já está pronta."}</span><span className={styles.orgTitleLine}>{en?"Your box office can be too.":"Sua bilheteria também pode estar."}</span></h1><p>{en?"Catraca brings sales, digital tickets, secure resale, and access operations together for sports organizations of every size.":"A Catraca reúne venda, ingresso digital, revenda segura e operação de acesso para organizações esportivas de todos os tamanhos."}</p><div className={styles.offer}><Icon.check size={18} /><strong>{en?"No monthly fee. No setup fee.":"Sem mensalidade. Sem setup."}</strong><span>{en?"Assisted onboarding to publish your first event.":"Onboarding assistido para colocar o primeiro evento no ar."}</span></div><a href="#contato" className="btn btn-primary btn-lg">{en?"Sell with Catraca":"Quero vender com a Catraca"} <Icon.arrow size={17} /></a></div>
      <div className={styles.console} aria-label="Demonstração ilustrativa do painel da Catraca"><div className={styles.consoleTop}><span>Painel do evento</span><span className="badge badge-success">Ao vivo</span></div><div className={styles.consoleValue}><small>Vendas e ocupação</small><strong>Visíveis em tempo real</strong></div><div className={styles.consoleBars}><i /><i /><i /><i /><i /><i /><i /></div><dl><div><dt>Ingressos</dt><dd>Emitidos pela Catraca</dd></div><div><dt>Portaria</dt><dd>Scanner integrado</dd></div><div><dt>Revenda</dt><dd>Verificada</dd></div></dl><span className={styles.demoLabel}>Demonstração do produto</span></div>
    </section>

    <section className={styles.capabilities} aria-labelledby="control-title"><div className={styles.sectionTitle}><h2 id="control-title">Controle do anúncio à catraca</h2><p>As ferramentas essenciais ficam conectadas para sua equipe operar e seu público comprar com confiança.</p></div><div className={styles.capabilityList}>{capabilities.map(([icon,title,copy])=>{const I=Icon[icon as keyof typeof Icon];return <article key={title}><I size={24}/><div><h3>{title}</h3><p>{copy}</p></div></article>})}</div></section>

    <section className={styles.steps} aria-labelledby="start-title"><h2 id="start-title">Seu primeiro evento em três passos</h2><ol><li><span>1</span><div><strong>Conte sobre sua organização</strong><p>Entendemos o evento, o local e sua operação.</p></div></li><li><span>2</span><div><strong>Configure com nosso time</strong><p>Setores, lotes e acessos são preparados com você.</p></div></li><li><span>3</span><div><strong>Abra as vendas</strong><p>Seu evento entra no ar com suporte humano 24/7.</p></div></li></ol></section>

    <section id="contato" className={styles.contact} aria-labelledby="contact-title"><div><h2 id="contact-title">{en?"Ready to put your event on the map?":"Vamos colocar seu evento no mapa?"}</h2><p>{en?"Tell us about your operation. Our team will continue the conversation and help prepare your launch.":"Conte um pouco sobre sua operação. Nossa equipe continua a conversa e ajuda a preparar a estreia."}</p><div className={styles.feeNote}><strong>{en?"No fixed cost":"Sem custo fixo"}</strong><span>{en?"Catraca charges buyers an 8% service fee on primary sales.":"A Catraca cobra 8% de taxa de serviço do comprador nas vendas primárias."}</span></div><Link href="/ajuda" className={styles.helpLink}>{en?"Questions? Visit the help center":"Dúvidas? Conheça a central de ajuda"} <Icon.arrow size={14}/></Link></div>
      {status === "success" ? <div className={styles.success} role="status"><Icon.check size={40}/><h3>Contato recebido</h3><p>Obrigado pelo interesse. A equipe da Catraca vai continuar a conversa pelos dados informados.</p><button className="btn btn-outline" onClick={()=>setStatus("idle")}>Enviar outro contato</button></div> :
      <form className={styles.form} onSubmit={handleSubmit} aria-busy={status === "loading"}><h3>Vender pela Catraca</h3><div className={styles.formGrid}><Field id="org-name" label="Seu nome" value={form.name} onChange={v=>setForm(p=>({...p,name:v}))}/><Field id="org-email" label="E-mail" type="email" value={form.email} onChange={v=>setForm(p=>({...p,email:v}))}/><Field id="org-company" label="Clube ou organização" value={form.org} onChange={v=>setForm(p=>({...p,org:v}))}/><Field id="org-phone" label="Telefone" type="tel" value={form.phone} onChange={v=>setForm(p=>({...p,phone:v}))}/></div><label htmlFor="org-notes" className="field-label">Sobre seu evento</label><textarea id="org-notes" className="input" rows={4} value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} placeholder="Esporte, cidade e o que você precisa organizar" />{status === "error" && <div className={styles.error} role="alert"><Icon.shield size={17}/><span>{error}</span></div>}<button type="submit" className="btn btn-primary btn-lg" disabled={status === "loading"}>{status === "loading" ? "Enviando…" : "Quero falar com a Catraca"}{status !== "loading" && <Icon.arrow size={16}/>}</button></form>}
    </section>
  </div></MainLayout>;
}

function Field({id,label,type="text",value,onChange}:{id:string;label:string;type?:string;value:string;onChange:(value:string)=>void}) { return <div><label htmlFor={id} className="field-label">{label}</label><input id={id} type={type} className="input" required value={value} onChange={e=>onChange(e.target.value)} autoComplete={type==="email"?"email":type==="tel"?"tel":"name"}/></div>; }
