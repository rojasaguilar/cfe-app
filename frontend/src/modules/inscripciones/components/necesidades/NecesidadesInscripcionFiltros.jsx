import { Search, SlidersHorizontal, X } from "lucide-react";

import { FiltroCobertura } from "./../../constants/inscripcionNecesidad.constants.js";

const opciones = [
  {
    value: FiltroCobertura.TODOS,
    label: "Todos los estados",
  },
  {
    value: FiltroCobertura.DISPONIBLES,
    label: "Disponibles para inscripción",
  },
  {
    value: FiltroCobertura.SIN_INSCRIPCIONES,
    label: "Sin inscripciones",
  },
  {
    value: FiltroCobertura.PARCIALMENTE_INSCRITA,
    label: "Parcialmente inscritas",
  },
  {
    value: FiltroCobertura.TOTALMENTE_INSCRITA,
    label: "Totalmente inscritas",
  },
  {
    value: FiltroCobertura.SIN_PARTICIPANTES,
    label: "Sin participantes",
  },
];

export const NecesidadesInscripcionFiltros = ({
  busqueda,
  setBusqueda,
  filtro,
  setFiltro,
  total,
  totalFiltradas,
}) => {
  const hayFiltros = busqueda.length > 0 || filtro !== FiltroCobertura.TODOS;

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltro(FiltroCobertura.TODOS);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar necesidad, curso o departamento..."
            aria-label="Buscar necesidades"
            className="
              w-full rounded-xl border border-slate-200
              bg-slate-50 py-3 pl-11 pr-4 text-sm
              outline-none transition
              focus:border-emerald-500 focus:bg-white
              focus:ring-2 focus:ring-emerald-100
            "
          />
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal size={18} className="shrink-0 text-slate-400" />

          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            aria-label="Filtrar por cobertura"
            className="
              w-full rounded-xl border border-slate-200
              bg-white px-4 py-3 text-sm text-slate-700
              outline-none focus:border-emerald-500
              lg:w-64
            "
          >
            {opciones.map((opcion) => (
              <option key={opcion.value} value={opcion.value}>
                {opcion.label}
              </option>
            ))}
          </select>
        </div>

        {hayFiltros && (
          <button
            type="button"
            onClick={limpiarFiltros}
            className="
              inline-flex items-center justify-center gap-2
              rounded-xl px-4 py-3 text-sm font-medium
              text-slate-500 transition hover:bg-slate-100
            "
          >
            <X size={16} />
            Limpiar
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">
          Mostrando{" "}
          <span className="font-semibold text-slate-800">{totalFiltradas}</span>{" "}
          de {total} necesidades
        </p>
      </div>
    </div>
  );
};
