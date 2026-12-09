import { useState, useEffect, useCallback } from "react";
import { getAportesByPlanId } from "./../plan.service.js";

export const useMisAportaciones = (planId) => {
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
        if (!planId) {
          throw new Error("No se proporcionó un plan de capacitación");
        }

        const response = await getAportesByPlanId(planId);

        if (!response.success) {
          throw new Error(
            response.message || "No fue posible consultar la aportación",
          );
        }

        if (!Array.isArray(response.data)) {
          throw new Error("La respuesta del servidor no es válida");
        }

        if (response.data.length > 1) {
          throw new Error("Se encontró más de una aportación para este plan");
        }

        if (!ignore) {
          setAporte(response.data[0] ?? null);
        }
      } catch (error) {
        if (!ignore) {
          setError(
            error.response?.data?.message ||
              error.message ||
              "Ocurrió un error inesperado",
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
  }, [planId, attempt]);

  return {
    aporte,
    loading,
    error,
    refetch,
  };
};
