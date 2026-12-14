export const ChartCard = ({
  title,
  description,
  action,
  footer,
  children,
  className = "",
}) => {
  return (
    <article
      className={`min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      <header className="flex items-start justify-between gap-4 px-5 pb-3 pt-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            {title}
          </h3>

          {description && (
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {description}
            </p>
          )}
        </div>

        {action}
      </header>

      <div className="px-5 pb-5 pt-3">
        {children}
      </div>

      {footer && (
        <footer className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-500">
          {footer}
        </footer>
      )}
    </article>
  );
};