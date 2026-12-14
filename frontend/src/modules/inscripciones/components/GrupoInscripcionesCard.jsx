import {
  ChevronDown,
  CalendarDays,
  MapPin,
  Users,
  GraduationCap,
  CheckSquare,
  Square,
  Monitor,
} from "lucide-react";

import {
  ParticipanteRow,
} from "./ParticipanteRow.jsx";

import {
  formatearFecha,
} from "../utils/formatoInscripcion.js";

const ContadorEstado = ({
  cantidad,
  titulo,
  className,
}) => {
  if (!cantidad) return null;

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${className}`}
    >
      {cantidad} {titulo}
    </span>
  );
};

export const GrupoInscripcionesCard = ({
  curso,
  empleadosVisibles,
  expandido,
  onToggleExpandido,
  resumenGrupo,
  seleccion,
  onToggleEmpleado,
  onDeseleccionarEmpleado,
  onSeleccionarValidosGrupo,
  onDeseleccionarGrupo,
  onRevisar,
  onAutorizar,
}) => {
  const porcentaje =
    resumenGrupo.totalEmpleados > 0
      ? (resumenGrupo.totalSeleccionados /
          resumenGrupo.totalEmpleados) *
        100
      : 0;

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
        expandido
          ? "border-emerald-200"
          : "border-slate-200"
      }`}
    >
      <button
        type="button"
        aria-expanded={expandido}
        onClick={onToggleExpandido}
        className="w-full px-5 py-5 text-left transition hover:bg-slate-50/60"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <GraduationCap size={25} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-600">
                {curso.codigoCurso}
              </span>

              <span className="text-xs font-medium text-slate-400">
                {curso.tipoCurso || "Sin clasificar"}
              </span>
            </div>

            <h3 className="mt-2 text-sm font-bold leading-relaxed text-slate-800 sm:text-base">
              {curso.nombreCurso || "Curso no identificado"}
            </h3>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <CalendarDays size={15} />

                {formatearFecha(curso.fechaInicio)}
                {" — "}
                {formatearFecha(
                  curso.fechaTerminoProgramada,
                )}
              </span>

              <span className="flex items-center gap-1.5">
                <MapPin size={15} />

                {curso.ubicacion || "Sin ubicación"}
              </span>

              <span className="flex items-center gap-1.5">
                <Monitor size={15} />

                {curso.modalidadCSV || "Sin modalidad"}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <ContadorEstado
                cantidad={curso.resumen.validos}
                titulo="válidos"
                className="bg-emerald-50 text-emerald-700"
              />

              <ContadorEstado
                cantidad={curso.resumen.noPlanificados}
                titulo="no planificados"
                className="bg-amber-50 text-amber-700"
              />

              <ContadorEstado
                cantidad={curso.resumen.pendientesRevision}
                titulo="por revisar"
                className="bg-blue-50 text-blue-700"
              />

              <ContadorEstado
                cantidad={curso.resumen.existentes}
                titulo="existentes"
                className="bg-slate-100 text-slate-600"
              />

              <ContadorEstado
                cantidad={curso.resumen.noElegibles}
                titulo="no elegibles"
                className="bg-red-50 text-red-700"
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <div className="hidden min-w-28 text-right md:block">
              <p className="text-lg font-bold tabular-nums text-emerald-700">
                {resumenGrupo.totalSeleccionados}
                <span className="text-sm font-normal text-slate-400">
                  {" / "}
                  {resumenGrupo.totalEmpleados}
                </span>
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Seleccionados
              </p>

              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${porcentaje}%` }}
                />
              </div>
            </div>

            <ChevronDown
              size={21}
              className={`text-slate-400 transition-transform ${
                expandido ? "rotate-180" : ""
              }`}
            />
          </div>
        </div>
      </button>

      {expandido && (
        <div className="border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 px-5 py-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <Users size={17} />

              Mostrando {empleadosVisibles.length} de{" "}
              {resumenGrupo.totalEmpleados} participantes
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={
                  resumenGrupo.totalValidos === 0 ||
                  resumenGrupo.todosValidosSeleccionados
                }
                onClick={() =>
                  onSeleccionarValidosGrupo(curso.grupoId)
                }
                className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckSquare size={15} />

                Seleccionar válidos del grupo
              </button>

              <button
                type="button"
                disabled={
                  resumenGrupo.totalSeleccionados === 0
                }
                onClick={() =>
                  onDeseleccionarGrupo(curso.grupoId)
                }
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Square size={15} />

                Limpiar grupo
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="w-12 px-5 py-3">
                    <span className="sr-only">
                      Selección
                    </span>
                  </th>

                  <th className="px-3 py-3">
                    Empleado
                  </th>

                  <th className="px-3 py-3">
                    Departamento
                  </th>

                  <th className="px-3 py-3">
                    Estado
                  </th>

                  <th className="px-3 py-3">
                    Incidencias
                  </th>

                  <th className="px-4 py-3">
                    Acciones
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {empleadosVisibles.map((empleado) => (
                  <ParticipanteRow
                    key={empleado.analisisId}
                    empleado={empleado}
                    seleccionado={Object.hasOwn(
                      seleccion,
                      empleado.analisisId,
                    )}
                    decision={
                      seleccion[empleado.analisisId]
                    }
                    onToggle={onToggleEmpleado}
                    onDeseleccionar={
                      onDeseleccionarEmpleado
                    }
                    onRevisar={() =>
                      onRevisar(curso, empleado)
                    }
                    onAutorizar={() =>
                      onAutorizar(curso, empleado)
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </article>
  );
};