export const MetricasSkeleton = () => {
  return (
    <div
      role="status"
      aria-label="Cargando métricas"
      className="animate-pulse space-y-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-40 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex justify-between">
              <div className="h-4 w-28 rounded bg-slate-200" />
              <div className="h-10 w-10 rounded-xl bg-slate-100" />
            </div>

            <div className="mt-5 h-8 w-24 rounded bg-slate-200" />

            <div className="mt-3 h-3 w-36 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="h-4 w-44 rounded bg-slate-200" />

            <div className="mt-6 h-64 rounded-xl bg-slate-50" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-6 h-4 w-52 rounded bg-slate-200" />

        <div className="space-y-4">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              className="h-10 rounded-lg bg-slate-100"
            />
          ))}
        </div>
      </div>
    </div>
  );
};