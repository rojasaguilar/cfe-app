import { useState } from "react";

import {
  ClipboardCheck,
  Clock3,
  CheckCircle2,
  XCircle,
  GraduationCap,
  AlertTriangle,
} from "lucide-react";

import { useNecesidadAcciones } from "./../../hooks/useNecesidadAcciones.js";

import {
  getNombreCurso,
  getAccionesAdmin,
} from "./../../utils/necesidadDetalle.utils.js";

import { CursoDefinitivoModal } from "./CursoDefinitivoModal.jsx";
import { NecesidadParticipacion } from "./NecesidadParticipacion.jsx";

import { Modal } from "./../../../../components/Modal.jsx";
import { ConfirmModal } from "./../../../../components/ConfirmModal.jsx";

const CONFIRM_CONFIG = {
  APROBAR: {
    type: "success",
    title: "¿Aprobar necesidad?",
    confirmText: "Sí, aprobar",
  },
  RECHAZAR: {
    type: "danger",
    title: "¿Rechazar necesidad?",
    confirmText: "Sí, rechazar",
  },
  ABRIR_APORTES: {
    type: "success",
    title: "¿Publicar necesidad?",
    confirmText: "Abrir aportaciones",
  },
  CERRAR_APORTES: {
    type: "warning",
    title: "¿Cerrar aportaciones?",
    confirmText: "Cerrar aportaciones",
  },
};

