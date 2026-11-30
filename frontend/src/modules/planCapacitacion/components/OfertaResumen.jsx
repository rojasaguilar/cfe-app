export const OfertaResumen = ({ resumen }) => {
  const items = [
    {
      label: "Cursos únicos",
      value: resumen.totalCursos,
      description: "Claves de cursos identificadas",
    },
    {
      label: "Ofertas disponibles",
      value: resumen.totalOfertas,
      description: "Programaciones encontradas",
    },
    {
      label: "Centros de capacitación",
      value: resumen.totalCenacs,
      description: "CENAC incluidos",
    },
    {
      label: "Errores de importación",
      value: resumen.totalErrores,
      description: "Filas que requieren revisión",
      error: resumen.totalErrores > 0,
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <article
          key={item.label}
          className={`rounded-xl border border-t-4 bg-white p-5 shadow-sm ${
            item.error
              ? "border-red-200 border-t-red-500"
              : "border-slate-200 border-t-[#006B45]"
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {item.label}
          </p>

          <p
            className={`mt-3 text-3xl font-bold tracking-tight ${
              item.error ? "text-red-600" : "text-[#006B45]"
            }`}
          >
            {item.value.toLocaleString("es-MX")}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {item.description}
          </p>
        </article>
      ))}
    </section>
  );
};