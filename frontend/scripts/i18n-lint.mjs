// Shared detection rules for the i18n guard. Exported so both the static file
// scan (validate-i18n.mjs) and the rendered-page sweep (route-matrix) agree on
// what counts as untranslated Portuguese.

export const PT_DIACRITICS = /[ãõçáéíóúâêôàÃÕÇÁÉÍÓÚÂÊÔÀ]/;

// Distinctive Portuguese words that are not also English words, for text that
// happens to carry no diacritics ("Comprar", "Salvar", "Meus pedidos").
// Homographs shared with English ("data", "total") are deliberately absent:
// they flag English prose without catching anything the catalog misses.
export const PT_WORDS = [
  "comprar", "compra", "compras", "ingresso", "ingressos", "salvar", "voltar",
  "erro", "pedido", "pedidos", "assento", "assentos", "evento", "eventos",
  "revenda", "revender", "entrar", "buscar", "carrinho", "senha", "esporte",
  "esportes", "setor", "fileira", "torcedor", "torcedores", "cadastro",
  "cadastrar", "enviar", "escolher", "selecionar", "pagamento", "portaria",
  "perfil", "favorito", "favoritos", "clube", "clubes", "nenhum", "nenhuma",
  "anterior", "hoje", "ontem", "jogo", "jogos", "partida", "partidas",
  "arquibancada", "reembolso", "transferir", "gratuito", "quantidade",
  "sobrenome", "apelido", "criar", "excluir", "remover", "adicionar",
  "confirmar", "cancelar", "fechar", "abrir", "carregar", "atualizar",
  "aguarde", "sucesso", "falha", "novamente", "valor", "valores", "meus",
  "minha", "minhas", "seus", "suas", "nome", "sobre", "ajuda", "conta",
  "contas", "vendas", "vendido", "esgotado", "disponivel", "indisponivel",
  "obrigatorio", "endereco", "telefone", "proximo", "amanha", "voce",
  "detalhes", "detalhe", "mapa", "reservar", "vaga", "vagas", "explorar", "ofertas",
  "oferta", "produto", "produtos", "loja", "oficial", "oficiais", "caixa", "entrada",
  "pendente", "reembolsado", "fidelidade", "pacote", "pacotes", "temporada",
  "processando", "dados", "consentimento", "tratamento", "exercer", "direitos",
  "extrato", "financeiro", "baixar", "comprovante", "copiar", "convidados",
  "converteram", "ganho", "convidado", "cadastrou", "passaporte", "arenas",
  "conquistas", "aguardando", "aceito", "rejeitado", "enviados", "recebidos",
  "convite", "cancelado", "cancelada", "cancelados", "agora", "crescimento", "escala",
  "institucional", "entregue", "andamento", "planejado", "quer", "influenciar",
  "falta", "cidade", "cidades", "torneio", "filtros", "aplicar", "suporte", "humano",
  "termos", "utilizado", "utilizados", "abra", "acessar", "anunciado", "anunciados",
  "comprado", "cancelando", "teto", "permitido", "permitida", "taxa", "taxas",
  "anunciando", "carregando", "enviado", "confirmando", "busca", "liga", "ligas",
  "ordem", "publicar", "publicando", "compartilhar", "gerenciar",
  "fluindo", "lento", "congestionado", "vazio", "conectando", "lote", "lotes",
  "programe", "abertura", "desconto", "descontos", "capacidade", "criando", "exibindo",
  "cortesia", "cortesias", "equipe", "membro", "membros", "operador", "selecione",
  "digitar", "manualmente", "casa", "visitante", "imagem", "imagens", "opcional",
  "rascunho", "expirado", "escudo", "foto", "fotos", "setores", "assentos", "titular",
  "validado", "validados", "validacao", "portaria", "portoes", "estadio", "estadios",
  "emitido", "emitidos", "reserva", "reservas", "vendas", "venda", "vendido",
  "vendidos", "comprador", "compradores", "vendedor", "organizacao", "organizacoes",
  "organizador", "organizadores", "torneios", "modalidade", "modalidades",
  "atualizando", "atualizado", "removido", "removida", "adicionado", "adicionada",
  "salvando", "salvo", "salva", "enviando", "aguarde", "tente", "verifique", "escolha",
  "informe", "preencha", "selecionado", "selecionada", "disponivel", "indisponivel",
  "obrigatorio", "obrigatoria", "gratuito", "gratuita", "gratis", "pago", "paga",
  "pagos", "pagas", "numero", "numeros", "fileira", "fileiras", "setor", "assento",
  "secao", "secoes", "codigo", "codigos", "apelido", "sobre", "ajuda", "buscar",
  "limpar", "aplicar", "voltar", "seguir", "seguindo", "proximos", "anteriores",
  "recentes", "resumo", "subtotal", "periodo", "semana", "semanas", "mes",
  "meses", "ano", "anos", "dia", "dias", "hoje", "ontem", "amanha", "inicio", "fim",
  "aberto", "fechado", "ativo", "ativa", "ativos", "ativas", "inativo", "inativa",
  "novo", "nova", "novos", "novas", "antigo", "antiga", "meu", "minha", "meus",
  "minhas", "seu", "sua", "seus", "suas", "nosso", "nossa", "voce", "voces", "gente",
  "pessoa", "pessoas",
  "validar", "valide", "validado", "atalhos", "atalho", "foco", "campo", "aprovado",
  "aprovada", "negado", "negada", "tentativa", "tentativas", "escanear", "escaneie",
  "pressione", "pressionar", "experimentar", "liberado", "liberada", "liberar",
  "recusado", "recusada", "recusar", "conectado", "conferir", "pendente", "pendentes",
  "turno", "turnos", "leia", "ler", "digite", "digitar", "clique", "toque", "arraste",
  "confira", "escolha", "informe", "preencha", "aguarde", "tente", "volte", "siga",
  "seguir", "abrir", "abra", "fechar", "feche", "copiar", "copie", "colar", "cole",
  "apagar", "apague", "mostrar", "mostre", "ocultar", "oculte", "exibir", "exiba",
  "enviar", "envie", "receber", "receba", "entregue", "andamento", "planejado",
  "registrado", "registrar", "registre", "cadastro", "cadastre", "emitir", "emita",
  "imprimir", "imprima", "baixar", "baixe", "atualizar", "atualize", "carregar",
  "carregue", "buscar", "busque", "filtrar", "filtre", "ordenar", "ordene",
  "selecionar", "aplicar", "aplique", "limpe", "cancele", "confirme", "continue",
  "conclua", "finalize", "tudo", "nada", "algo", "alguns", "alguma", "cada", "muito",
  "pouco", "mais", "menos", "antes", "depois", "durante", "enquanto", "porque",
  "portanto", "tambem", "apenas", "somente", "ainda", "jamais", "sempre", "nunca",
];

