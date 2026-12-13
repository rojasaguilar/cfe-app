import { Check } from "lucide-react";

export const SelectorMultiplesEmpleados = ({
  empleados = [], //array de empleados a mostrar
  seleccion = new Set(), //set para almacenar empleados seleccionados
  toggleEmpleado, //logica de que hacer cuando selecciona/deselecciona un empleado
}) => {
  return (
    <div className="space-y-2">
      {empleados.map((empleado) => {
        const checked = seleccion?.has?.(empleado.empleadoid) ?? false;

        return (
          <button
            type="button"
            key={empleado.empleadoid}
            aria-pressed={checked}
            onClick={() => toggleEmpleado?.(empleado.empleadoid)}
            className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
              checked
                ? "border-emerald-300 bg-emerald-50"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">
              {empleado.nombres?.[0]}
              {empleado.apellidos?.[0]}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800">
                {empleado.nombres} {empleado.apellidos}
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                {empleado.rpe
                  ? `RPE: ${empleado.rpe}`
                  : "Empleado del departamento"}
              </p>
            </div>

            <div
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                checked
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-slate-300 bg-white"
              }`}
            >
              {checked && <Check size={14} />}
            </div>
          </button>
        );
      })}
    </div>
  );
};
