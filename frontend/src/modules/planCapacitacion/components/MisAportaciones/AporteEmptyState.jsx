import {
  ClipboardPlus,
  ArrowRight,
  BookOpen,
  Users,
  Send,
} from "lucide-react";
import { Link } from "react-router-dom";

const pasos = [
  {
    icon: BookOpen,
    titulo: "Selecciona los cursos",
    descripcion: "Consulta la oferta disponible del plan.",
  },
  {
    icon: Users,
    titulo: "Propón a tus empleados",
    descripcion: "Selecciona los participantes de tu departamento.",
  },
  {
    icon: Send,
    titulo: "Envía tu aportación",
    descripcion: "Capacitación revisará tu propuesta.",
  },
];

export const AporteEmptyState = ({ createPath }) => {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col items-center px-6 py-12 text-center sm:py-16">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-50 ring-1 ring-emerald-100">
          <ClipboardPlus
            size={38}
            className="text-emerald-700"
            strokeWidth={1.5}
          />
        </div>

        <span className="mb-3 text-xs font-semibold uppercase tracking-widest text-emerald-700">
          Plan de capacitación
        </span>

        <h2 className="text-2xl font-bold text-slate-900">
          Aún no has generado una aportación
        </h2>

        <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-500">
          Participa en la planeación de capacitación seleccionando
          los cursos y proponiendo a los empleados de tu
          departamento que requieren asistir.
        </p>

        <Link
          to={createPath}
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
        >
          <ClipboardPlus size={19} />
          Generar aportación
          <ArrowRight size={17} />
        </Link>
      </div>

      <div className="grid divide-y divide-slate-200 border-t border-slate-200 bg-slate-50/70 md:grid-cols-3 md:divide-x md:divide-y-0">
        {pasos.map(({ icon: Icon, titulo, descripcion }, index) => (
          <div key={titulo} className="p-6">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">
                0{index + 1}
              </span>

              <Icon size={19} className="text-emerald-700" />
            </div>

            <h3 className="text-sm font-semibold text-slate-800">
              {titulo}
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              {descripcion}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};