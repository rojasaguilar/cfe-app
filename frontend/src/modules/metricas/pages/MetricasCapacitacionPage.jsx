import { useEffect, useState } from "react";

import {
  GraduationCap,
  ChartNoAxesCombined,
  CalendarClock,
  MapPin,
  Building2,
  Trophy,
  LoaderCircle,
} from "lucide-react";

import { useFiltrosMetricas } from "../hooks/useFiltrosMetricas.js";
import { useMetricasCapacitacion } from "../hooks/useMetricasCapacitacion.js";

import { MetricPageHeader } from "../components/shared/MetricPageHeader.jsx";
import { MetricSection } from "../components/shared/MetricSection.jsx";
import { ChartCard } from "../components/shared/ChartCard.jsx";
import { FiltrosMetricas } from "../components/shared/FiltrosMetricas.jsx";
import { MetricasSkeleton } from "../components/shared/MetricasSkeleton.jsx";
import { MetricasError } from "../components/shared/MetricasError.jsx";

import { ResumenProgramacion } from "../components/resumen/ResumenProgramacion.jsx";
import { EvolucionCapacitacionChart } from "../components/resumen/EvolucionCapacitacionChart.jsx";
import { DistribucionDonut } from "../components/resumen/DistribucionDonut.jsx";

import { IndicadoresCapacitacion } from "../components/capacitacion/IndicadoresCapacitacion.jsx";
import { IndicadoresEjecucion } from "../components/capacitacion/IndicadoresEjecucion.jsx";
import { EvolucionProgramacionChart } from "../components/capacitacion/EvolucionProgramacionChart.jsx";
import { DistribucionHorasChart } from "../components/capacitacion/DistribucionHorasChart.jsx";
import { CursosMayorParticipacion } from "../components/capacitacion/CursosMayorParticipacion.jsx";
import { CapacitacionDepartamentosTable } from "../components/capacitacion/CapacitacionDepartamentosTable.jsx";

import {
  ConfiguracionTipoProgramacion,
} from "../constants/metricas.constants.js";

import {
  formatearHoras,
  formatearPeriodo,
} from "../utils/formatearMetricas.js";

