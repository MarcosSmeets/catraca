// Typed message catalog.
//
// `pt-BR` is the source of truth: it defines the shape. The English catalog is
// annotated with `Mirror<Messages>`, which requires exactly the same keys with
// string values — a missing key or a typo becomes a compile error rather than a
// blank label discovered in production.
//
// Never put source data here. Event, team, league, venue and organization names
// come from the backend and must render verbatim in both locales.
import { common as ptCommon } from "./pt-BR/common";
import { nav as ptNav } from "./pt-BR/nav";
import { sports as ptSports } from "./pt-BR/sports";
import { meta as ptMeta } from "./pt-BR/meta";
import { errors as ptErrors } from "./pt-BR/errors";
import { discovery as ptDiscovery } from "./pt-BR/discovery";
import { tickets as ptTickets } from "./pt-BR/tickets";
import { resale as ptResale } from "./pt-BR/resale";
import { home as ptHome } from "./pt-BR/home";
import { auth as ptAuth } from "./pt-BR/auth";
import { checkout as ptCheckout } from "./pt-BR/checkout";
import { event as ptEvent } from "./pt-BR/event";
import { account as ptAccount } from "./pt-BR/account";
import { organizers as ptOrganizers } from "./pt-BR/organizers";
import { content as ptContent } from "./pt-BR/content";
import { roadmap as ptRoadmap } from "./pt-BR/roadmap";
import { institutional as ptInstitutional } from "./pt-BR/institutional";
import { admin as ptAdmin } from "./pt-BR/admin";
import { ui as ptUi } from "./pt-BR/ui";

import { common as enCommon } from "./en/common";
import { nav as enNav } from "./en/nav";
import { sports as enSports } from "./en/sports";
import { meta as enMeta } from "./en/meta";
import { errors as enErrors } from "./en/errors";
import { discovery as enDiscovery } from "./en/discovery";
import { tickets as enTickets } from "./en/tickets";
import { resale as enResale } from "./en/resale";
import { home as enHome } from "./en/home";
import { auth as enAuth } from "./en/auth";
import { checkout as enCheckout } from "./en/checkout";
import { event as enEvent } from "./en/event";
import { account as enAccount } from "./en/account";
import { organizers as enOrganizers } from "./en/organizers";
import { content as enContent } from "./en/content";
import { roadmap as enRoadmap } from "./en/roadmap";
import { institutional as enInstitutional } from "./en/institutional";
import { admin as enAdmin } from "./en/admin";
import { ui as enUi } from "./en/ui";

const ptBR = {
  common: ptCommon,
  nav: ptNav,
  sports: ptSports,
  meta: ptMeta,
  errors: ptErrors,
  discovery: ptDiscovery,
  tickets: ptTickets,
  resale: ptResale,
  home: ptHome,
  auth: ptAuth,
  checkout: ptCheckout,
  event: ptEvent,
  account: ptAccount,
  organizers: ptOrganizers,
  content: ptContent,
  roadmap: ptRoadmap,
  institutional: ptInstitutional,
  admin: ptAdmin,
  ui: ptUi,
} as const;

/**
 * Same shape as the source catalog, with every leaf widened to `string` so a
 * translation may differ from the Portuguese literal while the key set stays
 * locked. Object literals are checked for excess properties, so this rejects
 * both missing and stray keys.
 */
type Mirror<T> = {
  [K in keyof T]: T[K] extends readonly string[]
    ? readonly string[]
    : T[K] extends string
      ? string
      : Mirror<T[K]>;
};

/**
 * The catalog as consumers see it: same keys as pt-BR, values widened to
 * `string`. UI code never depends on a specific Portuguese literal.
 */
export type Messages = Mirror<typeof ptBR>;

const en: Messages = {
  common: enCommon,
  nav: enNav,
  sports: enSports,
  meta: enMeta,
  errors: enErrors,
  discovery: enDiscovery,
  tickets: enTickets,
  resale: enResale,
  home: enHome,
  auth: enAuth,
  checkout: enCheckout,
  event: enEvent,
  account: enAccount,
  organizers: enOrganizers,
  content: enContent,
  roadmap: enRoadmap,
  institutional: enInstitutional,
  admin: enAdmin,
  ui: enUi,
};

export const messages: { "pt-BR": Messages; en: Messages } = { "pt-BR": ptBR, en };

/**
 * Minimal interpolation for `{placeholder}` tokens. Kept deliberately small —
 * the catalog carries full sentences, so this only fills in runtime values.
 *
 *   t(m.tickets.seatCount, { count: 3 }) // "3 ingressos"
 */
export function t(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match
  );
}

/**
 * Picks the singular or plural variant and interpolates `{count}`.
 * Portuguese and English share the same one/other split, so a pair of keys is
 * enough; add a locale-aware rule here if a third language ever lands.
 */
export function plural(
  forms: { one: string; other: string },
  count: number,
  params: Record<string, string | number> = {}
): string {
  return t(count === 1 ? forms.one : forms.other, { count, ...params });
}
