import {
  ClipboardCheck,
  Users,
  UserCheck,
  UserPlus,
  GraduationCap,
} from "lucide-react";

const ResumenCard = ({
  icon: Icon,
  label,
  value,
  descripcion,
  color,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div
          className={`
            flex h-11 w-11 items-center justify-center
            rounded-xl ${color}
          `}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <span className="text-3xl font-bold tracking-tight text-slate-900">
          {Number(value ?? 0).toLocaleString("es-MX")}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold text-slate-700">
          {label}
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {descripcion}
        </p>
      </div>
    </div>
  );
};

export const NecesidadesInscripcionResumen = ({
  resumen,
}) => {
  if (!resumen) return null;

  const indicadores = [
    {
      label: "Necesidades aprobadas",
      value: resumen.totalNecesidades,
      descripcion: "Necesidades de capacitación",
      icon: ClipboardCheck,
      color: "bg-slate-100 text-slate-600",
    },
    {
      label: "Empleados propuestos",
      value: resumen.totalPropuestos,
      descripcion: "Participaciones solicitadas",
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Inscripciones realizadas",
      value: resumen.totalInscritos,
      descripcion: "Participaciones registradas",
      icon: UserCheck,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Disponibles para inscripción",
      value: resumen.totalElegibles,
      descripcion: "Participaciones elegibles",
      icon: UserPlus,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Capacitaciones aprobadas",
      value: resumen.totalAprobados,
      descripcion: "Participaciones aprobadas",
      icon: GraduationCap,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
      {indicadores.map((indicador) => (
        <ResumenCard
          key={indicador.label}
          {...indicador}
        />
      ))}
    </section>
  );
};