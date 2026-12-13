import { useState, useMemo } from "react";
import {
  Users,
  Send,
  Save,
  X,
  AlertTriangle,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import { AporteNecesidadResumen } from "./AporteNecesidadResumen.jsx";
import { SelectorMultiplesEmpleados } from "../../../empleados/components/SelectorMultiplesEmpleados.jsx";
import { ConfirmModal } from "../../../../components/ConfirmModal.jsx";
import { Modal } from "../../../../components/Modal.jsx";

export const AporteNecesidadForm = ({
  necesidad,
  empleados,
  mode,
  saving,
  onSubmit,
  onCancel,
  onSuccess,
}) => {
  const isEdit = mode === "edit";

  const [initialSeleccion] = useState(
    () =>
      new Set(
        necesidad.miaporte?.empleados.map((empleado) => empleado.empleadoid) ??
          [],
      ),
  );

  const [seleccion, setSeleccion] = useState(() => new Set(initialSeleccion));

  const [confirmAction, setConfirmAction] = useState(null);
  const [notification, setNotification] = useState(null);

  const empleadosDisponibles = useMemo(
    () => new Set(empleados.map((empleado) => empleado.empleadoid)),
    [empleados],
  );

  const empleadosNoDisponibles = useMemo(
    () => [...seleccion].filter((id) => !empleadosDisponibles.has(id)),
    [seleccion, empleadosDisponibles],
  );

  const hasChanges =
    seleccion.size !== initialSeleccion.size ||
    [...seleccion].some((id) => !initialSeleccion.has(id));

  const canSubmit =
    seleccion.size > 0 &&
    empleadosNoDisponibles.length === 0 &&
    (!isEdit || hasChanges) &&
    !saving;

  const toggleEmpleado = (empleadoId) => {
    if (saving) return;

    setSeleccion((prev) => {
      const next = new Set(prev);

      if (next.has(empleadoId)) {
        next.delete(empleadoId);
      } else {
        next.add(empleadoId);
      }

      return next;
    });
  };

  const limpiarNoDisponibles = () => {
    setSeleccion(
      (prev) => new Set([...prev].filter((id) => empleadosDisponibles.has(id))),
    );
  };

  const handleCancel = () => {
    if (saving) return;

    if (hasChanges) {
      setConfirmAction("cancel");
      return;
    }

    onCancel();
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;

    const payload = {
      empleados: Array.from(seleccion, (empleadoId) => ({
        empleadoId,
      })),
    };

    try {
      await onSubmit(payload);

      setConfirmAction(null);

      setNotification({
        type: "success",
        title: isEdit ? "Aportación actualizada" : "Aportación registrada",
        content: isEdit
          ? "Los empleados de tu aportación se actualizaron correctamente."
          : "Tu departamento se ha incorporado correctamente a esta necesidad de capacitación.",
      });
    } catch (error) {
      setConfirmAction(null);

      setNotification({
        type: "error",
        title: "No fue posible guardar",
        content:
          error.issues?.[0]?.message ||
          error.message ||
          "Ocurrió un error inesperado",
      });
    }
  };

  const handleCloseNotification = () => {
    const success = notification?.type === "success";

    setNotification(null);

    if (success) {
      onSuccess();
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="border-b border-slate-100 p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-[#006B45]">
                <Users size={23} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Selección de empleados
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Selecciona al personal de tu departamento que requiere esta
                  capacitación.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                {empleados.length} empleados disponibles
              </span>

              <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                {seleccion.size} seleccionados
              </span>
            </div>
          </div>

          <div className="space-y-4 p-6">
            {empleadosNoDisponibles.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    size={20}
                    className="shrink-0 text-amber-600"
                  />

                  <div>
                    <p className="text-sm font-semibold text-amber-900">
                      Empleados no disponibles
                    </p>

                    <p className="mt-1 text-sm text-amber-800">
                      {empleadosNoDisponibles.length} empleados de la aportación
                      anterior ya no aparecen en el catálogo disponible.
                    </p>

                    <button
                      type="button"
                      onClick={limpiarNoDisponibles}
                      disabled={saving}
                      className="mt-3 text-sm font-semibold text-amber-900 underline disabled:opacity-50"
                    >
                      Retirar empleados no disponibles
                    </button>
                  </div>
                </div>
              </div>
            )}

            {empleados.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 py-16 text-center">
                <Users size={32} className="mx-auto mb-3 text-slate-300" />

                <p className="font-medium text-slate-600">
                  No hay empleados disponibles
                </p>
              </div>
            ) : (
              <fieldset disabled={saving} className="min-w-0">
                <SelectorMultiplesEmpleados
                  empleados={empleados}
                  seleccion={seleccion}
                  toggleEmpleado={toggleEmpleado}
                />
              </fieldset>
            )}
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-100 bg-slate-50/70 p-6">
            {isEdit && !hasChanges && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <CheckCircle2 size={17} />
                No has realizado cambios en tu aportación.
              </div>
            )}

            {seleccion.size === 0 && (
              <div className="flex items-center gap-2 text-sm text-amber-700">
                <AlertTriangle size={17} />
                Debes seleccionar al menos un empleado.
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={17} />
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => setConfirmAction("submit")}
                disabled={!canSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#006B45] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#005438] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : isEdit ? (
                  <Save size={18} />
                ) : (
                  <Send size={18} />
                )}

                {saving
                  ? "Guardando..."
                  : isEdit
                    ? "Guardar cambios"
                    : "Enviar aportación"}
              </button>
            </div>
          </div>
        </section>

        <AporteNecesidadResumen
          empleados={empleados}
          seleccion={seleccion}
          initialSeleccion={initialSeleccion}
          mode={mode}
        />
      </div>

      {confirmAction === "submit" && (
        <ConfirmModal
          type="success"
          title={isEdit ? "Confirmar modificación" : "Confirmar aportación"}
          confirmText={isEdit ? "Guardar cambios" : "Enviar aportación"}
          cancelText="Volver"
          loading={saving}
          confirmDisabled={!canSubmit}
          onConfirm={handleSubmit}
          onClose={() => {
            if (!saving) {
              setConfirmAction(null);
            }
          }}
          content={
            <div className="space-y-3 text-sm text-slate-600">
              <p>
                {isEdit
                  ? "Se actualizará la selección de empleados de tu aportación."
                  : "Tu departamento se incorporará a esta necesidad de capacitación."}
              </p>

              <div className="rounded-xl bg-emerald-50 p-4 text-center">
                <p className="text-3xl font-bold text-[#006B45]">
                  {seleccion.size}
                </p>

                <p className="mt-1 text-sm text-emerald-800">
                  Empleados propuestos
                </p>
              </div>

              <p>
                Podrás modificar tu aportación mientras el administrador
                mantenga abierta la participación.
              </p>
            </div>
          }
        />
      )}

      {confirmAction === "cancel" && (
        <ConfirmModal
          type="warning"
          title="Descartar cambios"
          confirmText="Descartar"
          cancelText="Continuar editando"
          onConfirm={onCancel}
          onClose={() => setConfirmAction(null)}
          content={
            <p className="text-sm text-slate-600">
              Los cambios que realizaste no se han guardado. ¿Deseas salir de
              todas formas?
            </p>
          }
        />
      )}

      {notification && (
        <Modal
          type={notification.type}
          title={notification.title}
          content={notification.content}
          onClose={handleCloseNotification}
        />
      )}
    </>
  );
};
