import { Suspense, lazy, useState, type ComponentProps, type ComponentType } from 'react';

/**
 * Folhas de registro sob demanda: só baixam quando abertas pela primeira vez,
 * fora do bundle inicial.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazySheet<C extends ComponentType<any>>(load: () => Promise<{ default: C }>) {
  const Inner = lazy(load);
  return function LazySheet(props: ComponentProps<C>) {
    const gate = props as { open?: boolean; log?: { id: string } | null };
    const isOpen = gate.open !== false && !('log' in gate && !gate.log);
    // Remonta a folha a cada abertura: o estado interno nasce limpo,
    // sem efeito de reset.
    const [mountKey, setMountKey] = useState(0);
    const [wasOpen, setWasOpen] = useState(false);
    if (isOpen && !wasOpen) {
      setWasOpen(true);
      setMountKey((key) => key + 1);
    } else if (!isOpen && wasOpen) {
      setWasOpen(false);
    }
    if (!isOpen) return null;
    return (
      <Suspense key={gate.log?.id ?? mountKey} fallback={null}>
        <Inner {...props} />
      </Suspense>
    );
  };
}

export const AddMealSheet = lazySheet(() => import('./AddSheets').then((m) => ({ default: m.AddMealSheet })));
export const AddGlucoseSheet = lazySheet(() => import('./AddSheets').then((m) => ({ default: m.AddGlucoseSheet })));
export const AddWeightSheet = lazySheet(() => import('./AddSheets').then((m) => ({ default: m.AddWeightSheet })));
export const AddExerciseSheet = lazySheet(() => import('./AddSheets').then((m) => ({ default: m.AddExerciseSheet })));
export const EditLogSheet = lazySheet(() => import('./AddSheets').then((m) => ({ default: m.EditLogSheet })));
export const HypoSheet = lazySheet(() => import('./AddSheets').then((m) => ({ default: m.HypoSheet })));
export const ReportSheet = lazySheet(() => import('./ReportSheet').then((m) => ({ default: m.ReportSheet })));
