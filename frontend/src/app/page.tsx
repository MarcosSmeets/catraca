"use client";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import Icon from "@/components/ui/Icon";
import styles from "./marketing.module.css";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { formatCurrencyLocale, type Messages } from "@/lib/i18n";

type RelayKind = "ticket" | "price" | "listing" | "qr";

function relaySteps(m: Messages): ReadonlyArray<{ title: string; body: string; kind: RelayKind }> {
  return [
    { title: m.home.stepTicketTitle, body: m.home.stepTicketBody, kind: "ticket" },
    { title: m.home.stepPriceTitle, body: m.home.stepPriceBody, kind: "price" },
    { title: m.home.stepListingTitle, body: m.home.stepListingBody, kind: "listing" },
    { title: m.home.stepQrTitle, body: m.home.stepQrBody, kind: "qr" },
  ];
}

export default function HomePage() {
  const { locale, m } = useTranslations();
  const relay = relaySteps(m);
  return (
    <MainLayout>
      <div className={styles.home}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.floodlights} aria-hidden="true" />
          <div className={styles.heroInner}>
            <div className={styles.relayLabel}><Icon.refresh size={18} /> {m.home.eyebrow}</div>
            <h1 id="home-title" className={styles.heroTitle}>
              <span className={styles.titleLine}>{m.home.titleLine1}</span>
              <span className={styles.titleLine}>{m.home.titleLine2Before}<em>{m.home.titleLine2Emphasis}</em></span>
            </h1>
            <p className={styles.heroCopy}>{m.home.heroCopy}</p>
            <div className={styles.heroActions}>
              <Link href="/revenda" className="btn btn-primary btn-lg">{m.home.findTickets} <Icon.arrow size={17} /></Link>
              <Link href="/tickets" className={`btn btn-outline ${styles.secondaryCta}`}>{m.home.resellMyTicket}</Link>
            </div>
          </div>
        </section>

        <section className={styles.relay} aria-labelledby="relay-title">
          <div className={styles.sectionIntro}><h2 id="relay-title">{m.home.relayTitle}</h2><p>{m.home.relayIntro}</p></div>
          <ol className={styles.relayTrack}>
            {relay.map((step, index) => <li className={styles.relayStep} key={step.kind}>
              <div className={styles.stepHeading}><span>{index + 1}</span><h3>{step.title}</h3></div>
              <p>{step.body}</p><ProductDemo kind={step.kind} />
            </li>)}
          </ol>
        </section>

        <section className={styles.destinations} aria-label={m.home.destinationsLabel}>
          <article className={styles.destination}><Icon.user size={28} /><h2>{m.home.fansTitle}</h2><p>{m.home.fansBody}</p><Link href="/revenda" className="btn btn-primary">{m.home.fansCta} <Icon.arrow size={16} /></Link></article>
          <article className={`${styles.destination} ${styles.destinationOrg}`}><Icon.ticket size={28} /><h2>{m.home.organizersTitle}</h2><p>{m.home.organizersBody}</p><Link href="/para-organizadores" className="btn btn-outline">{m.home.organizersCta} <Icon.arrow size={16} /></Link></article>
        </section>

        <section className={styles.trust} aria-label={m.home.trustLabel}>
          <Trust icon="shield" title={m.home.trustVerifiedTitle} copy={m.home.trustVerifiedBody} />
          <Trust icon="tag" title={m.home.trustPriceTitle} copy={m.home.trustPriceBody} />
          <Trust icon="lock" title={m.home.trustPaymentTitle} copy={m.home.trustPaymentBody} />
          <Trust icon="user" title={m.home.trustSupportTitle} copy={m.home.trustSupportBody} />
        </section>
      </div>
    </MainLayout>
  );
}

function Trust({ icon, title, copy }: { icon: "shield" | "tag" | "lock" | "user"; title: string; copy: string }) {
  const I = Icon[icon];
  return <div className={styles.trustItem}><I size={25} /><div><strong>{title}</strong><p>{copy}</p></div></div>;
}

