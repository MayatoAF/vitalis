/**
 * Importação do CSV exportado do LibreLink / LibreView.
 *
 * O arquivo tem 2 linhas de cabeçalho (paciente e títulos) e colunas como
 * "Carimbo de data/hora do dispositivo" ou "Device Timestamp", "Tipo de
 * registro"/"Record Type" (0 = leitura automática, 1 = leitura do sensor
 * ao escanear) e "Glicose histórica mg/dL"/"Historic Glucose mg/dL" +
 * "Glicose lida mg/dL"/"Scan Glucose mg/dL". Aceitamos também CSV genérico
 * com colunas de data/hora e glicose. Valores em mmol/L são convertidos.
 */
export interface LibreEntry {
  mgdl: number;
  createdAt: string;
  date: string;
}

const splitLine = (line: string, delimiter: string): string[] => {
  const cells: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (quoted) {
      if (c === '"') {
        if (line[i + 1] === '"') { current += '"'; i += 1; } else quoted = false;
      } else current += c;
    } else if (c === '"') quoted = true;
    else if (c === delimiter) { cells.push(current.trim()); current = ''; }
    else current += c;
  }
  cells.push(current.trim());
  return cells;
};

function parseTimestamp(raw: string): Date | null {
  const value = raw.trim();
  // DD/MM/AAAA HH:MM(:SS) — formato brasileiro do LibreLink
  let match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (match) {
    const [, d, m, y, hh, mm, ss] = match;
    return new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss ?? 0));
  }
  // MM/DD/AAAA HH:MM — formato americano
  match = value.match(/^(\d{2})-(\d{2})-(\d{4})[ ,]+(\d{1,2}):(\d{2})/);
  if (match) {
    const [, m, d, y, hh, mm] = match;
    return new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm));
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function parseLibreCsv(text: string): LibreEntry[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) return [];
  const delimiter = lines[1].includes(';') && !lines[1].includes(',') ? ';' : ',';

  // Acha a linha de títulos (a que menciona glicose/glucose)
  let headerIndex = lines.findIndex((line) => /glicose|glucose/i.test(line));
  if (headerIndex < 0) headerIndex = 0;
  const header = splitLine(lines[headerIndex], delimiter).map((cell) => cell.toLowerCase());

  const findCol = (patterns: RegExp[]): number =>
    header.findIndex((cell) => patterns.some((pattern) => pattern.test(cell)));

  const timeCol = findCol([/carimbo|timestamp|data\/hora|datetime|date/]);
  const historicCol = findCol([/hist[óo]rica|historic/]);
  const scanCol = findCol([/glicose lida|scan glucose|glicose.*escane/]);
  const genericCol = findCol([/glicose|glucose/]);
  const mmol = header.some((cell) => /mmol/.test(cell));

  if (timeCol < 0 || (historicCol < 0 && scanCol < 0 && genericCol < 0)) return [];

  const entries: LibreEntry[] = [];
  for (const line of lines.slice(headerIndex + 1)) {
    const cells = splitLine(line, delimiter);
    const when = parseTimestamp(cells[timeCol] ?? '');
    if (!when) continue;
    const rawValue =
      (scanCol >= 0 && cells[scanCol]) ||
      (historicCol >= 0 && cells[historicCol]) ||
      (genericCol >= 0 && cells[genericCol]) ||
      '';
    let mgdl = Number.parseFloat(rawValue.replace(',', '.'));
    if (!Number.isFinite(mgdl) || mgdl <= 0) continue;
    if (mmol || mgdl < 30) mgdl *= 18.0182;
    mgdl = Math.round(mgdl);
    if (mgdl < 20 || mgdl > 600) continue;
    const pad = (n: number) => String(n).padStart(2, '0');
    entries.push({
      mgdl,
      createdAt: when.toISOString(),
      date: `${when.getFullYear()}-${pad(when.getMonth() + 1)}-${pad(when.getDate())}`,
    });
  }
  return entries.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
