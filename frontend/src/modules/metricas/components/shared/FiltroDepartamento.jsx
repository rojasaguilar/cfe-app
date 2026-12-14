import {
  Building2,
  SlidersHorizontal,
  Search,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";

export const FiltroDepartamento = ({
  departamentos = [],
  departamentoId = "",
  departamentoAplicado = "",
  onChange,
  onApply,
  onReset,
  loading = false,
}) => {
  const hayCambios =
    departamentoId !== departamentoAplicado;

  const handleSubmit = (event) => {
    event.preventDefault();

    if (loading || !hayCambios) return;

    onApply();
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

      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end">
        <label className="block min-w-0 flex-1 space-y-1.5">
          <span className="text-xs font-semibold text-slate-600">
            Departamento
          </span>

          <div className="relative">
            <Building2
              size={17}
              className="pointer-events-none absolute left-3 top-3.5 text-slate-400"
            />

            <select
              value={departamentoId}
              onChange={(event) =>
                onChange(event.target.value)
              }
              className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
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
          </div>
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={!hayCambios || loading}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-6 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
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
            onClick={onReset}
            disabled={loading}
            title="Restablecer filtros"
            aria-label="Restablecer filtros"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 disabled:opacity-50"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <footer className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">
        Los indicadores representan la situación actual de
        la plantilla laboral.
      </footer>
    </form>
  );
};