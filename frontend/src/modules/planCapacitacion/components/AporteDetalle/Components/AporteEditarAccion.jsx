import { Link } from "react-router-dom";
import {
  PencilLine,
  AlertCircle,
  FilePenLine,
  ArrowRight,
  LockKeyhole,
} from "lucide-react";

export const AporteEditarAccion = ({
  planId,
  aporteId,
  estado,
  plan,
  motivoRechazo,
}) => {
  const isRechazada = estado === "RECHAZADA";
  const isBorrador = estado === "BORRADOR";

  const isPlanDisponible =
    plan?.estado === "ABIERTO" &&
    new Date(plan?.validohasta).getTime() > Date.now();

  if (!isRechazada && !isBorrador) {
    return null;
  }

  const styles = isRechazada
    ? {
        border: "border-red-200",
        bar: "bg-red-500",
        icon: "bg-red-100 text-red-600",
        badge: "bg-red-50 text-red-700 border-red-200",
        title: "Aportación rechazada",
        description:
          "Revisa las observaciones del área de capacitación y realiza las correcciones necesarias antes de volver a enviar tu aportación.",
    button: "Corregir aportación",
      }
    : {
        border: "border-blue-200",
        bar: "bg-blue-500",
        icon: "bg-blue-100 text-blue-600",
        badge: "bg-blue-50 text-blue-700 border-blue-200",
        title: "Aportación en borrador",
        description:
          "Puedes continuar editando los cursos y empleados propuestos antes de enviar tu aportación a revisión.",
        button: "Continuar editando",
      };

  const Icon = isRechazada ? AlertCircle : FilePenLine;

  const editPath =
    `/planes-capacitacion/${planId}/aportes/${aporteId}/editar`;

  return (
    <section
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${styles.border}`}
    >
      {/* Indicador superior */}

      <div className={`h-1 ${styles.bar}`} />

      <div className="space-y-5 p-5 sm:p-6">

        {/* Información principal */}

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}
            >
              <Icon size={25} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  {styles.title}
                </h2>

                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium ${styles.badge}`}
                >
                  {isRechazada
                    ? "Requiere correcciones"
                    : "Pendiente de envío"}
                </span>
              </div>

              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                {styles.description}
              </p>
            </div>
          </div>

          {/* Botón de edición */}

          {isPlanDisponible && (
            <Link
              to={editPath}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#006B45] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <PencilLine size={18} />

              {styles.button}

              <ArrowRight size={16} />
            </Link>
          )}
        </div>

        {/* Motivo de rechazo */}

        {isRechazada && motivoRechazo && (
          <div className="rounded-xl border border-red-100 bg-red-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
              <AlertCircle size={16} />

              Observaciones del área de capacitación
            </div>

            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-red-700">
              {motivoRechazo}
            </p>
          </div>
        )}

        {/* Plan no disponible */}

        {!isPlanDisponible && (
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <LockKeyhole
              size={18}
              className="mt-0.5 shrink-0 text-slate-500"
            />

            <div>
              <p className="text-sm font-semibold text-slate-700">
                Edición no disponible
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                El periodo de recepción de aportaciones ha
                finalizado o el plan de capacitación ya no
                se encuentra abierto.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};