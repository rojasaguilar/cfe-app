import { useState } from "react";

import {
  Building2,
  ChevronDown,
  ChevronUp,
  CheckSquare,
} from "lucide-react";

import {
  ParticipanteNecesidadRow,
} from "./ParticipanteNecesidadRow";

export const DepartamentoParticipantes = ({
  departamento,
  seleccion,
  onToggle,
  onSeleccionarTodos,
  onDeseleccionarTodos,
  disabled,
}) => {
  const [abierto, setAbierto] = useState(true);

  const empleados = departamento.empleados;

  const elegibles = empleados.filter(
    (empleado) => empleado.puedeInscribir,
  );

  const seleccionados = elegibles.filter(
    (empleado) => seleccion.has(empleado.empleadoId),
  ).length;

  const todosSeleccionados =
    elegibles.length > 0 &&
    seleccionados === elegibles.length;

  const toggleTodos = () => {
    if (todosSeleccionados) {
      onDeseleccionarTodos(elegibles);
    } else {
      onSeleccionarTodos(elegibles);
    }
  };

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="bg-slate-50 p-4">
        <button
          type="button"
          onClick={() => setAbierto(!abierto)}
          aria-expanded={abierto}
          className="flex w-full items-center gap-3 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600">
            <Building2 size={20} />
          </div>

          <div className="flex-1">
            <p className="text-sm font-bold text-slate-800">
              {departamento.nombre}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {departamento.resumen.totalInscritos} de{" "}
              {departamento.resumen.totalPropuestos} inscritos
            </p>
          </div>

          {abierto ? (
            <ChevronUp size={18} />
          ) : (
            <ChevronDown size={18} />
          )}
        </button>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {departamento.esSolicitante && (
              <span className="rounded-md bg-indigo-100 px-2 py-1 text-[11px] font-semibold text-indigo-700">
                Departamento solicitante
              </span>
            )}

            <span className="text-xs text-slate-500">
              {seleccionados} seleccionados
            </span>
          </div>

          {elegibles.length > 0 && (
            <button
              type="button"
              onClick={toggleTodos}
              disabled={disabled}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 disabled:opacity-50"
            >
              <CheckSquare size={15} />

              {todosSeleccionados
                ? "Deseleccionar visibles"
                : "Seleccionar disponibles"}
            </button>
          )}
        </div>
      </div>

      {abierto && (
        <div className="border-t border-slate-200">
          {empleados.map((empleado) => (
            <ParticipanteNecesidadRow
              key={empleado.empleadoId}
              empleado={empleado}
              seleccionado={seleccion.has(
                empleado.empleadoId,
              )}
              onToggle={onToggle}
              disabled={disabled}
            />
          ))}
        </div>
      )}
    </article>
  );
};