import {
  BookOpen,
  CalendarRange,
  Users,
  ClipboardList,
} from "lucide-react";

const METRICAS = [
  {
    key: "totalcursos",
    label: "Cursos propuestos",
    descripcion: "Cursos distintos solicitados",
    icon: BookOpen,
    styles: "bg-blue-50 text-blue-700 ring-blue-100",
  },
  {
    key: "totalofertas",
    label: "Ofertas seleccionadas",
    descripcion: "Programaciones propuestas",
    icon: CalendarRange,
    styles: "bg-violet-50 text-violet-700 ring-violet-100",
  },
  {
    key: "totalempleados",
    label: "Empleados propuestos",
    descripcion: "Participantes únicos",
    icon: Users,
    styles: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  {
    key: "totalasignaciones",
    label: "Asignaciones",
    descripcion: "Relaciones empleado-oferta",
    icon: ClipboardList,
    styles: "bg-amber-50 text-amber-700 ring-amber-100",
  },
];

const numberFormatter = new Intl.NumberFormat("es-MX");

const ResumenMetricCard = ({
  label,
  descripcion,
  value,
  icon: Icon,
  styles,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium leading-snug text-slate-600">
          {label}
        </p>

        <div
          className={`
            flex h-11 w-11 shrink-0 items-center
            justify-center rounded-xl ring-1 ring-inset
            ${styles}
          `}
        >
          <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
        {value == null ? "—" : numberFormatter.format(value)}
      </p>

      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        {descripcion}
      </p>
    </div>
  );
};

export const AporteResumen = ({ resumen }) => {
  return (
    <section
      aria-labelledby="aporte-resumen-title"
      className="space-y-4"
    >
      <div>
        <h2
          id="aporte-resumen-title"
          className="text-lg font-semibold text-slate-900"
        >
          Resumen de la aportación
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Indicadores generales de la propuesta departamental.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {METRICAS.map(({ key, ...metric }) => (
          <ResumenMetricCard
            key={key}
            {...metric}
            value={resumen?.[key]}
          />
        ))}
      </div>
    </section>
  );
};