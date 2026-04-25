"use client";

import { useMemo, useState } from "react";
import type { Seat, Venue } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/mock-data";

interface StadiumMapProps {
  seats: Seat[];
  venue: Venue;
  sport?: string;
  onSelectionChange: (selected: Seat[]) => void;
  maxSelectable?: number;
}

interface Sector {
  id: string;
  label: string;
  seats: Seat[];
  availableCount: number;
  totalSeats: number;
  minPriceCents: number;
  color: string;
  isPremium: boolean;
}

const PREMIUM_THRESHOLD_CENTS: Record<string, number> = {
  futebol: 15000,
  basquete: 15000,
  volei: 10000,
  futsal: 10000,
  tenis: 12000,
  natacao: 8000,
};

function buildSectors(seats: Seat[], sport?: string): Sector[] {
  const premiumThreshold = PREMIUM_THRESHOLD_CENTS[sport ?? ""] ?? 15000;
  const byName = new Map<string, Seat[]>();
  for (const seat of seats) {
    const arr = byName.get(seat.section);
    if (arr) arr.push(seat);
    else byName.set(seat.section, [seat]);
  }
  const sectors: Sector[] = [];
  for (const [name, seatList] of byName) {
    const available = seatList.filter((s) => s.status === "AVAILABLE");
    const minPrice = Math.min(...seatList.map((s) => s.priceCents));
    const isPremium = minPrice >= premiumThreshold;
    sectors.push({
      id: name,
      label: name,
      seats: seatList,
      availableCount: available.length,
      totalSeats: seatList.length,
      minPriceCents: minPrice,
      isPremium,
      color:
        available.length === 0
          ? "var(--seat-unavailable)"
          : isPremium
            ? "var(--seat-premium)"
            : "var(--seat-available)",
    });
  }
  return sectors;
}

export default function StadiumMap({
  seats,
  sport,
  onSelectionChange,
  maxSelectable = 6,
}: StadiumMapProps) {
  const [selectedSector, setSelectedSector] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const sectors = useMemo(() => buildSectors(seats, sport), [seats, sport]);

  const selectedSectorData = selectedSector
    ? sectors.find((s) => s.id === selectedSector) ?? null
    : null;

  function toggleSeat(seat: Seat) {
    if (seat.status !== "AVAILABLE") return;
    const next = new Set(selectedIds);
    if (next.has(seat.id)) {
      next.delete(seat.id);
    } else {
      if (next.size >= maxSelectable) return;
      next.add(seat.id);
    }
    setSelectedIds(next);
    const selectedSeats = seats.filter((s) => next.has(s.id));
    onSelectionChange(selectedSeats);
  }

  const useFootball = !sport || sport === "futebol";

  return (
    <div>
      {useFootball ? (
        <FootballOverview
          sectors={sectors}
          selectedId={selectedSector}
          onSelect={setSelectedSector}
        />
      ) : (
        <CourtOverview
          sectors={sectors}
          selectedId={selectedSector}
          onSelect={setSelectedSector}
        />
      )}

      {selectedSectorData && (
        <div
          style={{
            marginTop: 20,
            padding: 20,
            background: "var(--bg-3)",
            borderRadius: 14,
            border: "1px solid var(--line-strong)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: 16,
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div>
              <div className="t-eyebrow">Setor selecionado</div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 26,
                  textTransform: "uppercase",
                  letterSpacing: "0.02em",
                  marginTop: 2,
                }}
              >
                {selectedSectorData.label}
              </div>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div className="t-eyebrow">A partir de</div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 26,
                  marginTop: 2,
                }}
              >
                {formatCurrency(selectedSectorData.minPriceCents)}
              </div>
            </div>
          </div>
          <SeatGrid
            sector={selectedSectorData}
            selectedIds={selectedIds}
            onToggle={toggleSeat}
            sport={sport}
          />
        </div>
      )}

      {sectors.length === 0 && (
        <div
          style={{
            padding: 48,
            textAlign: "center",
            color: "var(--fg-2)",
          }}
        >
          Mapa indisponível para este evento.
        </div>
      )}
    </div>
  );
}

/* ---------- FOOTBALL OVERVIEW ---------- */

// Position slots: the first N sectors (by ascending minPrice) are assigned
// here. Prototype reference: screens-2.jsx lines 398–463.
interface SlotBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

