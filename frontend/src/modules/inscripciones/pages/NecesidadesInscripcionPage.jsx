import { useState, useMemo } from "react";

import { useNavigate } from "react-router-dom";

import {
  ClipboardList,
  RefreshCw,
  AlertCircle,
  SearchX,
  ClipboardCheck,
  LoaderCircle,
  ChevronRight,
} from "lucide-react";

import { useNecesidadesInscripcion } from "./../hooks/useNecesidadesInscripcion.js";

import { NecesidadesInscripcionResumen } from "./../components/necesidades/NecesidadesInscripcionResumen";

import { NecesidadesInscripcionFiltros } from "./../components/necesidades/NecesidadesInscripcionFiltros";

import { NecesidadInscripcionCard } from "./../components/necesidades/NecesidadInscripcionCard";

import { FiltroCobertura } from "../constants/inscripcionNecesidad.constants.js";

import { normalizarBusqueda } from "./../utils/formatoInscripcion.js";

const LoadingSkeleton = () => {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="h-36 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="h-10 w-10 rounded-xl bg-slate-100" />

            <div className="mt-5 h-4 w-32 rounded bg-slate-100" />

            <div className="mt-2 h-3 w-24 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="h-24 rounded-2xl border border-slate-200 bg-white" />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="h-96 rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
};

const EstadoVacio = ({ hayNecesidades, onLimpiar }) => {
  const Icon = hayNecesidades ? SearchX : ClipboardCheck;

  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon size={32} strokeWidth={1.5} />
      </div>

      <h3 className="mt-5 text-lg font-semibold text-slate-800">
        {hayNecesidades
          ? "No se encontraron resultados"
          : "No hay necesidades aprobadas"}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {hayNecesidades
          ? "Intenta modificar los filtros o realizar una búsqueda diferente."
          : "Las necesidades aparecerán aquí cuando sean aprobadas por el área de capacitación."}
      </p>

      {hayNecesidades && (
        <button
          type="button"
          onClick={onLimpiar}
          className="mt-5 rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
};

export const NecesidadesInscripcionPage = () => {
  const navigate = useNavigate();

  const [busqueda, setBusqueda] = useState("");

  const [filtro, setFiltro] = useState(FiltroCobertura.TODOS);

  const { necesidades, resumen, loading, refreshing, error, actualizar } =
    useNecesidadesInscripcion();

  const necesidadesFiltradas = useMemo(() => {
    const termino = normalizarBusqueda(busqueda);

    return necesidades
      .filter((necesidad) => {
        const texto = normalizarBusqueda(
          [
            necesidad.tema,
            necesidad.curso?.codigoCurso,
            necesidad.curso?.nombreCurso,
            necesidad.departamento?.nombre,
          ]
            .filter(Boolean)
            .join(" "),
        );

        const coincideBusqueda = !termino || texto.includes(termino);

        let coincideFiltro = true;

        if (filtro === FiltroCobertura.DISPONIBLES) {
          coincideFiltro = necesidad.puedeInscribir;
        } else if (filtro !== FiltroCobertura.TODOS) {
          coincideFiltro = necesidad.resumen.estadoInscripciones === filtro;
        }

        return coincideBusqueda && coincideFiltro;
      })
      .sort((a, b) => Number(b.puedeInscribir) - Number(a.puedeInscribir));
  }, [necesidades, busqueda, filtro]);

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltro(FiltroCobertura.TODOS);
  };

  const gestionarNecesidad = (necesidadId) => {
    navigate(`/inscripciones/necesidades/${necesidadId}`);
  };

  return (
    <main className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header>
        <div className="mb-5 flex items-center gap-2 text-xs font-medium text-slate-400">
          <span>Inscripciones</span>

          <ChevronRight size={14} />

          <span className="text-slate-700">Necesidades de capacitación</span>
        </div>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
              <ClipboardList size={28} strokeWidth={1.8} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Inscripciones por necesidades
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                Gestiona la inscripción de empleados propuestos en las
                necesidades de capacitación aprobadas.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={actualizar}
            disabled={loading || refreshing}
            className="
              inline-flex shrink-0 items-center justify-center
              gap-2 rounded-xl border border-slate-200
              bg-white px-4 py-3 text-sm font-semibold
              text-slate-700 shadow-sm transition
              hover:bg-slate-50
              disabled:cursor-not-allowed disabled:opacity-50
            "
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />

            {refreshing ? "Actualizando..." : "Actualizar"}
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <div className="flex items-center gap-3 text-sm text-red-700">
            <AlertCircle size={20} className="shrink-0" />

            {error}
          </div>

          <button
            type="button"
            onClick={actualizar}
            disabled={refreshing || loading}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-red-700 shadow-sm disabled:opacity-50"
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <LoadingSkeleton />
      ) : resumen ? (
        <>
          <NecesidadesInscripcionResumen resumen={resumen} />

          <NecesidadesInscripcionFiltros
            busqueda={busqueda}
            setBusqueda={setBusqueda}
            filtro={filtro}
            setFiltro={setFiltro}
            total={necesidades.length}
            totalFiltradas={necesidadesFiltradas.length}
          />

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-800">
                Necesidades aprobadas
              </h2>

              {refreshing && (
                <LoaderCircle
                  size={18}
                  className="animate-spin text-emerald-600"
                />
              )}
            </div>

            {necesidadesFiltradas.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {necesidadesFiltradas.map((necesidad) => (
                  <NecesidadInscripcionCard
                    key={necesidad.necesidadId}
                    necesidad={necesidad}
                    onGestionar={gestionarNecesidad}
                  />
                ))}
              </div>
            ) : (
              <EstadoVacio
                hayNecesidades={necesidades.length > 0}
                onLimpiar={limpiarFiltros}
              />
            )}
          </section>
        </>
      ) : null}
    </main>
  );
};
