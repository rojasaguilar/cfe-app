import {
  Network,
  UsersRound,
  UserRoundCheck,
  UserRoundPlus,
} from "lucide-react";

import { MetricSection } from "../shared/MetricSection.jsx";
import { ChartCard } from "../shared/ChartCard.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";
import { DistribucionDonut } from "./DistribucionDonut.jsx";

import {
  ConfiguracionPlantilla,
} from "../../constants/metricas.constants.js";

const IndicadorPlantilla = ({
  icon: Icon,
  label,
  value,
  color,
}) => (
  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5">
    <div className="flex items-center gap-3">
      <div className={`rounded-lg p-2.5 ${color}`}>
        <Icon size={18} />
      </div>

      <span className="text-sm font-medium text-slate-600">
        {label}
      </span>
    </div>

    <span className="text-xl font-bold tabular-nums text-slate-800">
      {value}
    </span>
  </div>
);

export const ResumenPlantilla = ({
  plantilla,
  distribucion,
  actionHref,
}) => {
  return (
    <MetricSection
      title="Plantilla laboral"
      description="Situación actual de las plazas de la organización."
      icon={Network}
      actionHref={actionHref}
    >
      <ChartCard title="Composición de la plantilla">
        <div className="space-y-3">
          <IndicadorPlantilla
            icon={UsersRound}
            label="Plazas autorizadas"
            value={plantilla.plazasAutorizadas}
            color="bg-slate-100 text-slate-600"
          />

          <IndicadorPlantilla
            icon={UserRoundCheck}
            label="Plazas ocupadas"
            value={plantilla.plazasOcupadas}
            color="bg-emerald-50 text-emerald-700"
          />

          <IndicadorPlantilla
            icon={UserRoundPlus}
            label="Plazas vacantes"
            value={plantilla.plazasVacantes}
            color="bg-amber-50 text-amber-600"
          />
        </div>

        <div className="mt-5">
          <MetricProgress
            label="Porcentaje de ocupación"
            value={plantilla.porcentajeOcupacion}
          />
        </div>
      </ChartCard>

      <ChartCard
        title="Distribución de plazas"
        description="Relación entre plazas ocupadas y vacantes."
      >
        <DistribucionDonut
          data={distribucion}
          configuracion={ConfiguracionPlantilla}
          centerLabel="Plazas"
        />
      </ChartCard>
    </MetricSection>
  );
};