const variantes = {
  default: {
    card: "border-slate-200 bg-white",
    icon: "bg-slate-100 text-slate-600",
    value: "text-slate-900",
    label: "text-slate-500",
    description: "text-slate-500",
  },
  primary: {
    card: "border-emerald-800 bg-gradient-to-br from-emerald-800 to-emerald-950",
    icon: "bg-white/10 text-emerald-100",
    value: "text-white",
    label: "text-emerald-100",
    description: "text-emerald-200",
  },
  success: {
    card: "border-emerald-200 bg-white",
    icon: "bg-emerald-50 text-emerald-700",
    value: "text-emerald-700",
    label: "text-slate-500",
    description: "text-slate-500",
  },
  warning: {
    card: "border-amber-200 bg-white",
    icon: "bg-amber-50 text-amber-600",
    value: "text-amber-700",
    label: "text-slate-500",
    description: "text-slate-500",
  },
  info: {
    card: "border-blue-200 bg-white",
    icon: "bg-blue-50 text-blue-600",
    value: "text-slate-900",
    label: "text-slate-500",
    description: "text-slate-500",
  },
};

export const MetricCard = ({
  label,
  value,
  icon: Icon,
  description,
  badge,
  variant = "default",
  children,
  className = "",
}) => {
  const styles = variantes[variant] ?? variantes.default;

  return (
    <article
      className={`relative flex min-h-40 flex-col justify-between overflow-hidden rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md ${styles.card} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={`text-sm font-medium ${styles.label}`}>
          {label}
        </p>

        {Icon && (
          <div className={`rounded-xl p-2.5 ${styles.icon}`}>
            <Icon size={19} strokeWidth={1.8} />
          </div>
        )}
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap items-baseline gap-2">
          <span
            className={`text-3xl font-bold tracking-tight tabular-nums ${styles.value}`}
          >
            {value ?? "—"}
          </span>

          {badge}
        </div>

        {description && (
          <p className={`mt-2 text-xs leading-relaxed ${styles.description}`}>
            {description}
          </p>
        )}
      </div>

      {children && <div className="mt-4">{children}</div>}
    </article>
  );
};