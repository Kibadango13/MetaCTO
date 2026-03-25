"use client";

import { FormControl, FormHelperText, InputLabel, MenuItem, Select } from "@mui/material";
import { useField } from "formik";

interface FormSelectProps {
  name: string;
  label: string;
  options: { value: string; label: string }[];
}

export default function FormSelect({ name, label, options }: FormSelectProps) {
  const [field, meta] = useField(name);

  return (
    <FormControl fullWidth size="small" error={meta.touched && Boolean(meta.error)}>
      <InputLabel>{label}</InputLabel>
      <Select {...field} label={label}>
        {options.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
      {meta.touched && meta.error && <FormHelperText>{meta.error}</FormHelperText>}
    </FormControl>
  );
}
