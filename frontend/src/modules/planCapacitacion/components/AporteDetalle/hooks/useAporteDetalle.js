import { useState, useEffect, useCallback } from "react";
import { getAporte } from "./../../../plan.service.js";

export const useAporteDetalle = (planId, aporteId) => {
  const [aporte, setAporte] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const refetch = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let ignore = false;

    const fetchAporte = async () => {
      setLoading(true);
      setError(null);
      setAporte(null);

      try {
        if (!planId || !aporteId) {
          throw new Error("Los identificadores de la aportación son inválidos");
        }

        const data = await getAporte(planId, aporteId);

        if (!ignore) {
          setAporte(data.data);
        }
      } catch (error) {
        if (!ignore) {
          setError(
            error.response?.data?.message ||
              error.message ||
              "No fue posible consultar la aportación",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchAporte();

    return () => {
      ignore = true;
    };
  }, [planId, aporteId, attempt]);

  return {
    aporte,
    loading,
    error,
    refetch,
  };
};
