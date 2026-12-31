import { describe, expect, it } from 'vitest';
import { SEED_FOODS } from '../../db/foods';
import { TACO_ROWS } from '../../db/taco-foods';
import { DEFAULT_PROFILE, type LogEntry } from '../../db/types';
import { bolusParamsForMeal, movingAverage, weightProjection } from '../health';
import { parseLibreCsv } from '../libre';
import { recipeNutrition } from '../recipes';
import { buildReport } from '../report';
import { searchRank } from '../text';

describe('base de alimentos (TACO)', () => {
  it('tem os 597 alimentos da TACO e 695 no total', () => {
    expect(TACO_ROWS).toHaveLength(597);
    expect(SEED_FOODS).toHaveLength(695);
  });

  it('ids únicos e valores plausíveis', () => {
    const ids = new Set(SEED_FOODS.map((food) => food.id));
    expect(ids.size).toBe(SEED_FOODS.length);
    for (const food of SEED_FOODS) {
      expect(food.per100.kcal).toBeGreaterThanOrEqual(0);
      expect(food.per100.kcal).toBeLessThanOrEqual(950);
      expect(food.portions.length).toBeGreaterThan(0);
      expect(food.portions.every((portion) => portion.grams > 0)).toBe(true);
    }
  });

  it('valores conferem com a tabela original (amostra)', () => {
    const feijao = SEED_FOODS.find((food) => food.name === 'Feijão carioca cozido');
    expect(feijao?.per100).toMatchObject({ kcal: 76, carbs: 13.6, protein: 4.8 });
    const acai = SEED_FOODS.find((food) => food.name === 'Açaí polpa com xarope de guaraná e glucose');
    expect(acai?.per100).toMatchObject({ kcal: 110, carbs: 21.5, sodium: 15 });
  });

  it('alimentos TACO ganham porções caseiras além dos 100 g', () => {
    const comPorcaoCaseira = SEED_FOODS.filter((food) =>
      food.portions.some((portion) => portion.grams !== 100),
    );
    expect(comPorcaoCaseira.length).toBeGreaterThan(580);
  });
});

describe('busca com ranking', () => {
  it('quem começa com o termo vem antes de quem só contém', () => {
    expect(searchRank('Arroz branco cozido', 'arroz')).toBeLessThan(
      searchRank('Bolinho de arroz', 'arroz'),
    );
    expect(searchRank('Feijão carioca', 'feijao')).toBeLessThan(
      searchRank('Sopa de feijão com legumes', 'feijao'),
    );
  });
});

describe('ICR/ISF por refeição', () => {
  it('usa o específico quando definido e o geral quando não', () => {
    const profile = { ...DEFAULT_PROFILE, icr: 10, isf: 50, icrByMeal: { cafe: 8 } };
    expect(bolusParamsForMeal(profile, 'cafe')).toEqual({ icr: 8, isf: 50, specific: true });
    expect(bolusParamsForMeal(profile, 'almoco')).toEqual({ icr: 10, isf: 50, specific: false });
  });
});

describe('peso: média móvel e projeção', () => {
  it('média móvel suaviza', () => {
    expect(movingAverage([80, 82, 84], 3)).toEqual([80, 81, 82]);
  });

  it('projeta tendência e data da meta', () => {
    const series = Array.from({ length: 15 }, (_, i) => ({
      date: `2026-12-${String(i + 1).padStart(2, '0')}`,
      kg: 90 - i * 0.1,
    }));
    const projection = weightProjection(series, 85);
    expect(projection.kgPerWeek).toBeCloseTo(-0.7, 1);
    expect(projection.etaDate).not.toBeNull();
  });
});

describe('receitas', () => {
  it('soma ingredientes e divide pelo rendimento', () => {
    const result = recipeNutrition(
      [
        { name: 'Farinha', grams: 200, kcal: 720, carbs: 150, protein: 20, fat: 2, fiber: 5 },
        { name: 'Açúcar', grams: 100, kcal: 387, carbs: 100, protein: 0, fat: 0, fiber: 0 },
      ],
      10,
    );
    expect(result.totalGrams).toBe(300);
    expect(result.perServing.grams).toBe(30);
    expect(result.perServing.kcal).toBe(111);
    expect(result.perServing.carbs).toBe(25);
    expect(result.per100.kcal).toBe(369);
  });
});

describe('importação LibreLink', () => {
  it('lê o CSV brasileiro com cabeçalho duplo', () => {
    const csv = [
      'Paciente,Mayato',
      'Dispositivo,Carimbo de data/hora do dispositivo,Tipo de registro,Glicose histórica mg/dL,Glicose lida mg/dL',
      'Libre,31/12/2026 08:00,0,110,',
      'Libre,31/12/2026 08:15,1,,128',
      'Libre,31/12/2026 08:30,0,,',
    ].join('\n');
    const entries = parseLibreCsv(csv);
    expect(entries).toHaveLength(2);
    expect(entries[0].mgdl).toBe(110);
    expect(entries[1].mgdl).toBe(128);
    expect(entries[0].date).toBe('2026-12-31');
  });

  it('converte mmol/L', () => {
    const csv = [
      'Device Timestamp,Historic Glucose mmol/L',
      '2026-12-31 08:00,6.1',
    ].join('\n');
    const entries = parseLibreCsv(csv);
    expect(entries[0].mgdl).toBe(110);
  });
});

describe('relatório para a consulta', () => {
  it('resume glicemia, insulina e hipos do período', () => {
    const today = new Date().toISOString().slice(0, 10);
    const logs: LogEntry[] = [
      { id: '1', kind: 'glucose', date: today, createdAt: `${today}T08:00:00`, mgdl: 100, context: 'jejum' },
      { id: '2', kind: 'glucose', date: today, createdAt: `${today}T12:00:00`, mgdl: 200, context: 'pos' },
      { id: '3', kind: 'insulin', date: today, createdAt: `${today}T12:05:00`, units: 7, insulinType: 'rapida' },
      { id: '4', kind: 'insulin', date: today, createdAt: `${today}T22:00:00`, units: 14, insulinType: 'basal' },
      { id: '5', kind: 'hypo', date: today, createdAt: `${today}T15:00:00`, mgdl: 62, treatmentGrams: 15, resolvedMgdl: 95 },
    ];
    const report = buildReport(logs, { ...DEFAULT_PROFILE }, 14);
    expect(report.glucose.count).toBe(2);
    expect(report.glucose.avg).toBe(150);
    expect(report.hypoCount).toBe(1);
    expect(report.insulinRapidPerDay).toBeCloseTo(0.5);
    expect(report.insulinBasalPerDay).toBeCloseTo(1);
  });
});
