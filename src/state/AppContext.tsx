import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { db } from '../db/db';
import {
  DEFAULT_PROFILE,
  type Food,
  type Goals,
  type LogEntry,
  type LogWhen,
  type MealItem,
  type MealType,
  type Profile,
  type GlucoseContext,
  type SavedMeal,
} from '../db/types';
import { makeId, nowISO, todayISO } from '../domain/dates';
import { buildDemoData } from '../domain/demo';
import { calcGoals } from '../domain/health';
import { validateBackup } from '../domain/backup';
import { checkReminders } from '../domain/reminders';

export interface AppActions {
  saveProfile: (patch: Partial<Profile>) => Promise<void>;
  addMeal: (mealType: MealType, items: MealItem[], note?: string, when?: LogWhen) => Promise<void>;
  addWater: (ml: number, label?: string, when?: LogWhen) => Promise<void>;
  addGlucose: (mgdl: number, context: GlucoseContext, note?: string, when?: LogWhen) => Promise<void>;
  addWeight: (kg: number, bodyFat?: number, when?: LogWhen) => Promise<void>;
  addInsulin: (units: number, insulinType: 'rapida' | 'basal', when?: LogWhen) => Promise<void>;
  addExercise: (activity: string, minutes: number, kcal: number, when?: LogWhen) => Promise<void>;
  addHypo: (mgdl: number, treatmentGrams: number, resolvedMgdl?: number, when?: LogWhen) => Promise<void>;
  importGlucose: (entries: { mgdl: number; createdAt: string; date: string }[]) => Promise<{ added: number; skipped: number }>;
  updateLog: (log: LogEntry) => Promise<void>;
  deleteLog: (id: string) => Promise<LogEntry | null>;
  restoreLog: (log: LogEntry) => Promise<void>;
  addCustomFood: (food: Omit<Food, 'id'> & { id?: string }) => Promise<void>;
  updateFood: (food: Food) => Promise<void>;
  deleteFood: (id: string) => Promise<void>;
  toggleFavorite: (food: Food) => Promise<void>;
  saveMealTemplate: (name: string, mealType: MealType, items: MealItem[]) => Promise<void>;
  deleteMealTemplate: (id: string) => Promise<void>;
  loadDemo: () => Promise<void>;
  clearAll: () => Promise<void>;
  importBackup: (backup: unknown) => Promise<{ logs: number; foods: number; skipped: number }>;
  refresh: () => Promise<void>;
  setTheme: (theme: Profile['theme']) => Promise<void>;
}

interface AppContextValue {
  ready: boolean;
  error: string | null;
  profile: Profile | null;
  logs: LogEntry[];
  foods: Food[];
  savedMeals: SavedMeal[];
  goals: Goals;
  today: string;
  storageMode: 'indexeddb' | 'memory';
  actions: AppActions;
}

const AppContext = createContext<AppContextValue | null>(null);
const SYNC_CHANNEL = 'vitalis-sync';

const loadAll = async () => {
  await db.open();
  const [profile, logs, foods, savedMeals] = await Promise.all([
    db.getProfile(),
    db.listLogs(),
    db.listFoods(),
    db.listSavedMeals(),
  ]);
  return { profile, logs, foods, savedMeals };
};

