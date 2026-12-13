import { NECESIDAD_ESTADOS } from "./../../utils/necesidadDetalle.utils.js";

export const NecesidadEstadoBadge = ({ estado }) => {
  const config = NECESIDAD_ESTADOS[estado] ?? {
    label: estado || "Desconocido",
    styles: "bg-slate-100 text-slate-600 ring-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${config.styles}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {config.label}
    </span>
  );
};
