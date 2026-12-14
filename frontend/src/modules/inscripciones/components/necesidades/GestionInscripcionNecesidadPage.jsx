import { useState } from "react";

import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  Users,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useGestionInscripcionNecesidad } from "./../../hooks/useGestionInscripcionNecesidad.js";

import { NecesidadInscripcionHeader } from "./../../components/necesidades/NecesidadInscripcionHeader";

import { ParticipantesNecesidad } from "./../../components/necesidades/ParticipantesNecesidad";

import { FormularioProgramacion } from "./../../components/necesidades/FormularioProgramacion";

import { ProgramacionesNecesidad } from "./../../components/necesidades/ProgramacionesNecesidad";

import { RevisionInscripcionModal } from "./../../components/necesidades/RevisionInscripcionModal";

import { ResultadoInscripcionModal } from "./../../components/necesidades/ResultadoInscripcionModal";

import { TabsGestionNecesidad } from "./../../constants/inscripcionNecesidad.constants.js";

const GestionInscripcionNecesidad = ({ necesidadId }) => {
  const navigate = useNavigate();

  const [tab, setTab] = useState(TabsGestionNecesidad.PARTICIPANTES);

  const gestion = useGestionInscripcionNecesidad(necesidadId);

  const {
    detalle,
    loading,
    refreshing,
    error,
    errorOperacion,
    ocupado,
    analisis,
    resultado,
    ubicaciones,
  } = gestion;

  console.log("de padre", ubicaciones);

  const tabs = [
    {
      id: TabsGestionNecesidad.PARTICIPANTES,
      label: "Participantes",
      icon: Users,
      total: detalle?.resumen.totalPropuestos,
    },
    {
      id: TabsGestionNecesidad.PROGRAMACIONES,
      label: "Programaciones",
      icon: CalendarDays,
      total: detalle?.resumen.totalProgramaciones,
    },
  ];

  const bloqueado =
    ocupado || refreshing || Boolean(analisis) || Boolean(resultado);

  return (
    <main className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={ocupado}
          onClick={() => navigate("/inscripciones/necesidades")}
          className="flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700 disabled:opacity-40"
        >
          <ArrowLeft size={19} />
          Volver a necesidades
        </button>

        <button
          type="button"
          disabled={loading || bloqueado}
          onClick={gestion.actualizar}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />

          {refreshing ? "Actualizando..." : "Actualizar"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} className="shrink-0" />

          <div className="flex-1">
            {error.mensaje}

            <button
              type="button"
              onClick={gestion.actualizar}
              disabled={bloqueado}
              className="ml-3 font-semibold underline disabled:opacity-50"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 text-slate-500">
          <LoaderCircle size={35} className="animate-spin text-emerald-600" />

          <p className="text-sm">Cargando necesidad de capacitación...</p>
        </div>
      ) : detalle ? (
        <>
          <NecesidadInscripcionHeader detalle={detalle} />

          {errorOperacion && !analisis && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
                <AlertCircle size={19} />

                {errorOperacion.mensaje}
              </div>

              {errorOperacion.details?.inscripcionesInvalidas?.map(
                (empleado) => (
                  <div
                    key={empleado.empleadoId}
                    className="mt-3 border-t border-red-100 pt-3 text-xs text-red-600"
                  >
                    <p className="font-semibold">
                      {empleado.nombres
                        ? `${empleado.nombres} ${empleado.apellidos}`
                        : empleado.empleadoId}
                    </p>

                    {empleado.incidencias?.map((incidencia) => (
                      <p key={incidencia.codigo} className="mt-1">
                        {incidencia.mensaje}
                      </p>
                    ))}
                  </div>
                ),
              )}
            </div>
          )}

          <div className="flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5">
            {tabs.map(({ id, label, icon: Icon, total }) => (
              <button
                type="button"
                key={id}
                onClick={() => setTab(id)}
                disabled={ocupado}
                className={`
                    flex flex-1 items-center justify-center
                    gap-2 whitespace-nowrap rounded-lg
                    px-4 py-3 text-sm font-semibold
                    transition disabled:opacity-50
                    ${
                      tab === id
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-slate-500 hover:bg-slate-50"
                    }
                  `}
              >
                <Icon size={18} />

                {label}

                <span
                  className={`
                      rounded-md px-2 py-0.5 text-xs
                      ${
                        tab === id
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-600"
                      }
                    `}
                >
                  {total ?? 0}
                </span>
              </button>
            ))}
          </div>

          {tab === TabsGestionNecesidad.PARTICIPANTES ? (
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
              <ParticipantesNecesidad
                departamentos={detalle.departamentos}
                seleccion={gestion.seleccion}
                onToggle={gestion.toggleEmpleado}
                onSeleccionarTodos={gestion.seleccionarTodos}
                onDeseleccionarTodos={gestion.deseleccionarTodos}
                onLimpiar={gestion.limpiarSeleccion}
                disabled={bloqueado}
              />

              <FormularioProgramacion
                detalle={gestion.detalle}
                formulario={gestion.formulario}
                errores={gestion.erroresFormulario}
                totalSeleccionados={gestion.totalSeleccionados}
                onChange={gestion.actualizarCampo}
                onAnalizar={gestion.analizar}
                analizando={gestion.analizando}
                disabled={bloqueado || Boolean(gestion.error)}
                ubicaciones={ubicaciones}
                cargandoUbicaciones={gestion.cargandoUbicaciones}
                errorUbicaciones={gestion.errorUbicaciones}
                actualizarUbicaciones={gestion.actualizarUbicaciones}
              />
            </div>
          ) : (
            <ProgramacionesNecesidad
              programaciones={detalle.programaciones}
              departamentos={detalle.departamentos}
            />
          )}
        </>
      ) : null}

      {analisis && (
        <RevisionInscripcionModal
          analisis={analisis}
          confirmando={gestion.confirmando}
          error={errorOperacion}
          onConfirmar={gestion.confirmar}
          onClose={gestion.cerrarAnalisis}
        />
      )}

      {resultado && (
        <ResultadoInscripcionModal
          resultado={resultado}
          onClose={gestion.cerrarResultado}
        />
      )}
    </main>
  );
};

export const GestionInscripcionNecesidadPage = () => {
  const { necesidadId } = useParams();

  return (
    <GestionInscripcionNecesidad key={necesidadId} necesidadId={necesidadId} />
  );
};
