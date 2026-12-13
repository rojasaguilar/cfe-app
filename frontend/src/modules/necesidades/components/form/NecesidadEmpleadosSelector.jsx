import { useState, useMemo } from "react";
import { Users, Search, X, UserRound } from "lucide-react";

import { normalizeSearch } from "./../../utils/normalizeSearch.js";
import { SelectorMultiplesEmpleados } from "./../../../empleados/components/SelectorMultiplesEmpleados.jsx";

export const NecesidadEmpleadosSelector = ({
  empleados = [],
  seleccion,
  toggleEmpleado,
  error,
}) => {
  const [search, setSearch] = useState("");
  const [soloSeleccionados, setSoloSeleccionados] = useState(false);

  const empleadosSeleccionados = useMemo(
    () => empleados.filter((empleado) => seleccion.has(empleado.empleadoid)),
    [empleados, seleccion],
  );

  const empleadosFiltrados = useMemo(() => {
    const term = normalizeSearch(search);

    return empleados.filter((empleado) => {
      if (soloSeleccionados && !seleccion.has(empleado.empleadoid)) {
        return false;
      }

      const searchable = normalizeSearch(
        [empleado.nombres, empleado.apellidos, empleado.rpe, empleado.rtt].join(
          " ",
        ),
      );

      return searchable.includes(term);
    });
  }, [empleados, search, soloSeleccionados, seleccion]);

  return (
    <section
      className={`rounded-2xl border bg-white shadow-sm ${
        error ? "border-red-300" : "border-slate-200"
      }`}
    >
      <div className="border-b border-slate-100 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-[#006B45]">
            <Users size={22} />
          </div>

          <div className="flex-1">
            <h2 className="font-semibold text-slate-900">
              Empleados propuestos
              <span className="ml-1 text-red-500">*</span>
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Selecciona a los empleados que requieren esta capacitación.
            </p>
          </div>

          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-[#006B45]">
            {seleccion.size}
          </span>
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {empleadosSeleccionados.length > 0 && (
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Empleados seleccionados
            </p>

            <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto">
              {empleadosSeleccionados.map((empleado) => (
                <div
                  key={empleado.empleadoid}
                  className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  {empleado.nombres} {empleado.apellidos}
                  <button
                    type="button"
                    aria-label={`Eliminar a ${empleado.nombres} ${empleado.apellidos}`}
                    onClick={() => toggleEmpleado(empleado.empleadoid)}
                    className="rounded p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="relative">
          <Search size={18} className="absolute left-3 top-3 text-slate-400" />

          <input
            type="search"
            aria-label="Buscar empleados"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, RPE o RTT..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {empleadosFiltrados.length} empleados encontrados
          </p>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={soloSeleccionados}
              onChange={(e) => setSoloSeleccionados(e.target.checked)}
              className="accent-[#006B45]"
            />
            Solo seleccionados
          </label>
        </div>

        <div className="max-h-90 overflow-y-auto pr-1">
          {empleadosFiltrados.length > 0 ? (
            <SelectorMultiplesEmpleados
              empleados={empleadosFiltrados}
              seleccion={seleccion}
              toggleEmpleado={toggleEmpleado}
            />
          ) : (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <UserRound size={28} className="mb-3 text-slate-300" />

              <p className="text-sm font-medium text-slate-600">
                No se encontraron empleados
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Modifica los criterios de búsqueda.
              </p>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
    </section>
  );
};
