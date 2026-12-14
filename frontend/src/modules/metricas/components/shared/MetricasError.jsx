import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

export const MetricasError = ({
  error,
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-5"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          size={21}
          className="mt-0.5 shrink-0 text-red-600"
        />

        <div>
          <h3 className="text-sm font-semibold text-red-800">
            No fue posible consultar las métricas
          </h3>

          <p className="mt-1 text-sm text-red-700">
            {error}
          </p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
        >
          <RefreshCw size={15} />
          Reintentar
        </button>
      )}
    </div>
  );
};