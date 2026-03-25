"use client";

import { Box, Button, CircularProgress, Divider, Typography } from "@mui/material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Link from "next/link";

import FormTextField from "@/components/Form/FormTextField";
import PasswordField from "@/components/Form/PasswordField";
import { useRegister } from "@/services/PublicRestService/auth-service.hooks";

const validationSchema = Yup.object({
  email: Yup.string().email("Invalid email").required("Required"),
  username: Yup.string()
    .min(3, "Min 3 characters")
    .max(100, "Max 100 characters")
    .matches(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores")
    .required("Required"),
  password: Yup.string()
    .min(8, "At least 8 characters")
    .matches(/[A-Z]/, "Must contain an uppercase letter")
    .matches(/[a-z]/, "Must contain a lowercase letter")
    .matches(/[0-9]/, "Must contain a number")
    .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, "Must contain a special character")
    .required("Required"),
  first_name: Yup.string().max(100),
  last_name: Yup.string().max(100),
});

export default function RegisterPage() {
  const register = useRegister();

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} mb={0.5}>
        Create account
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        Join FeatureVote and start sharing ideas
      </Typography>

      <Formik
        initialValues={{ email: "", username: "", password: "", first_name: "", last_name: "" }}
        validationSchema={validationSchema}
        onSubmit={(values, { setSubmitting }) => {
          register.mutate(values, { onSettled: () => setSubmitting(false) });
        }}
      >
        {() => (
          <Form>
            <Box display="flex" flexDirection="column" gap={2}>
              <Box display="flex" gap={1.5}>
                <FormTextField name="first_name" label="First Name" />
                <FormTextField name="last_name" label="Last Name" />
              </Box>
              <FormTextField name="username" label="Username" placeholder="john_doe" />
              <FormTextField name="email" label="Email" type="email" placeholder="you@example.com" />
              <PasswordField name="password" label="Password" showStrength />
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={register.isPending}
                sx={{
                  mt: 1,
                  py: 1.5,
                  fontSize: 16,
                  fontWeight: 700,
                  borderRadius: 3,
                }}
              >
                {register.isPending ? <CircularProgress size={24} color="inherit" /> : "Create Account"}
              </Button>
            </Box>
          </Form>
        )}
      </Formik>

      <Divider sx={{ my: 3 }}>
        <Typography variant="caption" color="text.disabled">or</Typography>
      </Divider>

      <Box textAlign="center">
        <Typography variant="body2" color="text.secondary">
          Already have an account?{" "}
          <Link href="/auth/login" style={{ color: "#6366f1", fontWeight: 700, textDecoration: "none" }}>
            Sign In
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}
