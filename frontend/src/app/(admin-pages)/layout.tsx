"use client";

import { useEffect } from "react";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import LogoutIcon from "@mui/icons-material/Logout";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import { useRouter } from "next/navigation";
import { getCookie } from "cookies-next";

import { useUserInformation } from "@/hooks/useUserInformation";
import { useLogout } from "@/services/PublicRestService/auth-service.hooks";
import { COOKIE_ACCESS_TOKEN } from "@/util/constants";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isLoading } = useUserInformation();
  const logout = useLogout();

  const token = getCookie(COOKIE_ACCESS_TOKEN);
  useEffect(() => {
    if (!isLoading && !token) {
      router.replace("/auth/login");
    }
  }, [isLoading, token, router]);

  if (isLoading || !token) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh" gap={2}>
        <CircularProgress size={28} />
        <Typography color="text.secondary">Loading...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc" }}>
      {/* Top bar only — no sidebar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "white",
          borderBottom: "1px solid",
          borderColor: "grey.100",
        }}
      >
        <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
          {/* Logo */}
          <Box display="flex" alignItems="center" gap={1} sx={{ cursor: "pointer" }} onClick={() => router.push("/features")}>
            <HowToVoteIcon sx={{ fontSize: 28, color: "primary.main" }} />
            <Typography variant="h6" fontWeight={800} color="primary.main" sx={{ display: { xs: "none", sm: "block" } }}>
              FeatureVote
            </Typography>
          </Box>

          <Box flex={1} />

          {user && (
            <Box display="flex" alignItems="center" gap={1.5}>
              {/* Notifications */}
              <Tooltip title="Notifications">
                <IconButton size="small">
                  <Badge badgeContent={0} color="error" variant="dot" invisible>
                    <NotificationsOutlinedIcon sx={{ fontSize: 22, color: "text.secondary" }} />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* User */}
              <Box display="flex" alignItems="center" gap={1}>
                <Avatar sx={{ width: 30, height: 30, bgcolor: "primary.main", fontSize: 13 }}>
                  {user.username.charAt(0).toUpperCase()}
                </Avatar>
                <Typography variant="body2" fontWeight={600} sx={{ display: { xs: "none", sm: "block" } }}>
                  {user.username}
                </Typography>
              </Box>

              <Button size="small" startIcon={<LogoutIcon sx={{ fontSize: 18 }} />} onClick={logout} color="inherit"
                sx={{ fontSize: 12, ml: 0.5 }}>
                Logout
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Full-width content — no sidebar, no container max-width */}
      <Box sx={{ px: { xs: 2, md: 4 }, py: 3 }}>
        {children}
      </Box>
    </Box>
  );
}
