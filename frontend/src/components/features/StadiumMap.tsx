"use client";

import { useMemo, useState } from "react";
import type { Seat, Venue } from "@/lib/mock-data";

import { getPitchKind, type PitchKind } from "@/lib/sports";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { formatCurrencyLocale, pitchLabelLocale } from "@/lib/i18n";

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
  imageUrl?: string;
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
    const imageUrl = seatList.find((s) => s.sectionImageUrl)?.sectionImageUrl;
    sectors.push({
      id: name,
      label: name,
      seats: seatList,
      availableCount: available.length,
      totalSeats: seatList.length,
      minPriceCents: minPrice,
      isPremium,
      imageUrl,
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
  const { locale, m } = useTranslations();
  const [selectedSector, setSelectedSector] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const sectors = useMemo(() => buildSectors(seats, sport), [seats, sport]);
  const pitchKind = getPitchKind(sport);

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

  return (
    <div>
      <RingOverview
        sectors={sectors}
        pitchKind={pitchKind}
        selectedId={selectedSector}
        onSelect={setSelectedSector}
      />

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
              <div className="t-eyebrow">{m.event.selectedSection}</div>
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
                {formatCurrencyLocale(selectedSectorData.minPriceCents, locale)}
              </div>
            </div>
          </div>
          <SectorPreview
            imageUrl={selectedSectorData.imageUrl}
            label={selectedSectorData.label}
            pitchKind={pitchKind}
          />
          <SeatGrid
            sector={selectedSectorData}
            selectedIds={selectedIds}
            onToggle={toggleSeat}
            pitchKind={pitchKind}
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
          {m.event.mapUnavailable}
        </div>
      )}
    </div>
  );
}

/* ---------- RING OVERVIEW ---------- */

// Ring layout. Center stays clear for the playing surface so sectors never
// overlap the pitch. 8 perimeter slots: 4 cardinal + 4 corners. Pitch occupies
// the inner box [22..78, 22..78] in viewBox 0..100 coordinates.
interface RingSlot {
  // % box inside the 0..100 viewBox
  top: number;
  left: number;
  width: number;
  height: number;
}

const RING_SLOTS: RingSlot[] = [
  { top: 0, left: 22, width: 56, height: 18 }, // N (cheap)
  { top: 82, left: 22, width: 56, height: 18 }, // S (cheap)
  { top: 22, left: 0, width: 18, height: 56 }, // W (premium)
  { top: 22, left: 82, width: 18, height: 56 }, // E (premium)
  { top: 0, left: 0, width: 18, height: 18 }, // NW corner
  { top: 0, left: 82, width: 18, height: 18 }, // NE corner
  { top: 82, left: 0, width: 18, height: 18 }, // SW corner
  { top: 82, left: 82, width: 18, height: 18 }, // SE corner
];

function orderedRingSectors(sectors: Sector[]): Sector[] {
  // Cheap pair fills N/S; priciest pair fills W/E (premium sides);
  // remaining sectors fill corners by descending price. For huge venues
  // (>8 sectors), the cheapest extras drop out of the overview — buyers
  // can still reach them via the search/list, this map is a wayfinding aid.
  const sorted = [...sectors].sort((a, b) => a.minPriceCents - b.minPriceCents);
  if (sorted.length === 0) return [];
  const arranged: Sector[] = [];
  const cheap = sorted.shift();
  if (cheap) arranged.push(cheap); // N
  const cheap2 = sorted.shift();
  if (cheap2) arranged.push(cheap2); // S
  const premiumE = sorted.pop();
  const premiumW = sorted.pop();
  if (premiumW) arranged.push(premiumW); // W
  if (premiumE) arranged.push(premiumE); // E
  // Up to 4 remaining at corners, biggest price first
  const rest = sorted.reverse().slice(0, 4);
  arranged.push(...rest);
  return arranged;
}

