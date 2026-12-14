import { useState, useEffect, useRef, useCallback } from "react";

import {
  getNecesidadInscripcionByIdService,
  analizarInscripcionesNecesidadService,
  confirmarInscripcionesNecesidadService,
} from "./../services/inscripcion.service.js";

import { programacionNecesidadSchema } from "../schemas/programacionNecesidad.schema.js";

import { useSeleccionParticipantes } from "./useSeleccionParticipantes.js";

import { useUbicaciones } from "./../hooks/useUbicaciones.js";

const formularioInicial = {
  fechaInicio: "",
  fechaTerminoProgramada: "",
  modalidad: "",
  ubicacion: "",
};

const obtenerError = (error) => ({
  mensaje:
    error.response?.data?.message ??
    "Ocurrió un error al realizar la operación.",

  status: error.response?.status ?? null,

  details: error.response?.data?.details ?? null,
});

export const useGestionInscripcionNecesidad = (necesidadId) => {
  const [detalle, setDetalle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState(null);
  const [errorOperacion, setErrorOperacion] = useState(null);

  const [formulario, setFormulario] = useState({
    ...formularioInicial,
  });

  const [erroresFormulario, setErroresFormulario] = useState({});

  const [analisis, setAnalisis] = useState(null);
  const [resultado, setResultado] = useState(null);

  const [operacion, setOperacion] = useState(null);

  const bloqueo = useRef(false);
  const requestId = useRef(0);

  const seleccion = useSeleccionParticipantes();

  const {
    ubicaciones,
    loading: cargandoUbicaciones,
    error: errorUbicaciones,
    actualizar: actualizarUbicaciones,
  } = useUbicaciones();

  const { limpiarSeleccion, conservarElegibles } = seleccion;

  const obtenerDetalle = useCallback(
    async ({ refresh = false } = {}) => {
      const id = ++requestId.current;

      try {
        setError(null);

        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await getNecesidadInscripcionByIdService(necesidadId);

        if (id !== requestId.current) return null;

        setDetalle(response);

        return response;
      } catch (error) {
        if (id !== requestId.current) return null;

        setError(obtenerError(error));

        return null;
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [necesidadId],
  );

  useEffect(() => {
    obtenerDetalle();

    return () => {
      requestId.current++;
    };
  }, [obtenerDetalle]);

  const actualizarCampo = (campo, valor) => {
    setFormulario((prev) => ({
      ...prev,
      [campo]: valor,
    }));

    setErroresFormulario((prev) => ({
      ...prev,
      [campo]: undefined,
    }));

    setErrorOperacion(null);
  };

  const actualizar = async () => {
    const response = await obtenerDetalle({
      refresh: true,
    });

    if (response) {
      conservarElegibles(
        response.departamentos.flatMap(
          (departamento) => departamento.empleados,
        ),
      );
    }
  };

  const analizar = async () => {
    if (bloqueo.current) return;

    setErrorOperacion(null);
    setErroresFormulario({});

    const validacion = programacionNecesidadSchema.safeParse({
      ...formulario,
      empleados: seleccion.empleadosSeleccionados,
    });

    if (!validacion.success) {
      const errores = {};

      for (const issue of validacion.error.issues) {
        const campo = issue.path[0];

        if (!errores[campo]) {
          errores[campo] = issue.message;
        }
      }

      setErroresFormulario(errores);

      return;
    }

    bloqueo.current = true;

    try {
      setOperacion("ANALIZANDO");

      const response = await analizarInscripcionesNecesidadService(
        necesidadId,
        validacion.data,
      );

      setAnalisis(response);
    } catch (error) {
      setErrorOperacion(obtenerError(error));
    } finally {
      bloqueo.current = false;
      setOperacion(null);
    }
  };

  const confirmar = async () => {
    if (bloqueo.current || !analisis?.puedeConfirmar) {
      return;
    }

    const empleadosValidos = analisis.empleados
      .filter((empleado) => empleado.estado === "VALIDO")
      .map((empleado) => empleado.empleadoId);

    if (empleadosValidos.length === 0) return;

    bloqueo.current = true;

    try {
      setOperacion("CONFIRMANDO");
      setErrorOperacion(null);

      const response = await confirmarInscripcionesNecesidadService(
        necesidadId,
        {
          fechaInicio: analisis.programacion.fechaInicio,
          fechaTerminoProgramada: analisis.programacion.fechaTerminoProgramada,
          modalidad: analisis.programacion.modalidad,
          ubicacion: analisis.programacion.ubicacion ?? null,
          empleados: empleadosValidos,
        },
      );

      setAnalisis(null);
      setResultado(response);
      limpiarSeleccion();

      setFormulario({
        ...formularioInicial,
      });

      await Promise.all([
        obtenerDetalle({
          refresh: true,
        }),
        actualizarUbicaciones(),
      ]);
    } catch (error) {
      const informacion = obtenerError(error);

      setErrorOperacion(informacion);

      if ([409, 422].includes(informacion.status)) {
        setAnalisis(null);

        const response = await obtenerDetalle({
          refresh: true,
        });

        if (response) {
          conservarElegibles(
            response.departamentos.flatMap(
              (departamento) => departamento.empleados,
            ),
          );
        }
      }
    } finally {
      bloqueo.current = false;
      setOperacion(null);
    }
  };

  const cerrarAnalisis = () => {
    if (bloqueo.current) return;

    setAnalisis(null);
    setErrorOperacion(null);
  };

  const cerrarResultado = () => {
    setResultado(null);
  };

  return {
    detalle,
    loading,
    refreshing,
    error,
    errorOperacion,
    formulario,
    erroresFormulario,
    analisis,
    resultado,
    operacion,

    ubicaciones,
    cargandoUbicaciones,
    errorUbicaciones,
    actualizarUbicaciones,

    analizando: operacion === "ANALIZANDO",
    confirmando: operacion === "CONFIRMANDO",
    ocupado: operacion !== null,

    actualizarCampo,
    actualizar,
    analizar,
    confirmar,
    cerrarAnalisis,
    cerrarResultado,

    ...seleccion,
  };
};
