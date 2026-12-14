import {
  CheckCircle2,
  AlertTriangle,
  ClipboardCheck,
  History,
  Ban,
} from "lucide-react";

import {
  EstadoAnalisisInscripcion as Estado,
  EstadoInscripcionUI,
} from "../constants/inscripcion.constants.js";

const iconos = {
  [Estado.VALIDO]: CheckCircle2,
  [Estado.NO_PLANIFICADO]: AlertTriangle,
  [Estado.PENDIENTE_REVISION]: ClipboardCheck,
  [Estado.EXISTENTE]: History,
  [Estado.NO_ELEGIBLE]: Ban,
};

export const EstadoInscripcionBadge = ({
  estado,
  resuelto = false,
}) => {
  if (resuelto) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 size={14} />
        Revisión resuelta
      </span>
    );
  }

  const configuracion = EstadoInscripcionUI[estado];

  const Icon = iconos[estado] ?? AlertTriangle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${
        configuracion?.className ??
        "border-slate-200 bg-slate-100 text-slate-600"
      }`}
    >
      <Icon size={14} />

      {configuracion?.label ?? estado}
    </span>
  );
};