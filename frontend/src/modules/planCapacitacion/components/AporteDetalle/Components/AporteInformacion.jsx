import {
  Building2,
  UserRound,
  IdCard,
  CalendarDays,
  CalendarRange,
  Info,
} from "lucide-react";

import { formatFecha } from "./../../../utils/aporteDetalle.utils.js";

const ESTADOS_PLAN = {
  ABIERTO: {
    label: "Abierto",
    styles: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  CERRADO: {
    label: "Cerrado",
    styles: "bg-slate-100 text-slate-600 ring-slate-200",
  },
  CANCELADO: {
    label: "Cancelado",
    styles: "bg-red-50 text-red-700 ring-red-200",
  },
};

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-start gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
      <Icon
        size={19}
        strokeWidth={1.8}
        className="text-slate-500"
        aria-hidden="true"
      />
    </div>

    <div className="min-w-0">
      <dt className="text-xs font-medium text-slate-500">
        {label}
      </dt>

      <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Sin registrar"}
      </dd>
    </div>
  </div>
);

const PlanEstadoBadge = ({ estado }) => {
  const config = ESTADOS_PLAN[estado] ?? {
    label: estado || "Desconocido",
    styles: "bg-slate-100 text-slate-600 ring-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${config.styles}`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current"
      />
      {config.label}
    </span>
  );
};

export const AporteInformacion = ({
  departamento,
  responsable,
  plan,
}) => {
  const nombreResponsable = [
    responsable?.nombres,
    responsable?.apellidos,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      aria-labelledby="aporte-info-title"
      className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {/* Encabezado */}
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
          <Info size={21} className="text-emerald-700" />
        </div>

        <div>
          <h2
            id="aporte-info-title"
            className="font-semibold text-slate-900"
          >
            Información general
          </h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Datos de la aportación departamental
          </p>
        </div>
      </div>

      <div className="space-y-6 p-6">
        {/* Información departamental */}
        <div>
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Información departamental
          </h3>

          <dl className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
            <InfoItem
              icon={Building2}
              label="Departamento"
              value={departamento?.nombre}
            />

            <InfoItem
              icon={UserRound}
              label="Responsable"
              value={nombreResponsable}
            />

            <InfoItem
              icon={IdCard}
              label="RPE"
              value={responsable?.rpe || "No aplica"}
            />

            <InfoItem
              icon={IdCard}
              label="RTT"
              value={responsable?.rtt || "No aplica"}
            />
          </dl>
        </div>

        {/* Información del plan */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarRange
                size={19}
                className="text-emerald-700"
              />

              <h3 className="text-sm font-semibold text-slate-800">
                Vigencia del plan
              </h3>
            </div>

            <PlanEstadoBadge estado={plan?.estado} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="mb-2 flex items-center gap-2 text-slate-500">
                <CalendarDays size={15} />

                <span className="text-xs font-medium">
                  Fecha de apertura
                </span>
              </div>

              <p className="text-sm font-bold text-slate-800">
                {formatFecha(plan?.fechaapertura)}
              </p>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-emerald-700">
                <CalendarDays size={15} />

                <span className="text-xs font-medium">
                  Válido hasta
                </span>
              </div>

              <p className="text-sm font-bold text-emerald-800">
                {formatFecha(plan?.validohasta)}
              </p>
            </div>
          </div>

          {plan?.fechacierre && (
            <div className="mt-4 border-t border-slate-200 pt-3">
              <p className="text-xs text-slate-500">
                Fecha de cierre:{" "}
                <span className="font-semibold text-slate-700">
                  {formatFecha(plan.fechacierre)}
                </span>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};