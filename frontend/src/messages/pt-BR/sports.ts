// `labels` keys match the lowercase sport slugs returned by GET /catalog/sports.
// A slug with no entry falls back to the slug itself — the catalog is dynamic and
// new sports must never render as a missing translation.
export const sports = {
  labels: {
    futebol: "Futebol",
    basquete: "Basquete",
    volei: "Vôlei",
    futsal: "Futsal",
    tenis: "Tênis",
    natacao: "Natação",
    "corrida-de-rua": "Corrida de Rua",
    automobilismo: "Automobilismo",
  },
  fallback: "Esporte",
  allSports: "Todos os esportes",
  allLeagues: "Todas as ligas",
  sport: "Esporte",
  league: "Liga",
  // Playing-surface labels used by the seat map ring layout.
  pitch: {
    futebol: "Campo",
    natacao: "Piscina",
    court: "Quadra",
    generic: "Arena",
  },
} as const;
