import { useState } from "react";
import { X, UserRound, UserRoundCheck } from "lucide-react";
import { createDepartamento } from "../services/departamento.service";
import { EmpleadosList } from "../../empleados/components/EmpleadosList";

export const AddDepartmentModal = ({ isOpen, onClose, onSuccess }) => {
  const [nombre, setNombre] = useState("");
  const [responsableId, setResponsableId] = useState("");
  const [responsable, setResponsable] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  // Recibir empleado seleccionado desde EmpleadosList
  const handleAssign = async (empleado) => {
    const empleadoId =
      empleado.empleadoId ??
      empleado.empleadoid ??
      empleado.id;

    if (!empleadoId) {
      throw new Error("No se encontró el identificador del empleado.");
    }

    setResponsableId(empleadoId);
    setResponsable(empleado);
    setError(null);
  };

  // Limpiar formulario
  const resetForm = () => {
    setNombre("");
    setResponsableId("");
    setResponsable(null);
    setError(null);
  };

  const handleClose = () => {
    if (isLoading) return;

    resetForm();
    onClose();
  };

  // Crear departamento
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError(null);

    if (!nombre.trim()) {
      setError("El nombre del departamento es obligatorio.");
      return;
    }

    if (!responsableId) {
      setError("Debes seleccionar un responsable.");
      return;
    }

    try {
      setIsLoading(true);

      await createDepartamento({
        nombre: nombre.trim(),
        responsableId,
      });

      resetForm();

      onSuccess?.();
      onClose();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "No fue posible crear el departamento."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">

      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative animate-in fade-in zoom-in duration-200">

        {/* HEADER */}
        <div className="flex items-center justify-between p-6 border-b shrink-0">
          <h2 className="text-xl font-bold text-gray-800">
            Nuevo Departamento
          </h2>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* CONTENIDO */}
        <form
          id="department-form"
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="p-6 overflow-y-auto flex-1">

            {/* ERROR */}
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
                {error}
              </div>
            )}

            {/* NOMBRE */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Nombre del Departamento
              </label>

              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Recursos Humanos"
                className="w-full p-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all uppercase"
                required
                autoFocus
                disabled={isLoading}
              />
            </div>

            {/* RESPONSABLE */}
            <div className="mb-6">

              <label className="block text-sm font-medium text-gray-700 mb-3">
                Seleccionar responsable
              </label>

              {/* RESPONSABLE SELECCIONADO */}
              {responsable && (
                <div className="flex items-center justify-between gap-3 p-4 mb-4 bg-blue-50 border border-blue-200 rounded-lg">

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
                    onClick={() => {
                      setResponsable(null);
                      setResponsableId("");
                    }}
                    disabled={isLoading}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium shrink-0"
                  >
                    Cambiar
                  </button>
                </div>
              )}

              {/* LISTADO */}
              {!responsable && (
                <div className="border border-gray-200 rounded-lg p-3">
                  <EmpleadosList
                    onAssign={handleAssign}
                  />
                </div>
              )}

            </div>
          </div>

          {/* FOOTER */}
          <div className="flex justify-end gap-3 p-6 border-t shrink-0 bg-gray-50 rounded-b-xl">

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
              disabled={isLoading || !responsableId || !nombre.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
            >
              {isLoading ? "Guardando..." : "Guardar"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
};