import {
  ArrowLeft,
  RefreshCw,
  Clock3,
} from "lucide-react";

import { Link } from "react-router-dom";

export const MetricPageHeader = ({
  title,
  description,
  icon: Icon,
  loading,
  ultimaActualizacion,
  onRefresh,
  actions,
}) => {
  return (
    <header className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-3">
        <Link
          to="/metricas"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-emerald-700"
        >
          <ArrowLeft size={15} />
          Panel de indicadores
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-5 p-6">
        <div className="flex items-start gap-4">
          {Icon && (
            <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-700">
              <Icon size={28} strokeWidth={1.7} />
            </div>
          )}

          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-700">
              Análisis de indicadores
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-slate-800">
              {title}
            </h1>

            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">
              {description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {actions}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />

              {loading ? "Actualizando..." : "Actualizar"}
            </button>
          )}
        </div>
      </div>

      {ultimaActualizacion && (
        <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-3 text-xs text-slate-500">
          <Clock3 size={14} />

          Última consulta:{" "}
          {ultimaActualizacion.toLocaleString("es-MX", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </div>
      )}
    </header>
  );
};