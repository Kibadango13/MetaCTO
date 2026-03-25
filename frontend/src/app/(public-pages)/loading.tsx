"use client";

import { Box, CircularProgress } from "@mui/material";

export default function PublicLoading() {
  return (
    <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh">
      <CircularProgress sx={{ color: "white" }} />
    </Box>
  );
}
