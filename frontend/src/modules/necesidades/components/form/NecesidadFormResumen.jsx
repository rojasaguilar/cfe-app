import {
  ClipboardList,
  Users,
  BookOpen,
  CheckCircle2,
  Circle,
  Save,
  Send,
  Loader2,
  Info,
} from "lucide-react";

export const NecesidadFormResumen = ({
  tema,
  totalEmpleados,
  totalCursos,
  saving,
  onSaveDraft,
  onSend,
  onCancel,
  mode = "create",
}) => {
  const requisitos = [
    {
      label: "Tema de capacitación definido",
      completed: tema.trim().length > 0,
    },
    {
      label: "Al menos un empleado propuesto",
      completed: totalEmpleados > 0,
    },
  ];

  const isComplete = requisitos.every(
    (requisito) => requisito.completed,
  );

  const isEditing = mode === "edit";

  return (
    <aside className="space-y-4 xl:sticky xl:top-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-[#006B45]">
            <ClipboardList size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Resumen de solicitud
            </h2>

            <p className="text-xs text-slate-500">
              {isEditing ? "Cambios realizados" : "Nueva necesidad"}
            </p>
          </div>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Tema de capacitación
            </p>

            <p className="mt-2 wrap-break-word text-sm font-medium text-slate-800">
              {tema.trim() || "Sin definir"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-emerald-50 p-4">
              <Users size={19} className="text-emerald-700" />

              <p className="mt-3 text-2xl font-bold text-emerald-800">
                {totalEmpleados}
              </p>

              <p className="text-xs font-medium text-emerald-700">
                Empleados
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <BookOpen size={19} className="text-blue-700" />

              <p className="mt-3 text-2xl font-bold text-blue-800">
                {totalCursos}
              </p>

              <p className="text-xs font-medium text-blue-700">
                Cursos sugeridos
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Requisitos de la solicitud
            </p>

            {requisitos.map(({ label, completed }) => (
              <div
                key={label}
                className="flex items-center gap-2 text-sm"
              >
                {completed ? (
                  <CheckCircle2
                    size={17}
                    className="shrink-0 text-emerald-600"
                  />
                ) : (
                  <Circle
                    size={17}
                    className="shrink-0 text-slate-300"
                  />
                )}

                <span
                  className={
                    completed ? "text-slate-700" : "text-slate-400"
                  }
                >
                  {label}
                </span>
              </div>
            ))}
          </div>

          <div
            className={`rounded-xl p-3 text-xs font-medium ${
              isComplete
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {isComplete
              ? "La solicitud está lista para registrarse."
              : "Completa los campos obligatorios para continuar."}
          </div>

          <div className="space-y-3">
            <button
              type="button"
              disabled={saving}
              onClick={onSend}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#006B45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#005537] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}

              Enviar solicitud
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={onSaveDraft}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <Save size={17} />

              {isEditing ? "Guardar cambios" : "Guardar borrador"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={onCancel}
              className="w-full rounded-lg py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
        <Info
          size={18}
          className="mt-0.5 shrink-0 text-blue-600"
        />

        <div className="text-xs leading-relaxed text-blue-800">
          <p className="mb-1 font-semibold">
            ¿Qué sucede al enviar la solicitud?
          </p>

          El área de Capacitación recibirá la necesidad para su
          análisis y resolución. Una vez enviada, no podrás
          modificarla mientras esté pendiente de revisión.
        </div>
      </div>
    </aside>
  );
};