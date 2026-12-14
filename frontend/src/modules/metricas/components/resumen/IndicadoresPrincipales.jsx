import {
  CalendarCheck,
  Clock3,
  UsersRound,
  GraduationCap,
} from "lucide-react";

import { MetricCard } from "../shared/MetricCard.jsx";

import {
  formatearDAC,
  formatearHoras,
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const IndicadoresPrincipales = ({
  capacitacion,
  creditos,
}) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label="DAC real"
        value={formatearDAC(capacitacion.dacReal)}
        icon={CalendarCheck}
        variant="primary"
        description="Días de capacitación por trabajador"
      />

      <MetricCard
        label="Horas ejecutadas"
        value={formatearHoras(capacitacion.horasEjecutadas)}
        icon={Clock3}
        description={`${formatearNumero(
          capacitacion.totalParticipaciones,
        )} participaciones concluidas`}
      />

      <MetricCard
        label="Cobertura de capacitación"
        value={formatearPorcentaje(
          capacitacion.porcentajeCobertura,
        )}
        icon={UsersRound}
        variant="info"
        description={`${capacitacion.trabajadoresCapacitados} de ${capacitacion.totalTrabajadores} trabajadores capacitados`}
      />

      <MetricCard
        label="Avance de capacitación"
        value={formatearPorcentaje(
          creditos.porcentajeCapacitacion,
        )}
        icon={GraduationCap}
        variant="success"
        description={`${formatearHoras(
          creditos.htct,
        )} acreditadas de ${formatearHoras(
          creditos.htcp,
        )} requeridas`}
      />
    </div>
  );
};