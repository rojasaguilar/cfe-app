import { useState, useMemo, useEffect } from "react";

import { Modal } from "../../../components/Modal.jsx";

import { OfertaExcelUploader } from "../components/OfertaExcelUploader.jsx";
import { OfertaResumen } from "../components/OfertaResumen.jsx";
import { OfertaCursosTable } from "../components/OfertaCursosTable.jsx";
import { OfertaCursoDetalle } from "../components/OfertaCursoDetalle.jsx";
import { OfertaTabs } from "../components/OfertaTabs.jsx";

import { procesarOfertaExcel } from "../../../services/ofertaExcel.service.js";
import { separarOfertas } from "../../../utils/separarOfertas.js";

export const ImportarOfertaPage = ({ onOfertaChange, embedded = false }) => {
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);

  const [activeTab, setActiveTab] = useState("DISPONIBLES");

  // Separar las ofertas sin modificar el resultado original
  const { disponibles, llenos, totalDisponibles, totalLlenos } = useMemo(
    () => separarOfertas(resultado?.cursos ?? []),
    [resultado],
  );

  // Determinar qué cursos mostrar en la tabla
  const cursosVisibles = activeTab === "DISPONIBLES" ? disponibles : llenos;

  const cenacsVisibles = useMemo(
    () =>
      [
        ...new Set(
          cursosVisibles.flatMap((curso) =>
            curso.ofertas.map((oferta) => oferta.cenac),
          ),
        ),
      ].sort(),
    [cursosVisibles],
  );

  const handleFileSelected = async (file) => {
    setLoading(true);
    setResultado(null);
    setActiveTab("DISPONIBLES");

    try {
      const data = await procesarOfertaExcel(file);

      setResultado(data);

      if (data.errores.length > 0) {
        setModal({
          type: "warning",
          title: "Importación con observaciones",
          content: `Se encontraron ${data.errores.length} errores. Revisa el archivo antes de continuar.`,
        });
      }
    } catch (error) {
      setModal({
        type: "error",
        title: "No fue posible procesar el archivo",
        content: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewCurso = (curso) => {
    setModal({
      type: "message",
      size: "xl",
      title: "Programación del curso",
      content: <OfertaCursoDetalle curso={curso} />,
    });
  };

  // IMPORTANTE:
  // El payload contiene exclusivamente ofertas disponibles.
  const payload = resultado
    ? {
        archivo: resultado.archivo,
        cursos: disponibles,
      }
    : null;

  const canExport = Boolean(
    resultado &&
    totalDisponibles > 0 &&
    resultado.errores.length === 0 &&
    !loading,
  );

  const handlePreviewJSON = () => {
    if (!canExport) return;

    setModal({
      type: "message",
      size: "xl",
      title: "Vista previa del JSON",
      content: (
        <div className="space-y-4">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-[#006B45]">
              {disponibles.length} cursos · {totalDisponibles} ofertas
            </p>

            <p className="mt-1 text-xs text-emerald-700">
              Se excluyeron {totalLlenos} ofertas sin disponibilidad.
            </p>
          </div>

          <pre className="max-h-[60vh] overflow-auto rounded-xl bg-slate-950 p-5 text-xs leading-relaxed text-emerald-300">
            {JSON.stringify(payload, null, 2)}
          </pre>
        </div>
      ),
    });
  };

  const handleDownloadJSON = () => {
    if (!canExport) return;

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "oferta-capacitacion.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  useEffect(() => {
    if (!onOfertaChange) return;

    if (
      !resultado ||
      resultado.errores.length > 0 ||
      totalDisponibles === 0 ||
      loading
    ) {
      onOfertaChange(null);
      return;
    }

    onOfertaChange({
      archivo: resultado.archivo,
      cursos: disponibles,
      resumen: {
        totalCursos: disponibles.length,
        totalOfertas: totalDisponibles,
        totalLlenos,
      },
    });
  }, [
    resultado,
    disponibles,
    totalDisponibles,
    totalLlenos,
    loading,
    onOfertaChange,
  ]);

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Encabezado institucional */}
        <header className="relative overflow-hidden rounded-2xl bg-[#006B45] p-8 text-white">
          <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border-[45px] border-white/5" />

          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
              Plan de capacitación
            </p>

            <h1 className="mt-2 text-2xl font-bold md:text-3xl">
              Importación de oferta anual
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100">
              Integra la programación de los centros de capacitación en un
              concentrado único de cursos, fechas y modalidades.
            </p>
          </div>
        </header>

        {/* Indicador del proceso */}
        <section className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <ProcessStep
            number="01"
            title="Cargar archivo"
            active={!resultado}
            completed={Boolean(resultado)}
          />

          <ProcessStep
            number="02"
            title="Revisar oferta"
            active={Boolean(resultado)}
          />

          <ProcessStep number="03" title="Confirmar importación" />
        </section>

        {/* Carga del archivo */}
        <OfertaExcelUploader
          loading={loading}
          fileName={resultado?.archivo}
          onFileSelected={handleFileSelected}
        />

        {resultado && (
          <>
            {/* Resumen general */}
            <OfertaResumen resumen={resultado.resumen} />

            {/* Resumen de disponibilidad */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <article className="flex items-center gap-4 rounded-xl border border-emerald-200 bg-white p-5 shadow-sm">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-[#006B45]">
                  <svg
                    className="h-7 w-7"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="m8 12 3 3 5-6" />
                  </svg>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    Ofertas disponibles
                  </p>

                  <p className="mt-1 text-3xl font-bold text-[#006B45]">
                    {totalDisponibles.toLocaleString("es-MX")}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {disponibles.length} cursos incluidos en la exportación
                  </p>
                </div>
              </article>

              <article className="flex items-center gap-4 rounded-xl border border-amber-200 bg-white p-5 shadow-sm">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <svg
                    className="h-7 w-7"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M8 12h8" />
                  </svg>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                    Ofertas llenas
                  </p>

                  <p className="mt-1 text-3xl font-bold text-amber-700">
                    {totalLlenos.toLocaleString("es-MX")}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {llenos.length} cursos con alguna oferta llena
                  </p>
                </div>
              </article>
            </section>

            {/* Errores detectados */}
            {resultado.errores.length > 0 && (
              <section className="rounded-xl border border-red-200 bg-red-50 p-5">
                <h3 className="font-semibold text-red-800">
                  Errores de importación
                </h3>

                <p className="mt-1 text-xs text-red-600">
                  Corrige estos registros antes de continuar.
                </p>

                <div className="mt-4 max-h-48 space-y-2 overflow-y-auto">
                  {resultado.errores.map((error, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-red-100 bg-white p-3 text-xs"
                    >
                      <p className="font-semibold text-red-700">
                        {error.hoja} · Fila {error.fila}
                      </p>

                      <p className="mt-1 text-slate-600">{error.mensaje}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Advertencias */}
            {resultado.advertencias.length > 0 && (
              <details className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                <summary className="cursor-pointer text-sm font-semibold text-amber-800">
                  {resultado.advertencias.length} advertencias de importación
                </summary>

                <div className="mt-4 max-h-48 space-y-2 overflow-y-auto">
                  {resultado.advertencias.map((item, index) => (
                    <div
                      key={index}
                      className="rounded-lg bg-white p-3 text-xs text-amber-800"
                    >
                      {item.hoja}
                      {item.fila ? ` · Fila ${item.fila}` : ""}
                      {" — "}
                      {item.mensaje}
                    </div>
                  ))}
                </div>
              </details>
            )}

            {/* Pestañas de disponibilidad */}
            <OfertaTabs
              activeTab={activeTab}
              onChange={setActiveTab}
              totalDisponibles={totalDisponibles}
              totalLlenos={totalLlenos}
            />

            {/* Información contextual */}
            {activeTab === "LLENOS" ? (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-200 text-sm font-bold text-amber-800">
                  !
                </span>

                <div>
                  <p className="text-sm font-semibold text-amber-800">
                    Programaciones sin disponibilidad
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-amber-700">
                    Estas ofertas alcanzaron o superaron su capacidad máxima. Se
                    conservan únicamente para consulta y no serán incluidas en
                    el JSON exportado.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-200 text-sm font-bold text-[#006B45]">
                  ✓
                </span>

                <div>
                  <p className="text-sm font-semibold text-[#006B45]">
                    Programaciones disponibles para exportación
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                    Se incluyen las ofertas con lugares disponibles y aquellas
                    cuya capacidad no está especificada.
                  </p>
                </div>
              </div>
            )}

            {/* Tabla de cursos según la pestaña */}
            {cursosVisibles.length > 0 ? (
              <OfertaCursosTable
                key={`${resultado.archivo}-${activeTab}`}
                cursos={cursosVisibles}
                cenacs={cenacsVisibles}
                onViewCurso={handleViewCurso}
              />
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-[#006B45]">
                  {activeTab === "LLENOS" ? "✓" : "—"}
                </div>

                <h3 className="mt-4 font-semibold text-slate-700">
                  {activeTab === "LLENOS"
                    ? "No hay ofertas llenas"
                    : "No hay ofertas disponibles"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {activeTab === "LLENOS"
                    ? "Ninguna oferta tiene registrada una ocupación igual o superior a su capacidad."
                    : "No se encontraron programaciones para exportar."}
                </p>
              </div>
            )}

            {/* Acciones finales */}
            {/* <section className="rounded-xl border border-emerald-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <h3 className="font-semibold text-slate-800">
                    {canExport
                      ? "Oferta lista para exportación"
                      : "Oferta no disponible para exportación"}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Se exportarán {disponibles.length} cursos con{" "}
                    {totalDisponibles} ofertas.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={!canExport}
                    onClick={handlePreviewJSON}
                    className="rounded-lg border border-emerald-200 px-4 py-2.5 text-sm font-semibold text-[#006B45] hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Ver JSON
                  </button>

                  <button
                    type="button"
                    disabled={!canExport}
                    onClick={handleDownloadJSON}
                    className="rounded-lg bg-[#006B45] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005537] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Exportar JSON
                  </button>
                </div>
              </div>

              {totalLlenos > 0 && (
                <div className="flex items-center justify-between gap-3 rounded-b-xl border-t border-amber-100 bg-amber-50 px-5 py-3">
                  <p className="text-xs font-medium text-amber-800">
                    {totalLlenos} ofertas llenas serán excluidas
                    automáticamente.
                  </p>

                  <button
                    type="button"
                    onClick={() => setActiveTab("LLENOS")}
                    className="shrink-0 text-xs font-semibold text-amber-800 underline underline-offset-4"
                  >
                    Consultar
                  </button>
                </div>
              )}
            </section> */}
          </>
        )}
      </div>

      {modal && <Modal {...modal} onClose={() => setModal(null)} />}
    </main>
  );
};

const ProcessStep = ({ number, title, active = false, completed = false }) => (
  <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
        completed
          ? "bg-emerald-100 text-[#006B45]"
          : active
            ? "bg-[#006B45] text-white"
            : "bg-slate-100 text-slate-400"
      }`}
    >
      {completed ? "✓" : number}
    </span>

    <span
      className={`text-xs font-semibold ${
        active || completed ? "text-[#006B45]" : "text-slate-400"
      }`}
    >
      {title}
    </span>
  </div>
);
