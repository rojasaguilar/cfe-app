import {
  FilePenLine,
  Send,
  CircleCheck,
  CircleX,
  CircleHelp,
} from "lucide-react";

const ESTADOS = {
  BORRADOR: {
    label: "Borrador",
    icon: FilePenLine,
    styles: "bg-slate-100 text-slate-700 ring-slate-200",
  },
  ENVIADA: {
    label: "En revisión",
    icon: Send,
    styles: "bg-blue-50 text-blue-700 ring-blue-200",
  },
  APROBADA: {
    label: "Aprobada",
    icon: CircleCheck,
    styles: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  RECHAZADA: {
    label: "Rechazada",
    icon: CircleX,
    styles: "bg-red-50 text-red-700 ring-red-200",
  },
};

export const AporteEstadoBadge = ({ estado }) => {
  const config = ESTADOS[estado] ?? {
    label: estado || "Desconocido",
    icon: CircleHelp,
    styles: "bg-slate-100 text-slate-600 ring-slate-200",
  };

  const Icon = config.icon;

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-full
        px-3 py-1.5 text-xs font-semibold
        ring-1 ring-inset ${config.styles}
      `}
    >
      <Icon size={14} aria-hidden="true" />
      {config.label}
    </span>
  );
};