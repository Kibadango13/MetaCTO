"use client";

import { TextField, TextFieldProps } from "@mui/material";
import { useField } from "formik";

interface FormTextFieldProps extends Omit<TextFieldProps, "name"> {
  name: string;
}

export default function FormTextField({ name, ...props }: FormTextFieldProps) {
  const [field, meta] = useField(name);

  return (
    <TextField
      {...field}
      {...props}
      error={meta.touched && Boolean(meta.error)}
      helperText={meta.touched && meta.error}
      fullWidth
      variant="outlined"
      size="small"
    />
  );
}
