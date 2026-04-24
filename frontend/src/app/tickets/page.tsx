"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { TicketQr } from "@/components/features/tickets/TicketQr";
import MainLayout from "@/components/features/MainLayout";
import SportBadge from "@/components/features/SportBadge";
import Icon from "@/components/ui/Icon";
import Pagination from "@/components/ui/Pagination";
import { TicketSkeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatDate, type Ticket } from "@/lib/mock-data";
import { useTickets, useTicketsPage } from "@/lib/tickets-api";
import { SPORTS, getSportKey } from "@/lib/sports";

const HISTORY_PAGE_SIZE = 10;

function effectiveStatus(ticket: Ticket): string {
  if (
    ticket.status === "VALID" &&
    ticket.event?.startsAt &&
    new Date(ticket.event.startsAt) < new Date()
  ) {
    return "EXPIRED";
  }
  return ticket.status;
}

function TicketsPaidToast() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const handled = useRef(false);

  useEffect(() => {
    if (searchParams.get("paid") !== "1" || handled.current) return;
    handled.current = true;
    toast.success("Compra confirmada.");
    router.replace("/tickets", { scroll: false });
  }, [searchParams, router]);

  return null;
}

export default function TicketsPage() {
  const { data: tickets = [], isLoading } = useTickets();
  const upcoming = tickets.filter((t) => effectiveStatus(t) === "VALID");

  const [pastPage, setPastPage] = useState(1);
  const { data: pastData, isLoading: pastLoading } = useTicketsPage(
    "past",
    pastPage,
    HISTORY_PAGE_SIZE,
  );
  const past = pastData?.tickets ?? [];
  const pastTotal = pastData?.total ?? 0;

  return (
    <MainLayout>
      <Suspense fallback={null}>
        <TicketsPaidToast />
      </Suspense>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 32px 96px" }}>
        <div className="t-eyebrow">Sua conta</div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(40px, 6vw, 64px)",
            textTransform: "uppercase",
            margin: "10px 0 40px",
            letterSpacing: "0.02em",
            fontWeight: 500,
            lineHeight: 0.95,
          }}
        >
          Meus ingressos
        </h1>

        <div style={{ display: "grid", gap: 36 }}>
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 16 }}>
              Próximos eventos
            </div>
            {isLoading ? (
              <div style={{ display: "grid", gap: 14 }}>
                {Array.from({ length: 2 }).map((_, i) => (
                  <TicketSkeleton key={i} />
                ))}
              </div>
            ) : upcoming.length === 0 ? (
              <div
                style={{
                  padding: 40,
                  textAlign: "center",
                  background: "var(--bg-1)",
                  borderRadius: 14,
                  border: "1px dashed var(--line)",
                  color: "var(--fg-2)",
                }}
              >
                Nenhum ingresso válido no momento.
              </div>
            ) : (
              <div style={{ display: "grid", gap: 14 }}>
                {upcoming.map((t) => (
                  <TicketRow key={t.id} ticket={t} featured />
                ))}
              </div>
            )}
          </div>

          {pastTotal > 0 && (
            <div>
              <div className="t-eyebrow" style={{ marginBottom: 16 }}>
                Histórico
              </div>
              {pastLoading ? (
                <div style={{ display: "grid", gap: 14 }}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <TicketSkeleton key={i} />
                  ))}
                </div>
              ) : (
                <div style={{ display: "grid", gap: 14 }}>
                  {past.map((t) => (
                    <TicketRow key={t.id} ticket={t} />
                  ))}
                </div>
              )}
              <Pagination
                page={pastPage}
                total={pastTotal}
                limit={HISTORY_PAGE_SIZE}
                onPageChange={(p) => {
                  setPastPage(p);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}

          {!isLoading && !pastLoading && tickets.length === 0 && pastTotal === 0 && (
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
              Você ainda não tem ingressos.
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

function TicketRow({ ticket, featured }: { ticket: Ticket; featured?: boolean }) {
  const ev = ticket.event;
  const seat = ticket.seat;
  const sportKey = getSportKey(ev?.sport) ?? "futebol";
  const meta = SPORTS[sportKey];
  const SportIcon = Icon[meta.icon];
  const effStatus = effectiveStatus(ticket);
  const isValid = effStatus === "VALID";

  return (
    <Link
      href={`/tickets/${ticket.id}`}
      style={{
        display: "grid",
        gridTemplateColumns: "180px 1fr 140px",
        background: "var(--bg-2)",
        border: `1px solid ${featured ? "var(--brand-magenta-border)" : "var(--line)"}`,
        borderRadius: "var(--r-4)",
        overflow: "hidden",
        transition: "transform .15s var(--ease), border-color .15s",
        position: "relative",
        textDecoration: "none",
        color: "inherit",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "";
      }}
    >
      <div
        style={{
          position: "relative",
          aspectRatio: "4/3",
          background: `linear-gradient(135deg, ${meta.soft}, var(--bg-1))`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(135deg, ${meta.color}24 0 2px, transparent 2px 14px)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            color: meta.color,
            opacity: 0.28,
          }}
        >
          <SportIcon size={80} stroke={1.3} />
        </div>
        {ev?.league && (
          <div style={{ position: "absolute", bottom: 8, left: 8 }}>
            <span className="badge badge-magenta-soft">{ev.league}</span>
          </div>
        )}
      </div>
      <div
        style={{
          padding: "18px 22px",
          borderLeft: "1px solid var(--line)",
          minWidth: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            marginBottom: 10,
            flexWrap: "wrap",
          }}
        >
          {isValid && (
            <span className="badge badge-success">
              <Icon.check size={11} /> Válido
            </span>
          )}
          {effStatus === "USED" && <span className="badge">Utilizado</span>}
          {effStatus === "EXPIRED" && <span className="badge">Expirado</span>}
          {effStatus === "CANCELLED" && <span className="badge badge-danger">Cancelado</span>}
          {ev?.sport && <SportBadge sport={ev.sport} />}
        </div>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 22,
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            lineHeight: 1.1,
          }}
        >
          {ev ? (
            <>
              {ev.homeTeam}{" "}
              <span style={{ color: "var(--fg-2)", fontSize: 14 }}>vs</span>{" "}
              {ev.awayTeam}
            </>
          ) : (
            <span style={{ color: "var(--fg-2)" }}>Evento</span>
          )}
        </div>
        {ev && (
          <div style={{ color: "var(--fg-1)", fontSize: 13, marginTop: 6 }}>
            {formatDate(ev.startsAt)} · {ev.venueName}, {ev.venueCity}
          </div>
        )}
        {seat && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, auto)",
              gap: 28,
              marginTop: 14,
              fontSize: 12,
            }}
          >
            <div>
              <div className="t-eyebrow" style={{ fontSize: 10 }}>
                Setor
              </div>
              <div style={{ marginTop: 2, fontWeight: 600 }}>{seat.section}</div>
            </div>
            <div>
              <div className="t-eyebrow" style={{ fontSize: 10 }}>
                Fileira
              </div>
              <div style={{ marginTop: 2, fontWeight: 600 }}>{seat.row}</div>
            </div>
            <div>
              <div className="t-eyebrow" style={{ fontSize: 10 }}>
                Assento
              </div>
              <div style={{ marginTop: 2, fontWeight: 600 }}>{seat.number}</div>
            </div>
            <div>
              <div className="t-eyebrow" style={{ fontSize: 10 }}>
                Valor
              </div>
              <div
                style={{
                  marginTop: 2,
                  fontWeight: 600,
                  fontFamily: "var(--font-mono)",
                }}
              >
                {formatCurrency(seat.priceCents)}
              </div>
            </div>
          </div>
        )}
      </div>
      <div
        style={{
          borderLeft: "1px dashed var(--line)",
          display: "grid",
          placeItems: "center",
          padding: 18,
          background: "var(--bg-1)",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 72,
              height: 72,
              margin: "0 auto",
              borderRadius: 8,
              background: isValid ? "#fff" : "var(--bg-3)",
              opacity: isValid ? 1 : 0.4,
              display: "grid",
              placeItems: "center",
            }}
          >
            {isValid && ticket.qrCode ? (
              <TicketQr value={ticket.qrCode} size={60} />
            ) : (
              <Icon.qr size={40} stroke={1.4} />
            )}
          </div>
          <div
            style={{
              fontSize: 9,
              color: "var(--fg-2)",
              marginTop: 8,
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Apresente na entrada
          </div>
          <div
            style={{
              fontSize: 11,
              color: "var(--brand-magenta)",
              marginTop: 2,
              fontWeight: 600,
            }}
          >
            Ver detalhe
          </div>
        </div>
      </div>
    </Link>
  );
}
