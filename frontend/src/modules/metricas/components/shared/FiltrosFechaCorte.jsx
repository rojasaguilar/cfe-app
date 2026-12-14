import {
  CalendarDays,
  SlidersHorizontal,
  Search,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";

import {
  formatearFecha,
} from "../../utils/formatearMetricas.js";

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10";

export const FiltrosFechaCorte = ({
  gestion,
  departamentos = [],
  loading = false,
}) => {
  const {
    filtros,
    filtrosAplicados,
    errores,
    hayCambios,
    actualizarCampo,
    aplicarFiltros,
    restablecerFiltros,
  } = gestion;

  const handleSubmit = (event) => {
    event.preventDefault();
    aplicarFiltros();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            size={17}
            className="text-emerald-700"
          />

          <h2 className="text-sm font-semibold text-slate-800">
            Filtros de consulta
          </h2>
        </div>

        {hayCambios && (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
            Cambios sin aplicar
          </span>
        )}
      </header>

      <div className="grid items-start gap-4 p-5 sm:grid-cols-2 xl:grid-cols-12">
        <label className="space-y-1.5 xl:col-span-3">
          <span className="text-xs font-semibold text-slate-600">
            Fecha de corte
          </span>

          <input
            type="date"
            value={filtros.fechaCorte}
            onChange={(event) =>
              actualizarCampo(
                "fechaCorte",
                event.target.value,
              )
            }
            className={inputClassName}
          />

          {errores.fechaCorte && (
            <p className="text-xs text-red-600">
              {errores.fechaCorte}
            </p>
          )}
        </label>

        <label className="space-y-1.5 xl:col-span-6">
          <span className="text-xs font-semibold text-slate-600">
            Departamento
          </span>

          <select
            value={filtros.departamentoId}
            onChange={(event) =>
              actualizarCampo(
                "departamentoId",
                event.target.value,
              )
            }
            className={inputClassName}
          >
            <option value="">
              Todos los departamentos
            </option>

            {departamentos
              .filter((registro) => registro.departamentoId)
              .map((registro) => (
                <option
                  key={registro.departamentoId}
                  value={registro.departamentoId}
                >
                  {registro.departamento}
                </option>
              ))}
          </select>

          {errores.departamentoId && (
            <p className="text-xs text-red-600">
              {errores.departamentoId}
            </p>
          )}
        </label>

        <div className="flex gap-2 pt-5 xl:col-span-3">
          <button
            type="submit"
            disabled={!hayCambios || loading}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <Search size={16} />
            )}

            Aplicar
          </button>

          <button
            type="button"
            onClick={restablecerFiltros}
            title="Restablecer filtros"
            aria-label="Restablecer filtros"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <footer className="flex items-center gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">
        <CalendarDays size={15} />

        <span>
          Créditos acumulados hasta el{" "}
          <strong className="font-semibold text-slate-700">
            {formatearFecha(filtrosAplicados.fechaCorte)}
          </strong>
        </span>
      </footer>
    </form>
  );
};