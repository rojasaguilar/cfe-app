import {
  ModalidadesKardex,
  IncidenciaInscripcion as Incidencia,
} from "../constants/inscripcion.constants.js";

import {
  normalizarTexto,
  crearIncidencia,
} from "./inscripcion.utils.js";

const modalidadesPermitidas = new Map(
  ModalidadesKardex.map((modalidad) => [
    normalizarTexto(modalidad),
    modalidad,
  ]),
);

const equivalencias = new Map([
  [
    "PRESENCIAL",
    [
      "PRESENCIAL",
      "SITIO",
    ],
  ],
  [
    "A DISTANCIA",
    [
      "DISTANCIA (S)",
      "DISTANCIA (A)",
      "VIDEOCONFERENCIA (S)",
    ],
  ],
  [
    "MIXTA",
    [
      "B-LEARNING (S)",
      "MIXTO (VIDEOCONF / DISTANCIA) (S)",
    ],
  ],
]);

export const sonModalidadesCompatibles = (
  modalidadCSV,
  modalidadOferta,
) => {
  const csv = normalizarTexto(modalidadCSV);
  const oferta = normalizarTexto(modalidadOferta);

  if (!csv || !oferta) {
    return false;
  }

  if (csv === oferta) {
    return modalidadesPermitidas.has(oferta);
  }

  return equivalencias.get(csv)?.includes(oferta) ?? false;
};

export const homologarModalidad = (
  modalidadCSV,
  modalidadOferta,
) => {
  const csv = normalizarTexto(modalidadCSV);
  const oferta = normalizarTexto(modalidadOferta);

  const modalidad = modalidadesPermitidas.get(oferta) ?? null;

  if (!modalidad) {
    return {
      modalidad: null,
      requiereRevision: true,
      incidencia: crearIncidencia(
        Incidencia.MODALIDAD_NO_DEFINIDA,
        "La oferta no tiene una modalidad válida definida.",
      ),
    };
  }

  if (!csv) {
    return {
      modalidad,
      requiereRevision: false,
      incidencia: null,
    };
  }

  const modalidadReconocida =
    equivalencias.has(csv) ||
    modalidadesPermitidas.has(csv);

  if (!modalidadReconocida) {
    return {
      modalidad,
      requiereRevision: true,
      incidencia: crearIncidencia(
        Incidencia.MODALIDAD_NO_RECONOCIDA,
        `La modalidad "${modalidadCSV}" requiere revisión.`,
      ),
    };
  }

  if (!sonModalidadesCompatibles(csv, oferta)) {
    return {
      modalidad,
      requiereRevision: true,
      incidencia: crearIncidencia(
        Incidencia.MODALIDAD_NO_COINCIDENTE,
        "La modalidad del CSV no coincide con la modalidad de la oferta.",
      ),
    };
  }

  return {
    modalidad,
    requiereRevision: false,
    incidencia: null,
  };
};