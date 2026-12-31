import type { Backup, Food, LogEntry, MealItem, Profile, SavedMeal } from '../db/types';
import { timeLabel, todayISO } from './dates';
import { glucoseStatus } from './health';
import { mealTotals } from './selectors';

export { BACKUP_VERSION } from './backup-version';
import { BACKUP_VERSION } from './backup-version';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isNum = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isStr = (value: unknown): value is string => typeof value === 'string' && value.length > 0;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function validMealItem(value: unknown): value is MealItem {
  if (!isRecord(value)) return false;
  return (
    isStr(value.name) &&
    isNum(value.grams) && value.grams > 0 && value.grams <= 5000 &&
    isNum(value.kcal) && value.kcal >= 0 &&
    isNum(value.carbs) && value.carbs >= 0 &&
    isNum(value.protein) && value.protein >= 0 &&
    isNum(value.fat) && value.fat >= 0 &&
    isNum(value.fiber) && value.fiber >= 0
  );
}

function validLog(value: unknown): value is LogEntry {
  if (!isRecord(value)) return false;
  if (!isStr(value.id) || !isStr(value.date) || !DATE_RE.test(value.date) || !isStr(value.createdAt)) return false;
  if (Number.isNaN(new Date(value.createdAt).getTime())) return false;
  switch (value.kind) {
    case 'meal':
      return ['cafe', 'almoco', 'jantar', 'lanche', 'ceia'].includes(String(value.mealType)) &&
        Array.isArray(value.items) && value.items.length > 0 && value.items.every(validMealItem);
    case 'water':
      return isNum(value.ml) && value.ml > 0 && value.ml <= 10000;
    case 'glucose':
      return isNum(value.mgdl) && value.mgdl >= 20 && value.mgdl <= 600 &&
        ['jejum', 'pre', 'pos', 'dormir', 'aleatorio'].includes(String(value.context));
    case 'weight':
      return isNum(value.kg) && value.kg >= 25 && value.kg <= 350;
    case 'insulin':
      return isNum(value.units) && value.units > 0 && value.units <= 100 &&
        ['rapida', 'basal'].includes(String(value.insulinType));
    case 'hypo':
      return isNum(value.mgdl) && value.mgdl >= 20 && value.mgdl <= 600 &&
        isNum(value.treatmentGrams) && value.treatmentGrams >= 0 && value.treatmentGrams <= 200;
    case 'exercise':
      return isStr(value.activity) && isNum(value.minutes) && value.minutes > 0 && value.minutes <= 1440 &&
        isNum(value.kcal) && value.kcal >= 0 && value.kcal <= 5000;
    default:
      return false;
  }
}

function validFood(value: unknown): value is Food {
  if (!isRecord(value) || !isRecord(value.per100)) return false;
  const p = value.per100;
  return isStr(value.id) && isStr(value.name) &&
    isNum(p.kcal) && isNum(p.carbs) && isNum(p.protein) && isNum(p.fat) && isNum(p.fiber) &&
    Array.isArray(value.portions);
}

function validSavedMeal(value: unknown): value is SavedMeal {
  if (!isRecord(value)) return false;
  return isStr(value.id) && isStr(value.name) && Array.isArray(value.items) && value.items.length > 0 && value.items.every(validMealItem);
}

function validProfile(value: unknown): value is Profile {
  if (!isRecord(value)) return false;
  return value.id === 'me' && isNum(value.heightCm) && value.heightCm >= 80 && value.heightCm <= 250 &&
    isNum(value.weightKg) && value.weightKg >= 25 && value.weightKg <= 350;
}

export interface BackupValidation {
  backup: Backup;
  /** Registros descartados por estarem malformados */
  skipped: number;
}

/**
 * Valida um backup antes de tocar no banco: registros malformados são
 * descartados (e contados), nunca gravados. Aceita versões 1 e 2.
 */
