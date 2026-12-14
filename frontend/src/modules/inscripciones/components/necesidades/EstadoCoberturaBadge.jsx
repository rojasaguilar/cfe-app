import { EstadoCoberturaUI } from "./../../constants/inscripcionNecesidad.constants.js";

export const EstadoCoberturaBadge = ({ estado }) => {
  const config = EstadoCoberturaUI[estado] ?? {
    label: estado ?? "Sin información",
    className: "bg-slate-100 text-slate-600 border-slate-200",
    dotClassName: "bg-slate-400",
  };

  return (
    <span
      className={`
        inline-flex items-center gap-2
        rounded-full border px-3 py-1.5
        text-xs font-semibold
        ${config.className}
      `}
    >
      <span
        className={`
          h-2 w-2 rounded-full
          ${config.dotClassName}
        `}
      />

      {config.label}
    </span>
  );
};
