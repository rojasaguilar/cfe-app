import { useReducer, useRef } from "react";

import { PasosImportacion as Paso } from "../constants/inscripcion.constants.js";

import { parseParticipantesCSV } from "../utils/parseParticipantesCSV.js";

import { construirConfirmacion } from "../utils/construirConfirmacion.js";

import {
  analizarInscripcionesPlanService,
  confirmarInscripcionesPlanService,
} from "../services/inscripcion.service.js";

import { useSeleccionInscripciones } from "./useSeleccionInscripciones.js";

const estadoInicial = {
  paso: Paso.CONFIGURACION,
  planId: "",
  areaId: "",
  archivo: null,
  previsualizacion: null,
  analisis: null,
  resultado: null,
  operacion: null,
  error: null,
};

const Accion = Object.freeze({
  CONFIGURAR: "CONFIGURAR",
  INICIAR_OPERACION: "INICIAR_OPERACION",
  CSV_PROCESADO: "CSV_PROCESADO",
  ANALISIS_COMPLETADO: "ANALISIS_COMPLETADO",
  CONFIRMACION_COMPLETADA: "CONFIRMACION_COMPLETADA",
  CAMBIAR_PASO: "CAMBIAR_PASO",
  ERROR: "ERROR",
  LIMPIAR_ERROR: "LIMPIAR_ERROR",
  REINICIAR: "REINICIAR",
});

const reducer = (state, action) => {
  switch (action.type) {
    case Accion.CONFIGURAR:
      return {
        ...state,
        ...action.payload,
        paso: Paso.CONFIGURACION,
        previsualizacion: null,
        analisis: null,
        resultado: null,
        operacion: null,
        error: null,
      };

    case Accion.INICIAR_OPERACION:
      return {
        ...state,
        operacion: action.payload,
        error: null,
      };

    case Accion.CSV_PROCESADO:
      return {
        ...state,
        paso: Paso.PREVISUALIZACION,
        previsualizacion: action.payload,
        analisis: null,
        resultado: null,
        operacion: null,
        error: null,
      };

    case Accion.ANALISIS_COMPLETADO:
      return {
        ...state,
        paso: Paso.REVISION,
        analisis: action.payload,
        resultado: null,
        operacion: null,
        error: null,
      };

    case Accion.CONFIRMACION_COMPLETADA:
      return {
        ...state,
        resultado: action.payload,
        operacion: null,
        error: null,
      };

    case Accion.CAMBIAR_PASO:
      return {
        ...state,
        paso: action.payload,
        error: null,
      };

    case Accion.ERROR:
      return {
        ...state,
        operacion: null,
        error: action.payload,
      };

    case Accion.LIMPIAR_ERROR:
      return {
        ...state,
        error: null,
      };

    case Accion.REINICIAR:
      return { ...estadoInicial };

    default:
      return state;
  }
};

const obtenerError = (error) => {
  const respuesta = error.response?.data;

  return {
    mensaje:
      respuesta?.message ?? error.message ?? "Ocurrió un error inesperado",

    status: error.response?.status ?? null,

    details: respuesta?.details ?? null,
  };
};

