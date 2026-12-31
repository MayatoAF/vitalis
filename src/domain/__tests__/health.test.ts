import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE, type LogEntry } from '../../db/types';
import { bolusSuggestion, calcBMR, calcGoals, exerciseKcal, glucoseStats, insulinOnBoard, streakDays } from '../health';

describe('bolusSuggestion', () => {
  const base = { carbs: 45, icr: 10, isf: 50, currentGlucose: 160, targetGlucose: 110 };

  it('soma refeição e correção e arredonda a 0,5 U', () => {
    const result = bolusSuggestion(base);
    expect(result.valid).toBe(true);
    expect(result.carbUnits).toBeCloseTo(4.5);
    expect(result.correctionUnits).toBeCloseTo(1);
    expect(result.total).toBe(5.5);
  });

  it('desconta insulina ativa', () => {
    expect(bolusSuggestion({ ...base, iob: 2 }).total).toBe(3.5);
  });

  it('respeita incremento de bomba', () => {
    expect(bolusSuggestion({ ...base, carbs: 47, doseStep: 0.05 }).total).toBeCloseTo(5.7);
  });

  it('rejeita carboidrato absurdo (erro de digitação)', () => {
    const result = bolusSuggestion({ ...base, carbs: 4500 });
    expect(result.valid).toBe(false);
    expect(result.total).toBe(0);
  });

  it('rejeita glicemia fora da faixa plausível', () => {
    expect(bolusSuggestion({ ...base, currentGlucose: 1600 }).valid).toBe(false);
    expect(bolusSuggestion({ ...base, currentGlucose: 5 }).valid).toBe(false);
  });

  it('rejeita dose calculada acima do teto', () => {
    expect(bolusSuggestion({ carbs: 300, icr: 3, isf: 20, currentGlucose: 600, targetGlucose: 110 }).valid).toBe(false);
  });

  it('avisa hipoglicemia', () => {
    expect(bolusSuggestion({ ...base, currentGlucose: 60 }).warning).toContain('hipoglicemia');
  });

  it('sem ICR não sugere dose', () => {
    expect(bolusSuggestion({ ...base, icr: 0 }).valid).toBe(false);
  });
});

describe('insulinOnBoard', () => {
  const now = new Date('2026-12-31T12:00:00');
  const dose = (hoursAgo: number, units: number, type: 'rapida' | 'basal' = 'rapida'): LogEntry => ({
    id: `d-${hoursAgo}-${type}`,
    kind: 'insulin',
    date: '2026-12-31',
    createdAt: new Date(now.getTime() - hoursAgo * 3_600_000).toISOString(),
    units,
    insulinType: type,
  });

  it('dose recém-aplicada está quase toda ativa', () => {
    expect(insulinOnBoard([dose(0, 6)], now, 4).units).toBeCloseTo(6);
  });

  it('decai até zero no fim do tempo de ação', () => {
    expect(insulinOnBoard([dose(4, 6)], now, 4).units).toBe(0);
    expect(insulinOnBoard([dose(2, 6)], now, 4).units).toBeCloseTo(1.5);
  });

  it('ignora insulina basal e soma doses', () => {
    const result = insulinOnBoard([dose(1, 4), dose(1, 20, 'basal'), dose(3, 4)], now, 4);
    expect(result.units).toBeCloseTo(4 * 0.5625 + 4 * 0.0625);
    expect(result.minutesSinceLast).toBe(60);
  });
});

describe('metas e metabolismo', () => {
  it('BMR Mifflin-St Jeor', () => {
    const profile = { ...DEFAULT_PROFILE, sex: 'm' as const, weightKg: 80, heightCm: 180, birthDate: '1996-01-01' };
    // idade ~30: 10*80 + 6,25*180 - 5*30 + 5 = 1780 (varia com o ano corrente)
    expect(calcBMR(profile)).toBeGreaterThan(1650);
    expect(calcBMR(profile)).toBeLessThan(1850);
  });

  it('meta calórica respeita o piso de segurança', () => {
    const goals = calcGoals({ ...DEFAULT_PROFILE, sex: 'f', weightKg: 45, heightCm: 150, goal: 'perder', rateKgWeek: 1, activity: 'sedentario' });
    expect(goals.kcal).toBeGreaterThanOrEqual(1200);
  });

  it('macros somam perto da meta', () => {
    const goals = calcGoals({ ...DEFAULT_PROFILE, weightKg: 70, heightCm: 170 });
    const macroKcal = goals.protein * 4 + goals.carbs * 4 + goals.fat * 9;
    expect(Math.abs(macroKcal - goals.kcal)).toBeLessThan(goals.kcal * 0.08);
  });
});

describe('glucoseStats', () => {
  it('calcula média, tempo na meta e GMI', () => {
    const stats = glucoseStats([70, 110, 180, 250, 50]);
    expect(stats.count).toBe(5);
    expect(stats.inRange).toBeCloseTo(60);
    expect(stats.gmi).toBeCloseTo(3.31 + 0.02392 * stats.avg);
  });

  it('sem leituras retorna zeros', () => {
    expect(glucoseStats([]).count).toBe(0);
  });
});

describe('exerciseKcal e streak', () => {
  it('MET × peso × horas', () => {
    expect(exerciseKcal('caminhada-rapida', 70, 60)).toBe(350);
  });

  it('sequência pode começar ontem', () => {
    expect(streakDays(['2026-12-29', '2026-12-30'], '2026-12-31')).toBe(2);
    expect(streakDays(['2026-12-31', '2026-12-30'], '2026-12-31')).toBe(2);
    expect(streakDays([], '2026-12-31')).toBe(0);
  });
});
