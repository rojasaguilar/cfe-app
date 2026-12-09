import { ChevronLeft, ChevronRight } from "lucide-react";

export const AporteOfertasPagination = ({
  page,
  pageSize,
  totalItems,
  onPageChange,
}) => {
  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / pageSize),
  );

  const firstItem =
    totalItems === 0 ? 0 : (page - 1) * pageSize + 1;

  const lastItem = Math.min(page * pageSize, totalItems);

  const buttonStyles = `
    inline-flex h-9 w-9 items-center justify-center
    rounded-lg border border-slate-200 bg-white
    text-slate-600 transition-colors
    hover:bg-slate-100
    disabled:cursor-not-allowed disabled:opacity-40
    disabled:hover:bg-white
    focus-visible:outline-none
    focus-visible:ring-2 focus-visible:ring-emerald-600
  `;

  return (
    <nav
      aria-label="Paginación de ofertas"
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4"
    >
      <p className="text-sm text-slate-500">
        Mostrando{" "}
        <span className="font-semibold text-slate-800">
          {firstItem}–{lastItem}
        </span>{" "}
        de{" "}
        <span className="font-semibold text-slate-800">
          {totalItems}
        </span>{" "}
        ofertas
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Página anterior"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={buttonStyles}
        >
          <ChevronLeft size={19} />
        </button>

        <span className="text-sm font-medium tabular-nums text-slate-600">
          {page} de {totalPages}
        </span>

        <button
          type="button"
          aria-label="Página siguiente"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={buttonStyles}
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </nav>
  );
};