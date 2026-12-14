import {
  ArrowRight,
  Building2,
  CalendarCheck,
  GraduationCap,
  Users,
  UserCheck,
  UserPlus,
  Network,
  Eye,
  AlertCircle,
} from "lucide-react";

import { EstadoCoberturaBadge } from "./EstadoCoberturaBadge";

import { ProgresoNecesidad } from "./ProgresoNecesidad";

import { EstadoCoberturaNecesidad } from "./../../constants/inscripcionNecesidad.constants.js";

const Indicador = ({ icon: Icon, value, label, color = "text-slate-500" }) => {
  return (
    <div className="flex items-center gap-3">
      <div className={`shrink-0 ${color}`}>
        <Icon size={20} strokeWidth={1.8} />
      </div>

      <div>
        <p className="text-xl font-bold leading-tight text-slate-800">
          {value}
        </p>

        <p className="mt-0.5 text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
};

const formatearFechaResolucion = (fecha) => {
  if (!fecha) return "Sin fecha";

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(fecha));
};

export const NecesidadInscripcionCard = ({ necesidad, onGestionar }) => {
  const {
    tema,
    curso,
    departamento,
    resumen,
    fechaResolucion,
    puedeInscribir,
  } = necesidad;

  const completada =
    resumen.estadoInscripciones ===
    EstadoCoberturaNecesidad.TOTALMENTE_INSCRITA;

  return (
    <article
      className={`
        group relative flex flex-col overflow-hidden
        rounded-2xl border bg-white shadow-sm
        transition-all duration-200 hover:shadow-md
        ${completada ? "border-emerald-200" : "border-slate-200"}
      `}
    >
      <div
        className={`
          h-1.5 w-full
          ${
            completada
              ? "bg-emerald-500"
              : puedeInscribir
                ? "bg-blue-500"
                : "bg-slate-300"
          }
        `}
      />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Building2 size={16} />

            {departamento?.nombre ?? "Sin departamento"}
          </div>

          <EstadoCoberturaBadge estado={resumen.estadoInscripciones} />
        </div>

        <h2 className="mt-5 text-xl font-bold leading-snug text-slate-900">
          {tema}
        </h2>

        <div className="mt-4 flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-600">
            <GraduationCap size={22} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wider text-emerald-700">
              {curso?.codigoCurso ?? "SIN CURSO"}
            </p>

            <p className="mt-1 text-sm font-semibold leading-relaxed text-slate-700">
              {curso?.nombreCurso ?? "Curso no asignado"}
            </p>
          </div>
        </div>

        <div className="my-6 grid grid-cols-2 gap-x-4 gap-y-5">
          <Indicador
            icon={Users}
            value={resumen.totalPropuestos}
            label="Propuestos"
          />

          <Indicador
            icon={UserCheck}
            value={resumen.totalInscritos}
            label="Inscritos"
            color="text-blue-500"
          />

          <Indicador
            icon={UserPlus}
            value={resumen.totalElegibles}
            label="Disponibles"
            color="text-amber-500"
          />

          <Indicador
            icon={Network}
            value={resumen.totalDepartamentos}
            label="Departamentos"
          />
        </div>

        <div className="border-t border-slate-100 pt-5">
          <ProgresoNecesidad resumen={resumen} />
        </div>

        {!curso?.activo && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
            <AlertCircle size={16} className="shrink-0" />
            El curso asignado no está disponible para nuevas inscripciones.
          </div>
        )}

        <div className="flex-1" />

        <div className="mt-6 flex items-center gap-2 text-xs text-slate-500">
          <CalendarCheck size={16} className="text-slate-400" />
          Aprobada el {formatearFechaResolucion(fechaResolucion)}
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => onGestionar(necesidad.necesidadId)}
          className={`
            flex w-full items-center justify-center gap-2
            rounded-xl px-4 py-3 text-sm font-semibold
            transition
            ${
              puedeInscribir
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }
          `}
        >
          {puedeInscribir ? (
            <>
              Gestionar inscripciones
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </>
          ) : (
            <>
              <Eye size={18} />
              Consultar inscripciones
            </>
          )}
        </button>
      </div>
    </article>
  );
};
