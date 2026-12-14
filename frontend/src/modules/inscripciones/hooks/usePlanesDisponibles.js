import { useEffect, useState } from "react";

export const usePlanesDisponibles = (obtenerPlanes) => {
  const [planes, setPlanes] = useState([]);
  const [loadingPlanes, setLoadingPlanes] = useState(true);
  const [errorPlanes, setErrorPlanes] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;

    const cargarPlanes = async () => {
      setLoadingPlanes(true);
      setErrorPlanes(null);

      try {
        const resultado = await obtenerPlanes();

        const resultadoData = resultado.data;

        if (!Array.isArray(resultadoData)) {
          throw new Error("El servicio no devolvió una lista de planes");
        }

        if (activo) {
          setPlanes(resultadoData);
        }
      } catch (error) {
        if (activo) {
          setErrorPlanes(
            error.response?.data?.message ??
              error.message ??
              "No fue posible obtener los planes",
          );
        }
      } finally {
        if (activo) {
          setLoadingPlanes(false);
        }
      }
    };

    cargarPlanes();

    return () => {
      activo = false;
    };
  }, [obtenerPlanes, intento]);

  const recargarPlanes = () => {
    setIntento((prev) => prev + 1);
  };

  return {
    planes,
    loadingPlanes,
    errorPlanes,
    recargarPlanes,
  };
};
