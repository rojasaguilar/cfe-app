import {
  CheckCircle2,
  Users,
  CalendarCheck,
  GraduationCap,
  Monitor,
  MapPin,
} from "lucide-react";

import { InscripcionDialog } from "./InscripcionDialog";
import { ProgresoNecesidad } from "./ProgresoNecesidad";

import { formatearFecha } from "../../utils/formatoInscripcion.js";

export const ResultadoInscripcionModal = ({
  resultado,
  onClose,
}) => {
  const { curso, programacion, resumen, cobertura } = resultado;

  return (
    <InscripcionDialog
      title="Inscripciones registradas"
      onClose={onClose}
      footer={
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Entendido
        </button>
      }
    >
      <div className="text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 size={44} strokeWidth={1.7} />
        </div>

        <h3 className="mt-5 text-xl font-bold text-slate-900">
          ¡Inscripción exitosa!
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Los participantes fueron registrados
          correctamente en kardex.
        </p>
      </div>

      <div className="my-6 rounded-xl border border-emerald-100 bg-emerald-50 p-5">
        <div className="flex items-center justify-center gap-3 text-emerald-700">
          <Users size={25} />

          <span className="text-4xl font-bold">
            {resumen.totalRegistradas}
          </span>
        </div>

        <p className="mt-2 text-center text-sm font-medium text-emerald-700">
          Inscripciones realizadas
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <GraduationCap size={24} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wide text-emerald-700">
              {curso.codigoCurso}
            </p>

            <p className="mt-1 font-semibold text-slate-800">
              {curso.nombreCurso}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <CalendarCheck
              size={18}
              className="mt-0.5 shrink-0 text-slate-400"
            />

            <div>
              <p className="text-xs font-medium text-slate-500">
                Fecha de inicio
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatearFecha(programacion.fechaInicio)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarCheck
              size={18}
              className="mt-0.5 shrink-0 text-slate-400"
            />

            <div>
              <p className="text-xs font-medium text-slate-500">
                Término programado
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatearFecha(
                  programacion.fechaTerminoProgramada,
                )}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Monitor
              size={18}
              className="mt-0.5 shrink-0 text-slate-400"
            />

            <div>
              <p className="text-xs font-medium text-slate-500">
                Modalidad
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {programacion.modalidad}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-start gap-3">
            <MapPin
              size={18}
              className={`mt-0.5 shrink-0 ${
                programacion.ubicacion
                  ? "text-emerald-600"
                  : "text-slate-400"
              }`}
            />

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">
                Ubicación
              </p>

              <p
                className={`mt-1 break-words text-sm ${
                  programacion.ubicacion
                    ? "font-semibold text-slate-800"
                    : "italic text-slate-400"
                }`}
              >
                {programacion.ubicacion || "No especificada"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h4 className="mb-4 text-sm font-semibold text-slate-700">
          Avance actualizado de la necesidad
        </h4>

        <ProgresoNecesidad resumen={cobertura} />
      </div>
    </InscripcionDialog>
  );
};