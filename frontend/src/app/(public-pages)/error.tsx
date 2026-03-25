"use client";

import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

export default function PublicError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh"
      sx={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
    >
      <Card sx={{ maxWidth: 400, borderRadius: 3 }}>
        <CardContent sx={{ p: 4, textAlign: "center" }}>
          <ErrorOutlineIcon sx={{ fontSize: 48, color: "error.main", mb: 2 }} />
          <Typography variant="h5" mb={1}>Something went wrong</Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            {error.message || "An unexpected error occurred."}
          </Typography>
          <Button variant="contained" onClick={reset}>Try Again</Button>
        </CardContent>
      </Card>
    </Box>
  );
}
