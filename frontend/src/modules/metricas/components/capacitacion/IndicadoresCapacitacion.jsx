import {
  CalendarCheck,
  Clock3,
  UsersRound,
  GraduationCap,
  ClipboardCheck,
  BookOpen,
} from "lucide-react";

import { MetricCard } from "../shared/MetricCard.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";

import {
  formatearDAC,
  formatearHoras,
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const IndicadoresCapacitacion = ({ resumen }) => {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <MetricCard
        label="DAC real"
        value={formatearDAC(resumen.dacReal)}
        icon={CalendarCheck}
        variant="primary"
        description="Días de capacitación por trabajador"
      >
        <div className="grid grid-cols-2 divide-x divide-white/10 border-t border-white/10 pt-3">
          <div>
            <p className="text-xs text-emerald-200">
              Dentro del programa
            </p>

            <p className="mt-1 text-lg font-semibold text-white">
              {formatearDAC(resumen.dacDentroPrograma)}
            </p>
          </div>

          <div className="pl-4">
            <p className="text-xs text-emerald-200">
              Fuera del programa
            </p>

            <p className="mt-1 text-lg font-semibold text-white">
              {formatearDAC(resumen.dacFueraPrograma)}
            </p>
          </div>
        </div>
      </MetricCard>

      <MetricCard
        label="Horas ejecutadas"
        value={formatearHoras(resumen.horasEjecutadas)}
        icon={Clock3}
        description="Total de horas-persona de capacitación concluida"
      >
        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
          <div>
            <p className="text-xs text-slate-500">
              Dentro del programa
            </p>

            <p className="mt-1 font-semibold text-emerald-700">
              {formatearHoras(resumen.horasDentroPrograma)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Fuera del programa
            </p>

            <p className="mt-1 font-semibold text-blue-700">
              {formatearHoras(resumen.horasFueraPrograma)}
            </p>
          </div>
        </div>
      </MetricCard>

      <MetricCard
        label="Cobertura de capacitación"
        value={formatearPorcentaje(resumen.porcentajeCobertura)}
        icon={UsersRound}
        variant="success"
        description={`${resumen.trabajadoresCapacitados} de ${resumen.totalTrabajadores} trabajadores capacitados`}
      >
        <MetricProgress
          value={resumen.porcentajeCobertura}
          showValue={false}
          description={`${resumen.trabajadoresSinCapacitacion} trabajadores sin capacitación concluida`}
        />
      </MetricCard>

      <MetricCard
        label="Participaciones concluidas"
        value={formatearNumero(resumen.totalParticipaciones)}
        icon={ClipboardCheck}
        description="Registros de capacitación finalizados"
      />

      <MetricCard
        label="Cursos distintos impartidos"
        value={formatearNumero(resumen.cursosDistintos)}
        icon={BookOpen}
        description="Cursos diferentes del catálogo con participaciones concluidas"
      />

      <MetricCard
        label="Tasa de aprobación"
        value={formatearPorcentaje(resumen.tasaAprobacion)}
        icon={GraduationCap}
        variant="info"
        description={`${resumen.totalAprobados} aprobados y ${resumen.totalReprobados} reprobados`}
      >
        <MetricProgress
          value={resumen.tasaAprobacion}
          showValue={false}
          color="blue"
        />
      </MetricCard>
    </div>
  );
};