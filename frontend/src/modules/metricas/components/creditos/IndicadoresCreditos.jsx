import {
  BookOpen,
  GraduationCap,
  Clock3,
  ChartNoAxesCombined,
  ClipboardCheck,
  ShieldCheck,
} from "lucide-react";

import { MetricCard } from "../shared/MetricCard.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";

import {
  formatearHoras,
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const IndicadoresCreditos = ({ resumen }) => {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <MetricCard
        label="Avance de capacitación"
        value={formatearPorcentaje(
          resumen.porcentajeCapacitacion,
        )}
        icon={ChartNoAxesCombined}
        variant="primary"
        description="Relación entre horas acreditadas y requeridas"
      >
        <div className="border-t border-white/10 pt-3">
          <p className="text-xs text-emerald-200">
            {formatearHoras(resumen.htct)} acreditadas de{" "}
            {formatearHoras(resumen.htcp)} requeridas
          </p>
        </div>
      </MetricCard>

      <MetricCard
        label="HTCP"
        value={formatearHoras(resumen.htcp)}
        icon={BookOpen}
        description="Horas totales de capacitación requeridas por las baterías"
      />

      <MetricCard
        label="HTCT"
        value={formatearHoras(resumen.htct)}
        icon={GraduationCap}
        variant="success"
        description="Horas totales de capacitación acreditadas"
      />

      <MetricCard
        label="Horas pendientes"
        value={formatearHoras(resumen.horasPendientes)}
        icon={Clock3}
        variant={
          resumen.horasPendientes > 0
            ? "warning"
            : "success"
        }
        description="Horas necesarias para completar los requisitos registrados"
      />

      <MetricCard
        label="Requisitos de curso acreditados"
        value={formatearNumero(resumen.cursosAcreditados)}
        icon={ClipboardCheck}
        description={`De ${formatearNumero(
          resumen.cursosRequeridos,
        )} requisitos de curso`}
      >
        <MetricProgress
          label="Cumplimiento por cursos"
          value={resumen.porcentajeCursosAcreditados}
          size="sm"
        />
      </MetricCard>

      <MetricCard
        label="Baterías completas"
        value={formatearNumero(resumen.bateriasCompletas)}
        icon={ShieldCheck}
        variant="success"
        description={`De ${formatearNumero(
          resumen.trabajadoresConBateriaValida,
        )} trabajadores con batería válida`}
      >
        <MetricProgress
          label="Cumplimiento de baterías"
          value={resumen.porcentajeBateriasCompletas}
          size="sm"
        />
      </MetricCard>
    </div>
  );
};