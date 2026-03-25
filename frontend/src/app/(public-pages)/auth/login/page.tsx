"use client";

import { Box, Button, CircularProgress, Divider, Typography } from "@mui/material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Link from "next/link";

import FormTextField from "@/components/Form/FormTextField";
import PasswordField from "@/components/Form/PasswordField";
import { useLogin } from "@/services/PublicRestService/auth-service.hooks";

const validationSchema = Yup.object({
  email: Yup.string().email("Invalid email").required("Required"),
  password: Yup.string().min(8, "Min 8 characters").required("Required"),
});

export default function LoginPage() {
  const login = useLogin();

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} mb={0.5}>
        Sign in
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        Welcome back to FeatureVote
      </Typography>

      <Formik
        initialValues={{ email: "", password: "" }}
        validationSchema={validationSchema}
        onSubmit={(values, { setSubmitting }) => {
          login.mutate(values, { onSettled: () => setSubmitting(false) });
        }}
      >
        {() => (
          <Form>
            <Box display="flex" flexDirection="column" gap={2}>
              <FormTextField name="email" label="Email" type="email" placeholder="you@example.com" />
              <PasswordField name="password" label="Password" />
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={login.isPending}
                sx={{
                  mt: 1,
                  py: 1.5,
                  fontSize: 16,
                  fontWeight: 700,
                  borderRadius: 3,
                }}
              >
                {login.isPending ? <CircularProgress size={24} color="inherit" /> : "Sign In"}
              </Button>
            </Box>
          </Form>
        )}
      </Formik>

      <Divider sx={{ my: 3 }}>
        <Typography variant="caption" color="text.disabled">or</Typography>
      </Divider>

      <Link href="/auth/register" style={{ textDecoration: "none" }}>
        <Button
          variant="outlined"
          size="large"
          fullWidth
          sx={{
            py: 1.5,
            fontSize: 15,
            fontWeight: 600,
            borderRadius: 3,
            color: "primary.main",
            borderColor: "primary.main",
            borderWidth: 2,
            "&:hover": { borderWidth: 2 },
          }}
        >
          Create new account
        </Button>
      </Link>
    </Box>
  );
}
