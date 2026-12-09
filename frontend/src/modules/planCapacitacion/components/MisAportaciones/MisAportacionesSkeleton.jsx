export const MisAportacionesSkeleton = () => {
  return (
    <div
      role="status"
      aria-label="Cargando aportación"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="space-y-8 motion-safe:animate-pulse">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-xl bg-slate-200" />

            <div className="space-y-3">
              <div className="h-3 w-32 rounded bg-slate-200" />
              <div className="h-6 w-40 rounded bg-slate-200" />
            </div>
          </div>

          <div className="h-8 w-24 rounded-full bg-slate-200" />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-slate-200" />

              <div className="space-y-2">
                <div className="h-3 w-24 rounded bg-slate-200" />
                <div className="h-4 w-36 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-28 rounded-xl bg-slate-100"
            />
          ))}
        </div>

        <div className="flex justify-end">
          <div className="h-11 w-36 rounded-xl bg-slate-200" />
        </div>
      </div>

      <span className="sr-only">Cargando información...</span>
    </div>
  );
};