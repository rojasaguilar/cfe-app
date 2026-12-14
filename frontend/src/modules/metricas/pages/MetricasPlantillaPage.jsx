import { useEffect, useState } from "react";

import {
  Building2,
  UsersRound,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  Layers,
  LoaderCircle,
  Info,
  CalendarClock,
} from "lucide-react";

import {
  useMetricasPlantilla,
} from "../hooks/useMetricasPlantilla.js";

import { MetricPageHeader } from "../components/shared/MetricPageHeader.jsx";
import { MetricSection } from "../components/shared/MetricSection.jsx";
import { FiltroDepartamento } from "../components/shared/FiltroDepartamento.jsx";
import { MetricasSkeleton } from "../components/shared/MetricasSkeleton.jsx";
import { MetricasError } from "../components/shared/MetricasError.jsx";

import { IndicadoresPlantilla } from "../components/plantilla/IndicadoresPlantilla.jsx";
import { DistribucionPlantilla } from "../components/plantilla/DistribucionPlantilla.jsx";
import { OcupacionDepartamentosChart } from "../components/plantilla/OcupacionDepartamentosChart.jsx";
import { PlantillaTable } from "../components/plantilla/PlantillaTable.jsx";

export const MetricasPlantillaPage = () => {
  const [departamentoId, setDepartamentoId] =
    useState("");

  const [
    departamentoAplicado,
    setDepartamentoAplicado,
  ] = useState("");

  const [departamentos, setDepartamentos] =
    useState([]);

  const filtrosConsulta = {
    departamentoId:
      departamentoAplicado || undefined,
  };

  const {
    data,
    loading,
    error,
    actualizar,
    cargandoInicial,
    actualizando,
    ultimaActualizacion,
  } = useMetricasPlantilla(filtrosConsulta);

  useEffect(() => {
    if (data && data.departamentoId == null) {
      setDepartamentos(
        data.departamentos
          .filter((registro) => registro.departamentoId)
          .map((registro) => ({
            departamentoId: registro.departamentoId,
            departamento: registro.departamento,
          }))
          .sort((a, b) =>
            a.departamento.localeCompare(
              b.departamento,
              "es-MX",
            ),
          ),
      );
    }
  }, [data]);

  const aplicarFiltros = () => {
    setDepartamentoAplicado(departamentoId);
  };

  const restablecerFiltros = () => {
    setDepartamentoId("");
    setDepartamentoAplicado("");
  };

  const datosCoinciden =
    data &&
    (data.departamentoId ?? null) ===
      (departamentoAplicado || null);

  const nombreDepartamento =
    departamentos.find(
      (registro) =>
        registro.departamentoId === departamentoAplicado,
    )?.departamento ?? "Todos los departamentos";

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 xl:p-8">
        <MetricPageHeader
          title="Plantilla laboral"
          description="Análisis de plazas autorizadas, ocupadas y vacantes por departamento, puesto y tipo de plaza."
          icon={Building2}
          loading={loading}
          ultimaActualizacion={ultimaActualizacion}
          onRefresh={actualizar}
        />

        <FiltroDepartamento
          departamentos={departamentos}
          departamentoId={departamentoId}
          departamentoAplicado={departamentoAplicado}
          onChange={setDepartamentoId}
          onApply={aplicarFiltros}
          onReset={restablecerFiltros}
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
                  Área consultada
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {nombreDepartamento}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  <CalendarClock size={15} />

                  Situación actual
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
            </div>

            <MetricSection
              title="Indicadores de plantilla"
              description="Resumen de la disponibilidad y ocupación de plazas."
              icon={UsersRound}
            >
              <IndicadoresPlantilla
                resumen={data.resumen}
              />
            </MetricSection>

            <MetricSection
              title="Distribución y ocupación"
              description="Composición actual de la plantilla laboral."
              icon={ChartNoAxesCombined}
            >
              <DistribucionPlantilla
                resumen={data.resumen}
                distribucion={data.distribucionPlantilla}
              />
            </MetricSection>

            <MetricSection
              title="Análisis departamental"
              description="Comparativa de ocupación y disponibilidad de plazas por área."
              icon={Building2}
            >
              <OcupacionDepartamentosChart
                data={data.departamentos}
              />

              <PlantillaTable
                key={`departamentos-${departamentoAplicado}`}
                data={data.departamentos}
                tipo="DEPARTAMENTO"
              />
            </MetricSection>

            <MetricSection
              title="Distribución por puesto"
              description="Identificación de puestos con plazas ocupadas y disponibles."
              icon={BriefcaseBusiness}
            >
              <PlantillaTable
                key={`puestos-${departamentoAplicado}`}
                data={data.puestos}
                tipo="PUESTO"
              />
            </MetricSection>

            <MetricSection
              title="Clasificación de plazas"
              description="Distribución de la plantilla según el tipo de plaza."
              icon={Layers}
            >
              <PlantillaTable
                key={`tipos-${departamentoAplicado}`}
                data={data.tiposPlaza}
                tipo="TIPO_PLAZA"
              />
            </MetricSection>

            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <Info
                size={19}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <div>
                <h4 className="text-xs font-semibold text-blue-800">
                  Consideraciones de cálculo
                </h4>

                <p className="mt-1 text-xs leading-relaxed text-blue-700">
                  Se consideran plazas autorizadas todas
                  aquellas que se encuentran activas en
                  el sistema.
                </p>

                <p className="mt-2 text-xs leading-relaxed text-blue-700">
                  Una plaza se considera ocupada cuando
                  tiene un trabajador activo asignado.
                  En caso contrario, se contabiliza
                  como vacante.
                </p>

                <p className="mt-2 text-xs leading-relaxed text-blue-700">
                  Los indicadores representan el estado
                  actual de la plantilla y no constituyen
                  una consulta histórica de ocupación.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
};