import {
  CheckCircle2,
  UserRound,
} from "lucide-react";

import {
  EstadoParticipanteBadge,
} from "./EstadoParticipanteBadge";

export const ParticipanteNecesidadRow = ({
  empleado,
  seleccionado,
  onToggle,
  disabled,
}) => {
  const nombre = `${empleado.nombres} ${empleado.apellidos}`;

  return (
    <div
      className={`
        flex flex-wrap items-center gap-3 border-b
        border-slate-100 px-4 py-4 transition
        last:border-b-0
        ${
          seleccionado
            ? "bg-emerald-50/70"
            : "hover:bg-slate-50"
        }
      `}
    >
      <div className="flex w-5 shrink-0 justify-center">
        {empleado.estadoInscripcion === "INSCRITO" ? (
          <CheckCircle2
            size={20}
            className="text-emerald-500"
          />
        ) : (
          <input
            type="checkbox"
            checked={seleccionado}
            disabled={
              disabled || !empleado.puedeInscribir
            }
            onChange={() => onToggle(empleado)}
            aria-label={`Seleccionar a ${nombre}`}
            className="h-4 w-4 cursor-pointer accent-emerald-600 disabled:cursor-not-allowed disabled:opacity-40"
          />
        )}
      </div>

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <UserRound size={19} />
      </div>

      <div className="min-w-[140px] flex-1">
        <p className="text-sm font-semibold text-slate-800">
          {nombre}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-mono font-semibold">
            {empleado.rpe ?? empleado.rtt}
          </span>

          <span>·</span>

          <span>{empleado.puesto ?? "Sin puesto"}</span>
        </div>
      </div>

      <EstadoParticipanteBadge
        estado={empleado.estadoInscripcion}
        aprobado={empleado.aprobado}
      />
    </div>
  );
};