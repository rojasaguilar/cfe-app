import { Autocomplete, TextField, CircularProgress } from "@mui/material";

import { MapPin, RefreshCw, Info } from "lucide-react";

import { LongitudMaximaUbicacion } from "../constants/inscripcion.constants.js";

export const SelectorUbicacion = ({
  value = "",
  onChange,
  ubicaciones = [],
  loading = false,
  error = null,
  errorCarga = null,
  onRetry,
  required = false,
  disabled = false,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor="selector-ubicacion"
          className="flex items-center gap-2 text-sm font-medium text-slate-700"
        >
          <MapPin size={16} className="text-slate-500" />
          Ubicación
          {required ? (
            <span className="text-red-500">*</span>
          ) : (
            <span className="text-xs font-normal text-slate-400">Opcional</span>
          )}
        </label>

        {errorCarga && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={loading || disabled}
            className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 disabled:opacity-50"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            Reintentar
          </button>
        )}
      </div>

      <Autocomplete
        id="selector-ubicacion"
        freeSolo
        forcePopupIcon
        fullWidth
        size="small"
        options={ubicaciones}
        value={value || null}
        inputValue={value ?? ""}
        loading={loading}
        disabled={disabled}
        selectOnFocus
        clearOnBlur={false}
        handleHomeEndKeys
        onChange={(_, newValue) => {
          onChange(newValue ?? "");
        }}
        onInputChange={(_, newValue, reason) => {
          if (reason === "input" || reason === "clear") {
            onChange(newValue);
          }
        }}
        loadingText="Cargando ubicaciones..."
        noOptionsText="No existen ubicaciones coincidentes"
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Selecciona o escribe una ubicación"
            required={required}
            error={Boolean(error)}
            helperText={error}
            slotProps={{
              ...params.slotProps,
              htmlInput: {
                ...params.slotProps?.htmlInput,
                maxLength: LongitudMaximaUbicacion,
              },
              input: {
                ...params.slotProps?.input,
                endAdornment: (
                  <>
                    {loading && <CircularProgress color="inherit" size={16} />}

                    {params.slotProps?.input?.endAdornment}
                  </>
                ),
              },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "8px",
                backgroundColor: "#ffffff",
              },
              "& .MuiInputBase-input": {
                fontSize: "14px",
              },
              "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline":
                {
                  borderColor: error ? "#dc2626" : "#059669",
                },
            }}
          />
        )}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-1.5 text-xs text-slate-500">
          <Info size={13} className="mt-0.5 shrink-0" />

          <span>
            Puedes seleccionar una ubicación existente o escribir una nueva.
          </span>
        </div>

        <span className="shrink-0 text-xs text-slate-400">
          {value?.length ?? 0}/{LongitudMaximaUbicacion}
        </span>
      </div>

      {errorCarga && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
          No fue posible cargar las sugerencias. Puedes escribir la ubicación
          manualmente.
        </p>
      )}
    </div>
  );
};
