"use client";

import { Box, Typography } from "@mui/material";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import { useToggleVote } from "@/services/SecureRestService/vote/vote-service.hooks";
import { COLORS } from "@/util/constants";

interface VoteButtonProps {
  featureId: number;
  upvotes: number;
  downvotes: number;
  userVote: number | null; // 1, -1, or null
}

export default function VoteButton({ featureId, upvotes, downvotes, userVote }: VoteButtonProps) {
  const toggleVote = useToggleVote();

  const handleVote = (voteType: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleVote.mutate({ featureId, voteType });
  };

  const score = upvotes - downvotes;

  return (
    <Box display="inline-flex" alignItems="center" gap={0.5}>
      {/* Upvote */}
      <Box
        onClick={handleVote(1)}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          borderRadius: 2,
          border: "1.5px solid",
          borderColor: userVote === 1 ? "primary.main" : "grey.300",
          bgcolor: userVote === 1 ? "primary.main" : "transparent",
          color: userVote === 1 ? "white" : "text.secondary",
          cursor: "pointer",
          px: 1.25,
          py: 0.4,
          transition: "all 0.2s ease",
          "&:hover": { borderColor: "primary.main", bgcolor: userVote === 1 ? "primary.dark" : `${COLORS.PRIMARY}14` },
          "&:active": { transform: "scale(0.95)" },
        }}
      >
        {userVote === 1 ? <ThumbUpIcon sx={{ fontSize: 15 }} /> : <ThumbUpOutlinedIcon sx={{ fontSize: 15 }} />}
        <Typography variant="caption" fontWeight={700}>{upvotes}</Typography>
      </Box>

      {/* Downvote */}
      <Box
        onClick={handleVote(-1)}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          borderRadius: 2,
          border: "1.5px solid",
          borderColor: userVote === -1 ? "error.main" : "grey.300",
          bgcolor: userVote === -1 ? "error.main" : "transparent",
          color: userVote === -1 ? "white" : "text.secondary",
          cursor: "pointer",
          px: 1.25,
          py: 0.4,
          transition: "all 0.2s ease",
          "&:hover": { borderColor: "error.main", bgcolor: userVote === -1 ? "error.dark" : `${COLORS.VOTE_DOWN}14` },
          "&:active": { transform: "scale(0.95)" },
        }}
      >
        {userVote === -1 ? <ThumbDownIcon sx={{ fontSize: 15 }} /> : <ThumbDownOutlinedIcon sx={{ fontSize: 15 }} />}
        <Typography variant="caption" fontWeight={700}>{downvotes}</Typography>
      </Box>

      {/* Score */}
      {score !== 0 && (
        <Typography
          variant="caption"
          fontWeight={700}
          color={score > 0 ? "success.main" : "error.main"}
          sx={{ ml: 0.5 }}
        >
          {score > 0 ? `+${score}` : score}
        </Typography>
      )}
    </Box>
  );
}
