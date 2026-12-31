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
