import {
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

const colores = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  blue: "bg-blue-500",
  red: "bg-red-500",
  slate: "bg-slate-400",
};

export const MetricProgress = ({
  label,
  value,
  description,
  color = "emerald",
  showValue = true,
  size = "md",
}) => {
  const disponible =
    typeof value === "number" && Number.isFinite(value);

  const porcentaje = disponible
    ? Math.min(100, Math.max(0, value))
    : 0;

  return (
    <div className="space-y-2">
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-600">
            {label}
          </span>

          {showValue && (
            <span className="text-sm font-semibold tabular-nums text-slate-800">
              {formatearPorcentaje(value)}
            </span>
          )}
        </div>
      )}

      <div
        role={disponible ? "progressbar" : undefined}
        aria-label={label || "Avance"}
        aria-valuemin={disponible ? 0 : undefined}
        aria-valuemax={disponible ? 100 : undefined}
        aria-valuenow={disponible ? porcentaje : undefined}
        className={`overflow-hidden rounded-full bg-slate-100 ${
          size === "sm" ? "h-1.5" : "h-2.5"
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            colores[color] ?? colores.emerald
          }`}
          style={{ width: `${porcentaje}%` }}
        />
      </div>

      {description && (
        <p className="text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      )}

      {!disponible && !description && (
        <p className="text-xs text-slate-400">
          Indicador no calculable
        </p>
      )}
    </div>
  );
};