import {
  UsersRound,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";

import { ChartCard } from "../shared/ChartCard.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";
import { DistribucionDonut } from "../resumen/DistribucionDonut.jsx";

import {
  ConfiguracionBaterias,
} from "../../constants/metricas.constants.js";

import {
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

const IndicadorCobertura = ({
  label,
  value,
  icon: Icon,
  color,
}) => (
  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5">
    <div className="flex items-center gap-3">
      <div className={`rounded-lg p-2.5 ${color}`}>
        <Icon size={18} strokeWidth={1.8} />
      </div>

      <span className="text-sm font-medium text-slate-600">
        {label}
      </span>
    </div>

    <span className="text-xl font-bold tabular-nums text-slate-800">
      {formatearNumero(value)}
    </span>
  </div>
);

export const CoberturaBaterias = ({
  resumen,
  distribucion = [],
}) => {
  const hayAdvertencias =
    resumen.trabajadoresSinBateria > 0 ||
    resumen.bateriasVacias > 0;

  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <ChartCard
        title="Cobertura de asignación"
        description="Disponibilidad de baterías de capacitación para los trabajadores."
      >
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5">
          <p className="text-xs font-semibold text-emerald-700">
            Trabajadores con batería válida
          </p>

          <p className="mt-2 text-4xl font-bold tracking-tight text-emerald-800">
            {formatearPorcentaje(
              resumen.porcentajeCoberturaBateriasValidas,
            )}
          </p>

          <div className="mt-4">
            <MetricProgress
              value={
                resumen.porcentajeCoberturaBateriasValidas
              }
              showValue={false}
            />
          </div>

          <p className="mt-3 text-xs text-emerald-700">
            {resumen.trabajadoresConBateriaValida} de{" "}
            {resumen.totalTrabajadores} trabajadores
          </p>
        </div>

        <div className="mt-5 space-y-3">
          <IndicadorCobertura
            label="Total de trabajadores"
            value={resumen.totalTrabajadores}
            icon={UsersRound}
            color="bg-slate-100 text-slate-600"
          />

          <IndicadorCobertura
            label="Con batería asignada"
            value={resumen.trabajadoresConBateria}
            icon={ShieldCheck}
            color="bg-emerald-50 text-emerald-700"
          />

          <IndicadorCobertura
            label="Sin batería asignada"
            value={resumen.trabajadoresSinBateria}
            icon={ShieldAlert}
            color="bg-red-50 text-red-600"
          />

          <IndicadorCobertura
            label="Con batería vacía"
            value={resumen.bateriasVacias}
            icon={ClipboardList}
            color="bg-amber-50 text-amber-600"
          />
        </div>
      </ChartCard>

      <div className="space-y-4">
        <ChartCard
          title="Estado de cumplimiento"
          description="Distribución de los trabajadores según el estado de su batería."
        >
          <DistribucionDonut
            data={distribucion}
            configuracion={ConfiguracionBaterias}
            centerLabel="Trabajadores"
          />
        </ChartCard>

        <ChartCard
          title="Indicadores de cobertura"
          description="Asignación y cumplimiento de baterías."
        >
          <div className="space-y-5">
            <MetricProgress
              label="Cobertura de asignación"
              value={resumen.porcentajeCoberturaBaterias}
              color="blue"
            />

            <MetricProgress
              label="Cobertura de baterías válidas"
              value={
                resumen.porcentajeCoberturaBateriasValidas
              }
            />

            <MetricProgress
              label="Baterías completas"
              value={resumen.porcentajeBateriasCompletas}
              color="emerald"
              description="Respecto a los trabajadores con batería válida"
            />
          </div>
        </ChartCard>

        {hayAdvertencias && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <AlertTriangle
              size={21}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div>
              <h4 className="text-sm font-semibold text-amber-800">
                Cobertura de capacitación incompleta
              </h4>

              <p className="mt-2 text-xs leading-relaxed text-amber-700">
                Existen {resumen.trabajadoresSinBateria}{" "}
                trabajadores sin batería asignada y{" "}
                {resumen.bateriasVacias} con batería vacía.
                El avance por horas no necesariamente
                representa a toda la plantilla laboral.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};