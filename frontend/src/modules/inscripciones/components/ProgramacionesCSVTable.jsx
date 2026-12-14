import { Fragment, useMemo, useState } from "react";

import {
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Users,
  CalendarDays,
  MapPin,
  Filter,
  SearchX,
  X,
} from "lucide-react";

import {
  formatearFecha,
  formatearNumero,
  normalizarBusqueda,
} from "../utils/formatoInscripcion.js";

const PAGE_SIZE = 10;

const obtenerClaveGrupo = (curso) =>
  JSON.stringify([
    curso.codigoCurso,
    curso.fechaInicio,
    curso.fechaTerminoProgramada,
    curso.modalidad,
    curso.ubicacion,
  ]);

const ModalidadBadge = ({ modalidad }) => {
  const valor = normalizarBusqueda(modalidad);

  let estilo = "bg-slate-100 text-slate-600";

  if (valor === "PRESENCIAL") {
    estilo = "bg-emerald-50 text-emerald-700";
  } else if (valor.includes("DISTANCIA")) {
    estilo = "bg-blue-50 text-blue-700";
  } else if (
    valor.includes("MIXT") ||
    valor.includes("LEARNING")
  ) {
    estilo = "bg-violet-50 text-violet-700";
  }

  return (
    <span
      className={`inline-flex rounded-lg px-2.5 py-1.5 text-xs font-medium ${estilo}`}
    >
      {modalidad || "Sin definir"}
    </span>
  );
};

