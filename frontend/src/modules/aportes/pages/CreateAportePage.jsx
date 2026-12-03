import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Button, CircularProgress } from "@mui/material";

import { ArrowLeft, AlertCircle, RefreshCw, CalendarX } from "lucide-react";

import {
  getPlanById,
  getOfertasByPlanId,
} from "./../../planCapacitacion/plan.service.js";

import AporteBuilder from "./../components/AporteBuilder.jsx";
import AporteCatalogo from "./../components/AporteCataologo.jsx";

import { createAporte } from "./../../planCapacitacion/plan.service.js";
import { getEmpleadosDepartamento } from "./../../empleados/services/empleado.service.js";

export const CreateAportePage = () => {
  const navigate = useNavigate();
  const { planId } = useParams();

  const [plan, setPlan] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [empleados, setEmpleados] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  // Consultar información necesaria para la aportación
  useEffect(() => {
    let activo = true;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [responsePlan, responseOfertas, responseEmpleados] =
          await Promise.all([
            getPlanById(planId),
            getOfertasByPlanId(planId),
            getEmpleadosDepartamento(),
          ]);

        if (!activo) return;

        if (!responsePlan?.data) {
          throw new Error("No se encontró el plan de capacitación");
        }

        setPlan(responsePlan.data);

        setCursos(
          Array.isArray(responseOfertas?.data) ? responseOfertas.data : [],
        );

        setEmpleados(
          Array.isArray(responseEmpleados?.data) ? responseEmpleados.data : [],
        );
      } catch (err) {
        if (!activo) return;

        console.log(err);

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "No se pudo obtener la información del plan",
        );
      } finally {
        if (activo) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      activo = false;
    };
  }, [planId, reload]);

  // Aplanar las ofertas para AporteBuilder
  const ofertas = useMemo(() => {
    return cursos.flatMap((curso) =>
      (curso.ofertas ?? []).map((oferta) => ({
        ...oferta,
        cursoid: curso.cursoid,
        codigocurso: curso.codigocurso,
        nombrecurso: curso.nombrecurso,
        ubicacion: oferta.ubicacion ?? oferta.cenac,
      })),
    );
  }, [cursos]);

  // Obtener los CENAC disponibles
  const cenacs = useMemo(() => {
    return [...new Set(ofertas.map((oferta) => oferta.cenac))]
      .filter(Boolean)
      .sort();
  }, [ofertas]);

  // Validar que el plan permita aportaciones
  const permiteAportaciones =
    plan?.estado === "ABIERTO" &&
    new Date(plan.validohasta).getTime() > Date.now();

  const handleVolver = () => {
    navigate(-1);
  };

  const handleRefresh = () => {
    setReload((prev) => prev + 1);
  };

  const handleSubmit = async (planId, aporteData) => {
    return await createAporte(planId, aporteData);
  };

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 p-6">
      {/* Estado de carga */}
      {loading && (
        <div
          role="status"
          className="flex min-h-96 flex-col items-center
                     justify-center gap-4"
        >
          <CircularProgress size={34} sx={{ color: "#047857" }} />

          <div className="text-center">
            <p className="text-sm font-semibold text-slate-700">
              Preparando aportación
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Consultando ofertas y empleados del departamento...
            </p>
          </div>
        </div>
      )}

      {/* Estado de error */}
      {!loading && error && (
        <section
          className="space-y-4 rounded-2xl border
                            border-rose-200 bg-rose-50 p-6"
        >
          <div className="flex items-center gap-3 text-rose-700">
            <AlertCircle size={23} />

            <h2 className="font-semibold">No se pudo preparar la aportación</h2>
          </div>

          <p className="text-sm text-rose-600">{error}</p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              color="error"
              variant="outlined"
              startIcon={<RefreshCw size={16} />}
              onClick={handleRefresh}
              sx={{ textTransform: "none" }}
            >
              Reintentar
            </Button>

            <button
              type="button"
              onClick={handleVolver}
              className="flex items-center gap-2 text-sm
                         font-medium text-slate-600"
            >
              <ArrowLeft size={16} />
              Volver
            </button>
          </div>
        </section>
      )}

      {/* Plan cerrado, cancelado o vencido */}
      {!loading && !error && plan && !permiteAportaciones && (
        <section
          className="flex min-h-80 flex-col items-center
                            justify-center rounded-2xl border
                            border-slate-200 bg-white p-8 text-center"
        >
          <div className="rounded-2xl bg-amber-50 p-4 text-amber-600">
            <CalendarX size={36} strokeWidth={1.5} />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-slate-800">
            Aportaciones no disponibles
          </h2>

          <p className="mt-2 max-w-md text-sm text-slate-500">
            El plan de capacitación no se encuentra abierto para recibir nuevas
            aportaciones departamentales.
          </p>

          <span
            className="mt-4 rounded-lg bg-slate-100 px-3
                           py-1.5 text-xs font-semibold text-slate-600"
          >
            Estado: {plan.estado}
          </span>

          <button
            type="button"
            onClick={handleVolver}
            className="mt-6 flex items-center gap-2 rounded-lg
                       bg-[#006B45] px-4 py-2.5 text-sm
                       font-semibold text-white hover:bg-emerald-800"
          >
            <ArrowLeft size={16} />
            Volver a planes de capacitación
          </button>
        </section>
      )}

      {/* Constructor de aportaciones */}
      {!loading && !error && plan && permiteAportaciones && (
        <AporteBuilder
          key={planId}
          planId={planId}
          ofertas={ofertas}
          empleados={empleados}
          onSubmit={handleSubmit}
          onCancel={handleVolver}
          renderOfertas={({ onSeleccionarOferta, getEmpleadosPropuestos }) => (
            <AporteCatalogo
              cursos={cursos}
              cenacs={cenacs}
              onSeleccionarOferta={onSeleccionarOferta}
              getEmpleadosPropuestos={getEmpleadosPropuestos}
            />
          )}
        />
      )}
    </main>
  );
};
