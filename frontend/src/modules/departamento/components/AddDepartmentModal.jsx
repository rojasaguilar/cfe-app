import { useState } from "react";
import {
  X,
  UserRound,
  UserRoundCheck,
  CheckCircle2,
  Hash,
  Building2,
} from "lucide-react";

import { createDepartamento } from "../services/departamento.service";
import { EmpleadosList } from "../../empleados/components/EmpleadosList";
import { Modal } from "../../../components/Modal";

const PLAZA_PREFIX = "01CA";
const PLAZA_REGEX = /^01CA[0-9]{4}$/;

export const AddDepartmentModal = ({ isOpen, onClose, onSuccess }) => {
  const [nombre, setNombre] = useState("");
  const [responsableId, setResponsableId] = useState("");
  const [responsable, setResponsable] = useState(null);
  const [plazaDigits, setPlazaDigits] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  // Valores derivados
  const noPlaza = `${PLAZA_PREFIX}${plazaDigits}`;
  const isPlazaValid = PLAZA_REGEX.test(noPlaza);
  const isFormValid = Boolean(nombre.trim()) && isPlazaValid;

  if (!isOpen) return null;

  // Permitir únicamente cuatro dígitos
  const handlePlazaChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);

    setPlazaDigits(value);
  };

  const handleAssign = (empleado) => {
    if (isLoading) return;

    const empleadoId =
      empleado.empleadoId ?? empleado.empleadoid ?? empleado.id;

    if (!empleadoId) {
      setError("No se encontró el identificador del empleado.");
      return;
    }

    setResponsableId(empleadoId);
    setResponsable(empleado);
    setError(null);
  };

  const removeResponsable = () => {
    setResponsableId("");
    setResponsable(null);
  };

  const resetForm = () => {
    setNombre("");
    setPlazaDigits("");
    removeResponsable();
    setError(null);
  };

  const handleClose = () => {
    if (isLoading || notification) return;

    resetForm();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading || notification) return;

    setError(null);

    if (!nombre.trim()) {
      setError("El nombre del departamento es obligatorio.");
      return;
    }

    if (!PLAZA_REGEX.test(noPlaza)) {
      setError("El número de plaza debe tener el formato 01CA0000.");
      return;
    }

    const payload = {
      nombre: nombre.trim().toUpperCase(),
      noPlaza,
      ...(responsableId && { responsableId }),
    };

    try {
      setIsLoading(true);

      await createDepartamento(payload);

      setNotification({
        type: "success",
        title: "Departamento creado correctamente",
        content: responsableId
          ? `El departamento ${payload.nombre} se registró correctamente y se asignó su responsable.`
          : `El departamento ${payload.nombre} se registró correctamente. La plaza de jefe de departamento quedó vacante.`,
      });
    } catch (err) {
      setNotification({
        type: "error",
        title: "No fue posible crear el departamento",
        content:
          err.response?.data?.message ||
          err.message ||
          "Ocurrió un error inesperado. Inténtalo nuevamente.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleNotificationClose = () => {
    const isSuccess = notification?.type === "success";

    setNotification(null);

    if (isSuccess) {
      resetForm();
      onClose();
      onSuccess?.();
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative animate-in fade-in zoom-in duration-200">
          {/* HEADER */}
          <div className="flex items-center justify-between p-6 border-b shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                <Building2 size={24} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Nuevo departamento
                </h2>

                <p className="text-sm text-gray-500 mt-0.5">
                  Registra un departamento en el organigrama.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* FORMULARIO */}
          <form
            id="department-form"
            onSubmit={handleSubmit}
            className="flex flex-col flex-1 min-h-0"
          >
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* ERROR */}
              {error && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm"
                >
                  {error}
                </div>
              )}

              {/* INFORMACIÓN DEL DEPARTAMENTO */}
              <section className="space-y-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Información general
                </h3>

                <div>
                  <label
                    htmlFor="department-name"
                    className="block text-sm font-medium text-gray-700 mb-1.5"
                  >
                    Nombre del departamento
                    <span className="text-red-500 ml-1">*</span>
                  </label>

                  <input
                    id="department-name"
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value.toUpperCase())}
                    placeholder="Ej. Recursos Humanos"
                    className="w-full p-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all uppercase"
                    required
                    autoFocus
                    disabled={isLoading}
                  />
                </div>

                {/* NÚMERO DE PLAZA */}
                <div>
                  <label
                    htmlFor="plaza-number"
                    className="block text-sm font-medium text-gray-700 mb-1.5"
                  >
                    Número de plaza del jefe de departamento
                    <span className="text-red-500 ml-1">*</span>
                  </label>

                  <div
                    className={`flex items-center overflow-hidden rounded-lg border transition-all focus-within:ring-2 ${
                      isPlazaValid
                        ? "border-emerald-400 focus-within:ring-emerald-100"
                        : "border-gray-300 focus-within:border-blue-500 focus-within:ring-blue-100"
                    }`}
                  >
                    {/* PREFIJO FIJO */}
                    <div className="flex items-center gap-2 bg-gray-100 border-r border-gray-300 px-4 py-3 select-none">
                      <Hash size={16} className="text-gray-400" />

                      <span className="font-mono font-semibold text-gray-700 tracking-wider">
                        {PLAZA_PREFIX}
                      </span>
                    </div>

                    {/* CUATRO DÍGITOS */}
                    <input
                      id="plaza-number"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={plazaDigits}
                      onChange={handlePlazaChange}
                      placeholder="0000"
                      maxLength={4}
                      pattern="[0-9]{4}"
                      required
                      disabled={isLoading}
                      className="flex-1 min-w-0 px-4 py-3 font-mono text-lg tracking-[0.25em] font-semibold text-gray-800 outline-none disabled:bg-gray-50"
                    />

                    {isPlazaValid && (
                      <CheckCircle2
                        size={20}
                        className="text-emerald-500 mr-4 shrink-0"
                      />
                    )}

                    <span className="text-xs text-gray-400 mr-4">
                      {plazaDigits.length}/4
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 mt-2">
                    <p className="text-xs text-gray-500">
                      Ingresa los cuatro dígitos del número de plaza.
                    </p>

                    <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2 py-1 rounded-md">
                      Permanente confianza
                    </span>
                  </div>

                  {isPlazaValid && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
                      <CheckCircle2 size={16} />

                      <span>
                        Número de plaza:{" "}
                        <strong className="font-mono">{noPlaza}</strong>
                      </span>
                    </div>
                  )}
                </div>
              </section>

              {/* RESPONSABLE */}
              <section className="border-t border-gray-200 pt-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Responsable del departamento
                  </h3>

                  <span className="text-xs text-gray-500 bg-gray-100 rounded-full px-2.5 py-1">
                    Opcional
                  </span>
                </div>

                <p className="text-sm text-gray-500 mb-4">
                  Puedes asignar un responsable ahora o dejar la plaza vacante
                  para asignarlo posteriormente.
                </p>

                {/* RESPONSABLE SELECCIONADO */}
                {responsable ? (
                  <div className="flex items-center justify-between gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                        <UserRoundCheck size={22} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-blue-600 font-medium">
                          Responsable seleccionado
                        </p>

                        <p className="font-semibold text-gray-800 uppercase truncate">
                          {responsable.nombres} {responsable.apellidos}
                        </p>

                        <p className="text-xs text-gray-500">
                          {responsable.rpe
                            ? `RPE: ${responsable.rpe}`
                            : responsable.rtt
                              ? `RTT: ${responsable.rtt}`
                              : "Sin identificador"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={removeResponsable}
                      disabled={isLoading}
                      className="text-sm text-red-600 hover:text-red-800 font-medium shrink-0"
                    >
                      Quitar
                    </button>
                  </div>
                ) : (
                  <>
                    {/* AVISO DE PLAZA VACANTE */}
                    <div className="flex items-center gap-3 p-3 mb-4 rounded-lg bg-amber-50 border border-amber-200">
                      <div className="p-2 rounded-full bg-amber-100 text-amber-600">
                        <UserRound size={18} />
                      </div>

                      <div>
                        <p className="text-sm font-medium text-amber-800">
                          Plaza sin responsable asignado
                        </p>

                        <p className="text-xs text-amber-700 mt-0.5">
                          Si continúas, la plaza se registrará como vacante.
                        </p>
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-3">
                      <EmpleadosList onAssign={handleAssign} />
                    </div>
                  </>
                )}
              </section>
            </div>

            {/* FOOTER */}
            <div className="flex items-center justify-between gap-3 p-6 border-t shrink-0 bg-gray-50 rounded-b-xl">
              <div className="hidden sm:block text-xs text-gray-500">
                <span className="text-red-500">*</span> Campos obligatorios
              </div>

              <div className="flex justify-end gap-3 ml-auto">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isLoading}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={isLoading || !isFormValid || Boolean(notification)}
                  className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Guardando..." : "Crear departamento"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {notification && (
        <Modal
          type={notification.type}
          title={notification.title}
          content={notification.content}
          onClose={handleNotificationClose}
        />
      )}
    </>
  );
};
