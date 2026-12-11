import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { ClipboardList, ArrowLeft, LoaderCircle } from "lucide-react";

import AportePanel from "./AportePanel";
import SelectorEmpleadosModal from "./SelectorEmpleadosModal";

import { Modal } from "../../../components/Modal.jsx";

export const AporteBuilder = ({
  planId,
  ofertas,
  empleados,
  renderOfertas,
  onSubmit,
  onCancel,
  onSuccess,
  initialAportacion = [],
  mode = "create",
}) => {
  const navigate = useNavigate();

  const [aportacion, setAportacion] = useState(() =>
    initialAportacion.map((item) => ({
      ofertaId: item.ofertaId,
      empleados: [...item.empleados],
    })),
  );

  const isEditing = mode === "edit";

  const [ofertaSeleccionada, setOfertaSeleccionada] = useState(null);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [modal, setModal] = useState(null);

  // Obtener empleados propuestos para una oferta
  const getEmpleadosPropuestos = (ofertaId) => {
    return (
      aportacion.find((item) => item.ofertaId === ofertaId)?.empleados ?? []
    );
  };

  // Abrir selector de empleados
  const handleSeleccionarOferta = (oferta) => {
    setOfertaSeleccionada(oferta);
  };

  // Guardar empleados seleccionados
  const handleConfirmarEmpleados = (empleadosId) => {
    const ofertaId = ofertaSeleccionada.ofertaid;

    setAportacion((prev) => {
      const nuevasOfertas = prev.filter((item) => item.ofertaId !== ofertaId);

      if (empleadosId.length === 0) {
        return nuevasOfertas;
      }

      return [
        ...nuevasOfertas,
        {
          ofertaId,
          empleados: [...new Set(empleadosId)],
        },
      ];
    });

    setOfertaSeleccionada(null);
  };

  // Eliminar una oferta completa
  const handleEliminarOferta = (ofertaId) => {
    setAportacion((prev) => prev.filter((item) => item.ofertaId !== ofertaId));
  };

  // Eliminar un empleado de una oferta
  const handleEliminarEmpleado = (ofertaId, empleadoId) => {
    setAportacion((prev) =>
      prev
        .map((item) =>
          item.ofertaId === ofertaId
            ? {
                ...item,
                empleados: item.empleados.filter((id) => id !== empleadoId),
              }
            : item,
        )
        .filter((item) => item.empleados.length > 0),
    );
  };

  // Cerrar modal de retroalimentación
  const handleCloseModal = () => {
    const redirect = modal?.type === "success";

    setModal(null);

    if (redirect) {
      navigate("/", { replace: true });
    }
  };

  // Enviar al backend
  const handleSubmit = async (enviar) => {
    if (saving || success) return;

    if (enviar && aportacion.length === 0) {
      setModal({
        type: "warning",
        title: "Aportación incompleta",
        content:
          "Debes proponer al menos una oferta de capacitación antes de enviar tu aportación.",
      });

      return;
    }

    try {
      setSaving(true);
      setModal(null);

      const payload = {
        enviar,
        ofertas: aportacion,
      };

      await onSubmit(planId, payload);

      setSuccess(true);

      setModal({
        type: "success",
        title: enviar
          ? "Aportación enviada correctamente"
          : "Borrador guardado correctamente",

        content: enviar
          ? "La aportación de tu departamento se ha enviado correctamente y quedará pendiente de revisión por el área de capacitación."
          : "Tu aportación se ha registrado correctamente como borrador.",
      });
    } catch (err) {
      setModal({
        type: "error",
        title: "No se pudo guardar la aportación",
        content:
          err?.response?.data?.message ||
          err?.message ||
          "Ocurrió un error inesperado. Intenta nuevamente.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Encabezado */}
      <header className="flex items-start gap-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving || success}
          className="rounded-xl border border-slate-200
                     bg-white p-3 text-slate-500
                     transition hover:bg-slate-50
                     disabled:opacity-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <div className="mb-1 flex items-center gap-2 text-emerald-700">
            <ClipboardList size={17} />

            <span className="text-xs font-semibold uppercase tracking-wider">
              Plan de capacitación
            </span>
          </div>

          <h1 className="text-xl font-semibold text-slate-900">
            {isEditing ? "Editar aportación" : "Nueva aportación"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Selecciona las ofertas de capacitación y propón a los empleados de
            tu departamento.
          </p>
        </div>
      </header>

      {/* Área de trabajo */}
      <fieldset disabled={saving || success} className="min-w-0">
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
          {/* Catálogo de capacitación */}
          <main className="min-w-0">
            {renderOfertas({
              onSeleccionarOferta: handleSeleccionarOferta,
              getEmpleadosPropuestos,
            })}
          </main>

          {/* Panel de aportación */}
          <aside className="xl:sticky xl:top-6">
            <AportePanel
              aportacion={aportacion}
              ofertas={ofertas}
              empleados={empleados}
              saving={saving}
              success={success}
              onEditarOferta={handleSeleccionarOferta}
              onEliminarOferta={handleEliminarOferta}
              onEliminarEmpleado={handleEliminarEmpleado}
              onGuardar={() => handleSubmit(false)}
              onEnviar={() => handleSubmit(true)}
            />
          </aside>
        </div>
      </fieldset>

      {/* Modal de selección de empleados */}
      {ofertaSeleccionada && (
        <SelectorEmpleadosModal
          key={ofertaSeleccionada.ofertaid}
          oferta={ofertaSeleccionada}
          empleados={empleados}
          seleccionados={getEmpleadosPropuestos(ofertaSeleccionada.ofertaid)}
          onConfirmar={handleConfirmarEmpleados}
          onClose={() => setOfertaSeleccionada(null)}
        />
      )}

      {/* Indicador de procesamiento */}
      {saving && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex items-center
                     justify-center bg-slate-950/40
                     backdrop-blur-sm p-4"
        >
          <div
            className="w-full max-w-sm rounded-2xl
                          bg-white p-8 text-center shadow-xl"
          >
            <div
              className="mx-auto flex h-16 w-16
                            items-center justify-center
                            rounded-2xl bg-emerald-50"
            >
              <LoaderCircle size={32} className="animate-spin text-[#006B45]" />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-slate-800">
              Procesando aportación
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Estamos registrando las propuestas de capacitación de tu
              departamento.
            </p>

            <p className="mt-4 text-xs font-medium text-slate-400">
              Por favor, espera un momento.
            </p>
          </div>
        </div>
      )}

      {/* Modal de retroalimentación */}
      {modal && (
        <Modal
          type={modal.type}
          title={modal.title}
          content={modal.content}
          onClose={handleCloseModal}
        />
      )}
    </section>
  );
};

export default AporteBuilder;
