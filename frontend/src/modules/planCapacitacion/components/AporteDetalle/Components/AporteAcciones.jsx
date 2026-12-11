import { useState } from "react";
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Clock3,
  AlertTriangle,
} from "lucide-react";

import {
  aprobarAporte,
  rechazarAporte,
} from "./../../../plan.service.js";

import { Modal } from "../../../../../components/Modal.jsx";
import { ConfirmModal } from "../../../../../components/ConfirmModal.jsx";

const MAX_MOTIVO_LENGTH = 1000;

export const AporteAcciones = ({
  planId,
  aporteId,
  departamento,
  estado,
  onSuccess,
}) => {
  // Estados
  const [accion, setAccion] = useState(null);
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [processing, setProcessing] = useState(false);
  const [notification, setNotification] = useState(null);

  // Valores derivados
  const isBlocked =
    processing || Boolean(notification) || Boolean(accion);

  const isMotivoValid =
    motivoRechazo.trim().length > 0 &&
    motivoRechazo.trim().length <= MAX_MOTIVO_LENGTH;

  // ==========================================
  // ABRIR MODAL
  // ==========================================

  const handleOpen = (tipoAccion) => {
    if (isBlocked || estado !== "ENVIADA") return;

    setAccion(tipoAccion);
  };

  // ==========================================
  // CERRAR MODAL DE CONFIRMACIÓN
  // ==========================================

  const handleClose = () => {
    if (processing) return;

    setAccion(null);
    setMotivoRechazo("");
  };

  // ==========================================
  // PROCESAR RESOLUCIÓN
  // ==========================================

  const handleConfirm = async () => {
    if (
      processing ||
      !accion ||
      estado !== "ENVIADA"
    ) {
      return;
    }

    const isRechazo = accion === "rechazar";

    if (isRechazo && !isMotivoValid) return;

    try {
      setProcessing(true);

      if (isRechazo) {
        await rechazarAporte(planId, aporteId, {
          motivoRechazo: motivoRechazo.trim(),
        });
      } else {
        await aprobarAporte(planId, aporteId);
      }

      setAccion(null);
      setMotivoRechazo("");

      setNotification({
        type: "success",
        title: isRechazo
          ? "Aportación rechazada"
          : "Aportación aprobada",

        content: `La aportación del departamento ${
          departamento.nombre
        } ha sido ${
          isRechazo ? "rechazada" : "aprobada"
        } correctamente.`,
      });
    } catch (error) {
      const errorMessage = Array.isArray(error.issues)
        ? error.issues
            .map((issue) => issue.message)
            .join("\n")
        : error.message ||
          "Ocurrió un error al procesar la solicitud.";

      setAccion(null);

      setNotification({
        type: "error",
        title: isRechazo
          ? "No se pudo rechazar la aportación"
          : "No se pudo aprobar la aportación",

        content: errorMessage,
      });

      // No limpiamos motivoRechazo.
      // El usuario podrá reintentar sin escribirlo nuevamente.
    } finally {
      setProcessing(false);
    }
  };

  // ==========================================
  // CERRAR NOTIFICACIÓN
  // ==========================================

  const handleNotificationClose = () => {
    const isSuccess = notification?.type === "success";

    setNotification(null);

    if (isSuccess) {
      onSuccess?.();
    }
  };

  if (estado !== "ENVIADA" && !notification) {
    return null;
  }

  return (
    <>
      {/* SECCIÓN DE ACCIONES ADMINISTRATIVAS */}

      {estado === "ENVIADA" && (
        <section className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
          <div className="h-1 bg-amber-400" />

          <div className="flex flex-col gap-5 p-5 sm:p-6 xl:flex-row xl:items-center xl:justify-between">

            {/* INFORMACIÓN */}

            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <ClipboardCheck size={25} />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900">
                    Revisión de la aportación
                  </h2>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                    <Clock3 size={12} />
                    Pendiente de revisión
                  </span>
                </div>

                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
                  Revisa los cursos y empleados propuestos por el
                  departamento antes de emitir una resolución sobre
                  esta aportación.
                </p>
              </div>
            </div>

            {/* BOTONES */}

            <div className="flex flex-col gap-3 sm:flex-row xl:shrink-0">
              <button
                type="button"
                onClick={() => handleOpen("rechazar")}
                disabled={isBlocked}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle size={18} />
                Rechazar aportación
              </button>

              <button
                type="button"
                onClick={() => handleOpen("aprobar")}
                disabled={isBlocked}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#006B45] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 size={18} />
                Aprobar aportación
              </button>
            </div>
          </div>

          <div className="border-t border-amber-100 bg-amber-50/50 px-5 py-3 sm:px-6">
            <p className="text-xs leading-relaxed text-amber-800">
              La resolución quedará registrada junto con la fecha
              de revisión de la aportación.
            </p>
          </div>
        </section>
      )}

      {/* ==========================================
          MODAL DE APROBACIÓN
          ========================================== */}

      {accion === "aprobar" && (
        <ConfirmModal
          type="success"
          title="¿Aprobar aportación?"
          confirmText="Sí, aprobar"
          cancelText="Cancelar"
          loading={processing}
          onConfirm={handleConfirm}
          onClose={handleClose}
          content={
            <div className="space-y-4">
              <p>
                Estás a punto de aprobar la aportación al plan de
                capacitación presentada por el siguiente
                departamento:
              </p>

              <DepartamentoPreview
                nombre={departamento.nombre}
              />

              <p>
                Al confirmar, la aportación cambiará su estado a{" "}
                <span className="font-semibold text-emerald-700">
                  APROBADA
                </span>{" "}
                y se registrará la fecha de revisión.
              </p>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                Esta acción no podrá revertirse desde esta
                pantalla.
              </div>
            </div>
          }
        />
      )}

      {/* ==========================================
          MODAL DE RECHAZO
          ========================================== */}

      {accion === "rechazar" && (
        <ConfirmModal
          type="danger"
          title="¿Rechazar aportación?"
          confirmText="Sí, rechazar"
          cancelText="Cancelar"
          loading={processing}
          confirmDisabled={!isMotivoValid}
          onConfirm={handleConfirm}
          onClose={handleClose}
          content={
            <div className="space-y-4">
              <p>
                Estás a punto de rechazar la aportación al plan de
                capacitación presentada por el siguiente
                departamento:
              </p>

              <DepartamentoPreview
                nombre={departamento.nombre}
              />

              {/* MOTIVO DE RECHAZO */}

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
                  value={motivoRechazo}
                  onChange={(e) =>
                    setMotivoRechazo(e.target.value)
                  }
                  placeholder="Describe las razones por las que se rechaza esta aportación..."
                  rows={5}
                  maxLength={MAX_MOTIVO_LENGTH}
                  disabled={processing}
                  autoFocus
                  required
                  aria-describedby="motivo-rechazo-help"
                  className="w-full resize-y rounded-xl border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                />

                <div className="mt-1.5 flex items-start justify-between gap-3">
                  <span
                    id="motivo-rechazo-help"
                    className="text-xs text-slate-500"
                  >
                    El motivo será visible para el jefe del
                    departamento.
                  </span>

                  <span
                    className={`shrink-0 text-xs tabular-nums ${
                      motivoRechazo.length >= MAX_MOTIVO_LENGTH
                        ? "font-semibold text-red-600"
                        : "text-slate-400"
                    }`}
                  >
                    {motivoRechazo.length}/{MAX_MOTIVO_LENGTH}
                  </span>
                </div>
              </div>

              {/* ADVERTENCIA */}

              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3">
                <AlertTriangle
                  size={18}
                  className="mt-0.5 shrink-0 text-red-500"
                />

                <div>
                  <p className="text-sm font-semibold text-red-800">
                    La aportación será rechazada
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-red-700">
                    Se registrará el motivo y la fecha de revisión.
                    Los cursos y empleados propuestos se
                    conservarán para futuras consultas.
                  </p>
                </div>
              </div>
            </div>
          }
        />
      )}

      {/* ==========================================
          MODAL GLOBAL DE RESULTADO
          ========================================== */}

      {notification && (
        <Modal
          type={notification.type}
          title={notification.title}
          content={
            <div className="whitespace-pre-line">
              {notification.content}
            </div>
          }
          onClose={handleNotificationClose}
        />
      )}
    </>
  );
};

// ==========================================
// COMPONENTE AUXILIAR
// ==========================================

const DepartamentoPreview = ({ nombre }) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
    <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
      Departamento
    </span>

    <p className="mt-1 font-semibold text-slate-900">
      {nombre}
    </p>
  </div>
);