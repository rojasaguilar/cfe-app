import { AccesoRapidoCard } from "./AccesoRapidoCard.jsx";

export const AccesosRapidos = ({
  accesos = [],
  columnas = 3,
}) => {
  const distribucion =
    columnas === 2
      ? "sm:grid-cols-2"
      : "sm:grid-cols-2 xl:grid-cols-3";

  return (
    <div className={`grid gap-4 ${distribucion}`}>
      {accesos.map((acceso) => (
        <AccesoRapidoCard
          key={acceso.id}
          {...acceso}
        />
      ))}
    </div>
  );
};