import {
  Building2,
  UsersRound,
  UserRoundMinus,
  ChartNoAxesCombined,
} from "lucide-react";

import { MetricCard } from "../shared/MetricCard.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";

import {
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const IndicadoresPlantilla = ({ resumen }) => {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label="Plazas autorizadas"
        value={formatearNumero(resumen.plazasAutorizadas)}
        icon={Building2}
        description="Total de plazas activas registradas"
      />

      <MetricCard
        label="Plazas ocupadas"
        value={formatearNumero(resumen.plazasOcupadas)}
        icon={UsersRound}
        variant="success"
        description="Plazas con trabajador activo asignado"
      />

      <MetricCard
        label="Plazas vacantes"
        value={formatearNumero(resumen.plazasVacantes)}
        icon={UserRoundMinus}
        variant={
          resumen.plazasVacantes > 0
            ? "warning"
            : "default"
        }
        description="Plazas sin trabajador activo asignado"
      >
        <MetricProgress
          label="Porcentaje de vacantes"
          value={resumen.porcentajeVacantes}
          color="amber"
          size="sm"
        />
      </MetricCard>

      <MetricCard
        label="Ocupación de plantilla"
        value={formatearPorcentaje(
          resumen.porcentajeOcupacion,
        )}
        icon={ChartNoAxesCombined}
        variant="primary"
        description="Relación entre plazas ocupadas y autorizadas"
      >
        <div className="border-t border-white/10 pt-3">
          <p className="text-xs text-emerald-100">
            {formatearNumero(resumen.plazasOcupadas)} de{" "}
            {formatearNumero(resumen.plazasAutorizadas)}{" "}
            plazas ocupadas
          </p>
        </div>
      </MetricCard>
    </div>
  );
};