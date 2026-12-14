import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  useImportacionInscripciones,
} from "../hooks/useImportacionInscripciones.js";

import {
  usePlanesDisponibles,
} from "../hooks/usePlanesDisponibles.js";

import {
  AreasImportacion,
  PasosImportacion as Paso,
} from "../constants/inscripcion.constants.js";

import {
  InscripcionHeader,
} from "../components/InscripcionHeader.jsx";

import {
  InscripcionStepper,
} from "../components/InscripcionesStepper.jsx";

import {
  ConfiguracionImportacion,
} from "../components/ConfiguracionImportacion.jsx";

import {
  PrevisualizacionCSV,
} from "../components/PrevisualizacionCSV.jsx";

import {
  RevisionInscripciones,
} from "../components/RevisionInscripciones.jsx";

import {
  ConfirmacionInscripciones,
} from "../components/ConfirmacionInscripciones.jsx";

import {
  ResultadoInscripciones,
} from "../components/ResultadoInscripciones.jsx";

import {
  exportarResultadoInscripciones,
} from "../utils/exportarResultadoInscripciones.js";

export const InscripcionPlanPage = ({
  obtenerPlanes,
  ConfirmModal,
}) => {
  const importacion = useImportacionInscripciones();

  const {
    planes,
    loadingPlanes,
    errorPlanes,
    recargarPlanes,
  } = usePlanesDisponibles(obtenerPlanes);

  const areaSeleccionada = AreasImportacion.find(
    (area) => area.id === importacion.areaId,
  );

  const mostrarErrorGeneral =
    importacion.error &&
    importacion.paso !== Paso.CONFIRMACION;

  const handleDescargarReporte = () => {
    exportarResultadoInscripciones(
      importacion.resultado,
      importacion.inscripcionesSeleccionadas,
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-360 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <InscripcionHeader />

        <InscripcionStepper
          pasoActual={importacion.paso}
          finalizado={importacion.finalizado}
        />

        {mostrarErrorGeneral && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <div className="flex-1">
              <h3 className="text-sm font-semibold text-red-800">
                No fue posible completar la operación
              </h3>

              <p className="mt-1 text-sm text-red-700">
                {importacion.error.mensaje}
              </p>
            </div>

            <button
              type="button"
              onClick={importacion.limpiarError}
              className="text-xs font-semibold text-red-700 hover:underline"
            >
              Cerrar
            </button>
          </div>
        )}

        {errorPlanes &&
          importacion.paso === Paso.CONFIGURACION && (
            <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-700">
                {errorPlanes}
              </p>

              <button
                type="button"
                disabled={loadingPlanes}
                onClick={recargarPlanes}
                className="flex items-center gap-2 text-sm font-semibold text-red-700 disabled:opacity-40"
              >
                <RefreshCw size={16} />
                Reintentar
              </button>
            </div>
          )}

        {importacion.paso === Paso.CONFIGURACION && (
          <ConfiguracionImportacion
            planes={planes}
            areas={AreasImportacion}
            loadingPlanes={loadingPlanes}
            planId={importacion.planId}
            areaId={importacion.areaId}
            archivo={importacion.archivo}
            loading={importacion.loading}
            procesandoCSV={importacion.procesandoCSV}
            puedeProcesar={importacion.puedeProcesar}
            onPlanChange={importacion.setPlanId}
            onAreaChange={importacion.setAreaId}
            onArchivoChange={importacion.setArchivo}
            onProcesar={importacion.procesarCSV}
          />
        )}

        {importacion.paso === Paso.PREVISUALIZACION && (
          <PrevisualizacionCSV
            previsualizacion={importacion.previsualizacion}
            nombreArea={areaSeleccionada?.nombre}
            loading={importacion.loading}
            analizando={importacion.analizando}
            puedeAnalizar={importacion.puedeAnalizar}
            onRegresar={importacion.regresar}
            onAnalizar={importacion.analizarCSV}
          />
        )}

        {importacion.paso === Paso.REVISION && (
          <RevisionInscripciones
            importacion={importacion}
            ConfirmModal={ConfirmModal}
          />
        )}

        {importacion.paso === Paso.CONFIRMACION &&
          !importacion.finalizado && (
            <ConfirmacionInscripciones
              importacion={importacion}
              ConfirmModal={ConfirmModal}
            />
          )}

        {importacion.finalizado && (
          <ResultadoInscripciones
            resultado={importacion.resultado}
            onNuevaImportacion={importacion.reiniciar}
            onDescargarReporte={handleDescargarReporte}
          />
        )}
      </main>
    </div>
  );
};