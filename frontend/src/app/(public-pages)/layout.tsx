"use client";

import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import HowToVoteIcon from "@mui/icons-material/HowToVote";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import GroupsIcon from "@mui/icons-material/Groups";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <Box sx={{ minHeight: "100vh", display: "flex" }}>
      {/* Left side — Hero / Branding (hidden on mobile) */}
      {!isMobile && (
        <Box
          sx={{
            flex: 1,
            bgcolor: "#f8fafc",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            px: { md: 6, lg: 10 },
            py: 6,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Background decorative circles */}
          <Box sx={{
            position: "absolute", top: -100, left: -100,
            width: 400, height: 400, borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(168,85,247,0.08))",
          }} />
          <Box sx={{
            position: "absolute", bottom: -80, right: -80,
            width: 300, height: 300, borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(236,72,153,0.06))",
          }} />

          {/* Logo */}
          <Box display="flex" alignItems="center" gap={1.5} mb={6}>
            <HowToVoteIcon sx={{ fontSize: 40, color: "primary.main" }} />
            <Typography variant="h5" fontWeight={800} color="primary.main">
              FeatureVote
            </Typography>
          </Box>

          {/* Headline */}
          <Typography variant="h3" fontWeight={800} color="text.primary" lineHeight={1.2} mb={2}>
            Shape the
            <br />
            <Box component="span" sx={{ color: "primary.main" }}>
              future
            </Box>{" "}
            together.
          </Typography>

          <Typography variant="body1" color="text.secondary" mb={5} maxWidth={400} lineHeight={1.7}>
            Submit ideas, vote on what matters, and help build the features your team actually needs.
          </Typography>

          {/* Feature highlights */}
          <Box display="flex" flexDirection="column" gap={2.5}>
            {[
              { icon: <LightbulbIcon />, title: "Submit Ideas", desc: "Share feature requests with rich formatting" },
              { icon: <HowToVoteIcon />, title: "Vote & Prioritize", desc: "The best ideas rise to the top" },
              { icon: <GroupsIcon />, title: "Collaborate", desc: "Comment and discuss with your team" },
              { icon: <TrendingUpIcon />, title: "Track Progress", desc: "See what's open, in progress, or done" },
            ].map((item) => (
              <Box key={item.title} display="flex" alignItems="center" gap={2}>
                <Box sx={{
                  width: 44, height: 44, borderRadius: 2,
                  bgcolor: "rgba(99,102,241,0.1)", display: "flex",
                  alignItems: "center", justifyContent: "center",
                  color: "primary.main",
                }}>
                  {item.icon}
                </Box>
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>{item.title}</Typography>
                  <Typography variant="caption" color="text.secondary">{item.desc}</Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {/* Right side — Form */}
      <Box
        sx={{
          width: { xs: "100%", md: 480 },
          minWidth: { md: 480 },
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          px: { xs: 3, sm: 5 },
          py: 4,
          bgcolor: "white",
          borderLeft: { md: "1px solid" },
          borderColor: { md: "grey.100" },
        }}
      >
        {/* Mobile logo */}
        {isMobile && (
          <Box display="flex" alignItems="center" gap={1} mb={4}>
            <HowToVoteIcon sx={{ fontSize: 32, color: "primary.main" }} />
            <Typography variant="h6" fontWeight={800} color="primary.main">
              FeatureVote
            </Typography>
          </Box>
        )}

        <Box sx={{ width: "100%", maxWidth: 380 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
