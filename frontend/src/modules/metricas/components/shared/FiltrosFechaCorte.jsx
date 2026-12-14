import {
  CalendarDays,
  SlidersHorizontal,
  Search,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";

import { formatearFecha } from "../../utils/formatearMetricas.js";

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10";

export const FiltrosFechaCorte = ({
  gestion,
  departamentos = [],
  loading = false,
  camposAdicionales,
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

  const tieneCamposAdicionales = Boolean(camposAdicionales);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (loading || !hayCambios) return;

    aplicarFiltros();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3">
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

      <div
        className={`grid items-start gap-4 p-5 sm:grid-cols-2 ${
          tieneCamposAdicionales
            ? "xl:grid-cols-4"
            : "xl:grid-cols-12"
        }`}
      >
        <label
          className={`block min-w-0 space-y-1.5 ${
            tieneCamposAdicionales ? "" : "xl:col-span-3"
          }`}
        >
          <span className="text-xs font-semibold text-slate-600">
            Fecha de corte
          </span>

          <input
            type="date"
            value={filtros.fechaCorte}
            onChange={(event) =>
              actualizarCampo("fechaCorte", event.target.value)
            }
            aria-invalid={Boolean(errores.fechaCorte)}
            className={`${inputClassName} ${
              errores.fechaCorte ? "border-red-400" : ""
            }`}
          />

          {errores.fechaCorte && (
            <p className="text-xs text-red-600">
              {errores.fechaCorte}
            </p>
          )}
        </label>

        <label
          className={`block min-w-0 space-y-1.5 ${
            tieneCamposAdicionales ? "" : "xl:col-span-6"
          }`}
        >
          <span className="text-xs font-semibold text-slate-600">
            Departamento
          </span>

          <select
            value={filtros.departamentoId}
            onChange={(event) =>
              actualizarCampo("departamentoId", event.target.value)
            }
            aria-invalid={Boolean(errores.departamentoId)}
            className={`${inputClassName} ${
              errores.departamentoId ? "border-red-400" : ""
            }`}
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

        {camposAdicionales}

        <div
          className={`flex gap-2 pt-5 ${
            tieneCamposAdicionales
              ? ""
              : "sm:col-span-2 xl:col-span-3"
          }`}
        >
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

            {loading ? "Consultando..." : "Aplicar"}
          </button>

          <button
            type="button"
            onClick={restablecerFiltros}
            disabled={loading}
            title="Restablecer filtros"
            aria-label="Restablecer filtros"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <footer className="flex items-center gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">
        <CalendarDays size={15} className="shrink-0" />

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