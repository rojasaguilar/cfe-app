import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

import {
  ArrowLeft,
  CalendarPlus,
  FileSpreadsheet,
  BookOpen,
  Layers,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Save,
} from "lucide-react";

import { ConfiguracionPlan } from "../components/ConfiguracionPlan.jsx";
import { ImportarOfertaPage } from "./ImportarOfertaPage.jsx";
import { createPlan } from "../plan.service.js";

const buttonStyles = {
  textTransform: "none",
  fontWeight: 600,
  borderRadius: "10px",
  padding: "10px 18px",
};

export const CrearPlanPage = () => {
  const navigate = useNavigate();

  const [validoHasta, setValidoHasta] = useState("");
  const [oferta, setOferta] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resultado, setResultado] = useState(null);

  const [confirmacionAbierta, setConfirmacionAbierta] =
    useState(false);

  const enviandoRef = useRef(false);

  const fechaValida =
    Boolean(validoHasta) &&
    new Date(validoHasta).getTime() > Date.now();

  const ofertaValida =
    Boolean(oferta) &&
    oferta.cursos.length > 0;

  const puedeCrear =
    fechaValida &&
    ofertaValida &&
    !loading &&
    !resultado;

  const handleVolver = () => {
    navigate("..", { relative: "path" });
  };

  const handleCrearPlan = async () => {
    if (!puedeCrear || enviandoRef.current) return;

    enviandoRef.current = true;

    setConfirmacionAbierta(false);
    setLoading(true);
    setError(null);

    try {
      const payload = {
        validoHasta: new Date(validoHasta).toISOString(),
        archivo: oferta.archivo,
        cursos: oferta.cursos,
      };

      const response = await createPlan(payload);

      setResultado(response.data ?? response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No fue posible crear el plan de capacitación",
      );
    } finally {
      enviandoRef.current = false;
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-7 p-6">

      {/* Encabezado */}
      <header className="space-y-5 border-b border-slate-200 pb-6">

        <button
          type="button"
          onClick={handleVolver}
          disabled={loading}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-emerald-700 disabled:opacity-50"
        >
          <ArrowLeft size={17} />

          Volver a planes de capacitación
        </button>

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div>
            <div className="mb-2 flex items-center gap-2 text-emerald-700">
              <Layers size={16} />

              <span className="text-xs font-semibold uppercase tracking-widest">
                Gestión de capacitación
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Aperturar plan de capacitación
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
              Configura la vigencia del nuevo periodo e incorpora
              la oferta de cursos de los centros de capacitación.
            </p>
          </div>

          <div className="hidden size-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 md:flex">
            <CalendarPlus size={32} strokeWidth={1.6} />
          </div>

        </div>
      </header>

      {!resultado && (
        <>
          {/* Configuración */}
          <ConfiguracionPlan
            validoHasta={validoHasta}
            onChange={setValidoHasta}
            disabled={loading}
          />

          {/* Importación */}
          <section className="space-y-5">

            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <FileSpreadsheet size={22} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  Oferta de capacitación
                </h2>

                <p className="text-sm text-slate-500">
                  Importa y revisa las programaciones de los CENAC.
                </p>
              </div>
            </div>

            {/* Reutilizamos la interfaz existente */}
            <fieldset
              disabled={loading}
              className="min-w-0 space-y-4"
            >
              <ImportarOfertaPage
                embedded
                onOfertaChange={setOferta}
              />
            </fieldset>

          </section>

          {/* Resumen y acciones */}
          <section className="sticky bottom-4 z-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/60">

            <div className="flex flex-wrap items-center justify-between gap-5">

              <div className="space-y-2">

                <div className="flex items-center gap-2">
                  <ShieldCheck
                    size={20}
                    className={
                      fechaValida && ofertaValida
                        ? "text-emerald-600"
                        : "text-slate-400"
                    }
                  />

                  <h3 className="font-semibold text-slate-800">
                    {fechaValida && ofertaValida
                      ? "Plan listo para registrarse"
                      : "Configuración pendiente"}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">

                  <span className="flex items-center gap-2">
                    <BookOpen size={16} />

                    {oferta?.resumen.totalCursos ?? 0} cursos
                  </span>

                  <span className="flex items-center gap-2">
                    <FileSpreadsheet size={16} />

                    {oferta?.resumen.totalOfertas ?? 0} ofertas
                  </span>

                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">

                <Button
                  variant="outlined"
                  onClick={handleVolver}
                  disabled={loading}
                  sx={{
                    ...buttonStyles,
                    color: "#64748b",
                    borderColor: "#cbd5e1",
                  }}
                >
                  Cancelar
                </Button>

                <Button
                  variant="contained"
                  disableElevation
                  disabled={!puedeCrear}
                  onClick={() => setConfirmacionAbierta(true)}
                  startIcon={
                    loading ? (
                      <CircularProgress size={17} color="inherit" />
                    ) : (
                      <Save size={18} />
                    )
                  }
                  sx={{
                    ...buttonStyles,
                    backgroundColor: "#047857",
                    "&:hover": {
                      backgroundColor: "#065f46",
                    },
                  }}
                >
                  {loading
                    ? "Registrando plan..."
                    : "Crear plan de capacitación"}
                </Button>

              </div>
            </div>
          </section>
        </>
      )}

      {/* Resultado exitoso */}
      {resultado && (
        <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white">

          <div className="flex flex-col items-center border-b border-emerald-100 bg-emerald-50 p-10 text-center">

            <div className="mb-5 flex size-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 size={42} strokeWidth={1.7} />
            </div>

            <h2 className="text-2xl font-bold text-emerald-900">
              Plan creado correctamente
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-relaxed text-emerald-700">
              La oferta de capacitación se registró correctamente
              y el nuevo periodo de planificación se encuentra abierto.
            </p>

          </div>

          <div className="space-y-6 p-6">

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

              {[
                {
                  label: "Cursos nuevos",
                  value: resultado.resumen?.cursosNuevos,
                },
                {
                  label: "Cursos existentes",
                  value: resultado.resumen?.cursosExistentes,
                },
                {
                  label: "Ofertas registradas",
                  value: resultado.resumen?.totalOfertas,
                },
                {
                  label: "Aportaciones creadas",
                  value: resultado.resumen?.aportesCreados,
                },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                >
                  <p className="text-3xl font-bold text-emerald-700">
                    {value ?? "—"}
                  </p>

                  <p className="mt-2 text-sm font-medium text-slate-500">
                    {label}
                  </p>
                </div>
              ))}

            </div>

            {resultado.resumen?.cursosNuevos > 0 && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
                <AlertCircle size={20} className="shrink-0" />

                <p className="text-sm leading-relaxed">
                  Se incorporaron nuevos cursos al catálogo.
                  Recuerda completar su clasificación y la información
                  pendiente.
                </p>
              </div>
            )}

            <div className="flex justify-end">
              <Button
                variant="contained"
                disableElevation
                onClick={handleVolver}
                sx={{
                  ...buttonStyles,
                  backgroundColor: "#047857",
                  "&:hover": {
                    backgroundColor: "#065f46",
                  },
                }}
              >
                Volver a planes de capacitación
              </Button>
            </div>

          </div>
        </section>
      )}

      {/* Confirmación */}
      <Dialog
        open={confirmacionAbierta}
        onClose={() => setConfirmacionAbierta(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Confirmar apertura del plan
        </DialogTitle>

        <DialogContent>

          <p className="mb-5 text-sm leading-relaxed text-slate-600">
            Se creará un nuevo plan de capacitación y se registrarán
            las ofertas disponibles del archivo seleccionado.
          </p>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                Archivo
              </p>

              <p className="mt-1 break-all text-sm font-semibold text-slate-700">
                {oferta?.archivo}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-slate-400">
                Vigencia
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {fechaValida
                  ? new Date(validoHasta).toLocaleString("es-MX", {
                      dateStyle: "long",
                      timeStyle: "short",
                    })
                  : "Sin definir"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">

              <div>
                <p className="text-2xl font-bold text-emerald-700">
                  {oferta?.resumen.totalCursos ?? 0}
                </p>

                <p className="text-xs text-slate-500">
                  Cursos
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold text-emerald-700">
                  {oferta?.resumen.totalOfertas ?? 0}
                </p>

                <p className="text-xs text-slate-500">
                  Ofertas disponibles
                </p>
              </div>

            </div>

          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Las ofertas con cupo lleno no serán registradas.
            Los cursos que no existan en el catálogo se crearán
            automáticamente.
          </p>

        </DialogContent>

        <DialogActions sx={{ padding: 2.5 }}>
          <Button
            onClick={() => setConfirmacionAbierta(false)}
            sx={{ textTransform: "none", color: "#64748b" }}
          >
            Cancelar
          </Button>

          <Button
            variant="contained"
            disableElevation
            disabled={!puedeCrear}
            onClick={handleCrearPlan}
            sx={{
              ...buttonStyles,
              backgroundColor: "#047857",
              "&:hover": {
                backgroundColor: "#065f46",
              },
            }}
          >
            Confirmar creación
          </Button>
        </DialogActions>
      </Dialog>

      {/* Error */}
      <Dialog
        open={Boolean(error)}
        onClose={() => setError(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <div className="flex items-center gap-3 text-rose-700">
            <AlertCircle size={24} />

            No se pudo crear el plan
          </div>
        </DialogTitle>

        <DialogContent>
          <p className="whitespace-pre-wrap break-words text-sm text-slate-600">
            {error}
          </p>

          <p className="mt-4 text-xs text-slate-500">
            La información importada se conservará.
            Si ocurrió un error de conexión, verifica si el plan
            fue registrado antes de volver a intentarlo.
          </p>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setError(null)}
            sx={{ textTransform: "none" }}
          >
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

    </main>
  );
};