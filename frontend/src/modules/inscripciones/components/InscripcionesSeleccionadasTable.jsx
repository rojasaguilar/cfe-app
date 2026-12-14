import { useMemo, useState } from "react";

import {
  Search,
  SearchX,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  ClipboardCheck,
  UserRound,
  Filter,
} from "lucide-react";

import {
  formatearFecha,
  normalizarBusqueda,
} from "../utils/formatoInscripcion.js";

const PAGE_SIZE = 10;

const AutorizacionesBadge = ({ decision }) => {
  const esExcepcional =
    decision.aceptarNoPlanificado ||
    decision.aceptarDiscrepancias;

  if (!esExcepcional) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 size={14} />
        Sin excepciones
      </span>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {decision.aceptarNoPlanificado && (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700">
          <AlertTriangle size={14} />
          No planificada
        </span>
      )}

      {decision.aceptarDiscrepancias && (
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700">
          <ClipboardCheck size={14} />
          Discrepancias
        </span>
      )}
    </div>
  );
};

export const InscripcionesSeleccionadasTable = ({
  inscripciones = [],
}) => {
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("TODAS");
  const [pagina, setPagina] = useState(1);

  const inscripcionesFiltradas = useMemo(() => {
    const termino = normalizarBusqueda(busqueda);

    return inscripciones.filter(
      ({ curso, empleado, decision }) => {
        const coincideBusqueda = [
          empleado.rpe,
          empleado.nombres,
          empleado.apellidos,
          `${empleado.nombres ?? ""} ${empleado.apellidos ?? ""}`,
          empleado.departamento,
          curso.codigoCurso,
          curso.nombreCurso,
        ].some((valor) =>
          normalizarBusqueda(valor).includes(termino),
        );

        const coincideFiltro =
          filtro === "TODAS" ||
          (filtro === "PLANIFICADAS" &&
            !decision.aceptarNoPlanificado) ||
          (filtro === "NO_PLANIFICADAS" &&
            decision.aceptarNoPlanificado) ||
          (filtro === "DISCREPANCIAS" &&
            decision.aceptarDiscrepancias);

        return coincideBusqueda && coincideFiltro;
      },
    );
  }, [inscripciones, busqueda, filtro]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(inscripcionesFiltradas.length / PAGE_SIZE),
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const inicio = (paginaActual - 1) * PAGE_SIZE;

  const registrosPaginados = inscripcionesFiltradas.slice(
    inicio,
    inicio + PAGE_SIZE,
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Inscripciones seleccionadas
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Registros que serán enviados a kardex.
          </p>
        </div>

        <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          {inscripciones.length} inscripciones
        </span>
      </header>

      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-slate-50/60 px-6 py-4">
        <div className="relative min-w-0 flex-1 basis-64">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            aria-label="Buscar inscripciones"
            value={busqueda}
            onChange={(event) => {
              setBusqueda(event.target.value);
              setPagina(1);
            }}
            placeholder="Buscar empleado, RPE o curso..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
          />
        </div>

        <div className="relative">
          <Filter
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            aria-label="Filtrar inscripciones seleccionadas"
            value={filtro}
            onChange={(event) => {
              setFiltro(event.target.value);
              setPagina(1);
            }}
            className="rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-8 text-sm text-slate-600 outline-none focus:border-emerald-500"
          >
            <option value="TODAS">
              Todas las inscripciones
            </option>

            <option value="PLANIFICADAS">
              Planificadas
            </option>

            <option value="NO_PLANIFICADAS">
              No planificadas
            </option>

            <option value="DISCREPANCIAS">
              Con discrepancias
            </option>
          </select>
        </div>
      </div>

      {registrosPaginados.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-6 py-4">Empleado</th>
                <th className="px-4 py-4">Curso</th>
                <th className="px-4 py-4">Oferta</th>
                <th className="px-4 py-4">Periodo CSV</th>
                <th className="px-4 py-4">Modalidad</th>
                <th className="px-4 py-4">Autorizaciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {registrosPaginados.map(
                ({ curso, empleado, decision }) => {
                  const oferta =
                    empleado.ofertasCandidatas?.find(
                      (item) =>
                        item.ofertaId === decision.ofertaId,
                    );

                  return (
                    <tr
                      key={empleado.analisisId}
                      className="align-top transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                            <UserRound size={19} />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {empleado.nombres}{" "}
                              {empleado.apellidos}
                            </p>

                            <p className="mt-1 font-mono text-xs font-semibold text-slate-500">
                              {empleado.rpe}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {empleado.departamento}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-xs px-4 py-4">
                        <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-600">
                          {curso.codigoCurso}
                        </span>

                        <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-700">
                          {curso.nombreCurso}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="text-sm font-semibold text-slate-700">
                          #{oferta?.consecutivo ?? "—"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {oferta?.ubicacion ?? "Sin información"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <p className="text-xs font-semibold text-slate-700">
                          {formatearFecha(curso.fechaInicio)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          al{" "}
                          {formatearFecha(
                            curso.fechaTerminoProgramada,
                          )}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700">
                          {oferta?.modalidad ??
                            empleado.modalidad ??
                            "—"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <AutorizacionesBadge
                          decision={decision}
                        />
                      </td>
                    </tr>
                  );
                },
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <SearchX size={27} />
          </div>

          <h3 className="mt-4 font-semibold text-slate-700">
            No se encontraron inscripciones
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Intenta modificar los filtros de búsqueda.
          </p>
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-4">
        <span className="text-xs text-slate-500">
          Mostrando{" "}
          {inscripcionesFiltradas.length ? inicio + 1 : 0}
          {" — "}
          {Math.min(
            inicio + PAGE_SIZE,
            inscripcionesFiltradas.length,
          )}{" "}
          de {inscripcionesFiltradas.length} inscripciones
        </span>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Página anterior"
            disabled={paginaActual <= 1}
            onClick={() => setPagina(paginaActual - 1)}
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
            onClick={() => setPagina(paginaActual + 1)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </footer>
    </section>
  );
};