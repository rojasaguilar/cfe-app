import {
  Users,
  BookOpen,
  GraduationCap,
  Network,
} from "lucide-react";

const MetricCard = ({
  label,
  value,
  description,
  icon: Icon,
  styles,
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <p className="text-sm font-medium text-slate-600">
        {label}
      </p>

      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${styles}`}
      >
        <Icon size={21} strokeWidth={1.8} />
      </div>
    </div>

    <p
      className={`mt-3 font-bold tracking-tight text-slate-900 ${
        typeof value === "number" ? "text-3xl" : "text-xl"
      }`}
    >
      {value}
    </p>

    <p className="mt-2 text-xs leading-relaxed text-slate-500">
      {description}
    </p>
  </div>
);

export const NecesidadResumen = ({ necesidad }) => {
  const metrics = [
    {
      label: "Empleados propuestos",
      value: necesidad.empleados?.length ?? 0,
      description: "Personal que requiere capacitación",
      icon: Users,
      styles: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    },
    {
      label: "Cursos sugeridos",
      value: necesidad.cursos?.length ?? 0,
      description: "Alternativas de capacitación",
      icon: BookOpen,
      styles: "bg-blue-50 text-blue-700 ring-blue-100",
    },
    {
      label: "Curso definitivo",
      value: necesidad.cursoasignadoid
        ? "Asignado"
        : "Sin asignar",
      description: "Curso seleccionado por Capacitación",
      icon: GraduationCap,
      styles: "bg-violet-50 text-violet-700 ring-violet-100",
    },
    {
      label: "Aportaciones",
      value: necesidad.aceptaaportes
        ? "Abiertas"
        : "Cerradas",
      description: "Participación de otros departamentos",
      icon: Network,
      styles: "bg-amber-50 text-amber-700 ring-amber-100",
    },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Resumen de la necesidad
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Indicadores generales de la solicitud de capacitación.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>
    </section>
  );
};