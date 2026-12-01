import {
  BookOpen,
  CalendarRange,
  Building2,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

const formatNumber = (value) => Number(value ?? 0).toLocaleString("es-MX");

export const PlanResumen = ({ resumen = {} }) => {
  const {
    totalCursos = 0,
    totalOfertas = 0,
    totalCenacs = 0,
    cursosPendientes = 0,
    totalAportes = 0,
    aportesBorrador = 0,
    aportesEnviados = 0,
    aportesAprobados = 0,
    aportesRechazados = 0,
  } = resumen;

  const porcentaje =
    totalAportes > 0 ? Math.round((aportesAprobados / totalAportes) * 100) : 0;

  const indicadores = [
    {
      label: "Cursos incluidos",
      value: totalCursos,
      icon: BookOpen,
      color: "bg-emerald-100 text-emerald-700",
      description: "Cursos diferentes en el plan",
    },
    {
      label: "Ofertas registradas",
      value: totalOfertas,
      icon: CalendarRange,
      color: "bg-blue-100 text-blue-700",
      description: "Programaciones disponibles",
    },
    {
      label: "Centros de capacitación",
      value: totalCenacs,
      icon: Building2,
      color: "bg-slate-100 text-slate-700",
      description: "CENAC participantes",
    },
    {
      label: "Cursos pendientes",
      value: cursosPendientes,
      icon: AlertCircle,
      color: "bg-amber-100 text-amber-700",
      description: "Pendientes de clasificación",
    },
  ];

  const estadosAportes = [
    {
      label: "Borradores",
      value: aportesBorrador,
      color: "bg-slate-400",
    },
    {
      label: "Enviadas",
      value: aportesEnviados,
      color: "bg-blue-500",
    },
    {
      label: "Aprobadas",
      value: aportesAprobados,
      color: "bg-emerald-500",
    },
    {
      label: "Rechazadas",
      value: aportesRechazados,
      color: "bg-rose-500",
    },
  ];

  return (
    <section className="space-y-5">
      {/* Indicadores principales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicadores.map(({ label, value, icon: Icon, color, description }) => (
          <article
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div
              className={`flex size-11 items-center justify-center rounded-xl ${color}`}
            >
              <Icon size={22} strokeWidth={1.8} />
            </div>

            <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
              {formatNumber(value)}
            </p>

            <h3 className="mt-1 text-sm font-semibold text-slate-700">
              {label}
            </h3>

            <p className="mt-1 text-xs text-slate-400">{description}</p>
          </article>
        ))}
      </div>

      {/* Seguimiento de aportaciones */}
      <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <ClipboardList size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                Avance de aportaciones
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {aportesAprobados} de {totalAportes} aportaciones aprobadas
              </p>
            </div>
          </div>

          <span className="text-3xl font-bold text-emerald-700">
            {porcentaje}%
          </span>
        </div>

        {/* Barra de progreso */}
        <div
          role="progressbar"
          aria-label="Aportaciones aprobadas"
          aria-valuenow={porcentaje}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-500"
            style={{ width: `${porcentaje}%` }}
          />
        </div>

        {/* Distribución por estado */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {estadosAportes.map(({ label, value, color }) => (
            <div
              key={label}
              className="rounded-xl border border-slate-100 bg-slate-50 p-4"
            >
              <div className="flex items-center gap-2">
                <span className={`size-2 rounded-full ${color}`} />

                <span className="text-xs font-medium text-slate-500">
                  {label}
                </span>
              </div>

              <p className="mt-2 text-2xl font-bold text-slate-800">
                {formatNumber(value)}
              </p>
            </div>
          ))}
        </div>

        {Number(totalAportes) === 0 && (
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            <ClipboardList size={16} />
            Todavía no existen aportaciones departamentales registradas.
          </div>
        )}
      </article>
    </section>
  );
};