export const NecesidadAcciones = ({ necesidad, onSuccess }) => {
  const [accion, setAccion] = useState(null);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [cursoDefinitivo, setCursoDefinitivo] = useState(null);
  const [motivoRechazo, setMotivoRechazo] = useState("");

  const { ejecutar, processing, notification, closeNotification } =
    useNecesidadAcciones({
      necesidadId: necesidad.necesidadid,
      onSuccess,
    });

  const accionesDisponibles = getAccionesAdmin(necesidad);

  const isBlocked =
    processing || Boolean(notification) || Boolean(accion) || selectorOpen;

  const isMotivoValid = motivoRechazo.trim().length >= 5;

  const handleOpen = (evento) => {
    if (isBlocked || !accionesDisponibles.includes(evento)) {
      return;
    }

    if (evento === "APROBAR") {
      setSelectorOpen(true);
      return;
    }

    setAccion(evento);
  };

  const handleSelectCurso = (curso) => {
    setCursoDefinitivo(curso);
    setSelectorOpen(false);
    setAccion("APROBAR");
  };

  const handleClose = () => {
    if (processing) return;

    setAccion(null);
  };

  const handleConfirm = async () => {
    if (processing || !accionesDisponibles.includes(accion)) {
      return;
    }

    let data = {};

    if (accion === "APROBAR") {
      if (!cursoDefinitivo?.cursoid) return;

      data = {
        cursoId: cursoDefinitivo.cursoid,
      };
    }

    if (accion === "RECHAZAR") {
      if (!isMotivoValid) return;

      data = {
        motivoRechazo: motivoRechazo.trim(),
      };
    }

    const success = await ejecutar(accion, data);

    setAccion(null);

    if (success) {
      setCursoDefinitivo(null);
      setMotivoRechazo("");
    }
  };

  const confirmDisabled =
    (accion === "APROBAR" && !cursoDefinitivo?.cursoid) ||
    (accion === "RECHAZAR" && !isMotivoValid);

  if (accionesDisponibles.length === 0 && !notification) {
    return null;
  }

  return (
    <>
      {necesidad.estado === "PENDIENTE" && (
        <>
          <section className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
            <div className="h-1 bg-amber-400" />

            <div className="flex flex-col gap-5 p-5 sm:p-6 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <ClipboardCheck size={25} />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-slate-900">
                      Revisión de la necesidad
                    </h2>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                      <Clock3 size={12} />
                      Pendiente de resolución
                    </span>
                  </div>

                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                    Analiza los empleados y cursos propuestos antes de emitir
                    una resolución. Para aprobar, deberás seleccionar el curso
                    definitivo.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row xl:shrink-0">
                <button
                  type="button"
                  disabled={isBlocked}
                  onClick={() => handleOpen("RECHAZAR")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle size={18} />
                  Rechazar necesidad
                </button>

                <button
                  type="button"
                  disabled={isBlocked}
                  onClick={() => handleOpen("APROBAR")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#006B45] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50"
                >
                  <CheckCircle2 size={18} />
                  Seleccionar y aprobar
                </button>
              </div>
            </div>

            <div className="border-t border-amber-100 bg-amber-50/50 px-6 py-3">
              <p className="text-xs leading-relaxed text-amber-800">
                La resolución será definitiva y quedará registrada junto con el
                responsable y la fecha de revisión.
              </p>
            </div>
          </section>

          <NecesidadParticipacion
            necesidad={necesidad}
            disabled={isBlocked}
            onAction={handleOpen}
          />
        </>
      )}

      {selectorOpen && (
        <CursoDefinitivoModal
          cursosSugeridos={necesidad.cursos ?? []}
          onSelect={handleSelectCurso}
          onClose={() => setSelectorOpen(false)}
        />
      )}

      {accion && !notification && (
        <ConfirmModal
          {...CONFIRM_CONFIG[accion]}
          cancelText="Cancelar"
          loading={processing}
          confirmDisabled={confirmDisabled}
          onConfirm={handleConfirm}
          onClose={handleClose}
          content={
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Necesidad de capacitación
                </p>

                <p className="mt-1 break-words font-semibold text-slate-900">
                  {necesidad.tema}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {necesidad.departamentoid?.nombre}
                </p>
              </div>

              {accion === "APROBAR" && (
                <>
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <GraduationCap
                      size={23}
                      className="shrink-0 text-emerald-700"
                    />

                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-emerald-700">
                        Curso definitivo
                      </p>

                      <p className="mt-1 font-semibold text-emerald-900">
                        {getNombreCurso(cursoDefinitivo)}
                      </p>

                      <p className="mt-1 text-xs text-emerald-700">
                        {cursoDefinitivo?.codigocurso}
                      </p>
                    </div>
                  </div>

                  <p>
                    La necesidad cambiará su estado a APROBADA y se registrará
                    el curso seleccionado.
                  </p>
                </>
              )}

              {accion === "RECHAZAR" && (
                <>
                  <div>
                    <label
                      htmlFor="motivo-rechazo"
                      className="mb-2 block text-sm font-semibold text-slate-800"
                    >
                      Motivo de rechazo
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <textarea
                      id="motivo-rechazo"
                      rows={5}
                      autoFocus
                      disabled={processing}
                      value={motivoRechazo}
                      onChange={(e) => setMotivoRechazo(e.target.value)}
                      placeholder="Describe las razones por las que no se aprueba esta necesidad..."
                      aria-describedby="motivo-help"
                      className="w-full resize-y rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                    />

                    <div
                      id="motivo-help"
                      className="mt-2 flex items-start justify-between gap-3 text-xs text-slate-500"
                    >
                      <span>Debes proporcionar al menos 5 caracteres.</span>

                      <span>{motivoRechazo.trim().length} caracteres</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl bg-red-50 p-3 text-red-700">
                    <AlertTriangle size={18} className="shrink-0" />

                    <p className="text-xs leading-relaxed">
                      La necesidad será rechazada y el motivo quedará disponible
                      para su consulta.
                    </p>
                  </div>
                </>
              )}

              {accion === "ABRIR_APORTES" && (
                <>
                  <p>
                    La necesidad será publicada para que otros departamentos
                    puedan proponer empleados y cursos relacionados.
                  </p>

                  <div className="space-y-2 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
                    <p>Visibilidad: Pública</p>
                    <p>Aportaciones: Habilitadas</p>
                    <p>Estado: Pendiente</p>
                  </div>
                </>
              )}

              {accion === "CERRAR_APORTES" && (
                <>
                  <p>
                    Los departamentos ya no podrán registrar nuevas aportaciones
                    a esta necesidad.
                  </p>

                  <p>
                    Las aportaciones existentes se conservarán para su revisión.
                  </p>
                </>
              )}

              {["APROBAR", "RECHAZAR"].includes(accion) &&
                necesidad.aceptaaportes && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                    Actualmente existen aportaciones habilitadas. La resolución
                    finalizará el proceso de participación departamental.
                  </div>
                )}
            </div>
          }
        />
      )}

      {notification && (
        <Modal
          type={notification.type}
          title={notification.title}
          content={
            <div className="whitespace-pre-line">{notification.content}</div>
          }
          onClose={closeNotification}
        />
      )}
    </>
  );
};
