import {
  AlertCircle,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";

import { Link } from "react-router-dom";

export const AporteDetalleError = ({
  message,
  backPath,
  onRetry,
}) => {
  return (
    <section className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1.5 bg-red-500" />

        <div className="flex flex-col items-center p-8 text-center sm:p-10">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 ring-1 ring-red-100">
            <AlertCircle
              size={38}
              strokeWidth={1.6}
              className="text-red-600"
            />
          </div>

          <span className="mb-2 text-xs font-semibold uppercase tracking-widest text-red-600">
            Error de consulta
          </span>

          <h2 className="text-xl font-bold text-slate-900">
            No se pudo consultar la aportación
          </h2>

          <p
            role="alert"
            className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500"
          >
            {message ||
              "No fue posible obtener la información solicitada."}
          </p>

          <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:flex-row">
            <Link
              to={backPath}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <ArrowLeft size={17} />
              Regresar
            </Link>

            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
              >
                <RefreshCw size={17} />
                Reintentar
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-center">
          <p className="text-xs leading-relaxed text-slate-500">
            Si el problema persiste, contacta al administrador del
            sistema.
          </p>
        </div>
      </div>
    </section>
  );
};