function RingOverview({
  sectors,
  pitchKind,
  selectedId,
  onSelect,
}: {
  sectors: Sector[];
  pitchKind: PitchKind;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const { locale } = useTranslations();
  const shown = orderedRingSectors(sectors);
  return (
    <div
      style={{
        position: "relative",
        aspectRatio: "1/1",
        background: "var(--bg-0)",
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid var(--line)",
      }}
    >
      {/* Playing surface (center, never overlapped by sectors) */}
      <div
        style={{
          position: "absolute",
          top: "22%",
          left: "22%",
          width: "56%",
          height: "56%",
        }}
      >
        <Pitch kind={pitchKind} />
      </div>

      {shown.map((sec, idx) => {
        const slot = RING_SLOTS[idx];
        if (!slot) return null;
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
                  fontSize: 13,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  color: "oklch(0.15 0 0)",
                  fontWeight: 600,
                }}
              >
                {sec.label.length > 14 ? `${sec.label.slice(0, 13)}…` : sec.label}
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
                {formatCurrencyLocale(sec.minPriceCents, locale)}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- PITCH (per-sport playing surface) ---------- */

function Pitch({ kind }: { kind: PitchKind }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      {(() => {
        switch (kind) {
          case "futebol":
            return <FutebolPitch />;
          case "basquete":
            return <BasquetePitch />;
          case "volei":
            return <VoleiPitch />;
          case "futsal":
            return <FutsalPitch />;
          case "tenis":
            return <TenisPitch />;
          case "natacao":
            return <NatacaoPitch />;
          default:
            return <GenericPitch />;
        }
      })()}
    </svg>
  );
}

const TURF = "oklch(0.45 0.12 145)";
const TURF_LINE = "oklch(0.95 0.02 145)";
const COURT_WOOD = "oklch(0.55 0.13 55)";
const COURT_LINE = "oklch(0.95 0.02 60)";
const COURT_BLUE = "oklch(0.55 0.13 240)";
const COURT_BLUE_LINE = "oklch(0.95 0.02 240)";
const CLAY = "oklch(0.58 0.13 35)";
const CLAY_LINE = "oklch(0.96 0.02 90)";
const POOL = "oklch(0.65 0.13 220)";
const POOL_LANE = "oklch(0.85 0.06 220)";

function FutebolPitch() {
  return (
    <>
      <rect x="0" y="0" width="100" height="100" fill={TURF} />
      <rect
        x="2"
        y="2"
        width="96"
        height="96"
        fill="none"
        stroke={TURF_LINE}
        strokeWidth="0.8"
      />
      <line x1="50" y1="2" x2="50" y2="98" stroke={TURF_LINE} strokeWidth="0.8" />
      <circle cx="50" cy="50" r="12" fill="none" stroke={TURF_LINE} strokeWidth="0.8" />
      <circle cx="50" cy="50" r="1.4" fill={TURF_LINE} />
      {/* Penalty boxes */}
      <rect x="2" y="28" width="16" height="44" fill="none" stroke={TURF_LINE} strokeWidth="0.8" />
      <rect x="82" y="28" width="16" height="44" fill="none" stroke={TURF_LINE} strokeWidth="0.8" />
      {/* Goal boxes */}
      <rect x="2" y="40" width="6" height="20" fill="none" stroke={TURF_LINE} strokeWidth="0.8" />
      <rect x="92" y="40" width="6" height="20" fill="none" stroke={TURF_LINE} strokeWidth="0.8" />
    </>
  );
}

function BasquetePitch() {
  return (
    <>
      <rect x="0" y="0" width="100" height="100" fill={COURT_WOOD} />
      <rect x="2" y="2" width="96" height="96" fill="none" stroke={COURT_LINE} strokeWidth="0.8" />
      <line x1="50" y1="2" x2="50" y2="98" stroke={COURT_LINE} strokeWidth="0.8" />
      <circle cx="50" cy="50" r="9" fill="none" stroke={COURT_LINE} strokeWidth="0.8" />
      {/* Free-throw lanes */}
      <rect x="2" y="34" width="20" height="32" fill="none" stroke={COURT_LINE} strokeWidth="0.8" />
      <rect x="78" y="34" width="20" height="32" fill="none" stroke={COURT_LINE} strokeWidth="0.8" />
      {/* 3-point arcs */}
      <path
        d="M 2 18 Q 36 50 2 82"
        fill="none"
        stroke={COURT_LINE}
        strokeWidth="0.8"
      />
      <path
        d="M 98 18 Q 64 50 98 82"
        fill="none"
        stroke={COURT_LINE}
        strokeWidth="0.8"
      />
      {/* Hoops */}
      <circle cx="6" cy="50" r="1.5" fill="none" stroke={COURT_LINE} strokeWidth="0.6" />
      <circle cx="94" cy="50" r="1.5" fill="none" stroke={COURT_LINE} strokeWidth="0.6" />
    </>
  );
}

function VoleiPitch() {
  return (
    <>
      <rect x="0" y="0" width="100" height="100" fill={COURT_BLUE} />
      <rect x="6" y="6" width="88" height="88" fill="none" stroke={COURT_BLUE_LINE} strokeWidth="0.8" />
      {/* Net */}
      <line x1="50" y1="6" x2="50" y2="94" stroke={COURT_BLUE_LINE} strokeWidth="2.2" strokeDasharray="2 1.5" />
      {/* Attack lines */}
      <line x1="35" y1="6" x2="35" y2="94" stroke={COURT_BLUE_LINE} strokeWidth="0.6" />
      <line x1="65" y1="6" x2="65" y2="94" stroke={COURT_BLUE_LINE} strokeWidth="0.6" />
    </>
  );
}

function FutsalPitch() {
  return (
    <>
      <rect x="0" y="0" width="100" height="100" fill={COURT_WOOD} />
      <rect x="2" y="2" width="96" height="96" fill="none" stroke={COURT_LINE} strokeWidth="0.8" />
      <line x1="50" y1="2" x2="50" y2="98" stroke={COURT_LINE} strokeWidth="0.8" />
      <circle cx="50" cy="50" r="9" fill="none" stroke={COURT_LINE} strokeWidth="0.8" />
      <circle cx="50" cy="50" r="1.2" fill={COURT_LINE} />
      {/* Semicircle goal areas */}
      <path d="M 2 30 A 18 18 0 0 1 2 70" fill="none" stroke={COURT_LINE} strokeWidth="0.8" />
      <path d="M 98 30 A 18 18 0 0 0 98 70" fill="none" stroke={COURT_LINE} strokeWidth="0.8" />
    </>
  );
}

function TenisPitch() {
  return (
    <>
      <rect x="0" y="0" width="100" height="100" fill={CLAY} />
      <rect x="6" y="14" width="88" height="72" fill="none" stroke={CLAY_LINE} strokeWidth="0.9" />
      {/* Doubles alleys */}
      <line x1="6" y1="22" x2="94" y2="22" stroke={CLAY_LINE} strokeWidth="0.6" />
      <line x1="6" y1="78" x2="94" y2="78" stroke={CLAY_LINE} strokeWidth="0.6" />
      {/* Service boxes */}
      <line x1="28" y1="22" x2="28" y2="78" stroke={CLAY_LINE} strokeWidth="0.6" />
      <line x1="72" y1="22" x2="72" y2="78" stroke={CLAY_LINE} strokeWidth="0.6" />
      <line x1="28" y1="50" x2="72" y2="50" stroke={CLAY_LINE} strokeWidth="0.6" />
      {/* Net */}
      <line x1="50" y1="10" x2="50" y2="90" stroke={CLAY_LINE} strokeWidth="2" strokeDasharray="1.5 1" />
    </>
  );
}

function NatacaoPitch() {
  return (
    <>
      <rect x="0" y="0" width="100" height="100" fill={POOL} />
      <rect x="4" y="8" width="92" height="84" fill="none" stroke={POOL_LANE} strokeWidth="0.6" />
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line
          key={i}
          x1="4"
          y1={8 + (84 / 8) * i}
          x2="96"
          y2={8 + (84 / 8) * i}
          stroke={POOL_LANE}
          strokeWidth="0.5"
          strokeDasharray="2 1"
        />
      ))}
      {/* Wall markers */}
      <line x1="4" y1="8" x2="4" y2="92" stroke={POOL_LANE} strokeWidth="1.4" />
      <line x1="96" y1="8" x2="96" y2="92" stroke={POOL_LANE} strokeWidth="1.4" />
    </>
  );
}

