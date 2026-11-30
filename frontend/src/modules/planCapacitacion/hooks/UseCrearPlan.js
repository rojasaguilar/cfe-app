import { useState, useMemo, useRef } from "react";
import { ZodError } from "zod";

import { createPlan } from "../services/planCapacitacion.service";
import { procesarOfertaExcel } from "../services/ofertaExcel.service";
import { separarOfertas } from "../utils/separarOfertas";

export const useCrearPlan = () => {
  const [pasoActual, setPasoActual] = useState(1);

  const [configuracion, setConfiguracion] = useState({
    validoHasta: "",
  });

  const [resultadoExcel, setResultadoExcel] = useState(null);
  const [resultadoCreacion, setResultadoCreacion] = useState(null);

  const [procesandoExcel, setProcesandoExcel] = useState(false);
  const [creandoPlan, setCreandoPlan] = useState(false);

  const [error, setError] = useState(null);

  const enviandoRef = useRef(false);

  // Separar ofertas disponibles y llenas
  const {
    disponibles,
    llenos,
    totalDisponibles,
    totalLlenos,
  } = useMemo(
    () => separarOfertas(resultadoExcel?.cursos ?? []),
    [resultadoExcel],
  );

  // Validar configuración del plan
  const configuracionValida =
    Boolean(configuracion.validoHasta) &&
    new Date(configuracion.validoHasta).getTime() > Date.now();

  // Validar resultado de la importación
  const ofertaValida =
    resultadoExcel !== null &&
    resultadoExcel.errores.length === 0 &&
    totalDisponibles > 0;

  const loading = procesandoExcel || creandoPlan;

  // Determinar si puede avanzar al siguiente paso
  const puedeContinuar =
    !loading &&
    (
      (pasoActual === 1 && configuracionValida) ||
      (pasoActual === 2 && ofertaValida) ||
      (pasoActual === 3 && ofertaValida)
    );

  const actualizarConfiguracion = (campo, valor) => {
    setConfiguracion((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  };

  // Procesar archivo Excel
  const importarExcel = async (file) => {
    if (!file || loading) return;

    setProcesandoExcel(true);
    setError(null);
    setResultadoExcel(null);

    try {
      const resultado = await procesarOfertaExcel(file);

      setResultadoExcel(resultado);
    } catch (error) {
      setError({
        tipo: "IMPORTACION",
        mensaje: error.message,
      });
    } finally {
      setProcesandoExcel(false);
    }
  };

  const siguientePaso = () => {
    if (!puedeContinuar) return;

    setError(null);
    setPasoActual((prev) => Math.min(prev + 1, 4));
  };

  const anteriorPaso = () => {
    if (loading || pasoActual === 5) return;

    setError(null);
    setPasoActual((prev) => Math.max(prev - 1, 1));
  };

  // Construir JSON para el backend
  const construirPayload = () => ({
    validoHasta: new Date(
      configuracion.validoHasta,
    ).toISOString(),

    archivo: resultadoExcel.archivo,

    cursos: disponibles,
  });

  // Crear plan de capacitación
  const enviarPlan = async () => {
    if (
      enviandoRef.current ||
      loading ||
      pasoActual !== 4 ||
      !configuracionValida ||
      !ofertaValida
    ) {
      return;
    }

    enviandoRef.current = true;

    setCreandoPlan(true);
    setError(null);

    try {
      const payload = construirPayload();

      const resultado = await createPlan(payload);

      setResultadoCreacion(resultado);
      setPasoActual(5);

      return resultado;
    } catch (error) {
      if (error instanceof ZodError) {
        setError({
          tipo: "VALIDACION",
          mensaje: "Existen datos inválidos en el plan",
          detalles: error.issues,
        });

        return;
      }

      setError({
        tipo: "SERVIDOR",
        mensaje: error.message,
      });
    } finally {
      enviandoRef.current = false;
      setCreandoPlan(false);
    }
  };

  const reiniciar = () => {
    if (loading) return;

    setPasoActual(1);
    setConfiguracion({
      validoHasta: "",
    });
    setResultadoExcel(null);
    setResultadoCreacion(null);
    setError(null);
  };

  const limpiarError = () => setError(null);

  return {
    // Estado
    pasoActual,
    configuracion,
    resultadoExcel,
    resultadoCreacion,
    error,

    // Ofertas
    disponibles,
    llenos,
    totalDisponibles,
    totalLlenos,

    // Indicadores
    loading,
    procesandoExcel,
    creandoPlan,
    configuracionValida,
    ofertaValida,
    puedeContinuar,

    // Acciones
    actualizarConfiguracion,
    importarExcel,
    siguientePaso,
    anteriorPaso,
    enviarPlan,
    limpiarError,
    reiniciar,
  };
};