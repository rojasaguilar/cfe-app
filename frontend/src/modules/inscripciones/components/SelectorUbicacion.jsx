import { Autocomplete, TextField } from "@mui/material";

export const SelectorUbicacion = ({
  ubicaciones = [],
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  loading = false,
}) => {
  return (
    <Autocomplete
      freeSolo
      fullWidth
      options={ubicaciones}
      inputValue={value ?? ""}
      onInputChange={(_, newValue) => {
        onChange(newValue);
      }}
      disabled={disabled}
      loading={loading}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Ubicación"
          placeholder="Seleccionar o escribir ubicación"
          required={required}
          error={Boolean(error)}
          helperText={error}
          size="small"
        />
      )}
    />
  );
};