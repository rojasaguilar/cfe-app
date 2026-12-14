import {
  CalendarDays,
  CalendarRange,
  Monitor,
  Users,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  ModalidadesKardex,
  ModalidadesConUbicacion,
} from "../../constants/inscripcion.constants.js";
import { SelectorUbicacion } from "../SelectorUbicacion.jsx";

const Campo = ({ label, icon: Icon, error, children }) => {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Icon size={16} className="text-slate-400" />
        {label}
      </label>

      {children}

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      )}
    </div>
  );
};

const inputClass = `
  w-full rounded-xl border border-slate-200
  bg-white px-3 py-3 text-sm text-slate-700
  outline-none transition
  focus:border-emerald-500 focus:ring-2
  focus:ring-emerald-100 disabled:bg-slate-100
`;

export const FormularioProgramacion = ({
  detalle,
  formulario,
  errores,
  totalSeleccionados,
  onChange,
  onAnalizar,
  analizando,
  disabled,
  ubicaciones = [],
  cargandoUbicaciones = false,
  errorUbicaciones = null,
  actualizarUbicaciones,
}) => {
  const requiereUbicacion = ModalidadesConUbicacion.includes(
    formulario.modalidad,
  );
  return (
    <aside className="self-start rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:sticky xl:top-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <CalendarDays size={23} />
        </div>

        <div>
          <h2 className="font-bold text-slate-900">Nueva programación</h2>

          <p className="mt-1 text-xs text-slate-500">
            Capacitación fuera del plan
          </p>
        </div>
      </div>

      {!detalle.puedeInscribir ? (
        <div className="mt-6 rounded-xl bg-slate-50 p-5 text-center">
          <CheckCircle2 size={30} className="mx-auto text-slate-400" />

          <p className="mt-3 text-sm font-semibold text-slate-700">
            No hay participantes disponibles
          </p>

          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            No es posible registrar nuevas inscripciones para esta necesidad
            actualmente.
          </p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAnalizar();
          }}
          noValidate
          className="mt-6 space-y-5"
        >
          <Campo
            label="Fecha de inicio"
            icon={CalendarDays}
            error={errores.fechaInicio}
          >
            <input
              type="date"
              aria-label="Fecha de inicio"
              value={formulario.fechaInicio}
              disabled={disabled}
              onChange={(e) => onChange("fechaInicio", e.target.value)}
              className={inputClass}
            />
          </Campo>

          <Campo
            label="Término programado"
            icon={CalendarRange}
            error={errores.fechaTerminoProgramada}
          >
            <input
              type="date"
              aria-label="Fecha de término programada"
              value={formulario.fechaTerminoProgramada}
              min={formulario.fechaInicio || undefined}
              disabled={disabled}
              onChange={(e) =>
                onChange("fechaTerminoProgramada", e.target.value)
              }
              className={inputClass}
            />
          </Campo>

          <Campo label="Modalidad" icon={Monitor} error={errores.modalidad}>
            <select
              value={formulario.modalidad}
              aria-label="Modalidad"
              disabled={disabled}
              onChange={(e) => onChange("modalidad", e.target.value)}
              className={inputClass}
            >
              <option value="">Selecciona una modalidad</option>

              {ModalidadesKardex.map((modalidad) => (
                <option key={modalidad} value={modalidad}>
                  {modalidad}
                </option>
              ))}
            </select>
          </Campo>

          <SelectorUbicacion
            value={formulario.ubicacion}
            onChange={(value) => onChange("ubicacion", value)}
            ubicaciones={ubicaciones}
            loading={cargandoUbicaciones}
            error={errores.ubicacion}
            errorCarga={errorUbicaciones}
            onRetry={actualizarUbicaciones}
            required={requiereUbicacion}
            disabled={disabled || analizando}
          />

          <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Disponibles</span>

              <span className="font-bold text-slate-700">
                {detalle.resumen.totalElegibles}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Users size={17} />
                Seleccionados
              </span>

              <span className="text-2xl font-bold text-emerald-600">
                {totalSeleccionados}
              </span>
            </div>
          </div>

          {errores.empleados && (
            <div className="flex items-center gap-2 text-xs text-red-600">
              <AlertCircle size={16} />
              {errores.empleados}
            </div>
          )}

          <button
            type="submit"
            disabled={disabled}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {analizando ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Validando...
              </>
            ) : (
              <>
                <ShieldCheck size={19} />
                Validar inscripción
              </>
            )}
          </button>

          <p className="text-center text-xs leading-relaxed text-slate-400">
            Las inscripciones se registrarán después de revisar y confirmar los
            participantes.
          </p>
        </form>
      )}
    </aside>
  );
};
