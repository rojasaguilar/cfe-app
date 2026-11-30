import { useState } from "react";
import { Modal } from "./../../../components/Modal.jsx";
import { generatePassword } from "./../../../utils/generatePassword.js";
import { createCuenta } from "./../../empleados/services/empleado.service.js";

const roles = {
  administrador: "ADMINISTRADOR",
  "jefe-departamento": "JEFE DE DEPARTAMENTO",
  empleado: "EMPLEADO",
};
export const CuentaUsuario = ({ empleado, cuenta, onCuentaCreated }) => {
  const correo = empleado.correo;
  const [showForm, setShowForm] = useState(false);
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("empleado");
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);

  console.log(empleado.empleadoid);

  const hasAccount = Boolean(cuenta && Object.keys(cuenta).length > 0);

  const handleOpenForm = () => {
    if (!correo?.trim()) {
      setModal({
        type: "warning",
        title: "Correo electrónico requerido",
        content:
          "Antes de crear una cuenta de usuario, debes registrar un correo electrónico para el empleado.",
      });

      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setModal({
        type: "warning",
        title: "Correo electrónico inválido",
        content: "Verifica el correo electrónico del empleado.",
      });

      return;
    }

    setPassword(generatePassword());
    setRol("empleado");
    setShowForm(true);
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();

    if (loading || hasAccount) return;

    setLoading(true);

    try {
      const data = {
        email: correo.trim(),
        password: password,
        passwordConfirm: password,
        rol: rol,
      };

      const response = await createCuenta(empleado.empleadoid, data);

      setShowForm(false);
      setPassword("");
      setRol("empleado");

      setModal({
        type: "message",
        title: "Cuenta creada correctamente",
        content: `Se ha creado la cuenta de usuario para ${correo}.`,
      });

      onCuentaCreated?.(response);
    } catch (error) {
      setModal({
        type: "error",
        title: "No se pudo crear la cuenta",
        content: error.message || "Ocurrió un error inesperado.",
      });
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setPassword("");
    setRol("empleado");
  };

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Encabezado */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-base font-semibold text-slate-800">
              Cuenta de usuario
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Credenciales y permisos de acceso al sistema.
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
              hasAccount
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                hasAccount ? "bg-emerald-500" : "bg-slate-400"
              }`}
            />

            {hasAccount ? "Registrada" : "Sin cuenta"}
          </span>
        </header>

        {/* Cuenta existente */}
        {hasAccount && (
          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Correo electrónico
              </p>

              <p className="mt-2 break-all text-sm font-medium text-slate-800">
                {cuenta.correo ?? correo}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Contraseña
              </p>

              <p className="mt-2 text-sm tracking-widest text-slate-700">
                ••••••••••••
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Rol asignado
              </p>

              <span className="mt-2 inline-flex rounded-md bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                {roles[cuenta.rol] ?? cuenta.rol}
              </span>
            </div>
          </div>
        )}

        {/* Empleado sin cuenta */}
        {!hasAccount && !showForm && (
          <div className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <p className="text-sm font-medium text-slate-700">
                El empleado aún no tiene acceso al sistema
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Crea una cuenta para asignarle credenciales y permisos.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenForm}
              className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
            >
              + Crear cuenta
            </button>
          </div>
        )}

        {/* Formulario de creación */}
        {!hasAccount && showForm && (
          <form onSubmit={handleCreateAccount}>
            <fieldset disabled={loading} className="space-y-5 p-6">
              <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
                <p className="text-sm font-semibold text-emerald-800">
                  Nueva cuenta de usuario
                </p>

                <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                  Se generó una contraseña temporal. Selecciona el nivel de
                  acceso que tendrá el empleado.
                </p>
              </div>

              {/* Correo */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Correo electrónico
                </label>

                <input
                  type="email"
                  value={correo}
                  readOnly
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600"
                />
              </div>

              {/* Contraseña */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Contraseña temporal
                </label>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={password}
                    readOnly
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-700"
                  />

                  <button
                    type="button"
                    onClick={() => setPassword(generatePassword())}
                    className="rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Regenerar
                  </button>
                </div>
              </div>

              {/* Rol */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Rol de usuario
                </label>

                <select
                  value={rol}
                  onChange={(e) => setRol(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                >
                  {Object.entries(roles).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </fieldset>

            {/* Acciones */}
            <footer className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Creando cuenta..." : "Confirmar creación"}
              </button>
            </footer>
          </form>
        )}
      </section>

      {modal && <Modal {...modal} onClose={() => setModal(null)} />}
    </>
  );
};