const WORD_RE = new RegExp(String.raw`\b(` + PT_WORDS.join("|") + String.raw`)\b`, "i");

/**
 * True when a piece of user-visible text reads as Portuguese.
 * Pure identifiers, route slugs, import paths and URLs are excluded: those are
 * lowercase single tokens and are never rendered to a person.
 */
export function looksPortuguese(text) {
  const value = text.trim();
  if (value.length < 3) return false;
  if (/^(https?:|mailto:|data:|blob:|@\/|\.\/|\.\.\/|\/)/.test(value)) return false;
  // Slugs, API paths and form field names: a single all-lowercase token.
  if (/^[a-z0-9._/?&=:#%+-]+$/.test(value)) return false;
  // CSS class lists: several all-lowercase tokens separated by spaces. Real copy
  // has capitals, accents or punctuation; a class list has none of those.
  if (/^[a-z0-9_-]+( [a-z0-9_-]+)+$/.test(value)) return false;
  return PT_DIACRITICS.test(value) || WORD_RE.test(value);
}

/** Removes comments so Portuguese prose in code comments never trips the scan. */
export function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");
}

/** Attributes whose string value is read by a person or a screen reader. */
export const USER_FACING_ATTRS = ["aria-label", "aria-description", "placeholder", "title", "alt", "aria-valuetext"];
