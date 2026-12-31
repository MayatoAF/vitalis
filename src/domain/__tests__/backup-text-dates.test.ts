import { describe, expect, it } from 'vitest';
import { logsToCsv, validateBackup } from '../backup';
import { matchesQuery, normalizeText } from '../text';
import { addDays, ageFromBirth, lastNDays, whenFromInputs } from '../dates';
import type { LogEntry } from '../../db/types';

describe('validateBackup', () => {
  const validLog = {
    id: '1', kind: 'water', date: '2026-12-30', createdAt: '2026-12-30T10:00:00.000Z', ml: 250,
  };

  it('aceita backup v1 e descarta registros malformados contando os descartados', () => {
    const { backup, skipped } = validateBackup({
      app: 'vitalis',
      version: 1,
      profile: null,
      logs: [validLog, { id: '2', kind: 'glucose', date: 'x', createdAt: 'y', mgdl: 99999, context: 'jejum' }, { lixo: true }],
      foods: [],
    });
    expect(backup.logs).toHaveLength(1);
    expect(skipped).toBe(2);
  });

  it('rejeita arquivo de outro app e versão futura', () => {
    expect(() => validateBackup({ app: 'outro', logs: [] })).toThrow();
    expect(() => validateBackup({ app: 'vitalis', version: 99, logs: [] })).toThrow(/versão mais nova/);
  });

  it('rejeita refeição sem itens válidos', () => {
    const { backup, skipped } = validateBackup({
      app: 'vitalis', version: 2, profile: null, foods: [],
      logs: [{ id: '3', kind: 'meal', date: '2026-12-30', createdAt: '2026-12-30T12:00:00.000Z', mealType: 'almoco', items: [{ name: 'X' }] }],
    });
    expect(backup.logs).toHaveLength(0);
    expect(skipped).toBe(1);
  });
});

describe('busca sem acento', () => {
  it('normaliza e casa por palavras', () => {
    expect(normalizeText('Feijão Carioca')).toBe('feijao carioca');
    expect(matchesQuery('Feijão carioca cozido', 'feijao')).toBe(true);
    expect(matchesQuery('Pão francês', 'pao frances')).toBe(true);
    expect(matchesQuery('Arroz branco', 'feijao')).toBe(false);
  });
});

describe('datas', () => {
  it('addDays atravessa mês e ano', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('lastNDays termina hoje', () => {
    const days = lastNDays(7, '2026-12-31');
    expect(days).toHaveLength(7);
    expect(days[6]).toBe('2026-12-31');
  });

  it('idade a partir do nascimento', () => {
    expect(ageFromBirth('')).toBeNull();
    expect(ageFromBirth('2999-01-01')).toBeNull();
  });

  it('whenFromInputs monta data local', () => {
    const when = whenFromInputs('2026-12-30', '08:30');
    expect(when.date).toBe('2026-12-30');
    expect(new Date(when.createdAt).getHours()).toBe(8);
  });
});

describe('CSV', () => {
  it('inclui exercício e escapa separadores', () => {
    const logs: LogEntry[] = [
      { id: '1', kind: 'exercise', date: '2026-12-30', createdAt: '2026-12-30T18:00:00.000Z', activity: 'Corrida; leve', minutes: 30, kcal: 300 },
    ];
    const csv = logsToCsv(logs);
    expect(csv).toContain('exercicio_min');
    expect(csv).toContain('"Corrida; leve"');
    expect(csv).toContain(';30;300');
  });
});
