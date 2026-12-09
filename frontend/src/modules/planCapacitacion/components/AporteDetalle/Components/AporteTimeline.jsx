import {
  FilePlus2,
  Send,
  Clock3,
  CircleCheck,
  CircleX,
  History,
  AlertCircle,
} from "lucide-react";

import { formatFecha } from "./../../../utils/aporteDetalle.utils.js";

const STEP_STYLES = {
  completed: {
    icon: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    line: "bg-emerald-200",
    title: "text-slate-800",
  },
  current: {
    icon: "bg-blue-50 text-blue-700 ring-blue-200",
    line: "bg-slate-200",
    title: "text-blue-800",
  },
  pending: {
    icon: "bg-slate-100 text-slate-400 ring-slate-200",
    line: "bg-slate-200",
    title: "text-slate-500",
  },
  rejected: {
    icon: "bg-red-50 text-red-700 ring-red-200",
    line: "bg-slate-200",
    title: "text-red-800",
  },
};

const TimelineItem = ({
  icon: Icon,
  title,
  description,
  date,
  status,
  isLast,
}) => {
  const styles = STEP_STYLES[status] ?? STEP_STYLES.pending;

  return (
    <li className="relative flex gap-4">
      {/* Línea de conexión */}
      {!isLast && (
        <div
          aria-hidden="true"
          className={`absolute bottom-0 left-5 top-10 w-0.5 -translate-x-1/2 ${styles.line}`}
        />
      )}

      {/* Icono */}
      <div
        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${styles.icon}`}
      >
        <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
      </div>

      {/* Información del evento */}
      <div className={`min-w-0 flex-1 pt-0.5 ${isLast ? "" : "pb-8"}`}>
        <h3 className={`text-sm font-semibold ${styles.title}`}>
          {title}
        </h3>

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
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-blue-500"
            />
            En progreso
          </span>
        )}
      </div>
    </li>
  );
};

const getRevisionStep = (estado, fechaRevision) => {
  switch (estado) {
    case "APROBADA":
      return {
        icon: CircleCheck,
        title: "Aportación aprobada",
        description:
          "El área de capacitación ha aprobado la propuesta.",
        date: fechaRevision,
        status: "completed",
      };

    case "RECHAZADA":
      return {
        icon: CircleX,
        title: "Aportación rechazada",
        description:
          "La propuesta fue revisada y no fue aprobada.",
        date: fechaRevision,
        status: "rejected",
      };

    case "ENVIADA":
      return {
        icon: Clock3,
        title: "Pendiente de revisión",
        description:
          "El área de capacitación revisará los cursos y empleados propuestos.",
        date: null,
        status: "current",
      };

    default:
      return {
        icon: Clock3,
        title: "Revisión de la aportación",
        description:
          "La revisión comenzará cuando se envíe la aportación.",
        date: null,
        status: "pending",
      };
  }
};

export const AporteTimeline = ({
  fechaCreacion,
  fechaEnvio,
  fechaRevision,
  estado,
  motivoRechazo,
}) => {
  const steps = [
    {
      id: "creacion",
      icon: FilePlus2,
      title: "Aportación creada",
      description:
        "Se registró la propuesta del departamento.",
      date: fechaCreacion,
      status: fechaCreacion ? "completed" : "pending",
    },
    {
      id: "envio",
      icon: Send,
      title: fechaEnvio
        ? "Aportación enviada"
        : "Pendiente de envío",
      description: fechaEnvio
        ? "La propuesta fue enviada al área de capacitación."
        : "La propuesta todavía se encuentra en preparación.",
      date: fechaEnvio,
      status: fechaEnvio
        ? "completed"
        : estado === "BORRADOR"
          ? "current"
          : "pending",
    },
    {
      id: "revision",
      ...getRevisionStep(estado, fechaRevision),
    },
  ];

  return (
    <section
      aria-labelledby="aporte-timeline-title"
      className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Encabezado */}
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
          <History size={21} className="text-emerald-700" />
        </div>

        <div>
          <h2
            id="aporte-timeline-title"
            className="font-semibold text-slate-900"
          >
            Seguimiento
          </h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Progreso de la aportación
          </p>
        </div>
      </div>

      <div className="p-6">
        <ol>
          {steps.map(({ id, ...step }, index) => (
            <TimelineItem
              key={id}
              {...step}
              isLast={index === steps.length - 1}
            />
          ))}
        </ol>

        {/* Motivo de rechazo */}
        {estado === "RECHAZADA" && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0 text-red-600"
              />

              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-red-800">
                  Motivo del rechazo
                </h3>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-red-700">
                  {motivoRechazo ||
                    "No se proporcionó un motivo de rechazo."}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};