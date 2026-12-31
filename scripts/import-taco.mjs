// Gera src/db/taco-foods.ts a partir do CSV de composição da TACO
// (Tabela Brasileira de Composição de Alimentos, NEPA/UNICAMP, 4ª ed. 2011).
//
// Uso: node scripts/import-taco.mjs <taco_composicao.csv>
//
// O CSV pode vir da planilha oficial do NEPA convertida, ou do repositório
// brolesi/taco (data/processed/taco/taco_composicao.csv), que normaliza a
// planilha original sem alterar os valores.
// Licença dos dados: reprodução total ou parcial permitida, citada a fonte
// (ficha catalográfica da TACO). A citação fica no cabeçalho do arquivo gerado
// e na tela de Ajustes do app.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const csvPath = process.argv[2];
const pofPath = process.argv[3]; // opcional: pof_medidas_caseiras.csv (IBGE)
if (!csvPath) {
  console.error('Uso: node scripts/import-taco.mjs <taco_composicao.csv> [pof_medidas_caseiras.csv]');
  process.exit(1);
}

const CATEGORIAS = {
  'Cereais e derivados': 'Cereais',
  'Leguminosas e derivados': 'Cereais',
  'Verduras, hortaliças e derivados': 'Vegetais',
  'Frutas e derivados': 'Frutas',
  'Pescados e frutos do mar': 'Proteínas',
  'Carnes e derivados': 'Proteínas',
  'Ovos e derivados': 'Proteínas',
  'Leite e derivados': 'Laticínios',
  'Bebidas (alcoólicas e não alcoólicas)': 'Bebidas',
  'Gorduras e óleos': 'Preparados',
  'Produtos açucarados': 'Preparados',
  'Miscelâneas': 'Preparados',
  'Outros alimentos industrializados': 'Preparados',
  'Alimentos preparados': 'Preparados',
  'Nozes e sementes': 'Preparados',
};

// CSV simples com aspas (a descrição contém vírgulas)
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 1; } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const rows = parseCsv(readFileSync(csvPath, 'utf8'));
const header = rows[0];
const col = (name) => header.indexOf(name);
const idx = {
  descricao: col('descricao'),
  categoria: col('categoria'),
  kcal: col('energia_kcal'),
  carbs: col('carboidrato_g'),
  protein: col('proteina_g'),
  fat: col('lipideos_g'),
  fiber: col('fibra_g'),
  sodium: col('sodio_mg'),
};

