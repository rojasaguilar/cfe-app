import {
  CalendarDays,
  CalendarCheck,
  Clock,
  Layers,
} from "lucide-react";

const estados = {
  ABIERTO: {
    label: "Plan abierto",
    badge: "bg-emerald-100 text-emerald-800",
    accent: "bg-emerald-700",
  },
  CERRADO: {
    label: "Plan cerrado",
    badge: "bg-slate-100 text-slate-700",
    accent: "bg-slate-500",
  },
  CANCELADO: {
    label: "Plan cancelado",
    badge: "bg-rose-100 text-rose-700",
    accent: "bg-rose-600",
  },
};

const formatDate = (value) => {
  if (!value) return "Sin definir";

  return new Date(value).toLocaleString("es-MX", {
    dateStyle: "long",
    timeStyle: "short",
  });
};

export const PlanDetalleHeader = ({ plan }) => {
  const estado = estados[plan.estado] ?? estados.CERRADO;

  const fechas = [
    {
      label: "Fecha de apertura",
      value: plan.fechaapertura,
      icon: CalendarDays,
    },
    {
      label: "Válido hasta",
      value: plan.validohasta,
      icon: CalendarCheck,
    },
    {
      label: "Fecha de cierre",
      value: plan.fechacierre,
      icon: Clock,
    },
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className={`h-1.5 ${estado.accent}`} />

      <div className="space-y-7 p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-emerald-700">
              <Layers size={16} />

              <span className="text-xs font-semibold uppercase tracking-widest">
                Gestión de capacitación
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Plan de capacitación
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Información general y seguimiento del periodo
              de planificación.
            </p>
          </div>

          <span
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${estado.badge}`}
          >
            <span className="size-2 rounded-full bg-current" />

            {estado.label}
          </span>
        </div>

        <div className="grid gap-6 border-t border-slate-100 pt-6 md:grid-cols-3">
          {fechas.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-start gap-3"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Icon size={21} strokeWidth={1.8} />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  {label}
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {formatDate(value)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};