import { BookOpen, GraduationCap, CheckCircle2 } from "lucide-react";

import { getNombreCurso } from "./../../utils/necesidadDetalle.utils.js";

export const NecesidadCursos = ({
  cursos = [],
  cursoAsignadoId,
  cursoAsignado,
}) => {
  const definitivo =
    cursoAsignado ?? cursos.find((curso) => curso.cursoid === cursoAsignadoId);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 p-6">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
          <BookOpen size={22} />
        </div>

        <div className="flex-1">
          <h2 className="font-semibold text-slate-900">
            Cursos de capacitación
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Alternativas propuestas para atender la necesidad
          </p>
        </div>

        <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">
          {cursos.length}
        </span>
      </div>

      <div className="space-y-5 p-6">
        {cursoAsignadoId && (
          <div className="flex items-start gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
              <GraduationCap size={25} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Curso definitivo
              </p>

              <h3 className="mt-2 break-words font-semibold text-emerald-900">
                {definitivo ? getNombreCurso(definitivo) : "Curso asignado"}
              </h3>

              <p className="mt-1 break-all text-xs text-emerald-700">
                {definitivo?.codigocurso ?? cursoAsignadoId}
              </p>
            </div>

            <CheckCircle2 size={22} className="shrink-0 text-emerald-600" />
          </div>
        )}

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Cursos sugeridos
          </h3>

          {cursos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
              <BookOpen size={30} className="mx-auto mb-3 text-slate-300" />

              <p className="text-sm font-medium text-slate-600">
                No se propusieron cursos
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Capacitación podrá seleccionar uno del catálogo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {cursos.map((curso) => {
                const isDefinitivo = curso.cursoid === cursoAsignadoId;

                return (
                  <div
                    key={curso.cursoid}
                    className={`flex items-start gap-3 rounded-xl border p-4 ${
                      isDefinitivo
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="rounded-lg bg-slate-100 p-2.5 text-slate-500">
                      <BookOpen size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-500">
                        {curso.codigocurso}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {getNombreCurso(curso)}
                      </p>

                      {isDefinitivo && (
                        <span className="mt-2 inline-block rounded-md bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700">
                          Curso seleccionado
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