export const ProgramacionesCSVTable = ({
  cursos = [],
}) => {
  const [busqueda, setBusqueda] = useState("");
  const [modalidad, setModalidad] = useState("TODAS");
  const [pagina, setPagina] = useState(1);
  const [expandidos, setExpandidos] = useState(new Set());

  const modalidades = useMemo(() => {
    return [
      ...new Set(
        cursos.map(
          (curso) => curso.modalidad || "SIN_DEFINIR",
        ),
      ),
    ].sort();
  }, [cursos]);

  const cursosFiltrados = useMemo(() => {
    const termino = normalizarBusqueda(busqueda);

    return cursos.filter((curso) => {
      const coincideBusqueda =
        !termino ||
        normalizarBusqueda(curso.codigoCurso).includes(
          termino,
        ) ||
        normalizarBusqueda(curso.ubicacion).includes(
          termino,
        ) ||
        curso.empleados.some((empleado) =>
          normalizarBusqueda(empleado.rpe).includes(
            termino,
          ),
        );

      const coincideModalidad =
        modalidad === "TODAS" ||
        (curso.modalidad || "SIN_DEFINIR") === modalidad;

      return coincideBusqueda && coincideModalidad;
    });
  }, [cursos, busqueda, modalidad]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(cursosFiltrados.length / PAGE_SIZE),
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const inicio = (paginaActual - 1) * PAGE_SIZE;

  const cursosPaginados = cursosFiltrados.slice(
    inicio,
    inicio + PAGE_SIZE,
  );

  const toggleGrupo = (clave) => {
    setExpandidos((prev) => {
      const siguiente = new Set(prev);

      if (siguiente.has(clave)) {
        siguiente.delete(clave);
      } else {
        siguiente.add(clave);
      }

      return siguiente;
    });
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setModalidad("TODAS");
    setPagina(1);
  };

  const hayFiltros =
    Boolean(busqueda) || modalidad !== "TODAS";

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="border-b border-slate-100 px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Programaciones detectadas
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Participantes agrupados por curso, fechas,
              modalidad y ubicación.
            </p>
          </div>

          <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
            {formatearNumero(cursos.length)} programaciones
          </span>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-slate-50/50 px-6 py-4">
        <div className="relative min-w-0 flex-1 basis-64">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            aria-label="Buscar programaciones"
            value={busqueda}
            onChange={(event) => {
              setBusqueda(event.target.value);
              setPagina(1);
            }}
            placeholder="Buscar código, RPE o ubicación..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
          />
        </div>

        <div className="relative">
          <Filter
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            aria-label="Filtrar por modalidad"
            value={modalidad}
            onChange={(event) => {
              setModalidad(event.target.value);
              setPagina(1);
            }}
            className="rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-8 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="TODAS">
              Todas las modalidades
            </option>

            {modalidades.map((item) => (
              <option key={item} value={item}>
                {item === "SIN_DEFINIR"
                  ? "Sin definir"
                  : item}
              </option>
            ))}
          </select>
        </div>

        {hayFiltros && (
          <button
            type="button"
            onClick={limpiarFiltros}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={15} />
            Limpiar filtros
          </button>
        )}
      </div>

      {cursosPaginados.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th scope="col" className="px-6 py-4">
                  Código
                </th>

                <th scope="col" className="px-4 py-4">
                  Periodo
                </th>

                <th scope="col" className="px-4 py-4">
                  Modalidad
                </th>

                <th scope="col" className="px-4 py-4">
                  Ubicación
                </th>

                <th scope="col" className="px-4 py-4 text-center">
                  Participantes
                </th>

                <th scope="col" className="w-16 px-4 py-4">
                  <span className="sr-only">Detalle</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {cursosPaginados.map((curso) => {
                const clave = obtenerClaveGrupo(curso);

                const expandido = expandidos.has(clave);

                return (
                  <Fragment key={clave}>
                    <tr
                      className={`transition ${
                        expandido
                          ? "bg-emerald-50/40"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="rounded-md bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-bold text-slate-700">
                          {curso.codigoCurso}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={17}
                            className="shrink-0 text-slate-400"
                          />

                          <div className="whitespace-nowrap">
                            <p className="text-sm font-medium text-slate-700">
                              {formatearFecha(
                                curso.fechaInicio,
                              )}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-500">
                              al{" "}
                              {formatearFecha(
                                curso.fechaTerminoProgramada,
                              )}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <ModalidadBadge
                          modalidad={curso.modalidad}
                        />
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <MapPin
                            size={15}
                            className="shrink-0 text-slate-400"
                          />

                          {curso.ubicacion || "Sin definir"}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold tabular-nums text-emerald-700">
                          <Users size={15} />

                          {curso.empleados.length}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          aria-expanded={expandido}
                          aria-label={`${
                            expandido ? "Ocultar" : "Mostrar"
                          } participantes de ${curso.codigoCurso}`}
                          onClick={() => toggleGrupo(clave)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                        >
                          <ChevronDown
                            size={19}
                            className={`transition-transform ${
                              expandido ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      </td>
                    </tr>

                    {expandido && (
                      <tr className="bg-slate-50/70">
                        <td colSpan={6} className="px-6 py-5">
                          <div className="rounded-xl border border-slate-200 bg-white p-4">
                            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                              <Users
                                size={17}
                                className="text-emerald-600"
                              />

                              Participantes encontrados

                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                                {curso.empleados.length}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              {curso.empleados.map(
                                (empleado, index) => (
                                  <span
                                    key={`${empleado.rpe}-${index}`}
                                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-700"
                                  >
                                    {empleado.rpe}
                                  </span>
                                ),
                              )}
                            </div>

                            <p className="mt-4 text-xs text-slate-400">
                              La información de los empleados
                              se verificará durante el análisis.
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <SearchX size={27} />
          </div>

          <h3 className="font-semibold text-slate-700">
            No se encontraron programaciones
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {hayFiltros
              ? "Intenta modificar los filtros de búsqueda."
              : "El archivo no contiene registros listos para analizar."}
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

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-4">
        <p className="text-xs text-slate-500">
          Mostrando{" "}
          <span className="font-semibold text-slate-700">
            {cursosFiltrados.length ? inicio + 1 : 0}
            {" – "}
            {Math.min(
              inicio + PAGE_SIZE,
              cursosFiltrados.length,
            )}
          </span>
          {" de "}
          {cursosFiltrados.length} programaciones
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Página anterior"
            disabled={paginaActual <= 1}
            onClick={() => setPagina(paginaActual - 1)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="min-w-20 text-center text-xs font-medium tabular-nums text-slate-600">
            {paginaActual} de {totalPaginas}
          </span>

          <button
            type="button"
            aria-label="Página siguiente"
            disabled={paginaActual >= totalPaginas}
            onClick={() => setPagina(paginaActual + 1)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </footer>
    </section>
  );
};