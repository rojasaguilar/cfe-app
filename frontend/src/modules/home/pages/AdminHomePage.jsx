import {
  CalendarDays,
  LayoutGrid,
  ChartNoAxesCombined,
} from "lucide-react";

import { HomeHeader } from "../components/HomeHeader.jsx";
import { AccesosRapidos } from "../components/AccesosRapidos.jsx";

import {
  AccesosAdministrador,
} from "../constants/home.constants.js";

import {
  useMetricasResumen,
} from "../../metricas/hooks/useMetricasResumen.js";

import {
  IndicadoresPrincipales,
} from "../../metricas/components/resumen/IndicadoresPrincipales.jsx";

import {
  MetricSection,
} from "../../metricas/components/shared/MetricSection.jsx";

import {
  MetricasError,
} from "../../metricas/components/shared/MetricasError.jsx";

const IndicadoresSkeleton = () => (
  <div
    aria-busy="true"
    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
  >
    {Array.from({ length: 4 }, (_, index) => (
      <div
        key={index}
        className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="h-10 w-10 rounded-xl bg-slate-100" />

        <div className="mt-5 h-3 w-24 rounded bg-slate-100" />

        <div className="mt-3 h-8 w-20 rounded bg-slate-200" />

        <div className="mt-4 h-3 w-full rounded bg-slate-100" />
      </div>
    ))}
  </div>
);

export const AdminHomePage = ({
  nombre,
  planContent,
}) => {
  const anio = new Date().getFullYear();

  const filtros = {
    desde: `${anio}-01-01`,
    hasta: `${anio}-12-31`,
  };

  const {
    data,
    loading,
    error,
    actualizar,
  } = useMetricasResumen(filtros);

  const datosCoinciden =
    data &&
    data.periodo.desde === filtros.desde &&
    data.periodo.hasta === filtros.hasta &&
    data.departamentoId == null;

  return (
    <div className="space-y-8">
      <HomeHeader
        nombre={nombre}
        titulo="Área de capacitación"
        etiqueta="Administrador"
        descripcion="Consulta los indicadores de capacitación, administra los planes y da seguimiento a las necesidades de los trabajadores."
        accion={{
          label: "Panel de indicadores",
          href: "/metricas",
        }}
      />

      <MetricSection
        title={`Resumen de capacitación · ${anio}`}
        description="Indicadores generales del periodo anual."
        icon={ChartNoAxesCombined}
        actionLabel="Ver indicadores"
        actionHref="/metricas"
      >
        {error && (
          <MetricasError
            error={error}
            onRetry={actualizar}
          />
        )}

        {loading && !datosCoinciden && (
          <IndicadoresSkeleton />
        )}

        {datosCoinciden && (
          <>
            {error && (
              <p className="text-xs text-amber-600">
                Se muestran los últimos indicadores disponibles.
              </p>
            )}

            <IndicadoresPrincipales
              capacitacion={data.resumen.capacitacion}
              creditos={data.resumen.creditos}
            />
          </>
        )}
      </MetricSection>

      <MetricSection
        title="Plan de capacitación"
        description="Seguimiento del proceso de planeación y aportaciones."
        icon={CalendarDays}
        actionLabel="Administrar planes"
        actionHref="/planes-capacitacion"
      >
        {planContent}
      </MetricSection>

      <MetricSection
        title="Accesos rápidos"
        description="Accede directamente a las principales funciones del sistema."
        icon={LayoutGrid}
      >
        <AccesosRapidos
          accesos={AccesosAdministrador}
        />
      </MetricSection>
    </div>
  );
};