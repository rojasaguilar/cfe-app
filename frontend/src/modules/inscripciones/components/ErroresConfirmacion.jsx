import {
  AlertOctagon,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

export const ErroresConfirmacion = ({
  error,
  inscripciones = [],
  onVolverRevision,
  onReanalizar,
}) => {
  if (!error) return null;

  const registrosInvalidos =
    error.details?.inscripcionesInvalidas ?? [];

  const requiereReanalisis =
    error.status === 409 ||
    error.status === 422;

  const obtenerInscripcion = (registro) =>
    inscripciones.find(
      ({ curso, empleado }) =>
        empleado.empleadoId === registro.empleadoId &&
        curso.cursoId === registro.cursoId &&
        curso.fechaInicio === registro.fechaInicio,
    );

  return (
    <section
      role="alert"
      className="overflow-hidden rounded-2xl border border-red-200 bg-white"
    >
      <header className="flex items-start gap-4 bg-red-50 p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
          <AlertOctagon size={25} />
        </div>

        <div>
          <h3 className="font-bold text-red-900">
            No fue posible registrar las inscripciones
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-red-700">
            {error.mensaje}
          </p>

          {requiereReanalisis && (
            <p className="mt-2 text-xs text-red-700">
              El resultado del análisis podría haber cambiado.
              Verifica las incidencias antes de continuar.
            </p>
          )}
        </div>
      </header>

      {registrosInvalidos.length > 0 && (
        <div className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                titulo: "Solicitadas",
                valor: error.details?.totalSolicitadas,
                color: "text-slate-700",
              },
              {
                titulo: "Superaron la validación",
                valor: error.details?.totalValidas,
                color: "text-emerald-700",
              },
              {
                titulo: "Inválidas",
                valor: error.details?.totalInvalidas,
                color: "text-red-700",
              },
            ].map((item) => (
              <div
                key={item.titulo}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <p className="text-xs text-slate-500">
                  {item.titulo}
                </p>

                <p className={`mt-1 text-2xl font-bold ${item.color}`}>
                  {item.valor ?? 0}
                </p>
              </div>
            ))}
          </div>

          <div className="max-h-96 space-y-3 overflow-y-auto">
            {registrosInvalidos.map((registro, index) => {
              const inscripcion =
                obtenerInscripcion(registro);

              return (
                <article
                  key={`${registro.empleadoId}-${registro.cursoId}-${index}`}
                  className="rounded-xl border border-red-100 p-4"
                >
                  <p className="text-sm font-semibold text-slate-800">
                    {inscripcion
                      ? `${inscripcion.empleado.nombres} ${inscripcion.empleado.apellidos}`
                      : registro.empleadoId}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {inscripcion?.curso.codigoCurso ??
                      registro.cursoId}
                    {" · "}
                    {inscripcion?.curso.nombreCurso}
                  </p>

                  <div className="mt-3 space-y-2">
                    {(registro.incidencias ?? []).map(
                      (incidencia, i) => (
                        <div
                          key={`${incidencia.codigo}-${i}`}
                          className="flex items-start gap-2 text-xs leading-relaxed text-red-700"
                        >
                          <AlertCircle
                            size={15}
                            className="mt-0.5 shrink-0"
                          />

                          {incidencia.mensaje}
                        </div>
                      ),
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-red-100 p-4">
        <button
          type="button"
          onClick={onVolverRevision}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft size={16} />
          Volver a revisión
        </button>

        {requiereReanalisis && (
          <button
            type="button"
            onClick={onReanalizar}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
          >
            <RefreshCw size={16} />
            Volver a analizar
          </button>
        )}
      </footer>
    </section>
  );
};