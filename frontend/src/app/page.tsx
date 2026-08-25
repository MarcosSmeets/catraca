"use client";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import Icon from "@/components/ui/Icon";
import styles from "./marketing.module.css";
import { useTranslations } from "@/components/i18n/LocaleProvider";

const relay = [
  { title: "Escolha seu ingresso", body: "Na sua carteira, você seleciona um ingresso emitido pela Catraca.", kind: "ticket" },
  { title: "Defina o preço", body: "Você vê o valor original, o limite permitido e quanto vai receber.", kind: "price" },
  { title: "Anúncio verificado", body: "A oferta entra no marketplace já vinculada ao ingresso verdadeiro.", kind: "listing" },
  { title: "Novo ingresso. Novo QR.", body: "Depois da venda, o comprador recebe outro ingresso e o QR anterior perde a validade.", kind: "qr" },
] as const;

export default function HomePage() {
  const { locale } = useTranslations(); const en = locale === "en";
  return (
    <MainLayout>
      <div className={styles.home}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.floodlights} aria-hidden="true" />
          <div className={styles.heroInner}>
            <div className={styles.relayLabel}><Icon.refresh size={18} /> {en ? "The Catraca handoff" : "O revezamento da Catraca"}</div>
            <h1 id="home-title" className={styles.heroTitle}><span className={styles.titleLine}>{en ? "Your ticket changes hands." : "Seu ingresso troca de mão."}</span><span className={styles.titleLine}>{en ? <>Its security <em>does not.</em></> : <>A segurança <em>não.</em></>}</span></h1>
            <p className={styles.heroCopy}>{en ? "Safe resale for sports tickets issued by Catraca — from listing to a brand-new QR code." : "A revenda segura de ingressos esportivos emitidos pela Catraca — do anúncio ao novo QR."}</p>
            <div className={styles.heroActions}>
              <Link href="/revenda" className="btn btn-primary btn-lg">{en ? "Find tickets" : "Encontrar ingressos"} <Icon.arrow size={17} /></Link>
              <Link href="/tickets" className={`btn btn-outline ${styles.secondaryCta}`}>{en ? "Resell my ticket" : "Revender meu ingresso"}</Link>
            </div>
          </div>
        </section>

        <section className={styles.relay} aria-labelledby="relay-title">
          <div className={styles.sectionIntro}><h2 id="relay-title">{en ? "From your wallet to another fan" : "Da sua carteira para outro torcedor"}</h2><p>{en ? "A visible path with transparent pricing and a verified ticket at every step." : "Um caminho visível, com preço transparente e ingresso verificado em cada etapa."}</p></div>
          <ol className={styles.relayTrack}>
            {relay.map((step, index) => <li className={styles.relayStep} key={step.title}>
              <div className={styles.stepHeading}><span>{index + 1}</span><h3>{step.title}</h3></div>
              <p>{step.body}</p><ProductDemo kind={step.kind} />
            </li>)}
          </ol>
        </section>

        <section className={styles.destinations} aria-label="Escolha seu caminho">
          <article className={styles.destination}><Icon.user size={28} /><h2>Para quem vive o jogo</h2><p>Compre de outros torcedores ou recupere parte do valor quando seus planos mudarem.</p><Link href="/revenda" className="btn btn-primary">Ver ingressos à venda <Icon.arrow size={16} /></Link></article>
          <article className={`${styles.destination} ${styles.destinationOrg}`}><Icon.ticket size={28} /><h2>Para quem faz o jogo acontecer</h2><p>Venda ingressos online, gerencie sua operação e ofereça revenda segura sem mensalidade ou setup.</p><Link href="/para-organizadores" className="btn btn-outline">Vender com a Catraca <Icon.arrow size={16} /></Link></article>
        </section>

        <section className={styles.trust} aria-label="Compromissos da Catraca">
          <Trust icon="shield" title={en?"Verified ticket":"Ingresso verificado"} copy={en?"Only Catraca-issued tickets can be resold.":"Só ingressos emitidos pela Catraca entram na revenda."} />
          <Trust icon="tag" title="Preço protegido" copy="O limite de revenda ajuda a proteger quem compra." />
          <Trust icon="lock" title="Pagamento seguro" copy="A Catraca processa a compra e registra o repasse." />
          <Trust icon="user" title={en?"24/7 human support":"Suporte humano 24/7"} copy={en?"Real people are ready to help whenever you need.":"Tem gente pronta para ajudar quando você precisar."} />
        </section>
      </div>
    </MainLayout>
  );
}

function Trust({ icon, title, copy }: { icon: "shield" | "tag" | "lock" | "user"; title: string; copy: string }) { const I = Icon[icon]; return <div className={styles.trustItem}><I size={25} /><div><strong>{title}</strong><p>{copy}</p></div></div>; }

function ProductDemo({ kind }: { kind: (typeof relay)[number]["kind"] }) {
  if (kind === "price") return <div className={`${styles.productCard} ${styles.priceCard}`} aria-label="Exemplo ilustrativo de preço transparente"><DemoLabel /><strong>Defina o preço</strong><dl className={styles.priceList}><div><dt>Valor original</dt><dd>R$ 120,00</dd></div><div><dt>Teto permitido</dt><dd>R$ 180,00</dd></div><div className={styles.resalePrice}><dt>Preço de revenda</dt><dd>R$ 150,00</dd></div><div><dt>Taxa Catraca (5%)</dt><dd>− R$ 7,50</dd></div><div className={styles.priceResult}><dt>Você recebe</dt><dd>R$ 142,50</dd></div></dl></div>;
  if (kind === "listing") return <div className={`${styles.productCard} ${styles.listingCard}`} aria-label="Exemplo ilustrativo de anúncio verificado"><div className={styles.cardTop}><DemoLabel /><span className="badge badge-magenta-soft"><Icon.shield size={11} /> Verificado</span></div><div className={styles.ticketName}><Icon.ticket size={22}/><strong>Ingresso Catraca</strong></div><dl><div><dt>Lugar</dt><dd>Setor Leste · A12</dd></div><div><dt>Preço</dt><dd>R$ 150,00</dd></div></dl><div className={styles.mockAction}>Ver ingresso</div></div>;
  if (kind === "qr") return <div className={`${styles.productCard} ${styles.qrCard}`} aria-label="Exemplo ilustrativo de novo ingresso com QR demonstrativo"><div className={styles.qrDetails}><DemoLabel /><span className="badge badge-success"><Icon.check size={11} /> Novo ingresso</span><strong>Novo titular</strong><dl><div><dt>Status</dt><dd>Válido</dd></div><div><dt>QR anterior</dt><dd>Cancelado</dd></div></dl></div><div className={styles.qrDemo}><Icon.qr size={58} stroke={1.25} /><span>QR demonstrativo</span></div></div>;
  return <div className={`${styles.productCard} ${styles.ticketCard}`} aria-label="Exemplo ilustrativo de ingresso Catraca"><div className={styles.cardTop}><DemoLabel /><span className="badge badge-success"><Icon.check size={11} /> Disponível</span></div><div className={styles.ticketName}><Icon.ticket size={22}/><strong>Ingresso Catraca</strong></div><dl><div><dt>Setor</dt><dd>Leste</dd></div><div><dt>Assento</dt><dd>A12</dd></div><div><dt>Titular</dt><dd>Você</dd></div><div><dt>Pedido</dt><dd>#CAT-2408</dd></div></dl></div>;
}

function DemoLabel() { return <span className={styles.demoLabel}>Exemplo ilustrativo</span>; }
