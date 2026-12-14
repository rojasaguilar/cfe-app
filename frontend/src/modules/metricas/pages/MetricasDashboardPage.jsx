import {
  useEffect,
  useState,
} from "react";

import {
  Building2,
  ChartNoAxesCombined,
  LoaderCircle,
} from "lucide-react";

import {
  useFiltrosMetricas,
} from "../hooks/useFiltrosMetricas.js";

import {
  useMetricasResumen,
} from "../hooks/useMetricasResumen.js";

import { DashboardHeader } from "../components/resumen/DashboardHeader.jsx";
import { IndicadoresPrincipales } from "../components/resumen/IndicadoresPrincipales.jsx";
import { ResumenProgramacion } from "../components/resumen/ResumenProgramacion.jsx";
import { EvolucionCapacitacionChart } from "../components/resumen/EvolucionCapacitacionChart.jsx";
import { ResumenCreditos } from "../components/resumen/ResumenCreditos.jsx";
import { ResumenPlantilla } from "../components/resumen/ResumenPlantilla.jsx";
import { ComparativaDepartamental } from "../components/resumen/ComparativaDepartamental.jsx";

import { MetricSection } from "../components/shared/MetricSection.jsx";
import { FiltrosMetricas } from "../components/shared/FiltrosMetricas.jsx";
import { MetricasSkeleton } from "../components/shared/MetricasSkeleton.jsx";
import { MetricasError } from "../components/shared/MetricasError.jsx";

import {
  formatearPeriodo,
  formatearFecha,
} from "../utils/formatearMetricas.js";

export const MetricasDashboardPage = () => {
  const gestionFiltros = useFiltrosMetricas();

  const {
    data,
    loading,
    error,
    actualizar,
    cargandoInicial,
    actualizando,
    ultimaActualizacion,
  } = useMetricasResumen(
    gestionFiltros.filtrosAplicados,
  );

  const [departamentos, setDepartamentos] = useState([]);

  useEffect(() => {
    if (data && data.departamentoId === null) {
      setDepartamentos(
        data.departamentos.map((departamento) => ({
          departamentoId: departamento.departamentoId,
          departamento: departamento.departamento,
        })),
      );
    }
  }, [data]);

  const filtrosAplicados =
    gestionFiltros.filtrosAplicados;

  const datosCoinciden =
    data &&
    data.periodo.desde === filtrosAplicados.desde &&
    data.periodo.hasta === filtrosAplicados.hasta &&
    (data.departamentoId ?? null) ===
      (filtrosAplicados.departamentoId ?? null);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 xl:p-8">
        <DashboardHeader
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
                  Resumen del periodo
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

            <IndicadoresPrincipales
              capacitacion={data.resumen.capacitacion}
              creditos={data.resumen.creditos}
            />

            <ResumenProgramacion
              programacion={data.resumen.programacion}
              distribucion={
                data.distribuciones.estadosProgramacion
              }
            />

            <MetricSection
              title="Capacitación ejecutada"
              description="Análisis del comportamiento de las actividades concluidas."
              icon={ChartNoAxesCombined}
            >
              <EvolucionCapacitacionChart
                data={data.evolucionMensual}
              />
            </MetricSection>

            <div className="grid items-start gap-6 xl:grid-cols-2">
              <ResumenCreditos
                creditos={data.resumen.creditos}
                distribucion={
                  data.distribuciones.baterias
                }
              />

              <ResumenPlantilla
                plantilla={data.resumen.plantilla}
                distribucion={
                  data.distribuciones.plantilla
                }
              />
            </div>

            <MetricSection
              title="Análisis por departamento"
              description="Comparación de resultados y seguimiento de la programación."
              icon={Building2}
            >
              <ComparativaDepartamental
                departamentos={data.departamentos}
              />
            </MetricSection>

            <footer className="border-t border-slate-200 pb-2 pt-4 text-xs leading-relaxed text-slate-400">
              <p>
                Fecha de corte de créditos:{" "}
                {formatearFecha(data.fechaCorteCreditos)}.
                La plantilla y las baterías corresponden a
                su configuración actual.
              </p>

              <p className="mt-1">
                Los indicadores de horas dependen de la
                duración registrada en el catálogo de cursos.
              </p>
            </footer>
          </>
        )}
      </div>
    </main>
  );
};