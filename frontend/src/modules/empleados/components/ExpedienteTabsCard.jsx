import { useState } from "react";
import { Divider, Paper, Tab, Tabs } from "@mui/material";
import KardexTable from "./KardexTable";

const formatDate = (date) => {
  if (!date) return "No disponible";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const InfoItem = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 py-2.5 border-b border-slate-100 last:border-b-0">
    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 sm:w-40 shrink-0">
      {label}
    </span>

    <span className="text-sm font-medium text-slate-800 wrap-break-word">
      {value || "No disponible"}
    </span>
  </div>
);

const DatosPersonales = ({ empleado }) => {
  const datos = empleado?.datosPersonales || empleado || {};

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 p-6">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">
          Identidad
        </h3>

        <InfoItem
          label="Fecha de nacimiento"
          value={formatDate(datos.fechanacimiento)}
        />

        <InfoItem label="Estado civil" value={datos.estadocivil} />
      </div>

      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">
          Información de contacto
        </h3>

        <InfoItem label="Domicilio" value={datos.domicilio} />
        <InfoItem label="Teléfono" value={datos.telefono} />
        <InfoItem label="Correo" value={datos.correo} />
      </div>
    </div>
  );
};

export const ExpedienteTabsCard = ({ empleado, kardex, cuentaUsuario }) => {
  const [informationTab, setInformationTab] = useState(0);

  const renderTabContent = () => {
    switch (informationTab) {
      case 0:
        return <DatosPersonales empleado={empleado} />;

      case 1:
        return <KardexTable cursos={kardex?.cursos} />;

      case 2:
        return (
          <div className="p-6">
            {/* Aquí irá la información de la cuenta del usuario */}
            <p className="text-sm text-slate-500">
              Información de la cuenta de usuario.
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Paper
      elevation={0}
      className="rounded-2xl border border-slate-200 overflow-hidden"
    >
      <Tabs
        value={informationTab}
        onChange={(_, newValue) => setInformationTab(newValue)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          borderBottom: "1px solid #e2e8f0",
          px: 2,
          "& .MuiTab-root": {
            minHeight: 54,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.95rem",
          },
          "& .MuiTabs-indicator": {
            backgroundColor: "#2563eb",
            height: 3,
            borderRadius: "3px 3px 0 0",
          },
        }}
      >
        <Tab label="Datos personales" />
        <Tab label="Kardex" />
        <Tab label="Cuenta usuario" />
      </Tabs>

      <Divider />

      {renderTabContent()}
    </Paper>
  );
};