"use client";

import { Box, Button, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { deleteCookie } from "cookies-next";
import { COOKIE_ACCESS_TOKEN, COOKIE_REFRESH_TOKEN } from "@/util/constants";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  const handleGoToLogin = () => {
    // Clear all cookies and caches
    deleteCookie(COOKIE_ACCESS_TOKEN);
    deleteCookie(COOKIE_REFRESH_TOKEN);
    // Clear localStorage
    if (typeof window !== "undefined") {
      localStorage.clear();
      sessionStorage.clear();
    }
    window.location.href = "/auth/login";
  };

  return (
    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="80vh" gap={2} px={3}>
      <ErrorOutlineIcon sx={{ fontSize: 80, color: "#ef4444" }} />
      <Typography variant="h4" fontWeight={800} textAlign="center">
        Oops! Something went wrong
      </Typography>
      <Typography variant="body1" color="text.secondary" textAlign="center" maxWidth={450}>
        We hit an unexpected error. This can happen when the app updates. Try refreshing or sign in again.
      </Typography>
      <Typography variant="caption" color="text.disabled" textAlign="center" maxWidth={450} sx={{ fontFamily: "monospace", bgcolor: "#f1f5f9", p: 1, borderRadius: 1, mt: 1 }}>
        {error.message}
      </Typography>
      <Box display="flex" gap={2} mt={2}>
        <Button variant="outlined" size="large" onClick={reset} sx={{ borderRadius: 2 }}>
          Try Again
        </Button>
        <Button variant="contained" size="large" onClick={handleGoToLogin} sx={{ borderRadius: 2 }}>
          Go to Sign In
        </Button>
      </Box>
    </Box>
  );
}
