import {
  CalendarDays,
  SlidersHorizontal,
  RotateCcw,
  Search,
  LoaderCircle,
} from "lucide-react";

import {
  OpcionesPeriodoMetricas,
  PeriodoMetricas,
} from "../../constants/metricas.constants.js";

const inputClassName =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:bg-slate-50";

const Campo = ({
  label,
  error,
  children,
}) => (
  <label className="block space-y-1.5">
    <span className="text-xs font-semibold text-slate-600">
      {label}
    </span>

    {children}

    {error && (
      <span className="block text-xs text-red-600">
        {error}
      </span>
    )}
  </label>
);

export const FiltrosMetricas = ({
  gestion,
  departamentos = [],
  loading = false,
}) => {
  const {
    filtros,
    errores,
    hayCambios,
    cambiarAnio,
    cambiarPeriodo,
    actualizarCampo,
    aplicarFiltros,
    restablecerFiltros,
  } = gestion;

  const anioActual = new Date().getFullYear();

  const anios = Array.from(
    { length: 12 },
    (_, index) => anioActual + 1 - index,
  );

  const personalizado =
    filtros.periodo === PeriodoMetricas.PERSONALIZADO;

  const handleSubmit = (event) => {
    event.preventDefault();
    aplicarFiltros();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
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
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
            Cambios sin aplicar
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 p-5 sm:grid-cols-2 xl:grid-cols-12">
        <div className="xl:col-span-2">
          <Campo label="Año">
            <select
              value={filtros.anio}
              onChange={(event) =>
                cambiarAnio(event.target.value)
              }
              disabled={personalizado}
              className={inputClassName}
            >
              {anios.map((anio) => (
                <option key={anio} value={anio}>
                  {anio}
                </option>
              ))}
            </select>
          </Campo>
        </div>

        <div className="xl:col-span-3">
          <Campo label="Periodo">
            <select
              value={filtros.periodo}
              onChange={(event) =>
                cambiarPeriodo(event.target.value)
              }
              className={inputClassName}
            >
              {OpcionesPeriodoMetricas.map((opcion) => (
                <option
                  key={opcion.value}
                  value={opcion.value}
                >
                  {opcion.label}
                </option>
              ))}
            </select>
          </Campo>
        </div>

        <div className="xl:col-span-4">
          <Campo
            label="Departamento"
            error={errores.departamentoId}
          >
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
                .filter((departamento) => departamento.departamentoId)
                .map((departamento) => (
                  <option
                    key={departamento.departamentoId}
                    value={departamento.departamentoId}
                  >
                    {departamento.departamento}
                  </option>
                ))}
            </select>
          </Campo>
        </div>

        <div className="flex items-center gap-2 pt-5 xl:col-span-3">
          <button
            type="submit"
            disabled={!hayCambios || loading}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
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
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100"
          >
            <RotateCcw size={16} />
          </button>
        </div>

        {personalizado && (
          <>
            <div className="xl:col-span-3">
              <Campo
                label="Fecha inicial"
                error={errores.desde}
              >
                <input
                  type="date"
                  value={filtros.desde}
                  onChange={(event) =>
                    actualizarCampo(
                      "desde",
                      event.target.value,
                    )
                  }
                  className={inputClassName}
                />
              </Campo>
            </div>

            <div className="xl:col-span-3">
              <Campo
                label="Fecha final"
                error={errores.hasta}
              >
                <input
                  type="date"
                  value={filtros.hasta}
                  onChange={(event) =>
                    actualizarCampo(
                      "hasta",
                      event.target.value,
                    )
                  }
                  className={inputClassName}
                />
              </Campo>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-500">
        <CalendarDays size={15} />

        <span>
          Periodo aplicado:{" "}
          <strong className="font-medium text-slate-700">
            {gestion.filtrosAplicados.desde}
          </strong>
          {" al "}
          <strong className="font-medium text-slate-700">
            {gestion.filtrosAplicados.hasta}
          </strong>
        </span>
      </div>
    </form>
  );
};