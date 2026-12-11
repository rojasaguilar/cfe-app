import { useState, useEffect } from "react";

import { useAporteDetalle } from "./../../planCapacitacion/components/AporteDetalle/hooks/useAporteDetalle.js";

import { getOfertasByPlanId } from "./../../planCapacitacion/plan.service.js";
import { getEmpleados } from "./../../empleados/services/empleado.service.js";

export const useEditAporte = (planId, aporteId) => {
  const {
    aporte,
    loading: aporteLoading,
    error: aporteError,
    refetch,
  } = useAporteDetalle(planId, aporteId);

  const [ofertas, setOfertas] = useState([]);
  const [empleados, setEmpleados] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadResources = async () => {
      try {
        setLoading(true);
        setError(null);

        const [ofertasResponse, empleadosResponse] = await Promise.all([
          getOfertasByPlanId(planId),
          getEmpleados(),
        ]);

        if (cancelled) return;

        setOfertas(ofertasResponse.data ?? ofertasResponse);

        setEmpleados(empleadosResponse.data ?? empleadosResponse);
      } catch (error) {
        if (cancelled) return;

        setError(
          error.message || "No se pudieron cargar los recursos de edición",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadResources();

    return () => {
      cancelled = true;
    };
  }, [planId]);

  return {
    aporte,
    ofertas,
    empleados,
    loading: loading || aporteLoading,
    error: error || aporteError,
    refetch,
  };
};
