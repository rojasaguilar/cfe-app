import { useState, useMemo } from "react";

import { Search, ClipboardList, Building2, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";

const estados = {
  BORRADOR: "bg-slate-100 text-slate-700",
  ENVIADA: "bg-blue-100 text-blue-700",
  APROBADA: "bg-emerald-100 text-emerald-700",
  RECHAZADA: "bg-rose-100 text-rose-700",
};

const normalize = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const PlanAportesTable = ({ aportes = [] }) => {
  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState("TODOS");
  const navigate = useNavigate();

  const aportesFiltrados = useMemo(() => {
    const query = normalize(search);

    return aportes.filter((aporte) => {
      const departamento = normalize(aporte.departamento?.nombre);

      const responsable = normalize(
        `${aporte.responsable?.nombres ?? ""} ${
          aporte.responsable?.apellidos ?? ""
        }`,
      );

      const coincideBusqueda =
        departamento.includes(query) || responsable.includes(query);

      const coincideEstado = estado === "TODOS" || aporte.estado === estado;

      return coincideBusqueda && coincideEstado;
    });
  }, [aportes, search, estado]);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* Filtros */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
        <div className="relative w-full max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            aria-label="Buscar aportaciones"
            placeholder="Buscar departamento o responsable..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-lg border border-slate-200 pl-10 pr-4 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <select
          aria-label="Filtrar por estado"
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          className="h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-600 outline-none focus:border-emerald-600"
        >
          <option value="TODOS">Todos los estados</option>
          <option value="BORRADOR">Borradores</option>
          <option value="ENVIADA">Enviadas</option>
          <option value="APROBADA">Aprobadas</option>
          <option value="RECHAZADA">Rechazadas</option>
        </select>
      </div>

      {/* Tabla */}
      {aportesFiltrados.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                {[
                  "Departamento",
                  "Responsable",
                  "Cursos",
                  "Empleados",
                  "Estado",
                ].map((label) => (
                  <th
                    key={label}
                    className="whitespace-nowrap px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {aportesFiltrados.map((aporte) => (
                <tr
                  key={aporte.aporteid}
                  className="transition-colors hover:bg-slate-50"
                  onClick={() => {
                    navigate(`aportes/${aporte.aporteid}`);
                  }}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <Building2 size={17} />
                      </div>

                      <span className="font-semibold text-slate-800">
                        {aporte.departamento?.nombre}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-slate-600">
                      <UserRound size={16} className="text-slate-400" />
                      {aporte.responsable?.nombres}{" "}
                      {aporte.responsable?.apellidos}
                    </div>
                  </td>

                  <td className="px-5 py-4 font-semibold text-slate-700">
                    {aporte.totalcursos ?? 0}
                  </td>

                  <td className="px-5 py-4 font-semibold text-slate-700">
                    {aporte.totalempleados ?? 0}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        estados[aporte.estado] ?? "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {aporte.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 p-14 text-center">
          <ClipboardList
            size={38}
            strokeWidth={1.4}
            className="text-slate-300"
          />

          <h3 className="font-semibold text-slate-700">
            {aportes.length === 0
              ? "No existen aportaciones"
              : "No se encontraron resultados"}
          </h3>

          <p className="text-sm text-slate-500">
            {aportes.length === 0
              ? "Las aportaciones departamentales aparecerán aquí."
              : "Intenta modificar los filtros de búsqueda."}
          </p>
        </div>
      )}

      <footer className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
        Mostrando {aportesFiltrados.length} de {aportes.length} aportaciones
      </footer>
    </section>
  );
};
