import {
  Building2,
  GraduationCap,
  Users,
  UserCheck,
  UserPlus,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import { EstadoCoberturaBadge } from "./EstadoCoberturaBadge";
import { ProgresoNecesidad } from "./ProgresoNecesidad";

export const NecesidadInscripcionHeader = ({
  detalle,
}) => {
  const { tema, curso, departamento, resumen } = detalle;

  const indicadores = [
    {
      label: "Propuestos",
      value: resumen.totalPropuestos,
      icon: Users,
      color: "text-slate-500",
    },
    {
      label: "Inscritos",
      value: resumen.totalInscritos,
      icon: UserCheck,
      color: "text-blue-600",
    },
    {
      label: "Disponibles",
      value: resumen.totalElegibles,
      icon: UserPlus,
      color: "text-amber-600",
    },
    {
      label: "Programaciones",
      value: resumen.totalProgramaciones,
      icon: CalendarDays,
      color: "text-emerald-600",
    },
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="h-1.5 bg-emerald-600" />

      <div className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Building2 size={16} />
            {departamento?.nombre}
          </div>

          <EstadoCoberturaBadge
            estado={resumen.estadoInscripciones}
          />
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">
          {tema}
        </h1>

        <div className="mt-5 flex items-center gap-4 rounded-xl bg-slate-50 p-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-emerald-600">
            <GraduationCap size={25} />
          </div>

          <div>
            <p className="text-xs font-bold tracking-wider text-emerald-700">
              {curso?.codigoCurso ?? "SIN CURSO"}
            </p>

            <p className="mt-1 font-semibold text-slate-800">
              {curso?.nombreCurso ?? "Curso no asignado"}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {indicadores.map(
            ({ label, value, icon: Icon, color }) => (
              <div
                key={label}
                className="rounded-xl border border-slate-100 p-4"
              >
                <Icon size={21} className={color} />

                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {value}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {label}
                </p>
              </div>
            ),
          )}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <ProgresoNecesidad resumen={resumen} />
        </div>

        {!curso?.activo && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
            <AlertCircle size={20} />

            El curso asignado no está disponible para
            nuevas inscripciones.
          </div>
        )}
      </div>
    </section>
  );
};