function GenericPitch() {
  return (
    <>
      <rect x="0" y="0" width="100" height="100" fill="var(--bg-2)" />
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        fill="none"
        stroke="var(--line-strong)"
        strokeWidth="0.8"
        strokeDasharray="3 2"
      />
    </>
  );
}

/* ---------- SECTOR PREVIEW (view from the seat) ---------- */

function SectorPreview({
  imageUrl,
  label,
  pitchKind,
}: {
  imageUrl?: string;
  label: string;
  pitchKind: PitchKind;
}) {
  const { locale, m } = useTranslations();
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "16/9",
        marginBottom: 16,
        borderRadius: 10,
        overflow: "hidden",
        border: "1px solid var(--line)",
        background: "var(--bg-2)",
      }}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`Vista a partir de ${label}`}
          loading="lazy"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
          }}
        >
          <div style={{ width: "70%", height: "70%", opacity: 0.55 }}>
            <Pitch kind={pitchKind} />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 10,
              left: 12,
              right: 12,
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "var(--fg-2)",
            }}
          >
            {m.event.sectionViewSoon}
          </div>
        </div>
      )}
      <div
        style={{
          position: "absolute",
          top: 10,
          left: 10,
          padding: "4px 10px",
          background: "oklch(0.15 0 0 / 0.7)",
          borderRadius: 999,
          color: "white",
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
        }}
      >
        {m.event.sectionView}
      </div>
    </div>
  );
}

/* ---------- SEAT GRID (drill-down) ---------- */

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
  pitchKind,
}: {
  sector: Sector;
  selectedIds: Set<string>;
  onToggle: (seat: Seat) => void;
  pitchKind: PitchKind;
}) {
  const { locale, m } = useTranslations();
  const rows = useMemo(() => organizeSeats(sector), [sector]);
  const fieldLabel = pitchLabelLocale(pitchKind, locale);
  const maxCols = Math.max(...rows.map((r) => r.seats.length), 1);

  return (
    <div>
      <div
        style={{
          height: 56,
          marginBottom: 10,
          borderRadius: 8,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <Pitch kind={pitchKind} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "white",
            textShadow: "0 1px 2px oklch(0 0 0 / 0.6)",
            fontWeight: 600,
          }}
        >
          ↑ {fieldLabel} ↑
        </div>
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
              {formatCurrencyLocale(row.rowPrice, locale)}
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
        <LegendDot color="var(--seat-available)" label={m.event.legendAvailable} />
        <LegendDot color="var(--seat-premium)" label={m.event.legendPremium} />
        <LegendDot color="var(--seat-selected)" label={m.event.legendSelected} />
        <LegendDot color="var(--seat-unavailable)" label={m.event.legendUnavailable} />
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