const FOOTBALL_SLOTS_BY_COUNT: Record<number, SlotBox[]> = {
  1: [{ top: 18, left: 20, width: 60, height: 60 }],
  2: [
    { top: 8, left: 20, width: 60, height: 30 },
    { top: 62, left: 20, width: 60, height: 30 },
  ],
  3: [
    { top: 8, left: 20, width: 60, height: 24 },
    { top: 68, left: 20, width: 60, height: 24 },
    { top: 36, left: 34, width: 32, height: 28 },
  ],
  4: [
    { top: 8, left: 38, width: 24, height: 18 },
    { top: 72, left: 38, width: 24, height: 18 },
    { top: 30, left: 10, width: 22, height: 32 },
    { top: 30, left: 68, width: 22, height: 32 },
  ],
  5: [
    { top: 8, left: 38, width: 24, height: 18 }, // N
    { top: 72, left: 38, width: 24, height: 18 }, // S
    { top: 30, left: 10, width: 22, height: 32 }, // W premium
    { top: 30, left: 68, width: 22, height: 32 }, // E premium
    { top: 30, left: 34, width: 32, height: 32 }, // center
  ],
};

function pickFootballSlots(count: number): SlotBox[] {
  if (count <= 0) return [];
  if (count >= 5) return FOOTBALL_SLOTS_BY_COUNT[5];
  return FOOTBALL_SLOTS_BY_COUNT[count];
}

function orderedFootballSectors(sectors: Sector[]): Sector[] {
  // For 5: [N cheap, S cheap, W premium, E premium, center mid]
  if (sectors.length <= 5) {
    const sorted = [...sectors].sort((a, b) => a.minPriceCents - b.minPriceCents);
    if (sorted.length < 5) return sorted;
    const [n, s, mid, west, east] = [
      sorted[0],
      sorted[1],
      sorted[2],
      sorted[3],
      sorted[4],
    ];
    return [n, s, west, east, mid];
  }
  // > 5: show the 5 most representative — 2 cheapest, 2 priciest, 1 median
  const sorted = [...sectors].sort((a, b) => a.minPriceCents - b.minPriceCents);
  const n = sorted[0];
  const s = sorted[1];
  const west = sorted[sorted.length - 2];
  const east = sorted[sorted.length - 1];
  const mid = sorted[Math.floor(sorted.length / 2)];
  return [n, s, west, east, mid];
}

