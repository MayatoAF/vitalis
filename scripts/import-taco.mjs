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
if (!csvPath) {
  console.error('Uso: node scripts/import-taco.mjs <taco_composicao.csv>');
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
for (const row of rows.slice(1)) {
  if (!row[idx.descricao]) continue;
  const categoria = CATEGORIAS[row[idx.categoria]];
  if (!categoria) throw new Error(`Categoria TACO sem mapeamento: ${row[idx.categoria]}`);
  const nome = nomeLimpo(row[idx.descricao]);
  const sodium = Math.round(num(row[idx.sodium]));
  linhas.push(
    `  [${JSON.stringify(nome)}, ${JSON.stringify(categoria)}, ${Math.round(num(row[idx.kcal]))}, ` +
      `${r1(num(row[idx.carbs]))}, ${r1(num(row[idx.protein]))}, ${r1(num(row[idx.fat]))}, ` +
      `${r1(num(row[idx.fiber]))}, ${sodium}],`,
  );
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
`;

const destino = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'db', 'taco-foods.ts');
writeFileSync(destino, out);
console.log(`${linhas.length} alimentos TACO -> ${destino}`);
