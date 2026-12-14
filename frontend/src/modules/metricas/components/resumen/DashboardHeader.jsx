import {
  ChartNoAxesCombined,
  RefreshCw,
  Clock3,
} from "lucide-react";

export const DashboardHeader = ({
  loading,
  ultimaActualizacion,
  onRefresh,
}) => {
  return (
    <header className="relative overflow-hidden rounded-2xl border border-emerald-900 bg-linear-to-r from-emerald-950 via-emerald-900 to-emerald-800 px-6 py-7 text-white">
      <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-35 border-white/5" />

      <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full border-35 border-white/5" />

      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="hidden rounded-2xl border border-white/10 bg-white/10 p-3.5 sm:block">
            <ChartNoAxesCombined
              size={30}
              strokeWidth={1.6}
            />
          </div>

          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
              Gestión de capacitación
            </p>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Panel de indicadores
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-100/80">
              Seguimiento de la capacitación, créditos,
              programación y plantilla laboral.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium backdrop-blur-sm transition-colors hover:bg-white/20 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

            {loading ? "Actualizando..." : "Actualizar datos"}
          </button>

          {ultimaActualizacion && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-200">
              <Clock3 size={13} />

              Última consulta:{" "}
              {ultimaActualizacion.toLocaleTimeString(
                "es-MX",
                {
                  hour: "2-digit",
                  minute: "2-digit",
                },
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};