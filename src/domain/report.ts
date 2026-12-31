import type { LogEntry, Profile } from '../db/types';
import { addDays, todayISO } from './dates';
import { glucoseStats } from './health';
import { mealsTotals } from './selectors';

export interface MedicalReport {
  days: number;
  from: string;
  to: string;
  glucose: ReturnType<typeof glucoseStats>;
  glucoseByContext: { context: string; count: number; avg: number }[];
  hypoCount: number;
  hypoTreated: number;
  insulinRapidPerDay: number;
  insulinBasalPerDay: number;
  carbsPerDay: number;
  kcalPerDay: number;
  mealsPerDay: number;
  weightStart: number | null;
  weightEnd: number | null;
  exerciseMinutesPerWeek: number;
}

const CONTEXT_LABELS: Record<string, string> = {
  jejum: 'Jejum',
  pre: 'Antes da refeição',
  pos: 'Depois da refeição',
  dormir: 'Antes de dormir',
  aleatorio: 'Aleatório',
};

/** Resumo do período para levar à consulta (14 ou 30 dias). */
export function buildReport(logs: LogEntry[], profile: Profile, days = 14): MedicalReport {
  const to = todayISO();
  const from = addDays(to, -(days - 1));
  const inRange = logs.filter((log) => log.date >= from && log.date <= to);

  const glucoses = inRange.filter((log) => log.kind === 'glucose');
  const byContext = new Map<string, number[]>();
  for (const log of glucoses) {
    if (log.kind !== 'glucose') continue;
    const list = byContext.get(log.context) ?? [];
    list.push(log.mgdl);
    byContext.set(log.context, list);
  }

  const hypos = inRange.filter((log) => log.kind === 'hypo');
  const insulin = inRange.filter((log) => log.kind === 'insulin');
  const rapid = insulin.filter((log) => log.kind === 'insulin' && log.insulinType === 'rapida');
  const basal = insulin.filter((log) => log.kind === 'insulin' && log.insulinType === 'basal');
  const sumUnits = (list: LogEntry[]) =>
    list.reduce((acc, log) => acc + (log.kind === 'insulin' ? log.units : 0), 0);

  const meals = inRange.filter((log) => log.kind === 'meal');
  const totals = mealsTotals(meals.filter((log): log is Extract<LogEntry, { kind: 'meal' }> => log.kind === 'meal'));

  const weights = inRange
    .filter((log) => log.kind === 'weight')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const exerciseMinutes = inRange.reduce(
    (acc, log) => acc + (log.kind === 'exercise' ? log.minutes : 0),
    0,
  );

  return {
    days,
    from,
    to,
    glucose: glucoseStats(
      glucoses.map((log) => (log.kind === 'glucose' ? log.mgdl : 0)),
      profile.glucoseLow,
      profile.glucoseHigh,
    ),
    glucoseByContext: [...byContext.entries()].map(([context, values]) => ({
      context: CONTEXT_LABELS[context] ?? context,
      count: values.length,
      avg: values.reduce((a, b) => a + b, 0) / values.length,
    })),
    hypoCount: hypos.length,
    hypoTreated: hypos.filter((log) => log.kind === 'hypo' && log.treatmentGrams > 0).length,
    insulinRapidPerDay: sumUnits(rapid) / days,
    insulinBasalPerDay: sumUnits(basal) / days,
    carbsPerDay: totals.carbs / days,
    kcalPerDay: totals.kcal / days,
    mealsPerDay: meals.length / days,
    weightStart: weights.length && weights[0].kind === 'weight' ? weights[0].kg : null,
    weightEnd: weights.length && weights[weights.length - 1].kind === 'weight'
      ? (weights[weights.length - 1] as Extract<LogEntry, { kind: 'weight' }>).kg
      : null,
    exerciseMinutesPerWeek: (exerciseMinutes / days) * 7,
  };
}
