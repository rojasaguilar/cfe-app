import { useState, useEffect, useCallback, useRef } from "react";

import { getUbicacionesService } from "../services/inscripcion.service.js";

export const useUbicaciones = () => {
  const [ubicaciones, setUbicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const requestId = useRef(0);

  const obtenerUbicaciones = useCallback(async () => {
    const id = ++requestId.current;

    setLoading(true);
    setError(null);

    try {
      const data = await getUbicacionesService();

      if (id !== requestId.current) return;

      setUbicaciones(data);
    } catch (error) {
      if (id !== requestId.current) return;

      setError(
        error.response?.data?.message ??
          "No fue posible obtener las ubicaciones.",
      );
    } finally {
      if (id === requestId.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    obtenerUbicaciones();

    return () => {
      requestId.current++;
    };
  }, [obtenerUbicaciones]);

  return {
    ubicaciones,
    loading,
    error,
    actualizar: obtenerUbicaciones,
  };
};
