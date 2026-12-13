import { useState, useRef } from "react";
import { FileText } from "lucide-react";

import { createNecesidadSchema } from "./../../dtos/create.necesidad.dto.js";

import { NecesidadEmpleadosSelector } from "./NecesidadEmpleadosSelector.jsx";
import { NecesidadCursosSelector } from "./NecesidadCursosSelector.jsx";
import { NecesidadFormResumen } from "./NecesidadFormResumen.jsx";

import { Modal } from "./../../../../components/Modal.jsx";
import { ConfirmModal } from "./../../../../components/ConfirmModal.jsx";

const toggleSelection = (previous, id) => {
  const next = new Set(previous);

  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }

  return next;
};

const getValidationErrors = (issues) => {
  return issues.reduce((errors, issue) => {
    const field = issue.path[0] ?? "general";

    if (!errors[field]) {
      errors[field] = issue.message;
    }

    return errors;
  }, {});
};

export const NecesidadForm = ({
  empleados = [],
  cursos = [],
  initialValues = {},
  mode = "create",
  onSubmit,
  onSuccess,
  onCancel,
}) => {
  const [tema, setTema] = useState(initialValues.tema ?? "");

  const [empleadosSeleccionados, setEmpleadosSeleccionados] = useState(
    () =>
      new Set(
        (initialValues.empleados ?? []).map((empleado) => empleado.empleadoId),
      ),
  );

  const [cursosSeleccionados, setCursosSeleccionados] = useState(
    () => new Set((initialValues.cursos ?? []).map((curso) => curso.cursoId)),
  );

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [notification, setNotification] = useState(null);

  const submittingRef = useRef(false);

  const clearError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;

      const next = { ...prev };
      delete next[field];

      return next;
    });
  };

  const handleToggleEmpleado = (empleadoId) => {
    setEmpleadosSeleccionados((prev) => toggleSelection(prev, empleadoId));

    clearError("empleados");
  };

  const handleToggleCurso = (cursoId) => {
    setCursosSeleccionados((prev) => toggleSelection(prev, cursoId));

    clearError("cursos");
  };

  const buildPayload = (borrador) => ({
    tema: tema.trim(),

    empleados: Array.from(empleadosSeleccionados, (empleadoId) => ({
      empleadoId,
    })),

    ...(cursosSeleccionados.size > 0 && {
      cursos: Array.from(cursosSeleccionados, (cursoId) => ({ cursoId })),
    }),

    borrador,
  });

  const validateForm = (borrador) => {
    const result = createNecesidadSchema.safeParse(buildPayload(borrador));

    if (!result.success) {
      const validationErrors = getValidationErrors(result.error.issues);

      setErrors(validationErrors);

      const firstField = result.error.issues[0]?.path[0];

      requestAnimationFrame(() => {
        const element = document.getElementById(`necesidad-${firstField}`);

        element?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        element?.querySelector("input, textarea, button")?.focus({
          preventScroll: true,
        });
      });

      return null;
    }

    setErrors({});

    return result.data;
  };

  const submitForm = async (payload) => {
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSaving(true);

    try {
      const response = await onSubmit(payload);

      setConfirmation(null);

      setNotification({
        type: "success",
        title: payload.borrador ? "Borrador guardado" : "Solicitud enviada",
        content: payload.borrador
          ? "La necesidad se guardó correctamente. Podrás continuar editándola más adelante."
          : "La necesidad fue enviada correctamente al área de Capacitación para su revisión.",
        response,
      });
    } catch (err) {
      setConfirmation(null);

      if (Array.isArray(err.issues)) {
        setErrors(getValidationErrors(err.issues));
      }

      setNotification({
        type: "error",
        title: "No se pudo guardar la necesidad",
        content: Array.isArray(err.issues)
          ? err.issues.map((issue) => issue.message).join("\n")
          : err.message || "Ocurrió un error inesperado.",
      });
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  };

  const handleSaveDraft = () => {
    const payload = validateForm(true);

    if (!payload) return;

    submitForm(payload);
  };

  const handleSend = () => {
    const payload = validateForm(false);

    if (!payload) return;

    setConfirmation({
      action: "send",
      payload,
    });
  };

  const hasChanges = () => {
    const initialEmpleados = new Set(
      (initialValues.empleados ?? []).map((empleado) => empleado.empleadoId),
    );

    const initialCursos = new Set(
      (initialValues.cursos ?? []).map((curso) => curso.cursoId),
    );

    const sameSelection = (a, b) =>
      a.size === b.size && [...a].every((id) => b.has(id));

    return (
      tema.trim() !== (initialValues.tema ?? "").trim() ||
      !sameSelection(empleadosSeleccionados, initialEmpleados) ||
      !sameSelection(cursosSeleccionados, initialCursos)
    );
  };

  const handleCancel = () => {
    if (saving) return;

    if (!hasChanges()) {
      onCancel?.();
      return;
    }

    setConfirmation({
      action: "cancel",
    });
  };

  const handleConfirm = () => {
    if (confirmation?.action === "cancel") {
      setConfirmation(null);
      onCancel?.();
      return;
    }

    if (confirmation?.action === "send") {
      submitForm(confirmation.payload);
    }
  };

  const handleCloseNotification = () => {
    const current = notification;

    setNotification(null);

    if (current?.type === "success") {
      onSuccess?.(current.response);
    }
  };

  return (
    <>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"
      >
        <fieldset
          disabled={saving}
          className="min-w-0 space-y-6 disabled:opacity-70"
        >
          <section
            id="necesidad-tema"
            className={`rounded-2xl border bg-white p-5 shadow-sm sm:p-6 ${
              errors.tema ? "border-red-300" : "border-slate-200"
            }`}
          >
            <div className="mb-6 flex items-start gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-[#006B45]">
                <FileText size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Información general
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Describe el tema o área de conocimiento que requiere
                  capacitación.
                </p>
              </div>
            </div>

            <label
              htmlFor="tema"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Tema de la necesidad
              <span className="ml-1 text-red-500">*</span>
            </label>

            <textarea
              id="tema"
              value={tema}
              rows={4}
              aria-invalid={Boolean(errors.tema)}
              aria-describedby={errors.tema ? "tema-error" : "tema-help"}
              onChange={(e) => {
                setTema(e.target.value);
                clearError("tema");
              }}
              placeholder="Ej. Capacitación en el uso avanzado de Excel para la elaboración de reportes administrativos..."
              className={`w-full resize-y rounded-xl border bg-slate-50 p-4 text-sm leading-relaxed outline-none transition focus:bg-white focus:ring-2 ${
                errors.tema
                  ? "border-red-300 focus:ring-red-100"
                  : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-100"
              }`}
            />

            <div className="mt-2 flex items-start justify-between gap-3">
              {errors.tema ? (
                <p
                  id="tema-error"
                  role="alert"
                  className="text-xs font-medium text-red-600"
                >
                  {errors.tema}
                </p>
              ) : (
                <p id="tema-help" className="text-xs text-slate-500">
                  Utiliza un tema claro y específico.
                </p>
              )}

              <span className="shrink-0 text-xs text-slate-400">
                {tema.length} caracteres
              </span>
            </div>
          </section>

          <div id="necesidad-empleados">
            <NecesidadEmpleadosSelector
              empleados={empleados}
              seleccion={empleadosSeleccionados}
              toggleEmpleado={handleToggleEmpleado}
              error={errors.empleados}
            />
          </div>

          <div id="necesidad-cursos">
            <NecesidadCursosSelector
              cursos={cursos}
              seleccion={cursosSeleccionados}
              toggleCurso={handleToggleCurso}
              error={errors.cursos}
            />
          </div>

          {errors.general && (
            <p role="alert" className="text-sm text-red-600">
              {errors.general}
            </p>
          )}
        </fieldset>

        <NecesidadFormResumen
          tema={tema}
          totalEmpleados={empleadosSeleccionados.size}
          totalCursos={cursosSeleccionados.size}
          saving={saving}
          mode={mode}
          onSaveDraft={handleSaveDraft}
          onSend={handleSend}
          onCancel={handleCancel}
        />
      </form>

      {confirmation && (
        <ConfirmModal
          type={confirmation.action === "cancel" ? "warning" : "success"}
          title={
            confirmation.action === "cancel"
              ? "¿Descartar los cambios?"
              : "¿Enviar necesidad de capacitación?"
          }
          content={
            confirmation.action === "cancel" ? (
              <p>
                Los cambios que realizaste no se han guardado. Si continúas,
                perderás la información capturada.
              </p>
            ) : (
              <div className="space-y-3">
                <p>
                  La solicitud será enviada al área de Capacitación para su
                  revisión.
                </p>

                <div className="space-y-1 rounded-xl bg-slate-50 p-3">
                  <p className="break-words font-semibold text-slate-800">
                    {tema}
                  </p>

                  <p>
                    Empleados propuestos:{" "}
                    <strong>{empleadosSeleccionados.size}</strong>
                  </p>

                  <p>
                    Cursos sugeridos:{" "}
                    <strong>{cursosSeleccionados.size}</strong>
                  </p>
                </div>

                <p className="text-xs text-amber-700">
                  No podrás editar la necesidad mientras esté pendiente de
                  revisión.
                </p>
              </div>
            )
          }
          confirmText={
            confirmation.action === "cancel"
              ? "Descartar cambios"
              : "Enviar solicitud"
          }
          cancelText="Volver al formulario"
          loading={saving}
          onConfirm={handleConfirm}
          onClose={() => {
            if (!saving) setConfirmation(null);
          }}
        />
      )}

      {notification && (
        <Modal
          type={notification.type}
          title={notification.title}
          content={
            <div className="whitespace-pre-line">{notification.content}</div>
          }
          onClose={handleCloseNotification}
        />
      )}
    </>
  );
};
