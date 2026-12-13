import { Link } from "react-router-dom";
import {
  Users,
  UserPlus,
  Pencil,
  CheckCircle2,
  LockKeyhole,
  Building2,
  ArrowRight,
} from "lucide-react";

export const NecesidadAccionesJefe = ({ necesidad }) => {
  const {
    necesidadid,
    espropia,
    puedeaportar,
    puedeeditaraporte,
    miaporte,
  } = necesidad;

  if (espropia) return null;

  const aportePath = `/necesidades/${necesidadid}/aportar`;

  return (
    <section
      className={`rounded-2xl border p-6 ${
        miaporte
          ? "border-emerald-200 bg-emerald-50/50"
          : "border-blue-200 bg-blue-50/50"
      }`}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div
            className={`rounded-xl p-3 ${
              miaporte
                ? "bg-emerald-100 text-emerald-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            {miaporte ? (
              <CheckCircle2 size={26} />
            ) : (
              <Building2 size={26} />
            )}
          </div>

          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                Participación de tu departamento
              </h2>

              {miaporte && (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Aportación registrada
                </span>
              )}
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
              {miaporte
                ? "Tu departamento ya participa en esta necesidad de capacitación."
                : puedeaportar
                  ? "Puedes incorporar empleados de tu departamento que también requieran esta capacitación."
                  : "Actualmente no es posible registrar aportaciones a esta necesidad."}
            </p>

            {miaporte && (
              <div className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-800">
                <Users size={17} />

                {miaporte.totalempleados} empleados propuestos
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-3">
          {puedeaportar && (
            <Link
              to={aportePath}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#006B45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#005438]"
            >
              <UserPlus size={18} />
              Participar
              <ArrowRight size={16} />
            </Link>
          )}

          {puedeeditaraporte && (
            <Link
              to={aportePath}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-5 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
            >
              <Pencil size={17} />
              Editar mi aportación
            </Link>
          )}

          {!puedeaportar && !puedeeditaraporte && (
            <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-medium text-slate-500">
              <LockKeyhole size={16} />
              Participación no disponible
            </span>
          )}
        </div>
      </div>
    </section>
  );
};