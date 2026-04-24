"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/features/MainLayout";
import Icon from "@/components/ui/Icon";
import { SeatMapSkeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatDate } from "@/lib/mock-data";
import { useResaleListingsMarketplace } from "@/lib/resale-api";

export default function RevendaMarketplacePage() {
  const router = useRouter();
  const { data: listings, isLoading, isError } = useResaleListingsMarketplace();

  return (
    <MainLayout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 32px 96px" }}>
        <div className="t-eyebrow">Entre torcedores</div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 64px)",
            textTransform: "uppercase",
            margin: "10px 0 12px",
            letterSpacing: "0.02em",
            fontWeight: 500,
            lineHeight: 0.95,
          }}
        >
          Revenda
        </h1>
        <p
          style={{
            color: "var(--fg-1)",
            fontSize: 15,
            maxWidth: 560,
            margin: "0 0 40px",
            lineHeight: 1.5,
          }}
        >
          Ingressos anunciados por titulares. O pagamento é feito pela Catraca
          (Stripe); o repasse ao vendedor é tratado pela plataforma.
        </p>

        {isLoading && <SeatMapSkeleton />}

        {isError && (
          <div
            style={{
              padding: 32,
              textAlign: "center",
              background: "var(--bg-1)",
              borderRadius: 14,
              border: "1px dashed var(--line)",
              color: "var(--fg-2)",
            }}
          >
            Não foi possível carregar os anúncios. Tente de novo.
          </div>
        )}

        {!isLoading && !isError && listings && listings.length === 0 && (
          <div
            style={{
              padding: 64,
              textAlign: "center",
              background: "var(--bg-1)",
              borderRadius: 14,
              border: "1px dashed var(--line)",
              color: "var(--fg-2)",
            }}
          >
            <Icon.ticket
              size={40}
              style={{
                margin: "0 auto 16px",
                color: "var(--fg-3)",
                display: "block",
              }}
            />
            Nenhum ingresso em revenda no momento.
          </div>
        )}

        {!isLoading && listings && listings.length > 0 && (
          <div style={{ display: "grid", gap: 14 }}>
            {listings.map((l) => (
              <div
                key={l.id}
                className="card"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 24,
                  alignItems: "center",
                  padding: "20px 24px",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 22,
                      textTransform: "uppercase",
                      letterSpacing: "0.02em",
                      lineHeight: 1.1,
                    }}
                  >
                    {l.homeTeam}{" "}
                    <span style={{ color: "var(--fg-2)", fontSize: 14 }}>vs</span>{" "}
                    {l.awayTeam}
                  </div>
                  <div
                    style={{
                      color: "var(--fg-1)",
                      fontSize: 13,
                      marginTop: 6,
                      display: "flex",
                      gap: 12,
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Icon.calendar size={13} stroke={1.6} />
                      {formatDate(l.eventStartsAt)}
                    </span>
                    {l.section && (
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: 12,
                          color: "var(--fg-2)",
                        }}
                      >
                        {l.section}
                        {l.row && ` · Fileira ${l.row}`}
                        {l.number && ` · Assento ${l.number}`}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/e/${encodeURIComponent(l.organizationSlug)}/events/${encodeURIComponent(l.eventId)}`}
                    style={{
                      color: "var(--brand-magenta)",
                      fontSize: 12,
                      marginTop: 10,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      textDecoration: "none",
                    }}
                  >
                    Ver evento <Icon.chevron size={12} />
                  </Link>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 10,
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: 26,
                      color: "var(--brand-magenta)",
                      letterSpacing: "0.02em",
                    }}
                  >
                    {formatCurrency(l.priceCents)}
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      router.push(`/checkout/resale/${encodeURIComponent(l.id)}`)
                    }
                  >
                    Comprar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
