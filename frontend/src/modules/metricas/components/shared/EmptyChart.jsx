import { ChartNoAxesCombined } from "lucide-react";

export const EmptyChart = ({
  title = "Sin información para mostrar",
  description = "No existen registros para los filtros seleccionados.",
  icon: Icon = ChartNoAxesCombined,
  className = "",
}) => {
  return (
    <div
      className={`flex min-h-60 flex-col items-center justify-center px-6 text-center ${className}`}
    >
      <div className="mb-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-slate-400">
        <Icon size={30} strokeWidth={1.4} />
      </div>

      <h4 className="text-sm font-semibold text-slate-700">
        {title}
      </h4>

      <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500">
        {description}
      </p>
    </div>
  );
};