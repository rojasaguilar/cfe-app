import { useMemo, useState } from "react";
import { Users, Search } from "lucide-react";

import { normalizeSearch } from "./../../utils/normalizeSearch.js";

export const NecesidadEmpleados = ({ empleados = [] }) => {
  const [search, setSearch] = useState("");

  const empleadosFiltrados = useMemo(() => {
    const term = normalizeSearch(search);

    return empleados.filter((empleado) =>
      normalizeSearch(
        [
          empleado.nombres,
          empleado.apellidos,
          empleado.rpe,
          empleado.rtt,
          empleado.puesto,
        ].join(" "),
      ).includes(term),
    );
  }, [empleados, search]);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <Users size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Empleados propuestos
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {empleados.length} participantes registrados
            </p>
          </div>
        </div>

        <div className="relative w-full lg:w-80">
          <Search size={17} className="absolute left-3 top-3 text-slate-400" />

          <input
            type="search"
            aria-label="Buscar empleados propuestos"
            placeholder="Buscar empleado..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-6 py-4">
                Empleado
              </th>

              <th scope="col" className="px-6 py-4">
                RPE / RTT
              </th>

              <th scope="col" className="px-6 py-4">
                Puesto
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {empleadosFiltrados.map((empleado) => (
              <tr
                key={empleado.empleadoid}
                className="transition hover:bg-slate-50/70"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
                      {empleado.nombres?.[0]}
                      {empleado.apellidos?.[0]}
                    </div>

                    <span className="font-semibold text-slate-800">
                      {empleado.nombres} {empleado.apellidos}
                    </span>
                  </div>
                </td>

                <td className="whitespace-nowrap px-6 py-4">
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-medium text-slate-600">
                    {empleado.rpe
                      ? `RPE: ${empleado.rpe}`
                      : empleado.rtt
                        ? `RTT: ${empleado.rtt}`
                        : "Sin registrar"}
                  </span>
                </td>

                <td className="px-6 py-4 text-slate-600">
                  {empleado.puesto || "Sin puesto asignado"}
                </td>
              </tr>
            ))}

            {empleadosFiltrados.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="px-6 py-12 text-center text-slate-500"
                >
                  No se encontraron empleados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
        Mostrando {empleadosFiltrados.length} de {empleados.length} empleados
      </div>
    </section>
  );
};
