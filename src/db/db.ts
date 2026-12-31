import { SEED_FOODS, SEED_VERSION } from './foods';
import { BACKUP_VERSION } from '../domain/backup-version';
import type { Backup, Food, LogEntry, Profile, SavedMeal } from './types';

const DB_NAME = 'vitalis-db';
const DB_VERSION = 2;
const S_PROFILE = 'profile';
const S_LOGS = 'logs';
const S_FOODS = 'foods';
const S_META = 'meta';
const S_SAVED = 'savedMeals';

type MetaValue = string | number | boolean | null;

const promisify = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Falha no IndexedDB'));
  });

const txDone = (tx: IDBTransaction): Promise<void> =>
  new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Transação falhou'));
    tx.onabort = () => reject(tx.error ?? new Error('Transação abortada'));
  });

/**
 * Camada de persistência: IndexedDB com fallback em memória
 * (modo privado / navegadores sem suporte), mantendo a API idêntica.
 */
class VitalisDatabase {
  private db: IDBDatabase | null = null;
  private opening: Promise<void> | null = null;
  private memory = {
    profile: new Map<string, Profile>(),
    logs: new Map<string, LogEntry>(),
    foods: new Map<string, Food>(),
    savedMeals: new Map<string, SavedMeal>(),
    meta: new Map<string, MetaValue>(),
  };
  fallback = false;
  lastError: string | null = null;

  get isReady(): boolean {
    return this.db !== null || this.fallback;
  }