const num = (v) => {
  const n = Number.parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
const r1 = (n) => Math.round(n * 10) / 10;

// "Arroz, integral, cozido" -> "Arroz integral cozido"
const nomeLimpo = (descricao) =>
  descricao
    .split(',')
    .map((parte) => parte.trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ');

const linhas = [];
const nomesTaco = [];
for (const row of rows.slice(1)) {
  if (!row[idx.descricao]) continue;
  const categoria = CATEGORIAS[row[idx.categoria]];
  if (!categoria) throw new Error(`Categoria TACO sem mapeamento: ${row[idx.categoria]}`);
  const nome = nomeLimpo(row[idx.descricao]);
  nomesTaco.push({ nome, descricao: row[idx.descricao] });
  const sodium = Math.round(num(row[idx.sodium]));
  linhas.push(
    `  [${JSON.stringify(nome)}, ${JSON.stringify(categoria)}, ${Math.round(num(row[idx.kcal]))}, ` +
      `${r1(num(row[idx.carbs]))}, ${r1(num(row[idx.protein]))}, ${r1(num(row[idx.fat]))}, ` +
      `${r1(num(row[idx.fiber]))}, ${sodium}],`,
  );
}

// Porções caseiras da POF/IBGE (Tabela de Medidas Referidas, POF 2008-2009).
// POF e TACO não têm equivalência automática: só ligamos quando o nome-base
// (antes da primeira vírgula na TACO, antes do parêntese na POF) corresponde
// a exatamente um alimento da TACO. Mediana dos gramas por medida.
const normalize = (value) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').trim();
const slugify = (value) => normalize(value).replace(/\s+/g, '-');

const porcoes = {};
if (pofPath) {
  const baseTaco = new Map();
  for (const { nome, descricao } of nomesTaco) {
    const base = normalize(descricao.split(',')[0]);
    if (!baseTaco.has(base)) baseTaco.set(base, []);
    baseTaco.get(base).push(nome);
  }
  const MEDIDAS = {
    'COLHER DE SOPA': '1 colher de sopa',
    'COLHER DE ARROZ/SERVIR': '1 colher de servir',
    CONCHA: '1 concha',
    ESCUMADEIRA: '1 escumadeira',
    'XICARA DE CHA': '1 xícara',
    UNIDADE: '1 unidade',
    FATIA: '1 fatia',
    'COPO MEDIO': '1 copo',
    'COPO AMERICANO': '1 copo americano',
    'PRATO RASO': '1 prato raso',
    'PRATO FUNDO': '1 prato fundo',
    PEGADOR: '1 pegador',
    PUNHADO: '1 punhado',
    PORCAO: '1 porção',
    FOLHA: '1 folha',
  };
  const acumulado = new Map(); // slug -> Map(label -> gramas[])
  const pofRows = parseCsv(readFileSync(pofPath, 'utf8'));
  const pofHeader = pofRows[0];
  const pCol = (name) => pofHeader.indexOf(name);
  const iAlimento = pCol('descricao_alimento');
  const iMedida = pCol('descricao_medida');
  const iGramas = pCol('quantidade_g');
  for (const row of pofRows.slice(1)) {
    const base = normalize((row[iAlimento] ?? '').split('(')[0]);
    const candidatos = baseTaco.get(base);
    if (!candidatos || candidatos.length !== 1) continue;
    const label = MEDIDAS[normalize(row[iMedida] ?? '').toUpperCase().replace(/\s+/g, ' ')] ??
      MEDIDAS[(row[iMedida] ?? '').trim().toUpperCase()];
    const gramas = Number.parseFloat(row[iGramas]);
    if (!label || !Number.isFinite(gramas) || gramas < 2 || gramas > 600) continue;
    const slug = slugify(candidatos[0]);
    if (!acumulado.has(slug)) acumulado.set(slug, new Map());
    const porLabel = acumulado.get(slug);
    if (!porLabel.has(label)) porLabel.set(label, []);
    porLabel.get(label).push(gramas);
  }
  const mediana = (valores) => {
    const ordenados = [...valores].sort((a, b) => a - b);
    return Math.round(ordenados[Math.floor(ordenados.length / 2)]);
  };
  for (const [slug, porLabel] of acumulado) {
    const lista = [...porLabel.entries()]
      .map(([label, valores]) => ({ label, grams: mediana(valores) }))
      .sort((a, b) => a.grams - b.grams)
      .slice(0, 3);
    if (lista.length) porcoes[slug] = lista;
  }
  console.log(`${Object.keys(porcoes).length} alimentos com porções caseiras da POF`);
}

const out = `// GERADO por scripts/import-taco.mjs — não editar à mão.
//
// Fonte: Tabela Brasileira de Composição de Alimentos – TACO.
// NEPA – Núcleo de Estudos e Pesquisas em Alimentação, UNICAMP.
// 4ª edição revisada e ampliada, Campinas, 2011.
// Reprodução permitida com citação da fonte (ficha catalográfica da obra).
//
// [nome, categoria, kcal, carboidratos g, proteína g, lipídios g, fibra g, sódio mg]
// Valores por 100 g de parte comestível, arredondados da tabela original.

export type TacoRow = [
  name: string,
  category: string,
  kcal: number,
  carbs: number,
  protein: number,
  fat: number,
  fiber: number,
  sodium: number,
];

export const TACO_ROWS: TacoRow[] = [
${linhas.join('\n')}
];

/**
 * Porções caseiras (POF/IBGE) por slug do alimento, só nos casamentos
 * inequívocos entre POF e TACO. Os demais recebem porções usuais por
 * categoria em foods.ts. Valores aproximados, como toda medida caseira.
 */
export const TACO_PORTIONS: Record<string, { label: string; grams: number }[]> = ${JSON.stringify(porcoes, null, 2)};
`;

const destino = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'db', 'taco-foods.ts');
writeFileSync(destino, out);
console.log(`${linhas.length} alimentos TACO -> ${destino}`);
