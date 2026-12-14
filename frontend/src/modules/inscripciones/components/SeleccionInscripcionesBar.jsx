import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  AlertTriangle,
  ClipboardCheck,
} from "lucide-react";

import {
  formatearNumero,
} from "../utils/formatoInscripcion.js";

export const SeleccionInscripcionesBar = ({
  resumen,
  loading = false,
  onRegresar,
  onContinuar,
}) => {
  const haySeleccion =
    resumen.totalSeleccionadas > 0;

  return (
    <section className="sticky bottom-3 z-20 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <button
          type="button"
          disabled={loading}
          onClick={onRegresar}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
        >
          <ArrowLeft size={18} />

          Regresar
        </button>

        <div className="flex flex-1 items-center gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              haySeleccion
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            <CheckSquare size={25} />
          </div>

          <div>
            <p className="text-sm font-bold text-slate-800 sm:text-base">
              {formatearNumero(
                resumen.totalSeleccionadas,
              )}{" "}
              inscripciones seleccionadas
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {resumen.totalEmpleados} empleados
              {" · "}
              {resumen.totalCursos} cursos
              {" · "}
              {resumen.totalOfertas} ofertas
            </p>

            <div className="mt-2 flex flex-wrap gap-3">
              {resumen.totalNoPlanificados > 0 && (
                <span className="flex items-center gap-1 text-xs font-medium text-amber-700">
                  <AlertTriangle size={13} />

                  {resumen.totalNoPlanificados} no
                  planificados
                </span>
              )}

              {resumen.totalDiscrepancias > 0 && (
                <span className="flex items-center gap-1 text-xs font-medium text-blue-700">
                  <ClipboardCheck size={13} />

                  {resumen.totalDiscrepancias} con
                  discrepancias
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={!haySeleccion || loading}
          onClick={onContinuar}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Continuar

          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
};