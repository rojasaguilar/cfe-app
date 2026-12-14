import {
  Home,
  Network,
  Users,
  BookOpen,
  ListChecks,
  CalendarCheck,
  ClipboardList,
  ClipboardCheck,
  ChartNoAxesCombined,
  LayoutDashboard,
  GraduationCap,
  UsersRound,
  Building2,
  BriefcaseBusiness,
  Lightbulb,
} from "lucide-react";

export const Roles = Object.freeze({
  ADMINISTRADOR: "administrador",
  JEFE_DEPARTAMENTO: "jefe-departamento",
  EMPLEADO: "empleado",
});

export const RolesLabels = {
  [Roles.ADMINISTRADOR]: "Administrador",
  [Roles.JEFE_DEPARTAMENTO]: "Jefe de departamento",
  [Roles.EMPLEADO]: "Empleado",
};

const RolesGestion = [
  Roles.ADMINISTRADOR,
  Roles.JEFE_DEPARTAMENTO,
];

export const navItems = [
  {
    id: "principal",
    label: "General",
    items: [
      {
        id: "home",
        icon: Home,
        label: "Inicio",
        href: "/home",
        roles: Object.values(Roles),
      },
    ],
  },
  {
    id: "administracion",
    label: "Administración",
    items: [
      {
        id: "organigrama",
        icon: Network,
        label: "Organigrama",
        roles: RolesGestion,
        subItems: [
          {
            id: "departamentos",
            icon: Building2,
            label: "Departamentos",
            href: "/organigrama",
          },
          {
            id: "puestos",
            icon: BriefcaseBusiness,
            label: "Puestos",
            href: "/puestos",
          },
        ],
      },
      {
        id: "empleados",
        icon: Users,
        label: "Empleados",
        href: "/empleados",
        roles: RolesGestion,
      },
    ],
  },
  {
    id: "capacitacion",
    label: "Capacitación",
    items: [
      {
        id: "cursos",
        icon: BookOpen,
        label: "Cursos",
        href: "/cursos",
        roles: RolesGestion,
      },
      {
        id: "baterias",
        icon: ListChecks,
        label: "Baterías de capacitación",
        href: "/baterias",
        roles: RolesGestion,
      },
      {
        id: "planes",
        icon: CalendarCheck,
        label: "Plan de capacitación",
        href: "/planes-capacitacion",
        roles: RolesGestion,
      },
      {
        id: "necesidades",
        icon: Lightbulb,
        label: "Necesidades",
        href: "/necesidades",
        roles: RolesGestion,
      },
      {
        id: "inscripciones",
        icon: ClipboardList,
        label: "Inscripciones",
        roles: [Roles.ADMINISTRADOR],
        subItems: [
          {
            id: "inscripciones-plan",
            icon: CalendarCheck,
            label: "Plan de capacitación",
            href: "/inscripciones/plan",
          },
          {
            id: "inscripciones-necesidades",
            icon: Users,
            label: "Necesidades",
            href: "/inscripciones/necesidades",
          },
        ],
      },
    ],
  },
  {
    id: "analisis",
    label: "Análisis y seguimiento",
    items: [
      {
        id: "metricas",
        icon: ChartNoAxesCombined,
        label: "Métricas",
        roles: [Roles.ADMINISTRADOR],
        subItems: [
          {
            id: "metricas-resumen",
            icon: LayoutDashboard,
            label: "Panel general",
            href: "/metricas",
            end: true,
          },
          {
            id: "metricas-capacitacion",
            icon: GraduationCap,
            label: "Capacitación",
            href: "/metricas/capacitacion",
          },
          {
            id: "metricas-creditos",
            icon: ClipboardCheck,
            label: "Créditos",
            href: "/metricas/creditos",
            end: true,
          },
          {
            id: "metricas-empleados",
            icon: UsersRound,
            label: "Avance por trabajador",
            href: "/metricas/creditos/empleados",
          },
          {
            id: "metricas-plantilla",
            icon: Building2,
            label: "Plantilla laboral",
            href: "/metricas/plantilla",
          },
        ],
      },
    ],
  },
];