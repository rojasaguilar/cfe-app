import {
  UserRound,
  AlertCircle,
  ShieldCheck,
  ClipboardCheck,
  CheckCircle2,
  X,
} from "lucide-react";

import {
  EstadoAnalisisInscripcion as Estado,
} from "../constants/inscripcion.constants.js";

import {
  EstadoInscripcionBadge,
} from "./EstadoInscripcionBadge.jsx";

export const ParticipanteRow = ({
  empleado,
  seleccionado,
  decision,
  onToggle,
  onRevisar,
  onAutorizar,
  onDeseleccionar,
}) => {
  const esValido =
    empleado.estado === Estado.VALIDO;

  const esNoPlanificado =
    empleado.estado === Estado.NO_PLANIFICADO;

  const requiereRevision =
    empleado.estado === Estado.PENDIENTE_REVISION;

  const bloqueado =
    empleado.estado === Estado.EXISTENTE ||
    empleado.estado === Estado.NO_ELEGIBLE;

  const revisionResuelta =
    requiereRevision && seleccionado;

  const nombreCompleto = [
    empleado.nombres,
    empleado.apellidos,
  ]
    .filter(Boolean)
    .join(" ");

  const handleSeleccion = () => {
    if (bloqueado) return;

    if (seleccionado) {
      onDeseleccionar(empleado.analisisId);
      return;
    }

    if (esValido) {
      onToggle(empleado.analisisId);
      return;
    }

    if (esNoPlanificado) {
      onAutorizar(empleado);
      return;
    }

    if (requiereRevision) {
      onRevisar(empleado);
    }
  };

  return (
    <tr
      className={`align-top transition ${
        seleccionado
          ? "bg-emerald-50/40"
          : bloqueado
            ? "bg-slate-50/60"
            : "hover:bg-slate-50"
      }`}
    >
      <td className="px-5 py-5">
        <input
          type="checkbox"
          checked={seleccionado}
          disabled={bloqueado}
          onChange={handleSeleccion}
          aria-label={`Seleccionar ${empleado.rpe}`}
          className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
        />
      </td>

      <td className="px-3 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <UserRound size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800">
              {nombreCompleto || "Empleado no identificado"}
            </p>

            <span className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
              {empleado.rpe}
            </span>
          </div>
        </div>
      </td>

      <td className="px-3 py-4">
        <p className="text-xs font-semibold text-slate-700">
          {empleado.departamento || "—"}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {empleado.puesto || "—"}
        </p>
      </td>

      <td className="px-3 py-4">
        <EstadoInscripcionBadge
          estado={empleado.estado}
          resuelto={revisionResuelta}
        />

        {seleccionado && (
          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 size={13} />

            Incluido en la selección
          </p>
        )}
      </td>

      <td className="max-w-xs px-3 py-4">
        {empleado.incidencias?.length > 0 ? (
          <div className="space-y-2">
            {empleado.incidencias.map(
              (incidencia, index) => (
                <div
                  key={`${incidencia.codigo}-${index}`}
                  className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-600"
                >
                  <AlertCircle
                    size={14}
                    className="mt-0.5 shrink-0 text-amber-500"
                  />

                  {incidencia.mensaje}
                </div>
              ),
            )}
          </div>
        ) : (
          <span className="flex items-center gap-1.5 text-xs text-emerald-700">
            <ShieldCheck size={15} />

            Sin incidencias
          </span>
        )}

        {decision?.aceptarNoPlanificado && (
          <p className="mt-2 text-xs font-semibold text-amber-700">
            Inscripción no planificada autorizada
          </p>
        )}

        {decision?.aceptarDiscrepancias && (
          <p className="mt-2 text-xs font-semibold text-blue-700">
            Discrepancias autorizadas
          </p>
        )}
      </td>

      <td className="px-4 py-4">
        <div className="flex flex-col items-start gap-2">
          {requiereRevision && (
            <button
              type="button"
              onClick={() => onRevisar(empleado)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              <ClipboardCheck size={15} />

              {seleccionado
                ? "Editar revisión"
                : "Revisar"}
            </button>
          )}

          {esNoPlanificado && !seleccionado && (
            <button
              type="button"
              onClick={() => onAutorizar(empleado)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
            >
              <ShieldCheck size={15} />

              Autorizar
            </button>
          )}

          {seleccionado && (
            <button
              type="button"
              onClick={() =>
                onDeseleccionar(empleado.analisisId)
              }
              className="flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-red-600"
            >
              <X size={14} />

              Quitar
            </button>
          )}

          {esValido && !seleccionado && (
            <button
              type="button"
              onClick={() =>
                onToggle(empleado.analisisId)
              }
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Seleccionar
            </button>
          )}

          {bloqueado && (
            <span className="text-xs text-slate-400">
              No disponible
            </span>
          )}
        </div>
      </td>
    </tr>
  );
};