export const MetricasCapacitacionPage = () => {
  const gestionFiltros = useFiltrosMetricas();

  const filtrosAplicados =
    gestionFiltros.filtrosAplicados;

  const {
    data,
    loading,
    error,
    actualizar,
    cargandoInicial,
    actualizando,
    ultimaActualizacion,
  } = useMetricasCapacitacion(filtrosAplicados);

  const [departamentos, setDepartamentos] = useState([]);

  useEffect(() => {
    if (data && data.departamentoId == null) {
      const registros = new Map();

      for (const registro of [
        ...data.departamentos,
        ...data.programacion.departamentos,
      ]) {
        if (registro.departamentoId) {
          registros.set(registro.departamentoId, {
            departamentoId: registro.departamentoId,
            departamento: registro.departamento,
          });
        }
      }

      setDepartamentos(
        [...registros.values()].sort((a, b) =>
          a.departamento.localeCompare(
            b.departamento,
            "es-MX",
          ),
        ),
      );
    }
  }, [data]);

  const datosCoinciden =
    data &&
    data.periodo.desde === filtrosAplicados.desde &&
    data.periodo.hasta === filtrosAplicados.hasta &&
    (data.departamentoId ?? null) ===
      (filtrosAplicados.departamentoId ?? null);

  const resumen = data?.resumen;

  const programacion = data?.programacion;

  const distribucionEjecutada = resumen
    ? [
        {
          tipo: "D",
          horas: resumen.horasDentroPrograma,
        },
        {
          tipo: "F",
          horas: resumen.horasFueraPrograma,
        },
      ]
    : [];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 xl:p-8">
        <MetricPageHeader
          title="Análisis de capacitación"
          description="Seguimiento de las actividades programadas, ejecutadas y sus resultados."
          icon={GraduationCap}
          loading={loading}
          ultimaActualizacion={ultimaActualizacion}
          onRefresh={actualizar}
        />

        <FiltrosMetricas
          gestion={gestionFiltros}
          departamentos={departamentos}
          loading={loading}
        />

        {error && (
          <MetricasError
            error={error}
            onRetry={actualizar}
          />
        )}

        {(cargandoInicial ||
          (loading && !datosCoinciden)) && (
          <MetricasSkeleton />
        )}

        {data && datosCoinciden && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Periodo analizado
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {formatearPeriodo(
                    data.periodo.desde,
                    data.periodo.hasta,
                  )}
                </p>
              </div>

              {actualizando && (
                <div className="flex items-center gap-2 text-xs text-emerald-700">
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />

                  Actualizando indicadores...
                </div>
              )}

              {error && (
                <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
                  Se muestran los últimos datos disponibles
                </span>
              )}
            </div>

            <MetricSection
              title="Indicadores de capacitación ejecutada"
              description="Resultados de las participaciones concluidas durante el periodo."
              icon={ChartNoAxesCombined}
            >
              <IndicadoresCapacitacion resumen={resumen} />
            </MetricSection>

            <ResumenProgramacion
              programacion={programacion.resumen}
              distribucion={programacion.distribucionEstados}
            />

            <MetricSection
              title="Cumplimiento y resultados"
              description="Seguimiento de la ejecución y resultados de evaluación."
              icon={CalendarClock}
            >
              <IndicadoresEjecucion
                capacitacion={resumen}
                programacion={programacion.resumen}
              />
            </MetricSection>

            <MetricSection
              title="Evolución temporal"
              description="Comportamiento mensual y acumulado de la capacitación."
              icon={ChartNoAxesCombined}
            >
              <EvolucionProgramacionChart
                data={programacion.evolucionMensual}
              />

              <EvolucionCapacitacionChart
                data={data.evolucionMensual}
              />
            </MetricSection>

            <MetricSection
              title="Distribución de capacitación ejecutada"
              description="Análisis de las horas concluidas según sus características."
              icon={MapPin}
            >
              <div className="grid gap-4 xl:grid-cols-2">
                <DistribucionHorasChart
                  title="Capacitación por modalidad"
                  description="Distribución de horas y participaciones."
                  data={data.modalidades}
                  nameKey="modalidad"
                />

                <DistribucionHorasChart
                  title="Capacitación por ubicación"
                  description="Distribución por sede o centro de capacitación."
                  data={data.ubicaciones}
                  nameKey="ubicacion"
                  color="#0284c7"
                />
              </div>

              <ChartCard
                title="Horas ejecutadas dentro y fuera del programa"
                description="Distribución de las horas-persona concluidas."
              >
                <div className="mx-auto max-w-2xl">
                  <DistribucionDonut
                    data={distribucionEjecutada}
                    configuracion={
                      ConfiguracionTipoProgramacion
                    }
                    centerLabel="Horas ejecutadas"
                    valueKey="horas"
                    nameKey="tipo"
                    formatter={formatearHoras}
                  />
                </div>
              </ChartCard>
            </MetricSection>

            <MetricSection
              title="Análisis departamental"
              description="Seguimiento de los indicadores por área de trabajo."
              icon={Building2}
            >
              <CapacitacionDepartamentosTable
                capacitacion={data.departamentos}
                programacion={programacion.departamentos}
              />
            </MetricSection>

            <MetricSection
              title="Participación por curso"
              description="Identificación de los cursos con mayor actividad concluida."
              icon={Trophy}
            >
              <CursosMayorParticipacion
                cursos={data.cursosMayorParticipacion}
              />
            </MetricSection>

            <footer className="space-y-1 border-t border-slate-200 pb-2 pt-4 text-xs leading-relaxed text-slate-400">
              <p>
                Los indicadores de capacitación ejecutada
                se calculan utilizando la fecha real de
                término de cada participación.
              </p>

              <p>
                La programación se analiza por fecha de
                inicio y estado actual de las inscripciones.
              </p>

              <p>
                Las horas se calculan a partir de la duración
                registrada en el catálogo de cursos y la
                población laboral activa actual.
              </p>
            </footer>
          </>
        )}
      </div>
    </main>
  );
};