import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  GraduationCap,
  CalendarDays,
  LoaderCircle,
  ShieldCheck,
  MapPin,
  Monitor,
} from "lucide-react";

import { InscripcionDialog } from "./InscripcionDialog";

import { formatearFecha } from "../../utils/formatoInscripcion.js";

const configuracion = {
  VALIDO: {
    icon: CheckCircle2,
    label: "Válido",
    color: "text-emerald-600",
    background: "bg-emerald-50",
  },
  EXISTENTE: {
    icon: AlertTriangle,
    label: "Ya inscrito",
    color: "text-amber-600",
    background: "bg-amber-50",
  },
  NO_ELEGIBLE: {
    icon: XCircle,
    label: "No elegible",
    color: "text-red-600",
    background: "bg-red-50",
  },
};

export const RevisionInscripcionModal = ({
  analisis,
  confirmando,
  error,
  onConfirmar,
  onClose,
}) => {
  const { curso, programacion, resumen, empleados } = analisis;

  return (
    <InscripcionDialog
      title="Revisar inscripción"
      onClose={onClose}
      disabled={confirmando}
      footer={
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={confirmando}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirmar}
            disabled={confirmando || !analisis.puedeConfirmar}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {confirmando ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <ShieldCheck size={18} />
            )}

            {confirmando
              ? "Registrando..."
              : `Registrar ${resumen.validos} empleados`}
          </button>
        </div>
      }
    >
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
            <CalendarDays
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
            <CalendarDays
              size={18}
              className="mt-0.5 shrink-0 text-slate-400"
            />

            <div>
              <p className="text-xs font-medium text-slate-500">
                Término programado
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatearFecha(programacion.fechaTerminoProgramada)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Monitor size={18} className="mt-0.5 shrink-0 text-slate-400" />

            <div>
              <p className="text-xs font-medium text-slate-500">Modalidad</p>

              <p className="mt-1 text-sm font-semibold text-slate-800">
                {programacion.modalidad}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-start gap-3">
            <MapPin
              size={18}
              className={`mt-0.5 shrink-0 ${
                programacion.ubicacion ? "text-emerald-600" : "text-slate-400"
              }`}
            />

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">Ubicación</p>

              <p
                className={`mt-1 wrap-break-word text-sm ${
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

      <div className="my-5 grid grid-cols-3 gap-3">
        {[
          {
            label: "Válidos",
            value: resumen.validos,
            color: "bg-emerald-50 text-emerald-700",
          },
          {
            label: "Existentes",
            value: resumen.existentes,
            color: "bg-amber-50 text-amber-700",
          },
          {
            label: "No elegibles",
            value: resumen.noElegibles,
            color: "bg-red-50 text-red-700",
          },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-xl p-4 text-center ${item.color}`}
          >
            <p className="text-2xl font-bold">{item.value}</p>

            <p className="mt-1 text-xs font-semibold">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {empleados.map((empleado) => {
          const config =
            configuracion[empleado.estado] ?? configuracion.NO_ELEGIBLE;

          const Icon = config.icon;

          return (
            <div
              key={empleado.empleadoId}
              className="flex items-start gap-3 p-4"
            >
              <div className={`rounded-lg p-2 ${config.background}`}>
                <Icon size={19} className={config.color} />
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-800">
                  {empleado.nombres
                    ? `${empleado.nombres} ${empleado.apellidos}`
                    : "Empleado no encontrado"}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {empleado.rpe ?? empleado.rtt ?? empleado.empleadoId}
                </p>

                {empleado.incidencias.map((incidencia) => (
                  <p
                    key={incidencia.codigo}
                    className={`mt-2 text-xs ${config.color}`}
                  >
                    {incidencia.mensaje}
                  </p>
                ))}
              </div>

              <span className={`text-xs font-semibold ${config.color}`}>
                {config.label}
              </span>
            </div>
          );
        })}
      </div>

      {(resumen.existentes > 0 || resumen.noElegibles > 0) && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-700">
          <AlertTriangle size={18} className="shrink-0" />
          Únicamente se registrarán los empleados válidos. Los demás serán
          excluidos de esta programación.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error.mensaje}
        </div>
      )}
    </InscripcionDialog>
  );
};
