import {
  CalendarClock,
  ClipboardList,
  Clock3,
  UsersRound,
} from "lucide-react";

import { MetricCard } from "../shared/MetricCard.jsx";
import { MetricSection } from "../shared/MetricSection.jsx";
import { ChartCard } from "../shared/ChartCard.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";
import { DistribucionDonut } from "./DistribucionDonut.jsx";

import {
  ConfiguracionProgramacion,
} from "../../constants/metricas.constants.js";

import {
  formatearNumero,
  formatearHoras,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const ResumenProgramacion = ({
  programacion,
  distribucion,
  actionHref,
}) => {
  const porcentajeDentro =
    programacion.totalInscripciones > 0
      ? (programacion.inscripcionesDentroPrograma /
          programacion.totalInscripciones) *
        100
      : null;

  const porcentajeFuera =
    programacion.totalInscripciones > 0
      ? (programacion.inscripcionesFueraPrograma /
          programacion.totalInscripciones) *
        100
      : null;

  return (
    <MetricSection
      title="Capacitación programada"
      description="Seguimiento de las actividades previstas durante el periodo."
      icon={CalendarClock}
      actionHref={actionHref}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          label="Inscripciones programadas"
          value={formatearNumero(
            programacion.totalInscripciones,
          )}
          icon={ClipboardList}
          description={`${programacion.cursosProgramados} cursos distintos del catálogo`}
        />

        <MetricCard
          label="Horas programadas"
          value={formatearHoras(
            programacion.horasProgramadas,
          )}
          icon={Clock3}
          description={`${formatearHoras(
            programacion.horasPendientes,
          )} pendientes de conclusión`}
        />

        <MetricCard
          label="Cobertura programada"
          value={formatearPorcentaje(
            programacion.porcentajeCoberturaProgramada,
          )}
          icon={UsersRound}
          variant="success"
          description={`${programacion.trabajadoresProgramados} de ${programacion.totalTrabajadores} trabajadores`}
        >
          <MetricProgress
            value={
              programacion.porcentajeCoberturaProgramada
            }
            showValue={false}
            size="sm"
          />
        </MetricCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard
          title="Estado de las inscripciones"
          description="Distribución según su situación actual."
        >
          <DistribucionDonut
            data={distribucion}
            configuracion={ConfiguracionProgramacion}
            centerLabel="Inscripciones"
          />
        </ChartCard>

        <ChartCard
          title="Distribución de la programación"
          description="Actividades dentro y fuera del programa."
        >
          <div className="flex min-h-[210px] flex-col justify-center gap-6">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">
                  Dentro del programa
                </span>

                <span className="text-xl font-bold tabular-nums text-emerald-700">
                  {programacion.inscripcionesDentroPrograma}
                </span>
              </div>

              <MetricProgress
                value={porcentajeDentro}
                color="emerald"
                description={formatearHoras(
                  programacion.horasProgramadasDentroPrograma,
                )}
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">
                  Fuera del programa
                </span>

                <span className="text-xl font-bold tabular-nums text-blue-700">
                  {programacion.inscripcionesFueraPrograma}
                </span>
              </div>

              <MetricProgress
                value={porcentajeFuera}
                color="blue"
                description={formatearHoras(
                  programacion.horasProgramadasFueraPrograma,
                )}
              />
            </div>
          </div>
        </ChartCard>
      </div>
    </MetricSection>
  );
};