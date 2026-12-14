import {
  CalendarDays,
  ClipboardList,
  UsersRound,
  Network,
  BookOpen,
  ChartNoAxesCombined,
  GraduationCap,
} from "lucide-react";

export const AccesosAdministrador = [
  {
    id: "planes",
    titulo: "Planes de capacitación",
    descripcion:
      "Administra los planes, ofertas y aportaciones de los departamentos.",
    href: "/planes-capacitacion",
    icon: CalendarDays,
    color: "emerald",
  },
  {
    id: "necesidades",
    titulo: "Necesidades de capacitación",
    descripcion:
      "Revisa y gestiona las solicitudes de capacitación de los departamentos.",
    href: "/necesidades",
    icon: ClipboardList,
    color: "amber",
  },
  {
    id: "empleados",
    titulo: "Gestión de empleados",
    descripcion:
      "Consulta y administra la información de los trabajadores.",
    href: "/empleados",
    icon: UsersRound,
    color: "blue",
  },
  {
    id: "organigrama",
    titulo: "Organigrama",
    descripcion:
      "Administra la estructura organizacional, departamentos, puestos y plazas.",
    href: "/organigrama",
    icon: Network,
    color: "violet",
  },
  {
    id: "baterias",
    titulo: "Baterías de capacitación",
    descripcion:
      "Administra los requisitos de capacitación correspondientes a cada puesto.",
    href: "/baterias",
    icon: BookOpen,
    color: "slate",
  },
  {
    id: "metricas",
    titulo: "Indicadores y métricas",
    descripcion:
      "Consulta el DAC, créditos, programación y situación de la plantilla laboral.",
    href: "/metricas",
    icon: ChartNoAxesCombined,
    color: "emerald",
  },
];

export const AccesosJefeDepartamento = [
  {
    id: "planes",
    titulo: "Plan de capacitación",
    descripcion:
      "Consulta la oferta disponible y realiza las aportaciones de tu departamento.",
    href: "/planes-capacitacion",
    icon: CalendarDays,
    color: "emerald",
  },
  {
    id: "necesidades",
    titulo: "Necesidades de capacitación",
    descripcion:
      "Propón nuevas necesidades y consulta el estado de tus solicitudes.",
    href: "/necesidades",
    icon: ClipboardList,
    color: "amber",
  },
];

export const AccesosEmpleado = [
  {
    id: "kardex",
    titulo: "Mi kardex",
    descripcion:
      "Consulta tu historial de capacitación y cursos acreditados.",
    href: "/mi-kardex",
    icon: GraduationCap,
    color: "emerald",
  },
];