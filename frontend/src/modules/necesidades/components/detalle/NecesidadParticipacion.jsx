import {
  Network,
  Globe,
  LockKeyhole,
  LockOpen,
} from "lucide-react";

export const NecesidadParticipacion = ({
  necesidad,
  onAction,
  disabled,
}) => {
  const isOpen = necesidad.aceptaaportes;

  return (
    <section
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${
        isOpen ? "border-blue-200" : "border-slate-200"
      }`}
    >
      <div
        className={`h-1 ${
          isOpen ? "bg-blue-500" : "bg-slate-300"
        }`}
      />

      <div className="flex flex-col gap-5 p-5 sm:p-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
              isOpen
                ? "bg-blue-50 text-blue-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Network size={25} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-slate-900">
                Participación departamental
              </h2>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  isOpen
                    ? "bg-blue-50 text-blue-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {isOpen
                  ? "Recibiendo aportaciones"
                  : "Aportaciones cerradas"}
              </span>
            </div>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
              {isOpen
                ? "Otros departamentos pueden participar proponiendo empleados y cursos para atender esta necesidad."
                : "Habilita la participación de otros departamentos para identificar necesidades de capacitación en común."}
            </p>

            <div className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-500">
              {necesidad.visibilidad === "PUBLICA" ? (
                <Globe size={15} />
              ) : (
                <LockKeyhole size={15} />
              )}

              Visibilidad: {necesidad.visibilidad}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            onAction(
              isOpen ? "CERRAR_APORTES" : "ABRIR_APORTES",
            )
          }
          className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isOpen
              ? "border border-slate-300 text-slate-700 hover:bg-slate-50"
              : "border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
          }`}
        >
          {isOpen ? (
            <LockKeyhole size={18} />
          ) : (
            <LockOpen size={18} />
          )}

          {isOpen
            ? "Cerrar aportaciones"
            : "Abrir aportaciones"}
        </button>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-3">
        <p className="text-xs leading-relaxed text-slate-500">
          Esta operación no aprueba ni rechaza la necesidad.
          Su estado permanecerá pendiente de resolución.
        </p>
      </div>
    </section>
  );
};