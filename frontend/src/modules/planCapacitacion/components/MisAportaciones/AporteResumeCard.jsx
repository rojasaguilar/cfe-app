import {
  Building2,
  UserRound,
  CalendarDays,
  BookOpen,
  CalendarRange,
  Users,
  ClipboardList,
  ArrowRight,
  Clock,
  AlertCircle,
} from "lucide-react";

import { Link } from "react-router-dom";
import { AporteEstadoBadge } from "./AporteEstadoBadge.jsx";
import { formatFecha } from "./../../utils/aporteDetalle.utils.js";

const mensajesEstado = {
  BORRADOR: "Tu aportación todavía no ha sido enviada al área de capacitación.",

  ENVIADA:
    "Tu aportación fue enviada correctamente y está pendiente de revisión.",

  APROBADA: "El área de capacitación ha aprobado tu aportación.",

  RECHAZADA: "Tu aportación fue revisada y requiere atención.",
};

const MetricItem = ({ icon: Icon, label, value }) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
    <Icon size={20} className="mb-3 text-emerald-700" aria-hidden="true" />

    <p className="text-2xl font-bold tabular-nums text-slate-900">
      {value ?? 0}
    </p>

    <p className="mt-1 text-xs font-medium text-slate-500">{label}</p>
  </div>
);

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
      <Icon size={18} className="text-slate-500" />
    </div>

    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-500">{label}</p>

      <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  </div>
);

export const AporteResumenCard = ({ aporte }) => {
  const {
    aporteid,
    planid,
    departamento,
    responsable,
    estado,
    fechacreacion,
    fechaenvio,
    fecharevision,
    motivorechazo,
    totalcursos,
    totalofertas,
    totalempleados,
    totalasignaciones,
  } = aporte;

  const nombreResponsable = [responsable?.nombres, responsable?.apellidos]
    .filter(Boolean)
    .join(" ");

  const metrics = [
    {
      icon: BookOpen,
      label: "Cursos propuestos",
      value: totalcursos,
    },
    {
      icon: CalendarRange,
      label: "Ofertas seleccionadas",
      value: totalofertas,
    },
    {
      icon: Users,
      label: "Empleados propuestos",
      value: totalempleados,
    },
    {
      icon: ClipboardList,
      label: "Asignaciones",
      value: totalasignaciones,
    },
  ];

  const detailPath = `/planes-capacitacion/${planid}/aportes/${aporteid}`;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="h-1.5 bg-emerald-700" />

      {/* Encabezado */}
      <div className="flex flex-wrap items-start justify-between gap-4 p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 ring-1 ring-emerald-100">
            <Building2 size={26} className="text-emerald-700" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Aportación departamental
            </p>

            <h2 className="mt-1 text-xl font-bold capitalize text-slate-900">
              {departamento?.nombre ?? "Departamento"}
            </h2>
          </div>
        </div>

        <AporteEstadoBadge estado={estado} />
      </div>

      <div className="space-y-7 px-6 pb-8 sm:px-8">
        {/* Información general */}
        <div className="grid gap-5 sm:grid-cols-2">
          <InfoItem
            icon={UserRound}
            label="Responsable"
            value={nombreResponsable || "Sin registrar"}
          />

          <InfoItem
            icon={CalendarDays}
            label="Fecha de creación"
            value={formatFecha(fechacreacion)}
          />

          <InfoItem
            icon={CalendarDays}
            label="Fecha de envío"
            value={formatFecha(fechaenvio, "Pendiente de envío")}
          />

          <InfoItem
            icon={Clock}
            label="Fecha de revisión"
            value={formatFecha(fecharevision, "Pendiente de revisión")}
          />
        </div>

        {/* Métricas */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="mb-4 text-sm font-semibold text-slate-800">
            Resumen de tu aportación
          </h3>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {metrics.map((metric) => (
              <MetricItem key={metric.label} {...metric} />
            ))}
          </div>
        </div>

        {/* Motivo de rechazo */}
        {estado === "RECHAZADA" && motivorechazo && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <AlertCircle size={20} className="shrink-0 text-red-600" />

            <div>
              <h3 className="text-sm font-semibold text-red-800">
                Motivo del rechazo
              </h3>

              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-red-700">
                {motivorechazo}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-4 border-t border-slate-200 bg-slate-50/70 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex max-w-md items-start gap-2">
          <AlertCircle size={17} className="mt-0.5 shrink-0 text-slate-400" />

          <p className="text-sm leading-relaxed text-slate-500">
            {mensajesEstado[estado] ?? "Consulta el detalle de tu aportación."}
          </p>
        </div>

        <Link
          to={detailPath}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
        >
          Ver detalle
          <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  );
};
