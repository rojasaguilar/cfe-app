import * as XLSX from "xlsx";

export const normalizeText = (value) =>
  String(value ?? "").trim();

export const normalizeCode = (value) =>
  normalizeText(value).toUpperCase();

export const normalizeSearch = (value) =>
  normalizeText(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const parseExcelDate = (value, date1904 = false) => {
  if (typeof value !== "number") {
    throw new Error("Formato de fecha de Excel inválido");
  }

  const date = XLSX.SSF.parse_date_code(value, { date1904 });

  if (!date) {
    throw new Error("Fecha inválida");
  }

  const year = String(date.y).padStart(4, "0");
  const month = String(date.m).padStart(2, "0");
  const day = String(date.d).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const parseInscritos = (value) => {
  const text = normalizeText(value).toUpperCase();

  // Sin información de ocupación
  if (!text) {
    return {
      inscritos: null,
      capacidad: null,
      lleno: false,
    };
  }

  // Oferta marcada explícitamente como llena
  if (text === "LLENO") {
    return {
      inscritos: null,
      capacidad: null,
      lleno: true,
    };
  }

  // Formatos numéricos: "30/30", "0 / 100", "0"
  const match = text.match(/^(\d+)(?:\s*\/\s*(\d+))?$/);

  if (!match) {
    throw new Error(`Formato de inscritos inválido: ${text}`);
  }

  const inscritos = Number(match[1]);

  const capacidad =
    match[2] !== undefined ? Number(match[2]) : null;

  return {
    inscritos,
    capacidad,
    lleno: capacidad !== null && inscritos >= capacidad,
  };
};

export const parsePositiveNumber = (value, field) => {
  if (value === null || value === undefined || value === "") {
    throw new Error(`${field} es obligatorio`);
  }

  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`${field} debe ser un número positivo`);
  }

  return number;
};

export const formatDate = (value) => {
  if (!value) return "—";

  const [year, month, day] = value.split("-");

  return `${day}/${month}/${year}`;
};