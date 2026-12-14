import { useState, useEffect, useCallback, useRef } from "react";

import { getNecesidadesInscripcionService } from "./../services/inscripcion.service.js";

export const useNecesidadesInscripcion = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const requestId = useRef(0);

  const obtenerNecesidades = useCallback(async ({ refresh = false } = {}) => {
    const id = ++requestId.current;

    try {
      setError(null);

      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const resultado = await getNecesidadesInscripcionService();

      if (id !== requestId.current) return;

      setData(resultado);
    } catch (error) {
      if (id !== requestId.current) return;

      setError(
        error.response?.data?.message ??
          "No fue posible obtener las necesidades de capacitación.",
      );
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    obtenerNecesidades();

    return () => {
      requestId.current++;
    };
  }, [obtenerNecesidades]);

  const actualizar = useCallback(() => {
    return obtenerNecesidades({
      refresh: true,
    });
  }, [obtenerNecesidades]);

  return {
    necesidades: data?.necesidades ?? [],
    resumen: data?.resumen ?? null,
    loading,
    refreshing,
    error,
    actualizar,
  };
};
