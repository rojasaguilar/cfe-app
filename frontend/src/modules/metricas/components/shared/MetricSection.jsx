import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

export const MetricSection = ({
  title,
  description,
  icon: Icon,
  actionLabel = "Ver detalle",
  actionHref,
  children,
  className = "",
}) => {
  return (
    <section className={`space-y-4 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-2.5 text-emerald-700">
              <Icon size={20} strokeWidth={1.8} />
            </div>
          )}

          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-800">
              {title}
            </h2>

            {description && (
              <p className="mt-0.5 text-xs text-slate-500">
                {description}
              </p>
            )}
          </div>
        </div>

        {actionHref && (
          <Link
            to={actionHref}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50"
          >
            {actionLabel}
            <ArrowUpRight size={15} />
          </Link>
        )}
      </div>

      {children}
    </section>
  );
};