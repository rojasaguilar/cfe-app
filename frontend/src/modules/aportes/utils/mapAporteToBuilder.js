export const mapAporteToBuilder = (aporte) => {
  return (aporte?.ofertas ?? []).map((oferta) => ({
    ofertaId: oferta.ofertaid,

    empleados: (oferta.empleados ?? []).map(
      (empleado) => empleado.empleadoid,
    ),
  }));
};