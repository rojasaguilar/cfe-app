import { useState, useRef } from "react";

import { transicionarNecesidad } from "./../necesidades.service.js";

const MESSAGES = {
  APROBAR: {
    title: "Necesidad aprobada",
    content: "La necesidad fue aprobada y se registró el curso definitivo.",
  },
  RECHAZAR: {
    title: "Necesidad rechazada",
    content: "La resolución y el motivo de rechazo fueron registrados.",
  },
  ABRIR_APORTES: {
    title: "Aportaciones habilitadas",
    content:
      "La necesidad fue publicada para recibir aportaciones de otros departamentos.",
  },
  CERRAR_APORTES: {
    title: "Aportaciones cerradas",
    content: "La necesidad ya no admite nuevas aportaciones.",
  },
};

export const useNecesidadAcciones = ({ necesidadId, onSuccess }) => {
  const [processing, setProcessing] = useState(false);
  const [notification, setNotification] = useState(null);

  const processingRef = useRef(false);

  const ejecutar = async (evento, data = {}) => {
    if (processingRef.current) return false;

    processingRef.current = true;
    setProcessing(true);

    try {
      await transicionarNecesidad(necesidadId, {
        evento,
        ...data,
      });

      setNotification({
        type: "success",
        ...MESSAGES[evento],
      });

      return true;
    } catch (error) {
      setNotification({
        type: "error",
        title: "No se pudo procesar la solicitud",
        content: Array.isArray(error.issues)
          ? error.issues.map((issue) => issue.message).join("\n")
          : error.message || "Ocurrió un error inesperado",
      });

      return false;
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  };

  const closeNotification = () => {
    const isSuccess = notification?.type === "success";

    setNotification(null);

    if (isSuccess) {
      onSuccess?.();
    }
  };

  return {
    ejecutar,
    processing,
    notification,
    closeNotification,
  };
};
