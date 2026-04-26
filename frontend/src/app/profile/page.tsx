"use client";

import { useMemo, useState } from "react";
import MainLayout from "@/components/features/MainLayout";
import { useProfile } from "@/lib/profile-api";
import { useOrders } from "@/lib/orders-api";
import { useTickets } from "@/lib/tickets-api";
import { ProfileHero } from "@/components/profile/ProfileHero";
import { ProfileTabs, type ProfileTab } from "@/components/profile/ProfileTabs";
import { PerfilDados } from "@/components/profile/PerfilDados";
import { PerfilPedidos } from "@/components/profile/PerfilPedidos";
import { PerfilMetodos } from "@/components/profile/PerfilMetodos";
import { PerfilNotifs } from "@/components/profile/PerfilNotifs";
import { PerfilDependentes } from "@/components/profile/PerfilDependentes";
import { PerfilInteresses } from "@/components/profile/PerfilInteresses";
import { PerfilSeguranca } from "@/components/profile/PerfilSeguranca";
import { PerfilPrivacidade } from "@/components/profile/PerfilPrivacidade";

const MONTHS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

function memberSince(iso: string | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${MONTHS[d.getMonth()]} · ${d.getFullYear()}`;
}

export default function ProfilePage() {
  const [tab, setTab] = useState<ProfileTab>("dados");
  const { data: user } = useProfile();
  const { data: orders = [] } = useOrders();
  const { data: tickets = [] } = useTickets();

  const stats = useMemo(() => {
    const paidOrders = orders.filter((o) => o.status === "PAID");
    const tickets_ = tickets.length;
    const games = new Set(tickets.map((t) => t.eventId)).size;
    const clubs = new Set(
      tickets.flatMap((t) =>
        t.event ? [t.event.homeTeam, t.event.awayTeam].filter(Boolean) : [],
      ),
    ).size;
    return { tickets: tickets_, games, clubs, paidOrders: paidOrders.length };
  }, [orders, tickets]);

  return (
    <MainLayout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 32px 96px" }}>
        <ProfileHero
          name={user?.name ?? "—"}
          email={user?.email ?? "—"}
          memberSince={memberSince(user?.createdAt)}
          stats={{ tickets: stats.tickets, games: stats.games, clubs: stats.clubs }}
        />

        <ProfileTabs active={tab} onChange={setTab} />

        {tab === "dados" && <PerfilDados paidOrders={stats.paidOrders} />}
        {tab === "interesses" && <PerfilInteresses />}
        {tab === "pedidos" && <PerfilPedidos />}
        {tab === "metodos" && <PerfilMetodos />}
        {tab === "dependentes" && <PerfilDependentes />}
        {tab === "notifs" && <PerfilNotifs />}
        {tab === "seguranca" && <PerfilSeguranca />}
        {tab === "privacidade" && <PerfilPrivacidade />}
      </div>
    </MainLayout>
  );
}
