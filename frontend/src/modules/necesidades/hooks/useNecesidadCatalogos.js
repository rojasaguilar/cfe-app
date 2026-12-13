import { useState, useEffect, useCallback } from "react";
import { getEmpleados } from "./../../empleados/services/empleado.service.js";
import { getCursos } from "./../../cursos/cursos.service.js";
export const useNecesidadCatalogos = () => {
  const [empleados, setEmpleados] = useState([]);
  const [cursos, setCursos] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const refetch = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchCatalogos = async () => {
      setLoading(true);
      setError(null);

      try {
        const [empleadosResponse, cursosResponse] = await Promise.all([
          getEmpleados(),
          getCursos(),
        ]);

        if (cancelled) return;

        const empleadosData = empleadosResponse.data ?? empleadosResponse;

        const cursosData = cursosResponse.data ?? cursosResponse;

        if (!Array.isArray(empleadosData) || !Array.isArray(cursosData)) {
          throw new Error("Formato de catálogos inválido");
        }

        setEmpleados(
          empleadosData.filter((empleado) => empleado.activo !== false),
        );

        setCursos(cursosData.filter((curso) => curso.activo !== false));
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "No fue posible cargar los catálogos");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchCatalogos();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return {
    empleados,
    cursos,
    loading,
    error,
    refetch,
  };
};
