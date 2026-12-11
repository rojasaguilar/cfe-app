import { useState, useEffect } from "react";
import {
  X,
  Hash,
  BriefcaseBusiness,
  CheckCircle2,
  Network,
  Loader2,
} from "lucide-react";

import { createPlaza } from "../plaza.service.js";
import { getPuestos } from "../../puestos/puesto.service.js";
import { getOrganigrama } from "../../departamento/services/departamento.service.js";
import { Modal } from "../../../components/Modal";

const TIPOS_PLAZA = [
  "PERMANENTE CONFIANZA",
  "PERMANENTE SINDICALIZADO",
  "TEMPORAL CONFIANZA",
  "TEMPORAL SINDICALIZADO",
];

const REGLAS_PLAZA = {
  "PERMANENTE CONFIANZA": {
    prefix: "01CA",
    regex: /^01CA[0-9]{4}$/,
  },
  "PERMANENTE SINDICALIZADO": {
    prefix: "01SA",
    regex: /^01SA[0-9]{4}$/,
  },
};

const inputClassName = `
  w-full p-2.5 rounded-lg border border-gray-300
  focus:outline-none focus:ring-2 focus:ring-blue-500
  focus:border-blue-500 transition-all bg-white
  disabled:bg-gray-100 disabled:cursor-not-allowed
`;