function FootballOverview({
  sectors,
  selectedId,
  onSelect,
}: {
  sectors: Sector[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const shown = orderedFootballSectors(sectors);
  const slots = pickFootballSlots(shown.length);

  return (
    <div
      style={{
        position: "relative",
        aspectRatio: "3/2",
        background: "var(--bg-0)",
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid var(--line)",
      }}
    >
      {/* Field */}
      <div
        style={{
          position: "absolute",
          top: "30%",
          left: "32%",
          width: "36%",
          height: "32%",
          background: "oklch(0.45 0.12 145)",
          borderRadius: 4,
          border: "2px solid oklch(0.65 0.08 145)",
          display: "grid",
          placeItems: "center",
          boxShadow: "inset 0 0 40px oklch(0 0 0 / 0.5)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            bottom: 0,
            width: 1,
            background: "oklch(0.65 0.08 145)",
          }}
        />
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: "1.5px solid oklch(0.65 0.08 145)",
          }}
        />
      </div>
      {shown.map((sec, idx) => {
        const slot = slots[idx];
        const isSel = selectedId === sec.id;
        const soldOut = sec.availableCount === 0;
        return (
          <button
            key={sec.id}
            type="button"
            disabled={soldOut}
            onClick={() => onSelect(sec.id)}
            style={{
              position: "absolute",
              top: `${slot.top}%`,
              left: `${slot.left}%`,
              width: `${slot.width}%`,
              height: `${slot.height}%`,
              background: soldOut
                ? "var(--seat-unavailable)"
                : isSel
                  ? "var(--brand-magenta)"
                  : sec.color,
              borderRadius: 6,
              cursor: soldOut ? "not-allowed" : "pointer",
              display: "grid",
              placeItems: "center",
              transition: "all .2s",
              opacity: soldOut ? 0.5 : 1,
              boxShadow: isSel
                ? "0 0 0 2px oklch(1 0 0 / 0.4), 0 8px 20px oklch(0.64 0.22 5 / 0.4)"
                : "inset 0 -3px 0 oklch(0 0 0 / 0.2)",
              border: "none",
              padding: 6,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 14,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  color: "oklch(0.15 0 0)",
                  fontWeight: 600,
                }}
              >
                {sec.label}
              </div>
              <div
                style={{
                  display: "inline-block",
                  marginTop: 4,
                  padding: "2px 8px",
                  background: "oklch(0.15 0 0)",
                  borderRadius: 10,
                  color: "white",
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                }}
              >
                {formatCurrency(sec.minPriceCents)}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- COURT OVERVIEW (basket / vôlei / futsal) ---------- */

// Reference: screens-2.jsx lines 465–535. Polygons in viewBox 0..100.
interface CourtSlot {
  points: string;
}

const COURT_SLOTS: CourtSlot[] = [
  { points: "20,80 80,80 80,95 20,95" }, // bottom
  { points: "20,5 80,5 80,20 20,20" }, // top
  { points: "80,20 95,20 95,80 80,80" }, // right premium
  { points: "5,20 20,20 20,80 5,80" }, // left premium
  { points: "20,20 80,20 80,50 20,50" }, // top-half cadeiras
  { points: "50,50 80,50 80,80 50,80" }, // bottom-right premium
  { points: "20,50 50,50 50,80 20,80" }, // bottom-left general
];

function CourtOverview({
  sectors,
  selectedId,
  onSelect,
}: {
  sectors: Sector[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const shown = sectors.slice(0, COURT_SLOTS.length);
  return (
    <div
      style={{
        position: "relative",
        aspectRatio: "3/2.2",
        background: "var(--bg-0)",
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid var(--line)",
        display: "grid",
        placeItems: "center",
      }}
    >
      <svg
        viewBox="0 0 100 100"
        style={{ width: "90%", height: "90%" }}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Court */}
        <rect
          x="20"
          y="20"
          width="60"
          height="60"
          fill="oklch(0.5 0.12 50)"
          stroke="oklch(0.7 0.1 50)"
          strokeWidth="0.4"
        />
        <line
          x1="50"
          y1="20"
          x2="50"
          y2="80"
          stroke="oklch(0.7 0.1 50)"
          strokeWidth="0.4"
        />
        <circle
          cx="50"
          cy="50"
          r="6"
          fill="none"
          stroke="oklch(0.7 0.1 50)"
          strokeWidth="0.4"
        />
        <circle
          cx="30"
          cy="50"
          r="4"
          fill="none"
          stroke="oklch(0.7 0.1 50)"
          strokeWidth="0.4"
        />
        <circle
          cx="70"
          cy="50"
          r="4"
          fill="none"
          stroke="oklch(0.7 0.1 50)"
          strokeWidth="0.4"
        />

        {/* Sectors */}
        {shown.map((sec, idx) => {
          const isSel = selectedId === sec.id;
          const soldOut = sec.availableCount === 0;
          return (
            <g
              key={sec.id}
              onClick={() => !soldOut && onSelect(sec.id)}
              style={{ cursor: soldOut ? "not-allowed" : "pointer" }}
            >
              <polygon
                points={COURT_SLOTS[idx].points}
                fill={
                  soldOut
                    ? "var(--seat-unavailable)"
                    : isSel
                      ? "var(--brand-magenta)"
                      : sec.color
                }
                stroke="oklch(0.15 0 0)"
                strokeWidth="0.3"
                opacity={soldOut ? 0.5 : isSel ? 1 : 0.92}
              />
            </g>
          );
        })}

        {/* Labels */}
        {shown.map((sec, idx) => {
          const pts = COURT_SLOTS[idx].points
            .split(" ")
            .map((p) => p.split(",").map(Number));
          const cx = pts.reduce((a, [x]) => a + x, 0) / pts.length;
          const cy = pts.reduce((a, [, y]) => a + y, 0) / pts.length;
          const displayLabel =
            sec.label.length > 12
              ? `${sec.label.slice(0, 11)}…`
              : sec.label;
          return (
            <g key={`${sec.id}-lbl`} style={{ pointerEvents: "none" }}>
              <rect
                x={cx - 10}
                y={cy - 2.5}
                width="20"
                height="5"
                rx="2.5"
                fill="oklch(0.15 0 0)"
              />
              <text
                x={cx}
                y={cy + 1.5}
                textAnchor="middle"
                fontSize="2.6"
                fill="white"
                fontFamily="var(--font-mono)"
                fontWeight="600"
              >
                {formatCurrency(sec.minPriceCents)}
              </text>
              <text
                x={cx}
                y={cy + 5.5}
                textAnchor="middle"
                fontSize="1.8"
                fill="oklch(0.15 0 0)"
                fontFamily="var(--font-display)"
                style={{ letterSpacing: 0.1, textTransform: "uppercase" }}
              >
                {displayLabel.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ---------- SEAT GRID (drill-down) ---------- */

// Map seats into rows/cols. Groups by row (letter) for display.
function organizeSeats(sector: Sector): {
  rowLabel: string;
  seats: Seat[];
  rowPrice: number;
}[] {
  const byRow = new Map<string, Seat[]>();
  for (const seat of sector.seats) {
    const r = seat.row || "A";
    const arr = byRow.get(r);
    if (arr) arr.push(seat);
    else byRow.set(r, [seat]);
  }
  const rows = [...byRow.entries()].sort(([a], [b]) => a.localeCompare(b));
  return rows.map(([rowLabel, seats]) => {
    const sorted = [...seats].sort((a, b) => {
      const na = parseInt(a.number, 10);
      const nb = parseInt(b.number, 10);
      if (!isNaN(na) && !isNaN(nb)) return na - nb;
      return a.number.localeCompare(b.number);
    });
    const rowPrice = Math.min(...sorted.map((s) => s.priceCents));
    return { rowLabel, seats: sorted, rowPrice };
  });
}

function SeatGrid({
  sector,
  selectedIds,
  onToggle,
  sport,
}: {
  sector: Sector;
  selectedIds: Set<string>;
  onToggle: (seat: Seat) => void;
  sport?: string;
}) {
  const rows = useMemo(() => organizeSeats(sector), [sector]);
  const isCourt = sport === "basquete" || sport === "volei" || sport === "futsal" || sport === "tenis";
  const fieldColor = isCourt ? "oklch(0.5 0.12 50)" : "oklch(0.45 0.12 145)";
  const fieldLabel = isCourt ? "Quadra" : "Campo";
  const maxCols = Math.max(...rows.map((r) => r.seats.length), 1);

  return (
    <div>
      <div
        style={{
          textAlign: "center",
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          marginBottom: 10,
          padding: "8px 0",
          background: fieldColor,
          borderRadius: 8,
          color: "oklch(0.2 0 0)",
          fontWeight: 600,
        }}
      >
        ↑ {fieldLabel} ↑
      </div>
      <div style={{ display: "grid", gap: 6, overflowX: "auto" }}>
        {rows.map((row) => (
          <div
            key={row.rowLabel}
            style={{
              display: "grid",
              gridTemplateColumns: `20px repeat(${maxCols}, minmax(16px, 1fr)) 60px`,
              gap: 4,
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                color: "var(--fg-3)",
                textAlign: "center",
              }}
            >
              {row.rowLabel}
            </div>
            {Array.from({ length: maxCols }).map((_, i) => {
              const seat = row.seats[i];
              if (!seat) return <div key={i} />;
              const isSel = selectedIds.has(seat.id);
              const isAvailable = seat.status === "AVAILABLE";
              const bg = isSel
                ? "var(--seat-selected)"
                : !isAvailable
                  ? "var(--seat-unavailable)"
                  : seat.priceCents >= (sector.isPremium ? sector.minPriceCents : Infinity)
                    ? "var(--seat-premium)"
                    : "var(--seat-available)";
              return (
                <button
                  key={seat.id}
                  type="button"
                  aria-label={`${sector.label} fileira ${row.rowLabel} assento ${seat.number}`}
                  aria-pressed={isSel}
                  disabled={!isAvailable}
                  onClick={() => onToggle(seat)}
                  style={{
                    aspectRatio: "1",
                    background: bg,
                    borderRadius: 3,
                    cursor: isAvailable ? "pointer" : "not-allowed",
                    boxShadow: isSel
                      ? "0 0 0 2px oklch(1 0 0 / 0.4) inset"
                      : "none",
                    transition: "transform .1s",
                    border: "none",
                    opacity: isAvailable ? 1 : 0.45,
                    padding: 0,
                  }}
                  onMouseEnter={(e) => {
                    if (isAvailable && !isSel) {
                      e.currentTarget.style.transform = "scale(1.15)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "";
                  }}
                />
              );
            })}
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                color: "var(--fg-3)",
                textAlign: "right",
              }}
            >
              {formatCurrency(row.rowPrice)}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          gap: 16,
          justifyContent: "center",
          marginTop: 16,
          fontSize: 11,
          fontFamily: "var(--font-mono)",
          color: "var(--fg-2)",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          flexWrap: "wrap",
        }}
      >
        <LegendDot color="var(--seat-available)" label="Disponível" />
        <LegendDot color="var(--seat-premium)" label="Premium" />
        <LegendDot color="var(--seat-selected)" label="Selecionado" />
        <LegendDot color="var(--seat-unavailable)" label="Indisponível" />
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span
        style={{
          width: 10,
          height: 10,
          background: color,
          borderRadius: 2,
        }}
      />
      {label}
    </span>
  );
}
