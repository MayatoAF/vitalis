import type { LogEntry, Profile } from '../db/types';
import { todayISO } from './dates';
import { waterTotal } from './selectors';
import { calcGoals } from './health';

/**
 * Lembretes locais opt-in. Sem servidor, só disparam com o app aberto ou
 * em segundo plano recente — limitação honesta de PWA sem push.
 * Cada lembrete dispara no máximo uma vez por janela (controle no localStorage).
 */
const KEY = 'vitalis.reminders.sent';

function alreadySent(slot: string): boolean {
  try {
    const sent = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, string>;
    return sent[slot] === todayISO();
  } catch {
    return false;
  }
}

function markSent(slot: string): void {
  try {
    const sent = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, string>;
    sent[slot] = todayISO();
    localStorage.setItem(KEY, JSON.stringify(sent));
  } catch {
    /* opcional */
  }
}

function notify(slot: string, title: string, body: string): void {
  if (alreadySent(slot)) return;
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  markSent(slot);
  try {
    new Notification(title, { body, icon: './icons/icon-192.png', tag: `vitalis-${slot}` });
  } catch {
    /* alguns navegadores exigem service worker para notificar */
  }
}

export async function requestReminderPermission(): Promise<boolean> {
  if (typeof Notification === 'undefined') return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  return (await Notification.requestPermission()) === 'granted';
}

export function checkReminders(profile: Profile | null, logs: LogEntry[], now = new Date()): void {
  if (!profile?.onboarded || !profile.reminders) return;
  const hour = now.getHours();
  const today = todayISO();

  if (profile.reminders.water && hour >= 10 && hour <= 21) {
    const goals = calcGoals(profile);
    const water = waterTotal(logs, today);
    const expectedByNow = goals.waterMl * Math.min(1, Math.max(0, (hour - 7) / 14));
    const slot = `water-${Math.floor(hour / 2)}`;
    if (water < expectedByNow * 0.7) {
      notify(slot, 'Hora de beber água', `Você está em ${water} ml de ${goals.waterMl} ml hoje. Um copo agora ajuda.`);
    }
  }

  if (profile.reminders.glucose) {
    const meals = logs.filter((log) => log.kind === 'meal' && log.date === today);
    const glucoses = logs.filter((log) => log.kind === 'glucose');
    for (const meal of meals) {
      const elapsedMin = (now.getTime() - new Date(meal.createdAt).getTime()) / 60_000;
      if (elapsedMin < 110 || elapsedMin > 180) continue;
      const measuredAfter = glucoses.some((g) => g.createdAt > meal.createdAt);
      if (!measuredAfter) {
        notify(`glucose-${meal.id}`, 'Glicemia pós-refeição', 'Já se passaram cerca de 2 horas da refeição. Que tal medir a glicemia?');
      }
    }
  }

  if (profile.reminders.weight && hour >= 8 && hour <= 11) {
    const weighedToday = logs.some((log) => log.kind === 'weight' && log.date === today);
    if (!weighedToday) {
      notify('weight', 'Pesagem do dia', 'Registre o peso para manter a tendência atualizada.');
    }
  }
}
