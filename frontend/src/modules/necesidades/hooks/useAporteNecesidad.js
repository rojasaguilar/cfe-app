import { useState, useEffect, useRef } from "react";

import {
  getNecesidadById,
  createAporteNecesidad,
  updateAporteNecesidad,
} from "./../necesidades.service.js";
import { getEmpleados } from "../../empleados/services/empleado.service.js";

export const useAporteNecesidad = (necesidadId) => {
  const [necesidad, setNecesidad] = useState(null);
  const [empleados, setEmpleados] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  const savingRef = useRef(false);

  useEffect(() => {
    let active = true;

    const cargarDatos = async () => {
      setLoading(true);
      setError(null);
      setNecesidad(null);
      setEmpleados([]);

      try {
        const necesidadResponse = await getNecesidadById(necesidadId);

        const necesidadData = necesidadResponse.data;

        if (!necesidadData?.necesidadid) {
          throw new Error("No fue posible obtener la necesidad");
        }

        if (!necesidadData.puedeaportar && !necesidadData.puedeeditaraporte) {
          throw new Error(
            "Esta necesidad no permite registrar o modificar tu aportación",
          );
        }

        const empleadosResponse = await getEmpleados();

        const empleadosData = empleadosResponse.data ?? empleadosResponse;

        if (!Array.isArray(empleadosData)) {
          throw new Error(
            "No fue posible obtener los empleados del departamento",
          );
        }

        if (!active) return;

        setNecesidad(necesidadData);

        setEmpleados(
          empleadosData.filter((empleado) => empleado.activo !== false),
        );
      } catch (error) {
        if (!active) return;

        setError(error.message || "No fue posible cargar la información");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    cargarDatos();

    return () => {
      active = false;
    };
  }, [necesidadId, reload]);

  const mode = necesidad?.miaporte ? "edit" : "create";

  const guardar = async (data) => {
    if (savingRef.current) return;

    if (!necesidad) {
      throw new Error("No se ha cargado la necesidad");
    }

    savingRef.current = true;
    setSaving(true);

    try {
      if (necesidad.puedeeditaraporte && necesidad.miaporte) {
        return await updateAporteNecesidad(
          necesidadId,
          necesidad.miaporte.aporteid,
          data,
        );
      }

      if (necesidad.puedeaportar) {
        return await createAporteNecesidad(necesidadId, data);
      }

      throw new Error(
        "La necesidad no permite registrar o modificar aportaciones",
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const refetch = () => {
    setReload((prev) => prev + 1);
  };

  return {
    necesidad,
    empleados,
    mode,
    loading,
    saving,
    error,
    guardar,
    refetch,
  };
};