export const useImportacionInscripciones = () => {
  const [state, dispatch] = useReducer(reducer, estadoInicial);

  const operacionRef = useRef(false);

  const seleccionHook = useSeleccionInscripciones(state.analisis);

  const {
    inicializarSeleccion,
    limpiarSeleccion,
    inscripcionesSeleccionadas,
    resumenSeleccion,
  } = seleccionHook;

  const configurar = (configuracion) => {
    if (operacionRef.current || state.resultado) {
      return;
    }

    limpiarSeleccion();

    dispatch({
      type: Accion.CONFIGURAR,
      payload: configuracion,
    });
  };

  const setPlanId = (planId) => {
    configurar({ planId });
  };

  const setAreaId = (areaId) => {
    configurar({ areaId });
  };

  const setArchivo = (archivo) => {
    configurar({ archivo });
  };

  const limpiarError = () => {
    dispatch({
      type: Accion.LIMPIAR_ERROR,
    });
  };

  const mostrarError = (error) => {
    dispatch({
      type: Accion.ERROR,
      payload: obtenerError(error),
    });
  };

  const procesarCSV = async () => {
    if (
      operacionRef.current ||
      state.resultado ||
      state.paso !== Paso.CONFIGURACION
    ) {
      return;
    }

    if (!state.planId) {
      mostrarError(new Error("Debe seleccionar un plan"));
      return;
    }

    if (!state.areaId) {
      mostrarError(new Error("Debe seleccionar un área"));
      return;
    }

    if (!state.archivo) {
      mostrarError(new Error("Debe seleccionar un archivo CSV"));
      return;
    }

    operacionRef.current = true;

    dispatch({
      type: Accion.INICIAR_OPERACION,
      payload: "PROCESANDO_CSV",
    });

    try {
      const previsualizacion = await parseParticipantesCSV(
        state.archivo,
        state.areaId,
      );

      limpiarSeleccion();

      dispatch({
        type: Accion.CSV_PROCESADO,
        payload: previsualizacion,
      });
    } catch (error) {
      mostrarError(error);
    } finally {
      operacionRef.current = false;
    }
  };

  const analizarCSV = async () => {
    if (
      operacionRef.current ||
      state.resultado ||
      state.paso !== Paso.PREVISUALIZACION
    ) {
      return;
    }

    if (!state.previsualizacion?.cursos.length) {
      mostrarError(new Error("No existen registros válidos para analizar"));

      return;
    }

    operacionRef.current = true;

    dispatch({
      type: Accion.INICIAR_OPERACION,
      payload: "ANALIZANDO",
    });

    try {
      const analisis = await analizarInscripcionesPlanService({
        planId: state.planId,
        cursos: state.previsualizacion.cursos,
      });

      inicializarSeleccion(analisis);

      dispatch({
        type: Accion.ANALISIS_COMPLETADO,
        payload: analisis,
      });
    } catch (error) {
      mostrarError(error);
    } finally {
      operacionRef.current = false;
    }
  };

  const prepararConfirmacion = () => {
    if (
      operacionRef.current ||
      state.resultado ||
      state.paso !== Paso.REVISION
    ) {
      return;
    }

    if (!resumenSeleccion.totalSeleccionadas) {
      mostrarError(new Error("Debe seleccionar al menos una inscripción"));

      return;
    }

    dispatch({
      type: Accion.CAMBIAR_PASO,
      payload: Paso.CONFIRMACION,
    });
  };

  const confirmarInscripciones = async () => {
    if (
      operacionRef.current ||
      state.resultado ||
      state.paso !== Paso.CONFIRMACION
    ) {
      return;
    }

    operacionRef.current = true;

    dispatch({
      type: Accion.INICIAR_OPERACION,
      payload: "CONFIRMANDO",
    });

    try {
      const payload = construirConfirmacion(
        state.planId,
        inscripcionesSeleccionadas,
      );

      const resultado = await confirmarInscripcionesPlanService(payload);

      dispatch({
        type: Accion.CONFIRMACION_COMPLETADA,
        payload: resultado,
      });
    } catch (error) {
      mostrarError(error);
    } finally {
      operacionRef.current = false;
    }
  };

  const regresar = () => {
    if (
      operacionRef.current ||
      state.resultado ||
      state.paso === Paso.CONFIGURACION
    ) {
      return;
    }

    dispatch({
      type: Accion.CAMBIAR_PASO,
      payload: state.paso - 1,
    });
  };

  const volverARevision = () => {
    if (operacionRef.current || state.resultado || !state.analisis) {
      return;
    }

    dispatch({
      type: Accion.CAMBIAR_PASO,
      payload: Paso.REVISION,
    });
  };

  const reiniciar = () => {
    if (operacionRef.current) return;

    limpiarSeleccion();

    dispatch({
      type: Accion.REINICIAR,
    });
  };

  const obtenerPayloadConfirmacion = () => {
    return construirConfirmacion(state.planId, inscripcionesSeleccionadas);
  };

  const volverAPrevisualizacion = () => {
    if (operacionRef.current || state.resultado || !state.previsualizacion) {
      return;
    }

    dispatch({
      type: Accion.CAMBIAR_PASO,
      payload: Paso.PREVISUALIZACION,
    });
  };

  return {
    ...state,

    ...seleccionHook,

    loading: state.operacion !== null,

    procesandoCSV: state.operacion === "PROCESANDO_CSV",

    analizando: state.operacion === "ANALIZANDO",

    confirmando: state.operacion === "CONFIRMANDO",

    finalizado: state.resultado !== null,

    puedeProcesar:
      Boolean(state.planId) &&
      Boolean(state.areaId) &&
      Boolean(state.archivo) &&
      !state.operacion &&
      !state.resultado,

    puedeAnalizar:
      Boolean(state.previsualizacion?.cursos.length) &&
      !state.operacion &&
      !state.resultado,

    puedeConfirmar:
      resumenSeleccion.totalSeleccionadas > 0 &&
      !state.operacion &&
      !state.resultado,

    setPlanId,
    setAreaId,
    setArchivo,
    procesarCSV,
    analizarCSV,
    prepararConfirmacion,
    confirmarInscripciones,
    obtenerPayloadConfirmacion,
    regresar,
    volverARevision,
    reiniciar,
    limpiarError,
    volverAPrevisualizacion,
  };
};
