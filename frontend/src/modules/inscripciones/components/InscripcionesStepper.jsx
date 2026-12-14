import {
  Settings2,
  FileSpreadsheet,
  ClipboardCheck,
  CheckCircle2,
  Check,
} from "lucide-react";

const pasos = [
  {
    id: 0,
    titulo: "Configuración",
    descripcion: "Plan y archivo",
    icon: Settings2,
  },
  {
    id: 1,
    titulo: "Previsualización",
    descripcion: "Validación del archivo",
    icon: FileSpreadsheet,
  },
  {
    id: 2,
    titulo: "Revisión",
    descripcion: "Selección de participantes",
    icon: ClipboardCheck,
  },
  {
    id: 3,
    titulo: "Confirmación",
    descripcion: "Registro de inscripciones",
    icon: CheckCircle2,
  },
];

export const InscripcionStepper = ({
  pasoActual,
  finalizado = false,
}) => {
  const progreso = finalizado
    ? 100
    : (pasoActual / (pasos.length - 1)) * 100;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-5 py-7 shadow-sm sm:px-8">
      <div className="relative">
        <div className="absolute left-[12.5%] right-[12.5%] top-6 h-0.5 bg-slate-200">
          <div
            className="h-full bg-emerald-600 transition-all duration-500"
            style={{ width: `${progreso}%` }}
          />
        </div>

        <ol className="relative grid grid-cols-4">
          {pasos.map((paso) => {
            const Icon = paso.icon;

            const completado =
              finalizado || paso.id < pasoActual;

            const activo =
              !finalizado && paso.id === pasoActual;

            return (
              <li
                key={paso.id}
                aria-current={activo ? "step" : undefined}
                className="flex flex-col items-center text-center"
              >
                <div
                  className={`
                    flex h-12 w-12 items-center justify-center
                    rounded-full border-2 transition-all duration-300
                    ${
                      completado
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : activo
                          ? "border-emerald-600 bg-emerald-50 text-emerald-700 ring-4 ring-emerald-100"
                          : "border-slate-200 bg-white text-slate-400"
                    }
                  `}
                >
                  {completado ? (
                    <Check size={22} strokeWidth={2.5} />
                  ) : (
                    <Icon size={21} />
                  )}
                </div>

                <span
                  className={`mt-3 text-xs font-semibold sm:text-sm ${
                    activo
                      ? "text-emerald-700"
                      : completado
                        ? "text-slate-800"
                        : "text-slate-400"
                  }`}
                >
                  {paso.titulo}
                </span>

                <span className="mt-1 hidden text-xs text-slate-500 lg:block">
                  {paso.descripcion}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};