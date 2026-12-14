import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  GraduationCap,
  ShieldCheck,
  ChartNoAxesCombined,
  Building2,
  BriefcaseBusiness,
  LoaderCircle,
  Info,
  UsersRound,
} from "lucide-react";

import { useFiltrosFechaCorte } from "../hooks/useFiltrosFechaCorte.js";

import { useMetricasCreditos } from "../hooks/useMetricasCreditos.js";

import { MetricPageHeader } from "../components/shared/MetricPageHeader.jsx";
import { MetricSection } from "../components/shared/MetricSection.jsx";
import { FiltrosFechaCorte } from "../components/shared/FiltrosFechaCorte.jsx";
import { MetricasSkeleton } from "../components/shared/MetricasSkeleton.jsx";
import { MetricasError } from "../components/shared/MetricasError.jsx";

import { IndicadoresCreditos } from "../components/creditos/IndicadoresCreditos.jsx";
import { CoberturaBaterias } from "../components/creditos/CoberturaBaterias.jsx";
import { ComparativaCreditosChart } from "../components/creditos/ComparativaCreditosChart.jsx";
import { CreditosTable } from "../components/creditos/CreditosTable.jsx";

import { formatearFecha } from "../utils/formatearMetricas.js";

export const MetricasCreditosPage = () => {
  const gestionFiltros = useFiltrosFechaCorte();

  const filtrosAplicados = gestionFiltros.filtrosAplicados;

  const {
    data,
    loading,
    error,
    actualizar,
    cargandoInicial,
    actualizando,
    ultimaActualizacion,
  } = useMetricasCreditos(filtrosAplicados);

  const [departamentos, setDepartamentos] = useState([]);

  useEffect(() => {
    if (data && data.departamentoId == null) {
      setDepartamentos(
        data.departamentos
          .filter((registro) => registro.departamentoId)
          .map((registro) => ({
            departamentoId: registro.departamentoId,
            departamento: registro.departamento,
          })),
      );
    }
  }, [data]);

  const datosCoinciden =
    data &&
    data.fechaCorte === filtrosAplicados.fechaCorte &&
    (data.departamentoId ?? null) === (filtrosAplicados.departamentoId ?? null);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 xl:p-8">
        <MetricPageHeader
          title="Créditos de capacitación"
          description="Análisis del cumplimiento de las baterías, horas acreditadas y requisitos de capacitación."
          icon={GraduationCap}
          loading={loading}
          ultimaActualizacion={ultimaActualizacion}
          onRefresh={actualizar}
          actions={
            <Link
              to="/metricas/creditos/empleados"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
            >
              <UsersRound size={17} />
              Avance por trabajador
            </Link>
          }
        />

        <FiltrosFechaCorte
          gestion={gestionFiltros}
          departamentos={departamentos}
          loading={loading}
        />

        {error && <MetricasError error={error} onRetry={actualizar} />}

        {(cargandoInicial || (loading && !datosCoinciden)) && (
          <MetricasSkeleton />
        )}

        {data && datosCoinciden && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Fecha de corte
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {formatearFecha(data.fechaCorte)}
                </p>
              </div>

              {actualizando && (
                <div className="flex items-center gap-2 text-xs text-emerald-700">
                  <LoaderCircle size={15} className="animate-spin" />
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
              title="Indicadores de créditos"
              description="Resumen de los requisitos de capacitación y su cumplimiento."
              icon={GraduationCap}
            >
              <IndicadoresCreditos resumen={data.resumen} />
            </MetricSection>

            <MetricSection
              title="Cobertura y cumplimiento de baterías"
              description="Seguimiento de la asignación de baterías y su estado actual."
              icon={ShieldCheck}
            >
              <CoberturaBaterias
                resumen={data.resumen}
                distribucion={data.distribucionBaterias}
              />
            </MetricSection>

            <MetricSection
              title="Análisis comparativo"
              description="Identificación de los departamentos con mayor avance o rezago."
              icon={ChartNoAxesCombined}
            >
              <ComparativaCreditosChart data={data.departamentos} />
            </MetricSection>

            <MetricSection
              title="Resultados por departamento"
              description="Consolidado de créditos y cobertura por área de trabajo."
              icon={Building2}
            >
              <CreditosTable data={data.departamentos} tipo="DEPARTAMENTO" />
            </MetricSection>

            <MetricSection
              title="Resultados por puesto"
              description="Cumplimiento de los requisitos específicos de cada puesto."
              icon={BriefcaseBusiness}
            >
              <CreditosTable data={data.puestos} tipo="PUESTO" />
            </MetricSection>

            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <Info size={19} className="mt-0.5 shrink-0 text-blue-600" />

              <div>
                <h4 className="text-xs font-semibold text-blue-800">
                  Consideraciones de cálculo
                </h4>

                <p className="mt-1 text-xs leading-relaxed text-blue-700">
                  Los créditos se calculan utilizando las baterías, puestos y
                  trabajadores activos actuales. Se consideran los cursos
                  aprobados hasta la fecha de corte seleccionada.
                </p>

                <p className="mt-2 text-xs leading-relaxed text-blue-700">
                  El porcentaje general corresponde a la relación entre el HTCT
                  y el HTCP acumulados, no al promedio de los porcentajes
                  individuales.
                </p>

                <p className="mt-2 text-xs leading-relaxed text-blue-700">
                  Los cursos sin duración registrada pueden afectar los
                  indicadores calculados por horas.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
};
