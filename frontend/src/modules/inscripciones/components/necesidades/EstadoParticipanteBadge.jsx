import { EstadoParticipanteUI } from "./../../constants/inscripcionNecesidad.constants.js";

export const EstadoParticipanteBadge = ({ estado, aprobado }) => {
  const config = aprobado
    ? {
        label: "Aprobado",
        className: "bg-emerald-100 text-emerald-800 border-emerald-200",
      }
    : (EstadoParticipanteUI[estado] ?? {
        label: estado,
        className: "bg-slate-100 text-slate-600 border-slate-200",
      });

  return (
    <span
      className={`
        inline-flex rounded-full border px-2.5 py-1
        text-xs font-semibold ${config.className}
      `}
    >
      {config.label}
    </span>
  );
};
