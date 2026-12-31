/** Busca tolerante a acentos e caixa: "feijao" encontra "Feijão". */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchesQuery(name: string, query: string): boolean {
  const q = normalizeText(query);
  if (!q) return true;
  const target = normalizeText(name);
  return q.split(/\s+/).every((word) => target.includes(word));
}

/**
 * Relevância da busca: nome que começa com o termo vale mais que palavra no
 * meio; favorito e alimento próprio ganham um empurrão. Menor = melhor.
 */
export function searchRank(name: string, query: string, boost = 0): number {
  const q = normalizeText(query);
  if (!q) return 100 - boost;
  const target = normalizeText(name);
  const words = q.split(/\s+/);
  let score = 50;
  if (target === q) score = 0;
  else if (target.startsWith(q)) score = 5;
  else if (words.every((word) => target.split(/\s+/).some((part) => part.startsWith(word)))) score = 15;
  else if (target.includes(q)) score = 25;
  score += Math.min(20, target.length / 4);
  return score - boost;
}