// Sample figures for the illustrative cards, in cents so they format under the
// reader's locale rather than shipping pt-BR punctuation to every language.
const DEMO_ORIGINAL_CENTS = 12000;
const DEMO_CAP_CENTS = 18000;
const DEMO_RESALE_CENTS = 15000;
const DEMO_FEE_CENTS = 750;
const DEMO_PAYOUT_CENTS = 14250;

function ProductDemo({ kind }: { kind: RelayKind }) {
  const { locale, m } = useTranslations();
  const money = (cents: number) => formatCurrencyLocale(cents, locale);
  if (kind === "price") return <div className={`${styles.productCard} ${styles.priceCard}`} aria-label={m.home.demoPriceAria}><DemoLabel /><strong>{m.home.stepPriceTitle}</strong><dl className={styles.priceList}><div><dt>{m.home.demoOriginalValue}</dt><dd>{money(DEMO_ORIGINAL_CENTS)}</dd></div><div><dt>{m.home.demoCap}</dt><dd>{money(DEMO_CAP_CENTS)}</dd></div><div className={styles.resalePrice}><dt>{m.home.demoResalePrice}</dt><dd>{money(DEMO_RESALE_CENTS)}</dd></div><div><dt>{m.home.demoFee}</dt><dd>− {money(DEMO_FEE_CENTS)}</dd></div><div className={styles.priceResult}><dt>{m.home.demoYouGet}</dt><dd>{money(DEMO_PAYOUT_CENTS)}</dd></div></dl></div>;
  if (kind === "listing") return <div className={`${styles.productCard} ${styles.listingCard}`} aria-label={m.home.demoListingAria}><div className={styles.cardTop}><DemoLabel /><span className="badge badge-magenta-soft"><Icon.shield size={11} /> {m.home.demoVerified}</span></div><div className={styles.ticketName}><Icon.ticket size={22} /><strong>{m.home.demoTicketName}</strong></div><dl><div><dt>{m.home.demoPlace}</dt><dd>{m.home.demoPlaceValue}</dd></div><div><dt>{m.common.price}</dt><dd>{money(DEMO_RESALE_CENTS)}</dd></div></dl><div className={styles.mockAction}>{m.home.demoSeeTicket}</div></div>;
  if (kind === "qr") return <div className={`${styles.productCard} ${styles.qrCard}`} aria-label={m.home.demoQrAria}><div className={styles.qrDetails}><DemoLabel /><span className="badge badge-success"><Icon.check size={11} /> {m.home.demoNewTicket}</span><strong>{m.home.demoNewHolder}</strong><dl><div><dt>{m.common.status}</dt><dd>{m.home.demoStatusValid}</dd></div><div><dt>{m.home.demoPreviousQr}</dt><dd>{m.home.demoCancelled}</dd></div></dl></div><div className={styles.qrDemo}><Icon.qr size={58} stroke={1.25} /><span>{m.home.demoQrCaption}</span></div></div>;
  return <div className={`${styles.productCard} ${styles.ticketCard}`} aria-label={m.home.demoTicketAria}><div className={styles.cardTop}><DemoLabel /><span className="badge badge-success"><Icon.check size={11} /> {m.home.demoAvailable}</span></div><div className={styles.ticketName}><Icon.ticket size={22} /><strong>{m.home.demoTicketName}</strong></div><dl><div><dt>{m.tickets.section}</dt><dd>{m.home.demoSectionValue}</dd></div><div><dt>{m.tickets.seat}</dt><dd>{m.home.demoSeatValue}</dd></div><div><dt>{m.tickets.holder}</dt><dd>{m.home.demoHolderValue}</dd></div><div><dt>{m.tickets.order}</dt><dd>#CAT-2408</dd></div></dl></div>;
}

function DemoLabel() {
  const { locale, m } = useTranslations();
  return <span className={styles.demoLabel}>{m.home.demoLabel}</span>;
}
