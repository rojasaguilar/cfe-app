import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const variantes = {
  emerald: {
    icon: "bg-emerald-50 text-emerald-700",
    hover: "hover:border-emerald-300",
  },

  blue: {
    icon: "bg-blue-50 text-blue-700",
    hover: "hover:border-blue-300",
  },

  amber: {
    icon: "bg-amber-50 text-amber-700",
    hover: "hover:border-amber-300",
  },

  violet: {
    icon: "bg-violet-50 text-violet-700",
    hover: "hover:border-violet-300",
  },

  slate: {
    icon: "bg-slate-100 text-slate-600",
    hover: "hover:border-slate-400",
  },
};

export const AccesoRapidoCard = ({
  titulo,
  descripcion,
  href,
  icon: Icon,
  color = "emerald",
}) => {
  const variante = variantes[color] ?? variantes.emerald;

  return (
    <Link
      to={href}
      className={`group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${variante.hover}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`rounded-xl p-3 ${variante.icon}`}>
          <Icon size={24} strokeWidth={1.8} />
        </div>

        <ArrowUpRight
          size={18}
          className="text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-600"
        />
      </div>

      <h3 className="mt-5 text-sm font-semibold text-slate-800">
        {titulo}
      </h3>

      <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-500">
        {descripcion}
      </p>

      <div className="mt-5 border-t border-slate-100 pt-3">
        <span className="text-xs font-semibold text-emerald-700">
          Ir al módulo
        </span>
      </div>
    </Link>
  );
};