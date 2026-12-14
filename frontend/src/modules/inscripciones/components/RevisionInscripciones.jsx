import { useMemo, useState } from "react";

import {
  Search,
  SearchX,
  Filter,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  ChevronsUp,
  Info,
} from "lucide-react";

import {
  EstadoInscripcionUI,
} from "../constants/inscripcion.constants.js";

import {
  normalizarBusqueda,
} from "../utils/formatoInscripcion.js";

import {
  ResumenAnalisis,
} from "./ResumenAnalisis.jsx";

import {
  GrupoInscripcionesCard,
} from "./GrupoInscripcionesCard.jsx";

import {
  RevisarInscripcionModal,
} from "./RevisarInscripcionModal.jsx";

import {
  SeleccionInscripcionesBar,
} from "./SeleccionInscripcionesBar.jsx";

const PAGE_SIZE = 8;

export const RevisionInscripciones = ({
  importacion,
  ConfirmModal,
}) => {
  const {
    analisis,
    seleccion,
    resumenSeleccion,
    loading,
    seleccionarValidos,
    limpiarSeleccion,
    seleccionarValidosGrupo,
    deseleccionarGrupo,
    toggleEmpleado,
    deseleccionarEmpleado,
    seleccionarEmpleado,
    resolverInscripcion,
    obtenerResumenGrupo,
    regresar,
    prepararConfirmacion,
  } = importacion;

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] =
    useState("TODOS");

  const [soloSeleccionados, setSoloSeleccionados] =
    useState(false);

  const [pagina, setPagina] = useState(1);

  const [expandidos, setExpandidos] = useState(
    () => new Set(),
  );

  const [revision, setRevision] = useState(null);

  const [autorizacion, setAutorizacion] =
    useState(null);

  const [errorAutorizacion, setErrorAutorizacion] =
    useState(null);

  const gruposFiltrados = useMemo(() => {
    const termino = normalizarBusqueda(busqueda);

    return (analisis?.cursos ?? [])
      .map((curso) => {
        const coincideCurso =
          !termino ||
          [
            curso.codigoCurso,
            curso.nombreCurso,
            curso.ubicacion,
          ].some((valor) =>
            normalizarBusqueda(valor).includes(
              termino,
            ),
          );

        const empleadosVisibles =
          curso.empleados.filter((empleado) => {
            const coincideEmpleado = [
              empleado.rpe,
              empleado.nombres,
              empleado.apellidos,
              `${empleado.nombres ?? ""} ${
                empleado.apellidos ?? ""
              }`,
              empleado.departamento,
              empleado.puesto,
            ].some((valor) =>
              normalizarBusqueda(valor).includes(
                termino,
              ),
            );

            const coincideEstado =
              filtroEstado === "TODOS" ||
              empleado.estado === filtroEstado;

            const coincideSeleccion =
              !soloSeleccionados ||
              Object.hasOwn(
                seleccion,
                empleado.analisisId,
              );

            return (
              (coincideCurso || coincideEmpleado) &&
              coincideEstado &&
              coincideSeleccion
            );
          });

        return {
          curso,
          empleadosVisibles,
        };
      })
      .filter(
        (grupo) => grupo.empleadosVisibles.length > 0,
      );
  }, [
    analisis,
    busqueda,
    filtroEstado,
    soloSeleccionados,
    seleccion,
  ]);

  const totalParticipantesVisibles =
    gruposFiltrados.reduce(
      (total, grupo) =>
        total + grupo.empleadosVisibles.length,
      0,
    );

  const totalPaginas = Math.max(
    1,
    Math.ceil(gruposFiltrados.length / PAGE_SIZE),
  );

  const paginaActual = Math.min(
    pagina,
    totalPaginas,
  );

  const inicio =
    (paginaActual - 1) * PAGE_SIZE;

  const gruposPaginados = gruposFiltrados.slice(
    inicio,
    inicio + PAGE_SIZE,
  );

  const cambiarFiltro = (estado) => {
    setFiltroEstado(estado);
    setPagina(1);
  };

  const toggleGrupo = (grupoId) => {
    setExpandidos((prev) => {
      const siguiente = new Set(prev);

      if (siguiente.has(grupoId)) {
        siguiente.delete(grupoId);
      } else {
        siguiente.add(grupoId);
      }

      return siguiente;
    });
  };

  const expandirPagina = () => {
    setExpandidos((prev) => {
      const siguiente = new Set(prev);

      for (const { curso } of gruposPaginados) {
        siguiente.add(curso.grupoId);
      }

      return siguiente;
    });
  };

  const contraerPagina = () => {
    setExpandidos((prev) => {
      const siguiente = new Set(prev);

      for (const { curso } of gruposPaginados) {
        siguiente.delete(curso.grupoId);
      }

      return siguiente;
    });
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroEstado("TODOS");
    setSoloSeleccionados(false);
    setPagina(1);
  };

  const abrirRevision = (curso, empleado) => {
    setRevision({ curso, empleado });
  };

  const abrirAutorizacion = (curso, empleado) => {
    setErrorAutorizacion(null);
    setAutorizacion({ curso, empleado });
  };

  const confirmarAutorizacion = () => {
    if (!autorizacion) return;

    const resultado = seleccionarEmpleado(
      autorizacion.empleado.analisisId,
      true,
    );

    if (!resultado) {
      setErrorAutorizacion(
        "No fue posible seleccionar esta inscripción.",
      );

      return;
    }

    setAutorizacion(null);
  };

  if (!analisis) return null;

  const hayFiltros =
    Boolean(busqueda) ||
    filtroEstado !== "TODOS" ||
    soloSeleccionados;

  return (
    <div className="space-y-6">
      <ResumenAnalisis
        resumen={analisis.resumen}
        filtroEstado={filtroEstado}
        onFiltroChange={cambiarFiltro}
      />

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-0 flex-1 basis-72">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={busqueda}
                aria-label="Buscar participantes"
                onChange={(event) => {
                  setBusqueda(event.target.value);
                  setPagina(1);
                }}
                placeholder="Buscar curso, empleado, RPE o departamento..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                aria-label="Filtrar por estado"
                value={filtroEstado}
                onChange={(event) =>
                  cambiarFiltro(event.target.value)
                }
                className="rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-8 text-sm text-slate-600 outline-none focus:border-emerald-500"
              >
                <option value="TODOS">
                  Todos los estados
                </option>

                {Object.entries(
                  EstadoInscripcionUI,
                ).map(([estado, configuracion]) => (
                  <option key={estado} value={estado}>
                    {configuracion.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
              <input
                type="checkbox"
                checked={soloSeleccionados}
                onChange={(event) => {
                  setSoloSeleccionados(
                    event.target.checked,
                  );

                  setPagina(1);
                }}
                className="h-4 w-4 accent-emerald-700"
              />

              Solo seleccionados
            </label>

            {hayFiltros && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={analisis.resumen.validos === 0}
              onClick={seleccionarValidos}
              className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckSquare size={16} />

              Seleccionar válidos
              {" ("}
              {analisis.resumen.validos}
              {")"}
            </button>

            <button
              type="button"
              disabled={
                resumenSeleccion.totalSeleccionadas === 0
              }
              onClick={limpiarSeleccion}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Square size={16} />

              Limpiar selección
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={expandirPagina}
              className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium text-slate-500 hover:bg-slate-200"
            >
              <ChevronsDown size={16} />

              Expandir
            </button>

            <button
              type="button"
              onClick={contraerPagina}
              className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium text-slate-500 hover:bg-slate-200"
            >
              <ChevronsUp size={16} />

              Contraer
            </button>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-xs leading-relaxed text-blue-800">
        <Info size={17} className="shrink-0" />

        Los filtros únicamente modifican los registros
        visibles. La selección masiva incluye todos los
        registros válidos del análisis, incluso los que
        no aparecen en la página actual.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-700">
          {gruposFiltrados.length} programaciones
        </p>

        <p className="text-xs text-slate-500">
          {totalParticipantesVisibles} participantes
          coinciden con los filtros
        </p>
      </div>

      {gruposPaginados.length > 0 ? (
        <div className="space-y-4">
          {gruposPaginados.map(
            ({ curso, empleadosVisibles }) => (
              <GrupoInscripcionesCard
                key={curso.grupoId}
                curso={curso}
                empleadosVisibles={empleadosVisibles}
                expandido={expandidos.has(
                  curso.grupoId,
                )}
                onToggleExpandido={() =>
                  toggleGrupo(curso.grupoId)
                }
                resumenGrupo={obtenerResumenGrupo(
                  curso.grupoId,
                )}
                seleccion={seleccion}
                onToggleEmpleado={toggleEmpleado}
                onDeseleccionarEmpleado={
                  deseleccionarEmpleado
                }
                onSeleccionarValidosGrupo={
                  seleccionarValidosGrupo
                }
                onDeseleccionarGrupo={
                  deseleccionarGrupo
                }
                onRevisar={abrirRevision}
                onAutorizar={abrirAutorizacion}
              />
            ),
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <SearchX size={30} />
          </div>

          <h3 className="mt-4 font-semibold text-slate-800">
            No se encontraron participantes
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Intenta modificar los filtros aplicados.
          </p>

          {hayFiltros && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="mt-4 text-sm font-semibold text-emerald-700 hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4">
        <span className="text-xs text-slate-500">
          Mostrando{" "}
          {gruposFiltrados.length ? inicio + 1 : 0}
          {" — "}
          {Math.min(
            inicio + PAGE_SIZE,
            gruposFiltrados.length,
          )}{" "}
          de {gruposFiltrados.length} programaciones
        </span>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Página anterior"
            disabled={paginaActual <= 1}
            onClick={() =>
              setPagina(paginaActual - 1)
            }
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="text-xs font-medium text-slate-600">
            {paginaActual} de {totalPaginas}
          </span>

          <button
            type="button"
            aria-label="Página siguiente"
            disabled={paginaActual >= totalPaginas}
            onClick={() =>
              setPagina(paginaActual + 1)
            }
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <SeleccionInscripcionesBar
        resumen={resumenSeleccion}
        loading={loading}
        onRegresar={regresar}
        onContinuar={prepararConfirmacion}
      />

      {revision && (
        <RevisarInscripcionModal
          key={revision.empleado.analisisId}
          curso={revision.curso}
          empleado={revision.empleado}
          decision={
            seleccion[revision.empleado.analisisId]
          }
          onResolver={resolverInscripcion}
          onClose={() => setRevision(null)}
        />
      )}

      {autorizacion && (
        <ConfirmModal
          type="warning"
          title="Autorizar inscripción no planificada"
          confirmText="Autorizar e incluir"
          cancelText="Cancelar"
          onConfirm={confirmarAutorizacion}
          onClose={() => setAutorizacion(null)}
          content={
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-slate-600">
                El empleado no fue contemplado en una
                aportación aprobada para esta oferta.
              </p>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="font-semibold text-amber-900">
                  {autorizacion.empleado.nombres}{" "}
                  {autorizacion.empleado.apellidos}
                </p>

                <p className="mt-1 text-xs text-amber-700">
                  RPE: {autorizacion.empleado.rpe}
                </p>

                <p className="mt-3 text-sm text-amber-800">
                  {autorizacion.curso.codigoCurso}
                  {" — "}
                  {autorizacion.curso.nombreCurso}
                </p>
              </div>

              <p className="text-xs leading-relaxed text-slate-500">
                Esta autorización no modifica las
                aportaciones originales del plan de
                capacitación.
              </p>

              {errorAutorizacion && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-xs text-red-700"
                >
                  {errorAutorizacion}
                </p>
              )}
            </div>
          }
        />
      )}
    </div>
  );
};