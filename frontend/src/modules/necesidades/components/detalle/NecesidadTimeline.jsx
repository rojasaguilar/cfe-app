import {
  FilePlus2,
  Send,
  Clock3,
  CircleCheck,
  CircleX,
  Ban,
  History,
  AlertCircle,
} from "lucide-react";

import { formatFecha } from "./../../utils/necesidadDetalle.utils.js";

const STYLES = {
  completed: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  current: "bg-blue-50 text-blue-700 ring-blue-200",
  pending: "bg-slate-100 text-slate-400 ring-slate-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
};

const TimelineItem = ({
  icon: Icon,
  title,
  description,
  date,
  status,
  isLast,
}) => (
  <li className="relative flex gap-4">
    {!isLast && (
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-5 top-10 w-0.5 -translate-x-1/2 bg-slate-200"
      />
    )}

    <div
      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${STYLES[status]}`}
    >
      <Icon size={19} strokeWidth={1.8} />
    </div>

    <div className={`min-w-0 flex-1 ${isLast ? "" : "pb-8"}`}>
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>

      {date && (
        <time
          dateTime={date}
          className="mt-1 block text-xs font-medium text-slate-600"
        >
          {formatFecha(date)}
        </time>
      )}

      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        {description}
      </p>

      {status === "current" && (
        <span className="mt-2 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
          En progreso
        </span>
      )}
    </div>
  </li>
);

const getResolutionStep = (necesidad) => {
  const states = {
    APROBADA: {
      icon: CircleCheck,
      title: "Necesidad aprobada",
      description: "Se aprobó la solicitud de capacitación.",
      status: "completed",
    },
    RECHAZADA: {
      icon: CircleX,
      title: "Necesidad rechazada",
      description: "La solicitud no fue aprobada.",
      status: "rejected",
    },
    CANCELADA: {
      icon: Ban,
      title: "Necesidad cancelada",
      description: "El proceso de solicitud ha finalizado.",
      status: "rejected",
    },
    PENDIENTE: {
      icon: Clock3,
      title: "Pendiente de resolución",
      description: "En espera de una resolución de Capacitación.",
      status: "current",
    },
    BORRADOR: {
      icon: Clock3,
      title: "Resolución de la necesidad",
      description: "La revisión comenzará después del envío.",
      status: "pending",
    },
  };

  return {
    ...states[necesidad.estado],
    date: necesidad.fecharesolucion,
  };
};

export const NecesidadTimeline = ({ necesidad }) => {
  const enviada =
    Boolean(necesidad.fechaenvio) ||
    ["PENDIENTE", "APROBADA", "RECHAZADA"].includes(necesidad.estado);

  const steps = [
    {
      icon: FilePlus2,
      title: "Necesidad registrada",
      description: "Se registró la solicitud del departamento.",
      date: necesidad.fechapropuesta,
      status: "completed",
    },
    {
      icon: Send,
      title: enviada ? "Necesidad enviada" : "Envío de la necesidad",
      description: enviada
        ? necesidad.fechaenvio
          ? "La solicitud fue enviada a Capacitación."
          : "La solicitud fue enviada. Fecha no registrada."
        : "No se ha registrado el envío de la solicitud.",
      date: necesidad.fechaenvio,
      status: enviada
        ? "completed"
        : necesidad.estado === "BORRADOR"
          ? "current"
          : "pending",
    },
    getResolutionStep(necesidad),
  ];

  return (
    <section className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
          <History size={21} className="text-emerald-700" />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">Seguimiento</h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Progreso de la solicitud
          </p>
        </div>
      </div>

      <div className="p-6">
        <ol>
          {steps.map((step, index) => (
            <TimelineItem
              key={index}
              {...step}
              isLast={index === steps.length - 1}
            />
          ))}
        </ol>

        {necesidad.estado === "RECHAZADA" && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle size={19} className="shrink-0 text-red-600" />

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-red-800">
                  Motivo de rechazo
                </h3>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-red-700">
                  {necesidad.motivorechazo || "No se registró un motivo."}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
