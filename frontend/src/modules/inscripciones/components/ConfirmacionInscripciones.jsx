import { useState } from "react";

import {
  ClipboardCheck,
  Users,
  GraduationCap,
  CalendarRange,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  Database,
  Loader2,
  CheckCircle2,
} from "lucide-react";

import {
  InscripcionesSeleccionadasTable,
} from "./InscripcionesSeleccionadasTable.jsx";

import {
  ErroresConfirmacion,
} from "./ErroresConfirmacion.jsx";

import {
  formatearNumero,
} from "../utils/formatoInscripcion.js";

const Indicador = ({
  titulo,
  valor,
  icon: Icon,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">
          {titulo}
        </p>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Icon size={22} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold tabular-nums text-slate-800">
        {formatearNumero(valor)}
      </p>
    </div>
  );
};

export const ConfirmacionInscripciones = ({
  importacion,
  ConfirmModal,
}) => {
  const [mostrarConfirmacion, setMostrarConfirmacion] =
    useState(false);

  const {
    resumenSeleccion: resumen,
    inscripcionesSeleccionadas,
    loading,
    confirmando,
    error,
    volverARevision,
    volverAPrevisualizacion,
    confirmarInscripciones,
  } = importacion;

  const porcentajePlanificados =
    resumen.totalSeleccionadas > 0
      ? (resumen.totalPlanificados /
          resumen.totalSeleccionadas) *
        100
      : 0;

  const hayExcepciones =
    resumen.totalNoPlanificados > 0 ||
    resumen.totalDiscrepancias > 0;

  const puedeRegistrar =
    resumen.totalSeleccionadas > 0 &&
    !loading &&
    ![409, 422].includes(error?.status);

  const handleConfirmar = async () => {
    if (!puedeRegistrar) return;

    await confirmarInscripciones();

    setMostrarConfirmacion(false);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <ClipboardCheck size={29} strokeWidth={1.8} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Confirmar inscripciones
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Verifica los participantes seleccionados antes
              de registrar sus inscripciones en kardex.
            </p>

            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={15} />
              Revisión completada
            </span>
          </div>
        </div>
      </section>

      {error && (
        <ErroresConfirmacion
          error={error}
          inscripciones={inscripcionesSeleccionadas}
          onVolverRevision={volverARevision}
          onReanalizar={volverAPrevisualizacion}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador
          titulo="Inscripciones"
          valor={resumen.totalSeleccionadas}
          icon={ClipboardCheck}
        />

        <Indicador
          titulo="Empleados únicos"
          valor={resumen.totalEmpleados}
          icon={Users}
        />

        <Indicador
          titulo="Cursos"
          valor={resumen.totalCursos}
          icon={GraduationCap}
        />

        <Indicador
          titulo="Ofertas"
          valor={resumen.totalOfertas}
          icon={CalendarRange}
        />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-semibold text-slate-800">
          Distribución de inscripciones
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Participación de empleados contemplados en el plan
          de capacitación.
        </p>

        <div className="mt-6 flex h-4 overflow-hidden rounded-full bg-slate-100">
          <div
            className="bg-emerald-600 transition-all"
            style={{
              width: `${porcentajePlanificados}%`,
            }}
          />

          <div
            className="bg-amber-400 transition-all"
            style={{
              width: `${
                resumen.totalSeleccionadas > 0
                  ? 100 - porcentajePlanificados
                  : 0
              }%`,
            }}
          />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="h-3 w-3 rounded-full bg-emerald-600" />
              Planificadas
            </p>

            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {resumen.totalPlanificados}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              No planificadas
            </p>

            <p className="mt-2 text-2xl font-bold text-amber-700">
              {resumen.totalNoPlanificados}
            </p>
          </div>
        </div>
      </section>

      {hayExcepciones && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={23}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div className="flex-1">
              <h3 className="font-semibold text-amber-900">
                Autorizaciones excepcionales
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-amber-800">
                La selección contiene inscripciones que
                requirieron autorización durante la revisión.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {resumen.totalNoPlanificados > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-white/70 p-4">
                    <p className="text-2xl font-bold text-amber-800">
                      {resumen.totalNoPlanificados}
                    </p>

                    <p className="mt-1 text-xs font-semibold text-amber-700">
                      Inscripciones no planificadas
                    </p>
                  </div>
                )}

                {resumen.totalDiscrepancias > 0 && (
                  <div className="rounded-xl border border-blue-200 bg-white/70 p-4">
                    <p className="text-2xl font-bold text-blue-800">
                      {resumen.totalDiscrepancias}
                    </p>

                    <p className="mt-1 text-xs font-semibold text-blue-700">
                      Inscripciones con discrepancias
                    </p>
                  </div>
                )}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-amber-700">
                Una inscripción puede tener ambas
                autorizaciones. Estas cantidades no deben
                sumarse como inscripciones independientes.
              </p>
            </div>
          </div>
        </section>
      )}

      <InscripcionesSeleccionadasTable
        inscripciones={inscripcionesSeleccionadas}
      />

      <section className="sticky bottom-3 z-20 rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <button
            type="button"
            disabled={loading}
            onClick={volverARevision}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft size={18} />
            Volver a revisión
          </button>

          <div className="flex flex-1 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck size={23} />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Registro transaccional
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Se validarán nuevamente todas las inscripciones.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!puedeRegistrar}
            onClick={() => setMostrarConfirmacion(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {confirmando ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Registrando...
              </>
            ) : (
              <>
                <Database size={18} />
                Registrar inscripciones
              </>
            )}
          </button>
        </div>
      </section>

      {mostrarConfirmacion && (
        <ConfirmModal
          type="warning"
          title="Confirmar registro de inscripciones"
          confirmText="Registrar inscripciones"
          cancelText="Cancelar"
          loading={confirmando}
          confirmDisabled={!puedeRegistrar}
          onConfirm={handleConfirmar}
          onClose={() => {
            if (!confirmando) {
              setMostrarConfirmacion(false);
            }
          }}
          content={
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-slate-600">
                Estás a punto de registrar definitivamente
                las siguientes inscripciones en kardex.
              </p>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                <p className="text-4xl font-bold text-emerald-700">
                  {resumen.totalSeleccionadas}
                </p>

                <p className="mt-1 text-sm font-semibold text-emerald-800">
                  Inscripciones
                </p>

                <p className="mt-3 text-xs text-emerald-700">
                  {resumen.totalEmpleados} empleados
                  {" · "}
                  {resumen.totalCursos} cursos
                  {" · "}
                  {resumen.totalOfertas} ofertas
                </p>
              </div>

              {hayExcepciones && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                    <AlertTriangle size={16} />
                    Autorizaciones incluidas
                  </p>

                  <p className="mt-2 text-xs text-amber-800">
                    {resumen.totalNoPlanificados} no
                    planificadas
                  </p>

                  <p className="mt-1 text-xs text-amber-800">
                    {resumen.totalDiscrepancias} con
                    discrepancias
                  </p>
                </div>
              )}

              <p className="text-xs leading-relaxed text-slate-500">
                Una vez completada la operación, las
                inscripciones aparecerán en el historial de
                capacitación de los empleados. No se
                modificarán las aportaciones originales.
              </p>
            </div>
          }
        />
      )}
    </div>
  );
};