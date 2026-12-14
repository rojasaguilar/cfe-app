import {
  useCallback,
  useEffect,
  useState,
} from "react";

export const useMetricasQuery = (
  service,
  filtros = {},
  { enabled = true } = {},
) => {
  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(enabled);

  const [error, setError] = useState(null);

  const [ultimaActualizacion, setUltimaActualizacion] =
    useState(null);

  const [version, setVersion] = useState(0);

  const filtrosKey = JSON.stringify(
    Object.fromEntries(
      Object.entries(filtros).sort(([a], [b]) =>
        a.localeCompare(b),
      ),
    ),
  );

  const actualizar = useCallback(() => {
    setVersion((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const obtenerDatos = async () => {
      setLoading(true);
      setError(null);

      try {
        const resultado = await service(
          JSON.parse(filtrosKey),
          controller.signal,
        );

        if (controller.signal.aborted) return;

        setData(resultado);
        setUltimaActualizacion(new Date());
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error.response?.data?.message ??
            "No fue posible obtener las métricas.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    obtenerDatos();

    return () => {
      controller.abort();
    };
  }, [service, filtrosKey, version, enabled]);

  return {
    data,
    loading,
    error,
    ultimaActualizacion,
    actualizar,
    cargandoInicial: loading && data === null,
    actualizando: loading && data !== null,
  };
};