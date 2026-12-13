import { useState, useEffect, useCallback } from "react";

import { getNecesidadById } from "./../necesidades.service.js";

export const useNecesidadDetalle = (necesidadId) => {
  const [necesidad, setNecesidad] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  const refetch = useCallback(() => {
    setReload((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const fetchNecesidad = async () => {
      setLoading(true);
      setError(null);
      setNecesidad(null);

      try {
        const response = await getNecesidadById(necesidadId);

        if (!response?.data?.necesidadid) {
          throw new Error("La necesidad no está disponible");
        }

        if (active) {
          setNecesidad(response.data);
        }
      } catch (error) {
        if (active) {
          setError(error.message || "No fue posible consultar la necesidad");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchNecesidad();

    return () => {
      active = false;
    };
  }, [necesidadId, reload]);

  return {
    necesidad,
    loading,
    error,
    refetch,
  };
};
