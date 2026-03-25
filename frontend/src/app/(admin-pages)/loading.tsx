"use client";

import { Box, CircularProgress, Typography } from "@mui/material";

export default function AdminLoading() {
  return (
    <Box display="flex" alignItems="center" justifyContent="center" minHeight="60vh" gap={2}>
      <CircularProgress size={28} />
      <Typography color="text.secondary">Loading...</Typography>
    </Box>
  );
}