export function validateBackup(data: unknown): BackupValidation {
  if (!isRecord(data) || data.app !== 'vitalis') throw new Error('Este arquivo não é um backup do Vitalis.');
  const version = isNum(data.version) ? data.version : 1;
  if (version > BACKUP_VERSION) {
    throw new Error(`Backup de uma versão mais nova do Vitalis (v${version}). Atualize o app antes de importar.`);
  }
  if (!Array.isArray(data.logs)) throw new Error('Backup sem registro de dados.');

  let skipped = 0;
  const logs = data.logs.filter((log): log is LogEntry => {
    const ok = validLog(log);
    if (!ok) skipped += 1;
    return ok;
  });
  const foodsRaw = Array.isArray(data.foods) ? data.foods : [];
  const foods = foodsRaw.filter((food): food is Food => {
    const ok = validFood(food);
    if (!ok) skipped += 1;
    return ok;
  });
  const savedRaw = Array.isArray(data.savedMeals) ? data.savedMeals : [];
  const savedMeals = savedRaw.filter((meal): meal is SavedMeal => {
    const ok = validSavedMeal(meal);
    if (!ok) skipped += 1;
    return ok;
  });

  let profile: Profile | null = null;
  if (data.profile != null) {
    if (!validProfile(data.profile)) throw new Error('Perfil inválido no backup.');
    profile = data.profile;
  }

  return {
    backup: {
      app: 'vitalis',
      version,
      exportedAt: isStr(data.exportedAt) ? data.exportedAt : new Date().toISOString(),
      profile,
      logs,
      foods,
      savedMeals,
    },
    skipped,
  };
}

export function parseBackupText(text: string): Backup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  return validateBackup(parsed).backup;
}

export function downloadText(filename: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadBackup(backup: Backup): void {
  downloadText(`vitalis-backup-${todayISO()}.json`, JSON.stringify(backup, null, 2));
}

const csvCell = (value: string | number | undefined): string => {
  const text = value === undefined || value === null ? '' : String(value);
  return /[",;\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function logsToCsv(logs: LogEntry[]): string {
  const header = ['tipo', 'data', 'hora', 'detalhe', 'kcal', 'carboidratos_g', 'proteina_g', 'gordura_g', 'fibra_g', 'acucar_g', 'sodio_mg', 'agua_ml', 'glicemia_mgdl', 'contexto', 'peso_kg', 'insulina_u', 'exercicio_min', 'exercicio_kcal'];
  const rows: (string | number)[][] = [header];

  for (const log of [...logs].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    const base = [log.kind, log.date, timeLabel(log.createdAt)];
    if (log.kind === 'meal') {
      const totals = mealTotals(log);
      rows.push([
        ...base,
        log.items.map((item) => `${item.name} (${item.grams} g)`).join(' + '),
        Math.round(totals.kcal),
        totals.carbs.toFixed(1),
        totals.protein.toFixed(1),
        totals.fat.toFixed(1),
        totals.fiber.toFixed(1),
        totals.sugar ? totals.sugar.toFixed(1) : '',
        totals.sodium ? Math.round(totals.sodium) : '',
        '', '', '', '', '', '', '',
      ]);
    } else if (log.kind === 'water') {
      rows.push([...base, log.label ?? 'Água', '', '', '', '', '', '', '', log.ml, '', '', '', '', '', '']);
    } else if (log.kind === 'glucose') {
      rows.push([...base, glucoseStatus(log.mgdl).label, '', '', '', '', '', '', '', '', log.mgdl, log.context, '', '', '', '']);
    } else if (log.kind === 'weight') {
      rows.push([...base, 'Peso', '', '', '', '', '', '', '', '', '', '', log.kg, '', '', '']);
    } else if (log.kind === 'insulin') {
      rows.push([...base, log.insulinType === 'basal' ? 'Insulina basal' : 'Insulina rápida', '', '', '', '', '', '', '', '', '', '', '', log.units, '', '']);
    } else if (log.kind === 'hypo') {
      rows.push([...base, `Hipoglicemia tratada com ${log.treatmentGrams} g de carboidrato rápido`, '', '', '', '', '', '', '', '', log.mgdl, log.resolvedMgdl ? `após: ${log.resolvedMgdl}` : '', '', '', '', '']);
    } else if (log.kind === 'exercise') {
      rows.push([...base, log.activity, '', '', '', '', '', '', '', '', '', '', '', '', log.minutes, log.kcal]);
    }
  }

  return `\uFEFF${rows.map((row) => row.map(csvCell).join(';')).join('\r\n')}`;
}

export function downloadCsv(logs: LogEntry[]): void {
  downloadText(`vitalis-registros-${todayISO()}.csv`, logsToCsv(logs), 'text/csv');
}
