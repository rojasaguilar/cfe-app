export const NecesidadDetalleSkeleton = () => (
  <div
    role="status"
    aria-label="Cargando necesidad"
    className="animate-pulse space-y-6"
  >
    <div className="h-4 w-56 rounded bg-slate-200" />

    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-8">
      <div className="h-16 w-16 shrink-0 rounded-xl bg-slate-100" />

      <div className="flex-1 space-y-3">
        <div className="h-3 w-40 rounded bg-slate-100" />
        <div className="h-7 w-2/3 rounded bg-slate-200" />
        <div className="h-4 w-1/3 rounded bg-slate-100" />
      </div>
    </div>

    <div className="h-28 rounded-2xl border border-slate-200 bg-white" />

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="h-4 w-32 rounded bg-slate-100" />
          <div className="h-8 w-16 rounded bg-slate-200" />
          <div className="h-3 w-full rounded bg-slate-100" />
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
      <div className="h-80 rounded-2xl border border-slate-200 bg-white xl:col-span-3" />

      <div className="h-80 rounded-2xl border border-slate-200 bg-white xl:col-span-2" />
    </div>

    <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
  </div>
);