import { Suspense, lazy, type ComponentProps, type ComponentType } from 'react';
import { useApp } from '../state/AppContext';

/**
 * Cenas three.js carregadas sob demanda: o chunk do three.js (o maior do app)
 * só baixa quando uma tela com 3D abre — e nunca baixa no modo sem 3D.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazyScene<C extends ComponentType<any>>(load: () => Promise<{ default: C }>, label: string) {
  const Inner = lazy(load);
  return function LazyScene(props: ComponentProps<C>) {
    const { profile } = useApp();
    if (profile?.disable3d) {
      return <div className="scene-fallback">{label} (3D desligado em Ajustes)</div>;
    }
    return (
      <Suspense fallback={<div className="scene-fallback">Carregando visualização…</div>}>
        <Inner {...props} />
      </Suspense>
    );
  };
}

export const OrbScene = lazyScene(
  () => import('./OrbScene').then((m) => ({ default: m.OrbScene })),
  'Resumo do dia',
);
export const WaterScene = lazyScene(
  () => import('./WaterScene').then((m) => ({ default: m.WaterScene })),
  'Nível de hidratação',
);
export const CarbsScene = lazyScene(
  () => import('./CarbsScene').then((m) => ({ default: m.CarbsScene })),
  'Carboidratos do dia',
);
export const GlucoseScene = lazyScene(
  () => import('./GlucoseScene').then((m) => ({ default: m.GlucoseScene })),
  'Curva de glicemia',
);
