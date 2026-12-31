import { useApp } from '../state/AppContext';
import { useToast } from '../state/ToastContext';
import type { LogEntry } from '../db/types';

/** Exclui com opção de desfazer no toast (8 segundos). */
export function useDeleteLog(): (log: LogEntry, label?: string) => Promise<void> {
  const { actions } = useApp();
  const { toast } = useToast();
  return async (log, label = 'Registro removido') => {
    const removed = await actions.deleteLog(log.id);
    toast(label, 'default', removed ? { label: 'Desfazer', onClick: () => void actions.restoreLog(removed) } : undefined);
  };
}
