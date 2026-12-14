import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getBateriaByEmpleado,
  getEmpleado,
  updateEmpleado,
  getKardexEmpleado,
  getCuentaUsuario,
} from "../services/empleado.service";
import { DatosGeneralesCard } from "../components/DatosGeneralesCard";
import { BateriasCard } from "../components/BateriasCard";
import { ExpedienteTabsCard } from "../components/ExpedienteTabsCard";
import { EditEmpleadoModal } from "../components/EditEmpleadoModal";
import { Alert, Box, Button, CircularProgress } from "@mui/material";
import { ArrowLeft, Pencil } from "lucide-react";

const obtenerData = (response) => response?.data ?? response;

const obtenerMensajeError = (error, mensajeDefault) =>
  error?.response?.data?.message ??
  error?.message ??
  mensajeDefault;

export const EmpleadoViewPage = () => {
  const { empleadoid } = useParams();
  const navigate = useNavigate();

  const requestIdRef = useRef(0);

  const [empleado, setEmpleado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [baterias, setBaterias] = useState({});
  const [kardex, setKardex] = useState({});
  const [cuentaUsuario, setCuentaUsuario] = useState({});

  const [bateriasError, setBateriasError] = useState(null);
  const [kardexError, setKardexError] = useState(null);
  const [cuentaError, setCuentaError] = useState(null);

  const [isEditOpen, setIsEditOpen] = useState(false);

  const fetchEmpleado = useCallback(
    async (showSpinner = true) => {
      const requestId = ++requestIdRef.current;

      const esConsultaActual = () =>
        requestId === requestIdRef.current;

      if (!empleadoid) {
        setEmpleado(null);
        setLoading(false);
        setError("No se especificó el identificador del empleado.");
        return;
      }

      if (showSpinner) {
        setLoading(true);
      }

      setError(null);
      setBateriasError(null);
      setKardexError(null);
      setCuentaError(null);

      try {
        const response = await getEmpleado(empleadoid);
        const empleadoData = obtenerData(response);

        if (!esConsultaActual()) return;

        if (!empleadoData) {
          throw new Error("No se encontró el empleado solicitado.");
        }

        setEmpleado(empleadoData);

        const [
          bateriasResult,
          kardexResult,
          cuentaResult,
        ] = await Promise.allSettled([
          getBateriaByEmpleado(empleadoid),
          getKardexEmpleado(empleadoid),
          getCuentaUsuario(empleadoid),
        ]);

        if (!esConsultaActual()) return;

        if (bateriasResult.status === "fulfilled") {
          setBaterias(
            obtenerData(bateriasResult.value) ?? {},
          );
        } else {
          setBaterias({});

          setBateriasError(
            obtenerMensajeError(
              bateriasResult.reason,
              "Batería no disponible para este empleado.",
            ),
          );
        }

        if (kardexResult.status === "fulfilled") {
          setKardex(
            obtenerData(kardexResult.value) ?? {},
          );
        } else {
          setKardex({});

          setKardexError(
            obtenerMensajeError(
              kardexResult.reason,
              "Kardex no disponible para este empleado.",
            ),
          );
        }

        if (cuentaResult.status === "fulfilled") {
          setCuentaUsuario(
            obtenerData(cuentaResult.value) ?? {},
          );
        } else {
          setCuentaUsuario({});

          setCuentaError(
            obtenerMensajeError(
              cuentaResult.reason,
              "Cuenta no disponible para este empleado.",
            ),
          );
        }
      } catch (err) {
        if (!esConsultaActual()) return;

        setEmpleado(null);
        setBaterias({});
        setKardex({});
        setCuentaUsuario({});

        setError(
          obtenerMensajeError(
            err,
            "No fue posible cargar el expediente del empleado.",
          ),
        );
      } finally {
        if (esConsultaActual()) {
          setLoading(false);
        }
      }
    },
    [empleadoid],
  );

  useEffect(() => {
    fetchEmpleado(true);

    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchEmpleado]);

  const handleUpdateEmpleado = async (id, payload) => {
    await updateEmpleado(id, payload);

    setIsEditOpen(false);

    await fetchEmpleado(false);
  };

  if (loading) {
    return (
      <Box className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <CircularProgress size={36} />

        <p className="text-sm text-slate-500">
          Cargando expediente...
        </p>
      </Box>
    );
  }

  if (error || !empleado) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-6">
        <Alert severity="error">
          {error || "No se encontró el empleado solicitado."}
        </Alert>

        <Button
          startIcon={<ArrowLeft size={16} />}
          variant="outlined"
          onClick={() => navigate("/empleados")}
        >
          Volver a empleados
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-8xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          startIcon={<ArrowLeft size={16} />}
          variant="outlined"
          onClick={() => navigate("/empleados")}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "10px",
            alignSelf: { xs: "flex-start", sm: "auto" },
          }}
        >
          Volver al listado
        </Button>

        <Button
          startIcon={<Pencil size={16} />}
          variant="contained"
          onClick={() => setIsEditOpen(true)}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "10px",
            alignSelf: { xs: "flex-start", sm: "auto" },
          }}
        >
          Editar
        </Button>
      </header>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <DatosGeneralesCard empleado={empleado} />

        <BateriasCard
          bateriaActual={baterias?.bateriaActual ?? null}
          bateriaSuperior={baterias?.bateriaSuperior ?? null}
          errorMessage={bateriasError}
        />
      </section>

      {kardexError && (
        <Alert severity="warning">
          {kardexError}
        </Alert>
      )}

      {cuentaError && (
        <Alert severity="warning">
          {cuentaError}
        </Alert>
      )}

      <ExpedienteTabsCard
        empleado={empleado}
        kardex={kardex}
        cuentaUsuario={cuentaUsuario}
        onCuentaCreated={() => fetchEmpleado(false)}
      />

      <EditEmpleadoModal
        open={isEditOpen}
        empleado={empleado}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleUpdateEmpleado}
      />
    </div>
  );
};