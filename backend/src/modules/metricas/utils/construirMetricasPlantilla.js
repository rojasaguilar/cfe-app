import {
  calcularPorcentaje,
} from "./calcularIndicadores.js";

export const construirResumenPlantilla = (registro) => {
  const {
    plazasAutorizadas,
    plazasOcupadas,
    plazasVacantes,
  } = registro;

  return {
    ...registro,

    porcentajeOcupacion: calcularPorcentaje(
      plazasOcupadas,
      plazasAutorizadas,
    ),

    porcentajeVacantes: calcularPorcentaje(
      plazasVacantes,
      plazasAutorizadas,
    ),
  };
};

export const construirDistribucionPlantilla = (resumen) => {
  const distribucion = [
    {
      estado: "OCUPADA",
      total: resumen.plazasOcupadas,
    },
    {
      estado: "VACANTE",
      total: resumen.plazasVacantes,
    },
  ];

  return distribucion.map((registro) => ({
    ...registro,

    porcentaje: calcularPorcentaje(
      registro.total,
      resumen.plazasAutorizadas,
    ),
  }));
};