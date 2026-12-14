import {
  GraduationCap,
  AlertTriangle,
} from "lucide-react";

import { MetricSection } from "../shared/MetricSection.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";
import { ChartCard } from "../shared/ChartCard.jsx";
import { DistribucionDonut } from "./DistribucionDonut.jsx";

import {
  ConfiguracionBaterias,
} from "../../constants/metricas.constants.js";

import {
  formatearHoras,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const ResumenCreditos = ({
  creditos,
  distribucion,
  actionHref,
}) => {
  return (
    <MetricSection
      title="Créditos de capacitación"
      description="Cumplimiento de las baterías de puesto."
      icon={GraduationCap}
      actionHref={actionHref}
    >
      <ChartCard title="Avance de capacitación">
        <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-xl bg-slate-50 py-5">
          <div className="px-3 text-center">
            <p className="text-xs font-medium text-slate-500">
              HTCP
            </p>

            <p className="mt-2 text-xl font-bold tabular-nums text-slate-800">
              {formatearHoras(creditos.htcp)}
            </p>
          </div>

          <div className="px-3 text-center">
            <p className="text-xs font-medium text-slate-500">
              HTCT
            </p>

            <p className="mt-2 text-xl font-bold tabular-nums text-emerald-700">
              {formatearHoras(creditos.htct)}
            </p>
          </div>

          <div className="px-3 text-center">
            <p className="text-xs font-medium text-slate-500">
              Pendientes
            </p>

            <p className="mt-2 text-xl font-bold tabular-nums text-amber-600">
              {formatearHoras(creditos.horasPendientes)}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <MetricProgress
            label="Avance por horas"
            value={creditos.porcentajeCapacitacion}
            description={`${creditos.cursosAcreditados} de ${creditos.cursosRequeridos} requisitos de curso acreditados`}
          />

          <MetricProgress
            label="Cobertura de baterías válidas"
            value={
              creditos.porcentajeCoberturaBateriasValidas
            }
            color="blue"
          />
        </div>

        {creditos.trabajadoresSinBateria > 0 && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-3.5">
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div>
              <p className="text-xs font-semibold text-amber-800">
                Cobertura de baterías incompleta
              </p>

              <p className="mt-1 text-xs leading-relaxed text-amber-700">
                {creditos.trabajadoresSinBateria} trabajadores
                no cuentan con batería asignada. El avance por
                horas no representa necesariamente a toda la
                plantilla.
              </p>
            </div>
          </div>
        )}
      </ChartCard>

      <ChartCard
        title="Estado de las baterías"
        description={`${formatearPorcentaje(
          creditos.porcentajeCoberturaBaterias,
        )} de cobertura de asignación`}
      >
        <DistribucionDonut
          data={distribucion}
          configuracion={ConfiguracionBaterias}
          centerLabel="Trabajadores"
        />
      </ChartCard>
    </MetricSection>
  );
};