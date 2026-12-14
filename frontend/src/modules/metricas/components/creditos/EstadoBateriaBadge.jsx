import {
  ShieldCheck,
  Clock3,
  ClipboardList,
  ShieldAlert,
} from "lucide-react";

const configuracion = {
  COMPLETA: {
    label: "Completa",
    icon: ShieldCheck,
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  },

  INCOMPLETA: {
    label: "Incompleta",
    icon: Clock3,
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
  },

  BATERIA_VACIA: {
    label: "Batería vacía",
    icon: ClipboardList,
    className:
      "border-blue-200 bg-blue-50 text-blue-700",
  },

  SIN_BATERIA: {
    label: "Sin batería",
    icon: ShieldAlert,
    className:
      "border-red-200 bg-red-50 text-red-700",
  },
};

export const EstadoBateriaBadge = ({ estado }) => {
  const config = configuracion[estado] ?? {
    label: "No disponible",
    icon: ShieldAlert,
    className:
      "border-slate-200 bg-slate-50 text-slate-500",
  };

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${config.className}`}
    >
      <Icon size={13} strokeWidth={2} />

      {config.label}
    </span>
  );
};