const whenOrNow = (when?: LogWhen): LogWhen => when ?? { date: todayISO(), createdAt: nowISO() };

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>([]);
  const [today, setToday] = useState(todayISO());
  const mounted = useRef(true);
  const profileRef = useRef<Profile | null>(null);
  const logsRef = useRef<LogEntry[]>([]);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);
  useEffect(() => {
    logsRef.current = logs;
  }, [logs]);

  const applyData = useCallback((data: Awaited<ReturnType<typeof loadAll>>) => {
    profileRef.current = data.profile;
    setProfile(data.profile);
    setLogs(data.logs);
    setFoods(data.foods);
    setSavedMeals(data.savedMeals);
  }, []);

  const refresh = useCallback(async () => {
    applyData(await loadAll());
  }, [applyData]);

  /** Avisa outras abas abertas para recarregarem (mesmo aparelho, mesmo banco). */
  const broadcast = useCallback(() => {
    try {
      channelRef.current?.postMessage({ type: 'changed', at: Date.now() });
    } catch {
      /* canal opcional */
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    (async () => {
      try {
        const data = await loadAll();
        if (!mounted.current) return;
        applyData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Falha ao carregar os dados');
      } finally {
        if (mounted.current) setReady(true);
      }
    })();
    return () => {
      mounted.current = false;
    };
  }, [applyData]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(SYNC_CHANNEL);
    channelRef.current = channel;
    channel.onmessage = () => {
      void refresh();
    };
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [refresh]);

  useEffect(() => {
    const check = () => setToday(todayISO());
    const interval = window.setInterval(check, 60_000);
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);

  // Lembretes opt-in (água, glicemia pós-refeição, pesagem)
  useEffect(() => {
    if (!profile?.onboarded || !profile.reminders) return;
    const run = () => checkReminders(profileRef.current, logsRef.current);
    run();
    const interval = window.setInterval(run, 60_000);
    return () => window.clearInterval(interval);
  }, [profile?.onboarded, profile?.reminders]);

  const goals = useMemo(() => calcGoals(profile ?? DEFAULT_PROFILE), [profile]);

  const saveProfile = useCallback(
    async (patch: Partial<Profile>) => {
      const base = profileRef.current ?? { ...DEFAULT_PROFILE, createdAt: nowISO(), onboarded: true };
      const next: Profile = { ...base, ...patch, id: 'me', updatedAt: nowISO() };
      profileRef.current = next;
      setProfile(next);
      await db.saveProfile(next);
      broadcast();
    },
    [broadcast],
  );

  const setTheme = useCallback(
    async (theme: Profile['theme']) => {
      await saveProfile({ theme });
    },
    [saveProfile],
  );

  const persistLog = useCallback(
    async (log: LogEntry) => {
      await db.putLog(log);
      setLogs((prev) => [...prev.filter((item) => item.id !== log.id), log].sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
      broadcast();
    },
    [broadcast],
  );

  const addMeal = useCallback(
    async (mealType: MealType, items: MealItem[], note?: string, when?: LogWhen) => {
      const at = whenOrNow(when);
      await persistLog({ id: makeId(), kind: 'meal', date: at.date, createdAt: at.createdAt, mealType, items, note });
    },
    [persistLog],
  );

  const addWater = useCallback(
    async (ml: number, label?: string, when?: LogWhen) => {
      if (!Number.isFinite(ml) || ml <= 0) return;
      const at = whenOrNow(when);
      await persistLog({ id: makeId(), kind: 'water', date: at.date, createdAt: at.createdAt, ml: Math.round(ml), label });
    },
    [persistLog],
  );

  const addGlucose = useCallback(
    async (mgdl: number, context: GlucoseContext, note?: string, when?: LogWhen) => {
      if (!Number.isFinite(mgdl) || mgdl <= 0) return;
      const at = whenOrNow(when);
      await persistLog({ id: makeId(), kind: 'glucose', date: at.date, createdAt: at.createdAt, mgdl: Math.round(mgdl), context, note });
    },
    [persistLog],
  );

  const addWeight = useCallback(
    async (kg: number, bodyFat?: number, when?: LogWhen) => {
      if (!Number.isFinite(kg) || kg <= 0) return;
      const at = whenOrNow(when);
      const rounded = Math.round(kg * 10) / 10;
      await persistLog({ id: makeId(), kind: 'weight', date: at.date, createdAt: at.createdAt, kg: rounded, bodyFat });
      // Só a pesagem de hoje atualiza o peso do perfil (retroagir não reescreve o presente)
      if (at.date === todayISO()) await saveProfile({ weightKg: rounded });
    },
    [persistLog, saveProfile],
  );

  const addInsulin = useCallback(
    async (units: number, insulinType: 'rapida' | 'basal', when?: LogWhen) => {
      if (!Number.isFinite(units) || units <= 0) return;
      const at = whenOrNow(when);
      const step = profileRef.current?.doseStep && profileRef.current.doseStep > 0 ? profileRef.current.doseStep : 0.5;
      await persistLog({
        id: makeId(),
        kind: 'insulin',
        date: at.date,
        createdAt: at.createdAt,
        units: Math.round(units / step) * step,
        insulinType,
      });
    },
    [persistLog],
  );

  const addExercise = useCallback(
    async (activity: string, minutes: number, kcal: number, when?: LogWhen) => {
      if (!Number.isFinite(minutes) || minutes <= 0) return;
      const at = whenOrNow(when);
      await persistLog({
        id: makeId(),
        kind: 'exercise',
        date: at.date,
        createdAt: at.createdAt,
        activity,
        minutes: Math.round(minutes),
        kcal: Math.max(0, Math.round(kcal)),
      });
    },
    [persistLog],
  );

  const addHypo = useCallback(
    async (mgdl: number, treatmentGrams: number, resolvedMgdl?: number, when?: LogWhen) => {
      if (!Number.isFinite(mgdl) || mgdl <= 0) return;
      const at = whenOrNow(when);
      await persistLog({
        id: makeId(), kind: 'hypo', date: at.date, createdAt: at.createdAt,
        mgdl: Math.round(mgdl), treatmentGrams: Math.max(0, Math.round(treatmentGrams)),
        ...(resolvedMgdl && resolvedMgdl > 0 ? { resolvedMgdl: Math.round(resolvedMgdl) } : {}),
      });
      // A leitura que resolveu também entra no histórico de glicemia
      if (resolvedMgdl && resolvedMgdl > 0) {
        await persistLog({ id: makeId(), kind: 'glucose', date: at.date, createdAt: new Date().toISOString(), mgdl: Math.round(resolvedMgdl), context: 'aleatorio', note: 'Após tratamento de hipoglicemia' });
      }
    },
    [persistLog],
  );

  const importGlucose = useCallback(
    async (entries: { mgdl: number; createdAt: string; date: string }[]) => {
      const existing = new Set(
        logsRef.current.filter((log) => log.kind === 'glucose').map((log) => `${log.createdAt}|${log.kind === 'glucose' ? log.mgdl : ''}`),
      );
      let added = 0;
      let skipped = 0;
      for (const entry of entries) {
        if (existing.has(`${entry.createdAt}|${entry.mgdl}`)) { skipped += 1; continue; }
        await db.putLog({ id: makeId(), kind: 'glucose', date: entry.date, createdAt: entry.createdAt, mgdl: entry.mgdl, context: 'aleatorio', note: 'Importado do sensor' });
        added += 1;
      }
      if (added) { await refresh(); broadcast(); }
      return { added, skipped };
    },
    [refresh, broadcast],
  );

  const updateLog = useCallback(
    async (log: LogEntry) => {
      await persistLog(log);
      if (log.kind === 'weight' && log.date === todayISO()) await saveProfile({ weightKg: log.kg });
    },
    [persistLog, saveProfile],
  );

  const deleteLog = useCallback(
    async (id: string): Promise<LogEntry | null> => {
      const removed = logsRef.current.find((log) => log.id === id) ?? null;
      await db.deleteLog(id);
      setLogs((prev) => prev.filter((log) => log.id !== id));
      broadcast();
      return removed;
    },
    [broadcast],
  );

  const restoreLog = useCallback(
    async (log: LogEntry) => {
      await persistLog(log);
    },
    [persistLog],
  );

  const addCustomFood = useCallback(
    async (food: Omit<Food, 'id'> & { id?: string }) => {
      const full: Food = { ...food, id: food.id ?? `custom-${makeId()}`, custom: true };
      await db.putFood(full);
      setFoods((prev) => [full, ...prev.filter((item) => item.id !== full.id)]);
      broadcast();
    },
    [broadcast],
  );

  const updateFood = useCallback(
    async (food: Food) => {
      await db.putFood(food);
      setFoods((prev) => prev.map((item) => (item.id === food.id ? food : item)));
      broadcast();
    },
    [broadcast],
  );

  const deleteFood = useCallback(
    async (id: string) => {
      await db.deleteFood(id);
      setFoods((prev) => prev.filter((item) => item.id !== id));
      broadcast();
    },
    [broadcast],
  );

  const toggleFavorite = useCallback(
    async (food: Food) => {
      const updated = { ...food, favorite: !food.favorite };
      await db.putFood(updated);
      setFoods((prev) => prev.map((item) => (item.id === food.id ? updated : item)));
      broadcast();
    },
    [broadcast],
  );

  const saveMealTemplate = useCallback(
    async (name: string, mealType: MealType, items: MealItem[]) => {
      const meal: SavedMeal = { id: makeId(), name: name.trim() || 'Refeição salva', mealType, items, createdAt: nowISO() };
      await db.putSavedMeal(meal);
      setSavedMeals((prev) => [...prev, meal].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')));
      broadcast();
    },
    [broadcast],
  );

  const deleteMealTemplate = useCallback(
    async (id: string) => {
      await db.deleteSavedMeal(id);
      setSavedMeals((prev) => prev.filter((meal) => meal.id !== id));
      broadcast();
    },
    [broadcast],
  );

  const loadDemo = useCallback(async () => {
    const base = profileRef.current ?? { ...DEFAULT_PROFILE, createdAt: nowISO() };
    const demo = buildDemoData(base, 21);
    const nextProfile: Profile = { ...base, ...demo.profilePatch, id: 'me', updatedAt: nowISO() };
    await db.clearLogs();
    await db.putLogs(demo.logs);
    await db.saveProfile(nextProfile);
    profileRef.current = nextProfile;
    setProfile(nextProfile);
    setLogs(demo.logs);
    broadcast();
  }, [broadcast]);

  const clearAll = useCallback(async () => {
    await db.clearAll();
    profileRef.current = null;
    setProfile(null);
    setLogs([]);
    setSavedMeals([]);
    setFoods(await db.listFoods());
    broadcast();
  }, [broadcast]);

  const importBackup = useCallback(
    async (backup: unknown) => {
      const { backup: data, skipped } = validateBackup(backup);
      await db.importBackup(data);
      applyData(await loadAll());
      broadcast();
      return { logs: data.logs.length, foods: data.foods.length, skipped };
    },
    [applyData, broadcast],
  );

  useEffect(() => {
    if (profile?.onboarded) void db.requestPersistence();
  }, [profile?.onboarded]);

  useEffect(() => {
    if (!profile) return;
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const resolved = profile.theme === 'auto' ? (media.matches ? 'light' : 'dark') : profile.theme;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', resolved === 'light' ? '#f4f6fb' : '#070b16');
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [profile]);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      error,
      profile,
      logs,
      foods,
      savedMeals,
      goals,
      today,
      storageMode: db.fallback ? 'memory' : 'indexeddb',
      actions: {
        saveProfile,
        addMeal,
        addWater,
        addGlucose,
        addWeight,
        addInsulin,
        addExercise,
        addHypo,
        importGlucose,
        updateLog,
        deleteLog,
        restoreLog,
        addCustomFood,
        updateFood,
        deleteFood,
        toggleFavorite,
        saveMealTemplate,
        deleteMealTemplate,
        loadDemo,
        clearAll,
        importBackup,
        refresh,
        setTheme,
      },
    }),
    [ready, error, profile, logs, foods, savedMeals, goals, today, saveProfile, addMeal, addWater, addGlucose, addWeight, addInsulin, addExercise, addHypo, importGlucose, updateLog, deleteLog, restoreLog, addCustomFood, updateFood, deleteFood, toggleFavorite, saveMealTemplate, deleteMealTemplate, loadDemo, clearAll, importBackup, refresh, setTheme],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp precisa estar dentro de AppProvider');
  return ctx;
}