  open(): Promise<void> {
    if (this.opening) return this.opening;
    this.opening = new Promise<void>((resolve) => {
      if (!('indexedDB' in globalThis)) {
        this.enableFallback('IndexedDB indisponível neste navegador');
        resolve();
        return;
      }
      let settled = false;
      const finish = () => {
        if (!settled) {
          settled = true;
          resolve();
        }
      };

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(S_PROFILE)) db.createObjectStore(S_PROFILE, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(S_LOGS)) {
          const logs = db.createObjectStore(S_LOGS, { keyPath: 'id' });
          logs.createIndex('date', 'date', { unique: false });
          logs.createIndex('kind', 'kind', { unique: false });
        }
        if (!db.objectStoreNames.contains(S_FOODS)) {
          const foods = db.createObjectStore(S_FOODS, { keyPath: 'id' });
          foods.createIndex('name', 'name', { unique: false });
          for (const food of SEED_FOODS) foods.put(food);
        }
        if (!db.objectStoreNames.contains(S_META)) db.createObjectStore(S_META);
        if (!db.objectStoreNames.contains(S_SAVED)) db.createObjectStore(S_SAVED, { keyPath: 'id' });
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.db.onversionchange = () => {
          // Outra aba atualizou o banco: recarrega para reabrir na versão nova
          // em vez de seguir operando sobre um banco fechado.
          this.db?.close();
          this.db = null;
          window.location.reload();
        };
        void this.syncSeeds().then(finish, finish);
      };

      request.onerror = () => {
        this.enableFallback(request.error?.message ?? 'Não foi possível abrir o banco');
        finish();
      };

      request.onblocked = () => {
        this.lastError = 'Atualização do banco bloqueada por outra aba aberta';
      };

      setTimeout(() => {
        if (!this.db && !this.fallback) {
          this.lastError = 'O banco demorou para responder; usando memória temporária';
          this.enableFallback(this.lastError);
          finish();
        }
      }, 4000);
    });
    return this.opening;
  }

  private enableFallback(reason: string) {
    if (this.fallback) return;
    this.fallback = true;
    this.lastError = reason;
    for (const food of SEED_FOODS) this.memory.foods.set(food.id, food);
    console.warn('[Vitalis] IndexedDB indisponível, usando memória:', reason);
  }

  /**
   * Atualiza a base de alimentos em quem já usa o app: grava a seed nova
   * preservando favoritos (casados por nome) e alimentos personalizados,
   * e remove itens de seed que saíram da base.
   */
  private async syncSeeds(): Promise<void> {
    if (!this.db) return;
    try {
      const current = await promisify<number | undefined>(this.store(S_META, 'readonly').get('seedVersion'));
      if ((current ?? 0) >= SEED_VERSION) return;
      const existing = await promisify<Food[]>(this.store(S_FOODS, 'readonly').getAll());
      const favoriteNames = new Set(existing.filter((food) => food.favorite).map((food) => food.name));
      const seedIds = new Set(SEED_FOODS.map((food) => food.id));
      const tx = this.db.transaction([S_FOODS, S_META], 'readwrite');
      const store = tx.objectStore(S_FOODS);
      for (const food of existing) {
        if (!food.custom && !seedIds.has(food.id)) store.delete(food.id);
      }
      for (const food of SEED_FOODS) {
        store.put({ ...food, favorite: favoriteNames.has(food.name) || food.favorite });
      }
      tx.objectStore(S_META).put(SEED_VERSION, 'seedVersion');
      await txDone(tx);
    } catch {
      /* seed antiga continua utilizável */
    }
  }

  private store(name: string, mode: IDBTransactionMode): IDBObjectStore {
    if (!this.db) throw new Error('Banco não inicializado');
    return this.db.transaction(name, mode).objectStore(name);
  }

  async getProfile(): Promise<Profile | null> {
    await this.open();
    if (!this.db) return this.memory.profile.get('me') ?? null;
    const p = await promisify<Profile | undefined>(this.store(S_PROFILE, 'readonly').get('me'));
    return p ?? null;
  }

  async saveProfile(profile: Profile): Promise<void> {
    await this.open();
    if (!this.db) {
      this.memory.profile.set('me', profile);
      return;
    }
    const tx = this.db.transaction(S_PROFILE, 'readwrite');
    tx.objectStore(S_PROFILE).put(profile);
    await txDone(tx);
  }

  async listLogs(options: { since?: string; until?: string } = {}): Promise<LogEntry[]> {
    await this.open();
    const result: LogEntry[] = [];

    if (!this.db) {
      for (const log of this.memory.logs.values()) result.push(log);
    } else {
      const store = this.store(S_LOGS, 'readonly');
      const index = store.index('date');
      let range: IDBKeyRange | null = null;
      if (options.since && options.until) range = IDBKeyRange.bound(options.since, options.until);
      else if (options.since) range = IDBKeyRange.lowerBound(options.since);
      else if (options.until) range = IDBKeyRange.upperBound(options.until);
      result.push(...(await promisify<LogEntry[]>(index.getAll(range))));
    }

    return result
      .filter((log) => (!options.since || log.date >= options.since) && (!options.until || log.date <= options.until))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async putLog(log: LogEntry): Promise<void> {
    await this.open();
    if (!this.db) {
      this.memory.logs.set(log.id, log);
      return;
    }
    const tx = this.db.transaction(S_LOGS, 'readwrite');
    tx.objectStore(S_LOGS).put(log);
    await txDone(tx);
  }

  async putLogs(logs: LogEntry[]): Promise<void> {
    if (!logs.length) return;
    await this.open();
    if (!this.db) {
      for (const log of logs) this.memory.logs.set(log.id, log);
      return;
    }
    const tx = this.db.transaction(S_LOGS, 'readwrite');
    const store = tx.objectStore(S_LOGS);
    for (const log of logs) store.put(log);
    await txDone(tx);
  }

  async deleteLog(id: string): Promise<void> {
    await this.open();
    if (!this.db) {
      this.memory.logs.delete(id);
      return;
    }
    const tx = this.db.transaction(S_LOGS, 'readwrite');
    tx.objectStore(S_LOGS).delete(id);
    await txDone(tx);
  }

  async clearLogs(): Promise<void> {
    await this.open();
    if (!this.db) {
      this.memory.logs.clear();
      return;
    }
    const tx = this.db.transaction(S_LOGS, 'readwrite');
    tx.objectStore(S_LOGS).clear();
    await txDone(tx);
  }

  async listFoods(): Promise<Food[]> {
    await this.open();
    let foods: Food[];
    if (!this.db) {
      foods = [...this.memory.foods.values()];
    } else {
      foods = await promisify<Food[]>(this.store(S_FOODS, 'readonly').getAll());
    }
    return foods.sort((a, b) => Number(b.favorite ?? false) - Number(a.favorite ?? false) || a.name.localeCompare(b.name, 'pt-BR'));
  }

  async putFood(food: Food): Promise<void> {
    await this.open();
    if (!this.db) {
      this.memory.foods.set(food.id, food);
      return;
    }
    const tx = this.db.transaction(S_FOODS, 'readwrite');
    tx.objectStore(S_FOODS).put(food);
    await txDone(tx);
  }

  async deleteFood(id: string): Promise<void> {
    await this.open();
    if (!this.db) {
      this.memory.foods.delete(id);
      return;
    }
    const tx = this.db.transaction(S_FOODS, 'readwrite');
    tx.objectStore(S_FOODS).delete(id);
    await txDone(tx);
  }

  async getMeta<T extends MetaValue>(key: string): Promise<T | null> {
    await this.open();
    if (!this.db) return (this.memory.meta.get(key) as T) ?? null;
    const value = await promisify<T | undefined>(this.store(S_META, 'readonly').get(key));
    return value ?? null;
  }

  async setMeta(key: string, value: MetaValue): Promise<void> {
    await this.open();
    if (!this.db) {
      this.memory.meta.set(key, value);
      return;
    }
    const tx = this.db.transaction(S_META, 'readwrite');
    tx.objectStore(S_META).put(value, key);
    await txDone(tx);
  }

  async listSavedMeals(): Promise<SavedMeal[]> {
    await this.open();
    if (!this.db) return [...this.memory.savedMeals.values()];
    const meals = await promisify<SavedMeal[]>(this.store(S_SAVED, 'readonly').getAll());
    return meals.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }

  async putSavedMeal(meal: SavedMeal): Promise<void> {
    await this.open();
    if (!this.db) {
      this.memory.savedMeals.set(meal.id, meal);
      return;
    }
    const tx = this.db.transaction(S_SAVED, 'readwrite');
    tx.objectStore(S_SAVED).put(meal);
    await txDone(tx);
  }

  async deleteSavedMeal(id: string): Promise<void> {
    await this.open();
    if (!this.db) {
      this.memory.savedMeals.delete(id);
      return;
    }
    const tx = this.db.transaction(S_SAVED, 'readwrite');
    tx.objectStore(S_SAVED).delete(id);
    await txDone(tx);
  }

  async exportAll(): Promise<Backup> {
    const [profile, logs, foods, savedMeals] = await Promise.all([this.getProfile(), this.listLogs(), this.listFoods(), this.listSavedMeals()]);
    return {
      app: 'vitalis',
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      profile,
      logs,
      foods: foods.filter((food) => food.custom),
      savedMeals,
    };
  }

  async importBackup(backup: Backup): Promise<void> {
    await this.open();
    if (backup.profile) await this.saveProfile(backup.profile);
    await this.putLogs(backup.logs ?? []);
    for (const food of backup.foods ?? []) await this.putFood({ ...food, custom: true });
    for (const meal of backup.savedMeals ?? []) await this.putSavedMeal(meal);
  }

  async clearAll(): Promise<void> {
    await this.open();
    this.memory.profile.clear();
    this.memory.logs.clear();
    this.memory.meta.clear();
    this.memory.savedMeals.clear();
    this.memory.foods.clear();
    for (const food of SEED_FOODS) this.memory.foods.set(food.id, food);
    if (!this.db) return;
    const tx = this.db.transaction([S_PROFILE, S_LOGS, S_META, S_FOODS, S_SAVED], 'readwrite');
    tx.objectStore(S_PROFILE).clear();
    tx.objectStore(S_LOGS).clear();
    tx.objectStore(S_META).clear();
    tx.objectStore(S_SAVED).clear();
    // Alimentos personalizados também saem; a base volta ao estado de fábrica.
    const foods = tx.objectStore(S_FOODS);
    foods.clear();
    for (const food of SEED_FOODS) foods.put(food);
    tx.objectStore(S_META).put(SEED_VERSION, 'seedVersion');
    await txDone(tx);
  }

  async requestPersistence(): Promise<boolean> {
    try {
      if (navigator.storage?.persist) {
        if (await navigator.storage.persisted()) return true;
        return await navigator.storage.persist();
      }
    } catch {
      /* opcional */
    }
    return false;
  }
}

export const db = new VitalisDatabase();