export const AddPlazaModal = ({
  isOpen,
  onClose,
  onSuccess,
  departamentoid,
}) => {
  // Estados del formulario
  const [tipoPlaza, setTipoPlaza] = useState("");
  const [plazaValue, setPlazaValue] = useState("");
  const [puestoId, setPuestoId] = useState("");
  const [plazaPadreId, setPlazaPadreId] = useState("");

  // Datos externos
  const [puestosList, setPuestosList] = useState([]);
  const [plazasList, setPlazasList] = useState([]);

  // Estados de interfaz
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [notification, setNotification] = useState(null);

  // ==========================================
  // VALORES DERIVADOS
  // ==========================================

  const reglaPlaza = REGLAS_PLAZA[tipoPlaza];
  const isPermanente = Boolean(reglaPlaza);

  const noPlaza = isPermanente
    ? `${reglaPlaza.prefix}${plazaValue}`
    : plazaValue.trim().toUpperCase();

  const isPlazaValid =
    Boolean(tipoPlaza) &&
    (isPermanente
      ? reglaPlaza.regex.test(noPlaza)
      : noPlaza.length > 0 && noPlaza.length <= 30);

  const isFormValid =
    Boolean(departamentoid) &&
    Boolean(puestoId) &&
    Boolean(tipoPlaza) &&
    isPlazaValid;

  const isBlocked = isLoading || Boolean(notification);

  // ==========================================
  // CARGAR DATOS
  // ==========================================

  useEffect(() => {
    if (!isOpen) {
      setTipoPlaza("");
      setPlazaValue("");
      setPuestoId("");
      setPlazaPadreId("");
      setNotification(null);
      setFetchError(null);
      setIsFetchingData(false);
      return;
    }

    if (!departamentoid) return;

    let cancelled = false;

    const fetchData = async () => {
      try {
        setIsFetchingData(true);
        setFetchError(null);

        setPuestosList([]);
        setPlazasList([]);
        setPuestoId("");
        setPlazaPadreId("");

        const [puestosRes, plazasRes] = await Promise.all([
          getPuestos(),
          getOrganigrama(departamentoid),
        ]);

        if (cancelled) return;

        const puestos = puestosRes.data ?? puestosRes;
        const plazas = plazasRes.data ?? plazasRes;

        setPuestosList(
          puestos.filter((puesto) => puesto.activo),
        );

        setPlazasList(
          plazas.filter((plaza) => plaza.activo !== false),
        );
      } catch (err) {
        if (cancelled) return;

        setFetchError(
          err.message || "Error al cargar los datos necesarios.",
        );
      } finally {
        if (!cancelled) {
          setIsFetchingData(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [isOpen, departamentoid]);

  // ==========================================
  // MANEJADORES
  // ==========================================

  const handleTipoPlazaChange = (e) => {
    setTipoPlaza(e.target.value);

    // Evitar conservar un número incompatible
    // al cambiar el tipo de plaza
    setPlazaValue("");
  };

  const handleNoPlazaChange = (e) => {
    const value = e.target.value;

    if (isPermanente) {
      setPlazaValue(
        value.replace(/[^0-9]/g, "").slice(0, 4),
      );

      return;
    }

    setPlazaValue(value.toUpperCase().slice(0, 30));
  };

  const resetForm = () => {
    setTipoPlaza("");
    setPlazaValue("");
    setPuestoId("");
    setPlazaPadreId("");
    setFetchError(null);
  };

  const handleClose = () => {
    if (isBlocked) return;

    resetForm();
    onClose();
  };

  // ==========================================
  // CREAR PLAZA
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      isBlocked ||
      isFetchingData ||
      fetchError ||
      !isFormValid
    ) {
      return;
    }

    const payload = {
      noPlaza,
      tipoPlaza,
      puestoId,
      departamentoId: departamentoid,

      ...(plazaPadreId && { plazaPadreId }),
    };

    try {
      setIsLoading(true);

      await createPlaza(payload);

      setNotification({
        type: "success",
        title: "Plaza registrada correctamente",
        content: `La plaza ${noPlaza} se registró correctamente en el departamento.`,
      });
    } catch (err) {
      // Manejo de errores de Zod
      const errorMessage = Array.isArray(err.issues)
        ? err.issues.map((issue) => issue.message).join("\n")
        : err.message || "No fue posible registrar la plaza.";

      setNotification({
        type: "error",
        title: "Error al registrar la plaza",
        content: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // CERRAR NOTIFICACIÓN
  // ==========================================

  const handleNotificationClose = () => {
    const isSuccess = notification?.type === "success";

    setNotification(null);

    if (isSuccess) {
      resetForm();
      onClose();
      onSuccess?.();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        inert={notification ? true : undefined}
      >
        <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-200">

          {/* HEADER */}
          <div className="flex items-center justify-between p-6 border-b shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <BriefcaseBusiness size={24} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Nueva plaza
                </h2>

                <p className="text-sm text-gray-500 mt-0.5">
                  Registra una plaza en el departamento.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              disabled={isBlocked}
              aria-label="Cerrar formulario"
              className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          {/* FORMULARIO */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col flex-1 min-h-0"
          >
            <div className="p-6 space-y-5 overflow-y-auto">

              {/* ERROR DE CARGA */}
              {fetchError && (
                <div
                  role="alert"
                  className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600"
                >
                  {fetchError}
                </div>
              )}

              {/* CARGANDO DATOS */}
              {isFetchingData && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 text-blue-700 text-sm">
                  <Loader2 size={18} className="animate-spin" />
                  Cargando información del departamento...
                </div>
              )}

              {/* TIPO DE PLAZA */}
              <div>
                <label
                  htmlFor="tipo-plaza"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Tipo de plaza
                  <span className="text-red-500 ml-1">*</span>
                </label>

                <select
                  id="tipo-plaza"
                  value={tipoPlaza}
                  onChange={handleTipoPlazaChange}
                  disabled={isBlocked}
                  className={inputClassName}
                  required
                  autoFocus
                >
                  <option value="" disabled>
                    Selecciona un tipo de plaza
                  </option>

                  {TIPOS_PLAZA.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {tipo}
                    </option>
                  ))}
                </select>
              </div>

              {/* NÚMERO DE PLAZA */}
              <div>
                <label
                  htmlFor="numero-plaza"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Número de plaza
                  <span className="text-red-500 ml-1">*</span>
                </label>

                {isPermanente ? (
                  <>
                    <div
                      className={`flex items-center overflow-hidden rounded-lg border transition-all focus-within:ring-2 ${
                        isPlazaValid
                          ? "border-emerald-400 focus-within:ring-emerald-100"
                          : "border-gray-300 focus-within:ring-blue-100 focus-within:border-blue-500"
                      }`}
                    >
                      {/* PREFIJO FIJO */}
                      <div className="flex items-center gap-2 bg-gray-100 border-r border-gray-300 px-4 py-3 select-none">
                        <Hash
                          size={16}
                          className="text-gray-400"
                        />

                        <span className="font-mono font-semibold text-gray-700 tracking-wider">
                          {reglaPlaza.prefix}
                        </span>
                      </div>

                      {/* DÍGITOS */}
                      <input
                        id="numero-plaza"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={plazaValue}
                        onChange={handleNoPlazaChange}
                        placeholder="0000"
                        maxLength={4}
                        pattern="[0-9]{4}"
                        disabled={isBlocked}
                        required
                        className="flex-1 min-w-0 px-4 py-3 font-mono text-lg font-semibold tracking-[0.25em] text-gray-800 outline-none"
                      />

                      {isPlazaValid && (
                        <CheckCircle2
                          size={20}
                          className="text-emerald-500 mr-3 shrink-0"
                        />
                      )}

                      <span className="text-xs text-gray-400 mr-3">
                        {plazaValue.length}/4
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-gray-500">
                      Ingresa los cuatro dígitos restantes.
                      El prefijo se asigna automáticamente.
                    </p>
                  </>
                ) : (
                  <>
                    <input
                      id="numero-plaza"
                      type="text"
                      value={plazaValue}
                      onChange={handleNoPlazaChange}
                      placeholder={
                        tipoPlaza
                          ? "Ej. TEMP001"
                          : "Selecciona primero el tipo de plaza"
                      }
                      maxLength={30}
                      disabled={!tipoPlaza || isBlocked}
                      className={`${inputClassName} uppercase`}
                      required
                    />

                    {tipoPlaza && (
                      <div className="flex justify-between mt-2">
                        <p className="text-xs text-gray-500">
                          Clave de la plaza temporal.
                        </p>

                        <span className="text-xs text-gray-400">
                          {plazaValue.length}/30
                        </span>
                      </div>
                    )}
                  </>
                )}

                {/* VISTA PREVIA */}
                {isPlazaValid && (
                  <div className="mt-3 flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-sm text-emerald-700">
                    <CheckCircle2 size={17} />

                    <span>
                      Número de plaza:{" "}
                      <strong className="font-mono">
                        {noPlaza}
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              {/* PUESTO ASOCIADO */}
              <div>
                <label
                  htmlFor="puesto-plaza"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Puesto asociado
                  <span className="text-red-500 ml-1">*</span>
                </label>

                <select
                  id="puesto-plaza"
                  value={puestoId}
                  onChange={(e) => setPuestoId(e.target.value)}
                  disabled={isFetchingData || isBlocked}
                  className={inputClassName}
                  required
                >
                  <option value="" disabled>
                    {isFetchingData
                      ? "Cargando puestos..."
                      : "Selecciona un puesto"}
                  </option>

                  {puestosList.map((puesto) => (
                    <option
                      key={puesto.puestoid}
                      value={puesto.puestoid}
                    >
                      {puesto.nombrepuesto}
                    </option>
                  ))}
                </select>
              </div>

              {/* JERARQUÍA */}
              <section className="border-t border-gray-200 pt-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Network size={18} />

                    <h3 className="text-sm font-semibold">
                      Jerarquía organizacional
                    </h3>
                  </div>

                  <span className="px-2.5 py-1 rounded-full bg-gray-100 text-xs text-gray-500">
                    Opcional
                  </span>
                </div>

                <label
                  htmlFor="plaza-padre"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Reporta a (plaza superior)
                </label>

                <select
                  id="plaza-padre"
                  value={plazaPadreId}
                  onChange={(e) =>
                    setPlazaPadreId(e.target.value)
                  }
                  disabled={
                    isFetchingData ||
                    isBlocked ||
                    plazasList.length === 0
                  }
                  className={inputClassName}
                >
                  <option value="">
                    {isFetchingData
                      ? "Cargando plazas..."
                      : "Sin plaza superior"}
                  </option>

                  {plazasList.map((plaza) => (
                    <option
                      key={plaza.plazaid}
                      value={plaza.plazaid}
                    >
                      {plaza.nombrepuesto} ({plaza.noplaza})
                    </option>
                  ))}
                </select>

                <p className="mt-2 text-xs leading-relaxed text-gray-500">
                  Selecciona la plaza a la que reportará este
                  puesto dentro del organigrama del departamento.
                </p>
              </section>
            </div>

            {/* FOOTER */}
            <div className="flex items-center justify-between gap-3 p-6 border-t shrink-0 bg-gray-50 rounded-b-xl">
              <span className="hidden sm:block text-xs text-gray-500">
                <span className="text-red-500">*</span> Campos
                obligatorios
              </span>

              <div className="flex gap-3 ml-auto">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isBlocked}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={
                    isBlocked ||
                    isFetchingData ||
                    Boolean(fetchError) ||
                    !isFormValid
                  }
                  className="flex items-center justify-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {isLoading && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {isLoading ? "Guardando..." : "Registrar plaza"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* NOTIFICACIÓN DE RESULTADO */}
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