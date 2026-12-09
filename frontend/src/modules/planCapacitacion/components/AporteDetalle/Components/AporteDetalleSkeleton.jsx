const SkeletonBlock = ({ className = "" }) => (
  <div className={`rounded-lg bg-slate-200/80 ${className}`} />
);

const SkeletonCard = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ${className}`}
  >
    {children}
  </div>
);

const HeaderSkeleton = () => (
  <div className="space-y-5">
    <SkeletonBlock className="h-4 w-44" />

    <SkeletonCard>
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <SkeletonBlock className="h-16 w-16 shrink-0 rounded-xl" />

          <div className="space-y-3">
            <SkeletonBlock className="h-3 w-32" />
            <SkeletonBlock className="h-7 w-48 sm:w-64" />
            <SkeletonBlock className="h-4 w-40" />
          </div>
        </div>

        <SkeletonBlock className="h-8 w-28 rounded-full" />
      </div>
    </SkeletonCard>
  </div>
);

const ResumenSkeleton = () => (
  <div className="space-y-4">
    <div className="space-y-2">
      <SkeletonBlock className="h-5 w-52" />
      <SkeletonBlock className="h-3 w-64 max-w-full" />
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <SkeletonCard key={index}>
          <div className="flex items-center justify-between gap-3">
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-11 w-11 rounded-xl" />
          </div>

          <SkeletonBlock className="mt-4 h-9 w-16" />
          <SkeletonBlock className="mt-3 h-3 w-32" />
        </SkeletonCard>
      ))}
    </div>
  </div>
);

const InformacionSkeleton = () => (
  <SkeletonCard className="h-full">
    <div className="mb-7 flex items-center gap-3">
      <SkeletonBlock className="h-10 w-10 rounded-xl" />

      <div className="space-y-2">
        <SkeletonBlock className="h-5 w-40" />
        <SkeletonBlock className="h-3 w-48" />
      </div>
    </div>

    <div className="grid gap-6 sm:grid-cols-2">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <SkeletonBlock className="h-10 w-10 shrink-0 rounded-xl" />

          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-4 w-32 max-w-full" />
          </div>
        </div>
      ))}
    </div>

    <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
      <div className="mb-5 flex justify-between gap-3">
        <SkeletonBlock className="h-4 w-32" />
        <SkeletonBlock className="h-6 w-20 rounded-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SkeletonBlock className="h-20" />
        <SkeletonBlock className="h-20" />
      </div>
    </div>
  </SkeletonCard>
);

const TimelineSkeleton = () => (
  <SkeletonCard className="h-full">
    <div className="mb-8 flex items-center gap-3">
      <SkeletonBlock className="h-10 w-10 rounded-xl" />

      <div className="space-y-2">
        <SkeletonBlock className="h-5 w-32" />
        <SkeletonBlock className="h-3 w-40" />
      </div>
    </div>

    <div className="space-y-8">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex items-start gap-4">
          <SkeletonBlock className="h-10 w-10 shrink-0 rounded-full" />

          <div className="flex-1 space-y-3">
            <SkeletonBlock className="h-4 w-40 max-w-full" />
            <SkeletonBlock className="h-3 w-28" />
            <SkeletonBlock className="h-3 w-full" />
            <SkeletonBlock className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  </SkeletonCard>
);

const OfertasSkeleton = () => (
  <div className="space-y-5">
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-3">
        <SkeletonBlock className="h-6 w-44" />
        <SkeletonBlock className="h-3 w-64 max-w-full" />
      </div>

      <SkeletonBlock className="h-8 w-20" />
    </div>

    <SkeletonCard>
      <div className="grid gap-3 lg:grid-cols-5">
        <SkeletonBlock className="h-11 lg:col-span-3" />
        <SkeletonBlock className="h-11" />
        <SkeletonBlock className="h-11" />
      </div>
    </SkeletonCard>

    {Array.from({ length: 2 }, (_, index) => (
      <SkeletonCard key={index}>
        <div className="flex items-center gap-4">
          <SkeletonBlock className="h-12 w-12 shrink-0 rounded-xl" />

          <div className="flex-1 space-y-3">
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-6 w-64 max-w-full" />
            <SkeletonBlock className="h-3 w-32" />
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <SkeletonBlock className="h-12" />
          <SkeletonBlock className="h-12" />
          <SkeletonBlock className="h-12" />
        </div>

        <SkeletonBlock className="mt-5 h-20 rounded-xl" />
        <SkeletonBlock className="mt-5 h-12 rounded-xl" />
      </SkeletonCard>
    ))}
  </div>
);

export const AporteDetalleSkeleton = () => {
  return (
    <div role="status" aria-label="Cargando detalle de aportación">
      <span className="sr-only">
        Consultando información de la aportación...
      </span>

      <div
        aria-hidden="true"
        className="space-y-7 motion-safe:animate-pulse"
      >
        <HeaderSkeleton />

        <ResumenSkeleton />

        <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-5">
          <div className="min-w-0 xl:col-span-3">
            <InformacionSkeleton />
          </div>

          <div className="min-w-0 xl:col-span-2">
            <TimelineSkeleton />
          </div>
        </div>

        <OfertasSkeleton />
      </div>
    </div>
  );
};