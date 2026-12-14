import {
  UsersRound,
  UserRoundMinus,
  Building2,
} from "lucide-react";

import { ChartCard } from "../shared/ChartCard.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";
import { DistribucionDonut } from "../resumen/DistribucionDonut.jsx";

import {
  ConfiguracionPlantilla,
} from "../../constants/metricas.constants.js";

import {
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

const Indicador = ({
  label,
  value,
  icon: Icon,
  color,
}) => (
  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4">
    <div className="flex items-center gap-3">
      <div className={`rounded-xl p-2.5 ${color}`}>
        <Icon size={19} strokeWidth={1.8} />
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

export const DistribucionPlantilla = ({
  resumen,
  distribucion = [],
}) => {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartCard
        title="Distribución de plazas"
        description="Composición actual de la plantilla laboral."
      >
        <DistribucionDonut
          data={distribucion}
          configuracion={ConfiguracionPlantilla}
          centerLabel="Total de plazas"
        />
      </ChartCard>

      <ChartCard
        title="Situación de ocupación"
        description="Disponibilidad y ocupación de plazas activas."
      >
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5">
          <p className="text-xs font-semibold text-emerald-700">
            Porcentaje de ocupación
          </p>

          <p className="mt-2 text-4xl font-bold tracking-tight text-emerald-800">
            {formatearPorcentaje(
              resumen.porcentajeOcupacion,
            )}
          </p>

          <div className="mt-4">
            <MetricProgress
              value={resumen.porcentajeOcupacion}
              showValue={false}
            />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <Indicador
            label="Plazas autorizadas"
            value={resumen.plazasAutorizadas}
            icon={Building2}
            color="bg-slate-100 text-slate-600"
          />

          <Indicador
            label="Plazas ocupadas"
            value={resumen.plazasOcupadas}
            icon={UsersRound}
            color="bg-emerald-50 text-emerald-700"
          />

          <Indicador
            label="Plazas vacantes"
            value={resumen.plazasVacantes}
            icon={UserRoundMinus}
            color="bg-amber-50 text-amber-600"
          />
        </div>

        <div className="mt-5">
          <MetricProgress
            label="Disponibilidad de plazas"
            value={resumen.porcentajeVacantes}
            color="amber"
          />
        </div>
      </ChartCard>
    </div>
  );
};