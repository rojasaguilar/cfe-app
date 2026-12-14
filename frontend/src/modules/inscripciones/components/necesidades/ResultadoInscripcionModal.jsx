import {
  CheckCircle2,
  Users,
  CalendarCheck,
} from "lucide-react";

import { InscripcionDialog } from "./InscripcionDialog";
import { ProgresoNecesidad } from "./ProgresoNecesidad";

import {
  formatearFecha,
} from "../../utils/formatoInscripcion.js";

export const ResultadoInscripcionModal = ({
  resultado,
  onClose,
}) => {
  return (
    <InscripcionDialog
      title="Inscripciones registradas"
      onClose={onClose}
      footer={
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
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
            {resultado.resumen.totalRegistradas}
          </span>
        </div>

        <p className="mt-2 text-center text-sm font-medium text-emerald-700">
          Inscripciones realizadas
        </p>
      </div>

      <div className="space-y-2 rounded-xl bg-slate-50 p-4">
        <p className="text-xs font-bold text-emerald-700">
          {resultado.curso.codigoCurso}
        </p>

        <p className="font-semibold text-slate-800">
          {resultado.curso.nombreCurso}
        </p>

        <p className="flex items-center gap-2 text-sm text-slate-500">
          <CalendarCheck size={17} />

          {formatearFecha(
            resultado.programacion.fechaInicio,
          )}

          {" — "}

          {formatearFecha(
            resultado.programacion.fechaTerminoProgramada,
          )}
        </p>
      </div>

      <div className="mt-6">
        <h4 className="mb-4 text-sm font-semibold text-slate-700">
          Avance actualizado de la necesidad
        </h4>

        <ProgresoNecesidad
          resumen={resultado.cobertura}
        />
      </div>
    </InscripcionDialog>
  );
};