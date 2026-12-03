import { useState, useEffect, useMemo } from "react";

import { useNavigate, useParams } from "react-router-dom";

import {
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
} from "@mui/material";

import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  AlertCircle,
  RefreshCw,
  X,
  CheckCircle2,
} from "lucide-react";

import {
  getPlanById,
  getOfertasByPlanId,
  getAportesByPlanId,
} from "./../plan.service.js";

import { PlanDetalleHeader } from "../components/PlanDetalle/PlanDetalleHeader.jsx";
import { PlanResumen } from "../components/PlanDetalle/PlanResumen.jsx";
import { PlanAportesTable } from "../components/PlanDetalle/PlanAportesTable.jsx";

// Componentes existentes
import { OfertaCursosTable } from "../components/OfertaCursosTable.jsx";
import { OfertaCursoDetalle } from "../components/OfertaCursoDetalle.jsx";
// import AporteBuilder from "../../aportes/components/AporteBuilder.jsx";
// import AporteCatalogo from "../../aportes/components/AporteCataologo.jsx";

export const PlanDetallePage = () => {
  const navigate = useNavigate();
  const { planId } = useParams();

  const [plan, setPlan] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [aportes, setAportes] = useState([]);

  const [tab, setTab] = useState("OFERTA");
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [reload, setReload] = useState(0);

  const ofertas = useMemo(() => {
    return cursos.flatMap((curso) =>
      curso.ofertas.map((oferta) => ({
        ...oferta,
        cursoid: curso.cursoid,
        codigocurso: curso.codigocurso,
        nombrecurso: curso.nombrecurso,
        ubicacion: oferta.ubicacion ?? oferta.cenac,
      })),
    );
  }, [cursos]);

  // Consultar información del plan
  useEffect(() => {
    let activo = true;

    const fetchPlan = async () => {
      setLoading(true);
      setError(null);
      setCursoSeleccionado(null);

      try {
        const [responsePlan, responseOfertas, responseAportes] =
          await Promise.all([
            getPlanById(planId),
            getOfertasByPlanId(planId),
            getAportesByPlanId(planId),
          ]);

        if (!activo) return;

        if (!responsePlan?.data) {
          throw new Error("No se encontró el plan de capacitación");
        }

        // const responsePlan = await getPlanById(planId);
        // console.log(responsePlan);

        setPlan(responsePlan.data);

        setCursos(
          Array.isArray(responseOfertas?.data) ? responseOfertas.data : [],
        );

        setAportes(
          Array.isArray(responseAportes?.data) ? responseAportes.data : [],
        );
      } catch (err) {
        if (!activo) return;

        setError(
          err instanceof Error ? err.message : "Error al consultar el plan",
        );
      } finally {
        if (activo) {
          setLoading(false);
        }
      }
    };

    fetchPlan();

    return () => {
      activo = false;
    };
  }, [planId, reload]);

  console.log(plan);

  // Cursos pendientes de clasificación
  const cursosPendientes = useMemo(
    () => cursos.filter((curso) => curso.tipocurso === "PENDIENTE"),
    [cursos],
  );

  // Cursos correspondientes a la pestaña activa
  const cursosVisibles = useMemo(
    () => (tab === "PENDIENTES" ? cursosPendientes : cursos),
    [tab, cursos, cursosPendientes],
  );

  // Obtener los CENAC disponibles
  const cenacs = useMemo(
    () =>
      [
        ...new Set(
          cursosVisibles.flatMap((curso) =>
            (curso.ofertas ?? []).map((oferta) => oferta.cenac),
          ),
        ),
      ]
        .filter(Boolean)
        .sort(),
    [cursosVisibles],
  );

  const tabs = [
    {
      id: "OFERTA",
      label: "Oferta de capacitación",
      count: cursos.length,
      icon: BookOpen,
    },
    {
      id: "APORTES",
      label: "Aportaciones",
      count: aportes.length,
      icon: ClipboardList,
    },
    {
      id: "PENDIENTES",
      label: "Cursos pendientes",
      count: cursosPendientes.length,
      icon: AlertCircle,
    },
  ];

  const handleVolver = () => {
    navigate("..", { relative: "path" });
  };

  const handleRefresh = () => {
    setReload((prev) => prev + 1);
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 p-6">
      {/* Navegación superior */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleVolver}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-emerald-700"
        >
          <ArrowLeft size={18} />
          Volver a planes de capacitación
        </button>

        <Button
          variant="outlined"
          disabled={loading}
          onClick={handleRefresh}
          startIcon={<RefreshCw size={16} />}
          sx={{
            textTransform: "none",
            borderRadius: "9px",
            color: "#047857",
            borderColor: "#a7f3d0",
          }}
        >
          Actualizar información
        </Button>
      </div>

      {/* Estado de carga */}
      {loading && (
        <div
          role="status"
          className="flex min-h-96 flex-col items-center justify-center gap-4"
        >
          <CircularProgress size={34} sx={{ color: "#047857" }} />

          <p className="text-sm font-medium text-slate-500">
            Consultando información del plan...
          </p>
        </div>
      )}

      {/* Estado de error */}
      {!loading && error && (
        <section className="space-y-4 rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <div className="flex items-center gap-3 text-rose-700">
            <AlertCircle size={23} />

            <h2 className="font-semibold">No se pudo consultar el plan</h2>
          </div>

          <p className="text-sm text-rose-600">{error}</p>

          <Button
            color="error"
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={handleRefresh}
            sx={{ textTransform: "none" }}
          >
            Reintentar
          </Button>
        </section>
      )}

      {/* Contenido principal */}
      {!loading && !error && plan && (
        <>
          <PlanDetalleHeader plan={plan} />

          <PlanResumen resumen={plan.resumen} />

          {/* Navegación por pestañas */}
          <section className="space-y-6">
            <div
              role="tablist"
              aria-label="Información del plan"
              className="flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-2"
            >
              {tabs.map(({ id, label, count, icon: Icon }) => {
                const active = tab === id;

                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    id={`tab-${id}`}
                    aria-selected={active}
                    aria-controls="plan-tab-panel"
                    onClick={() => setTab(id)}
                    className={`
                      flex shrink-0 items-center gap-2.5
                      whitespace-nowrap rounded-lg px-4 py-3
                      text-sm font-semibold transition-all
                      ${
                        active
                          ? "bg-emerald-700 text-white shadow-sm"
                          : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      }
                    `}
                  >
                    <Icon size={18} strokeWidth={1.8} />

                    {label}

                    <span
                      className={`rounded-md px-2 py-0.5 text-xs ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              id="plan-tab-panel"
              aria-labelledby={`tab-${tab}`}
            >
              {/* Oferta de capacitación */}
              {tab === "OFERTA" && (
                <section className="space-y-5">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-800">
                      Oferta de capacitación
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Consulta los cursos y programaciones asociados a este
                      periodo.
                    </p>
                  </div>

                  <OfertaCursosTable
                    key="oferta-completa"
                    cursos={cursos}
                    cenacs={cenacs}
                    onSelectCurso={setCursoSeleccionado}
                  />
                </section>
              )}

              {/* Aportaciones departamentales */}
              {tab === "APORTES" && (
                <section className="space-y-5">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-800">
                      Aportaciones departamentales
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Consulta las propuestas de capacitación realizadas por los
                      departamentos.
                    </p>
                  </div>

                  <PlanAportesTable aportes={aportes} />
                </section>
              )}

              {/* Cursos pendientes */}
              {tab === "PENDIENTES" && (
                <section className="space-y-5">
                  {cursosPendientes.length > 0 ? (
                    <>
                      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5">
                        <AlertCircle
                          size={23}
                          className="shrink-0 text-amber-700"
                        />

                        <div>
                          <h3 className="font-semibold text-amber-900">
                            {cursosPendientes.length} cursos pendientes de
                            clasificación
                          </h3>

                          <p className="mt-1 text-sm leading-relaxed text-amber-800">
                            Estos cursos requieren completar su clasificación y
                            demás información dentro del catálogo de cursos.
                          </p>
                        </div>
                      </div>

                      <OfertaCursosTable
                        key="oferta-pendiente"
                        cursos={cursosPendientes}
                        cenacs={cenacs}
                        onSelectCurso={setCursoSeleccionado}
                      />
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-12 text-center">
                      <CheckCircle2
                        size={38}
                        strokeWidth={1.5}
                        className="text-emerald-600"
                      />

                      <h3 className="font-semibold text-emerald-800">
                        Todos los cursos están clasificados
                      </h3>

                      <p className="text-sm text-emerald-700">
                        No existen cursos pendientes dentro de este plan.
                      </p>
                    </div>
                  )}
                </section>
              )}
            </div>
          </section>
        </>
      )}

      {/* Modal de detalle de curso */}
      <Dialog
        open={Boolean(cursoSeleccionado)}
        onClose={() => setCursoSeleccionado(null)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Oferta de capacitación
              </p>

              <h2 className="mt-1 text-lg font-semibold text-slate-800">
                Detalle del curso
              </h2>
            </div>

            <IconButton
              aria-label="Cerrar detalle"
              onClick={() => setCursoSeleccionado(null)}
            >
              <X size={22} />
            </IconButton>
          </div>
        </DialogTitle>

        <DialogContent dividers>
          {cursoSeleccionado && (
            <OfertaCursoDetalle curso={cursoSeleccionado} />
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
};
