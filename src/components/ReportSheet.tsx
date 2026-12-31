import { useMemo, useState } from 'react';
import { useApp } from '../state/AppContext';
import { buildReport } from '../domain/report';
import { formatDateLong } from '../domain/dates';
import { Button, Segmented, Sheet } from './ui';

const fmt = (value: number, digits = 0) =>
  value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Resumo para a consulta: imprimir ou salvar em PDF pelo navegador. */
export function ReportSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, logs } = useApp();
  const [days, setDays] = useState<'14' | '30'>('14');
  const report = useMemo(
    () => (profile ? buildReport(logs, profile, Number(days)) : null),
    [logs, profile, days],
  );
  if (!profile || !report) return null;
  const g = report.glucose;

  const rows: [string, string][] = [
    ['Período', `${formatDateLong(report.from)} a ${formatDateLong(report.to)} (${report.days} dias)`],
    ['Leituras de glicemia', String(g.count)],
    ...(g.count
      ? ([
          ['Glicemia média', `${fmt(g.avg)} mg/dL`],
          ['Leituras na meta', `${fmt(g.inRange)}% (${profile.glucoseLow}–${profile.glucoseHigh} mg/dL)`],
          ['Abaixo da meta', `${fmt(g.low + g.veryLow)}% (graves <54: ${fmt(g.veryLow)}%)`],
          ['Acima da meta', `${fmt(g.high + g.veryHigh)}% (acima de 250: ${fmt(g.veryHigh)}%)`],
          ['Desvio padrão / CV', `${fmt(g.sd)} mg/dL / ${fmt(g.cv)}%`],
          ...(g.count >= 14 ? [['GMI estimado', `${fmt(g.gmi, 1)}%`] as [string, string]] : []),
        ] as [string, string][])
      : []),
    ['Episódios de hipoglicemia registrados', `${report.hypoCount} (${report.hypoTreated} tratados)`],
    ['Insulina rápida média', `${fmt(report.insulinRapidPerDay, 1)} U/dia`],
    ['Insulina basal média', `${fmt(report.insulinBasalPerDay, 1)} U/dia`],
    ['Carboidratos médios', `${fmt(report.carbsPerDay)} g/dia`],
    ['Calorias médias registradas', `${fmt(report.kcalPerDay)} kcal/dia`],
    ['Refeições registradas', `${fmt(report.mealsPerDay, 1)}/dia`],
    ...(report.weightStart != null && report.weightEnd != null
      ? [['Peso no período', `${fmt(report.weightStart, 1)} kg → ${fmt(report.weightEnd, 1)} kg`] as [string, string]]
      : []),
    ['Exercício', `${fmt(report.exerciseMinutesPerWeek)} min/semana`],
    ['Parâmetros de bolus', `ICR 1:${profile.icr} g · ISF ${profile.isf} mg/dL/U · alvo ${profile.targetGlucose} mg/dL`],
  ];

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Relatório para a consulta"
      subtitle="Resumo do período para imprimir ou salvar em PDF"
      icon="fileText"
      wide
      footer={
        <>
          <Button variant="soft" onClick={onClose} block>Fechar</Button>
          <Button variant="primary" icon="download" onClick={() => window.print()} block>
            Imprimir / salvar PDF
          </Button>
        </>
      }
    >
      <div className="stack">
        <Segmented
          ariaLabel="Período do relatório"
          value={days}
          onChange={setDays}
          options={[
            { value: '14', label: '14 dias' },
            { value: '30', label: '30 dias' },
          ]}
        />
        <div className="print-area stack" style={{ gap: 4 }}>
          <h3 style={{ margin: '4px 0' }}>
            Vitalis — resumo de {report.days} dias{profile.name ? ` · ${profile.name}` : ''}
          </h3>
          {rows.map(([label, value]) => (
            <div className="between" key={label} style={{ borderBottom: '1px solid var(--border, rgba(128,128,128,.25))', padding: '6px 0' }}>
              <span className="small muted">{label}</span>
              <span className="small strong" style={{ textAlign: 'right' }}>{value}</span>
            </div>
          ))}
          {report.glucoseByContext.length ? (
            <>
              <h4 style={{ margin: '12px 0 4px' }}>Glicemia média por contexto</h4>
              {report.glucoseByContext.map((item) => (
                <div className="between" key={item.context} style={{ padding: '4px 0' }}>
                  <span className="small muted">{item.context} ({item.count} leituras)</span>
                  <span className="small strong">{fmt(item.avg)} mg/dL</span>
                </div>
              ))}
            </>
          ) : null}
          <p className="tiny muted" style={{ marginTop: 12 }}>
            Gerado pelo Vitalis a partir dos registros do próprio usuário. Leituras pontuais de
            glicemia (não é CGM contínuo, salvo importação de sensor). Documento educativo, não
            substitui avaliação clínica.
          </p>
        </div>
      </div>
    </Sheet>
  );
}
