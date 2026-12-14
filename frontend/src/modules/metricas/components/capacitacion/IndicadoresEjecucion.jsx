import { ChartCard } from "../shared/ChartCard.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";

import {
  formatearHoras,
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

const Resultado = ({
  label,
  value,
  color,
}) => (
  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4">
    <div className="flex items-center gap-3">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />

      <span className="text-sm font-medium text-slate-600">
        {label}
      </span>
    </div>

    <span className="text-xl font-bold tabular-nums text-slate-800">
      {formatearNumero(value)}
    </span>
  </div>
);

export const IndicadoresEjecucion = ({
  capacitacion,
  programacion,
}) => {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartCard
        title="Cumplimiento de la programación"
        description="Avance de las actividades cuya fecha de inicio pertenece al periodo."
      >
        <div className="rounded-xl bg-emerald-50 p-5">
          <p className="text-xs font-semibold text-emerald-700">
            Porcentaje de ejecución por horas
          </p>

          <p className="mt-2 text-4xl font-bold tracking-tight text-emerald-800">
            {formatearPorcentaje(
              programacion.porcentajeEjecucion,
            )}
          </p>

          <div className="mt-4">
            <MetricProgress
              value={programacion.porcentajeEjecucion}
              showValue={false}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 divide-x divide-slate-100">
          <div className="px-2 text-center">
            <p className="text-xs text-slate-500">
              Programadas
            </p>

            <p className="mt-2 text-lg font-bold text-slate-800">
              {formatearHoras(programacion.horasProgramadas)}
            </p>
          </div>

          <div className="px-2 text-center">
            <p className="text-xs text-slate-500">
              Concluidas
            </p>

            <p className="mt-2 text-lg font-bold text-emerald-700">
              {formatearHoras(programacion.horasConcluidas)}
            </p>
          </div>

          <div className="px-2 text-center">
            <p className="text-xs text-slate-500">
              Pendientes
            </p>

            <p className="mt-2 text-lg font-bold text-amber-600">
              {formatearHoras(programacion.horasPendientes)}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <MetricProgress
            label="Inscripciones concluidas"
            value={
              programacion.porcentajeInscripcionesConcluidas
            }
            description={`${programacion.inscripcionesConcluidas} de ${programacion.totalInscripciones} inscripciones`}
            color="blue"
          />
        </div>
      </ChartCard>

      <ChartCard
        title="Resultados de capacitación"
        description="Clasificación de las participaciones concluidas durante el periodo."
        footer="La tasa de aprobación considera únicamente participaciones aprobadas o reprobadas."
      >
        <div className="space-y-3">
          <Resultado
            label="Aprobados"
            value={capacitacion.totalAprobados}
            color="bg-emerald-500"
          />

          <Resultado
            label="Reprobados"
            value={capacitacion.totalReprobados}
            color="bg-red-500"
          />

          <Resultado
            label="Cursados sin calificación"
            value={capacitacion.totalSinCalificacion}
            color="bg-slate-400"
          />
        </div>

        <div className="mt-6">
          <MetricProgress
            label="Tasa de aprobación"
            value={capacitacion.tasaAprobacion}
          />
        </div>
      </ChartCard>
    </div>
  );
};