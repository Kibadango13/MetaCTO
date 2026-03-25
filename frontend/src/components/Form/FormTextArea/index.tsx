"use client";

import { TextField, TextFieldProps } from "@mui/material";
import { useField } from "formik";

interface FormTextAreaProps extends Omit<TextFieldProps, "name"> {
  name: string;
}

export default function FormTextArea({ name, ...props }: FormTextAreaProps) {
  const [field, meta] = useField(name);

  return (
    <TextField
      {...field}
      {...props}
      error={meta.touched && Boolean(meta.error)}
      helperText={meta.touched && meta.error}
      fullWidth
      multiline
      rows={4}
      variant="outlined"
      size="small"
    />
  );
}
