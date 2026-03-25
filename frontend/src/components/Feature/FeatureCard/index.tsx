"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Collapse,
  Divider,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TipsAndUpdatesIcon from "@mui/icons-material/TipsAndUpdates";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";

// Lazy load CommentSection — only loaded when user expands the card
const CommentSection = dynamic(() => import("../CommentSection"), {
  loading: () => (
    <Box display="flex" justifyContent="center" py={3}>
      <CircularProgress size={24} />
    </Box>
  ),
});
import { Feature } from "@/types/global.types";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { openDrawer } from "@/redux/features/GlobalSlidingPane";
import VoteButton from "../VoteButton";
import StatusBadge from "../StatusBadge";
import CategoryTag from "../CategoryTag";
import { getTimeAgo } from "@/util/helpers";
import { sanitizeHtml } from "@/util/sanitize";

interface FeatureCardProps {
  feature: Feature;
  onDelete?: (id: number) => void;
}

export default function FeatureCard({ feature, onDelete }: FeatureCardProps) {
  const [expanded, setExpanded] = useState(false);
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.user.user);

  // Only author or admin can edit/delete
  const isAuthor = currentUser?.id === feature.author.id;
  const isAdmin = currentUser?.role === "admin";
  const canModify = isAuthor || isAdmin;

  const timeAgo = getTimeAgo(feature.created_at);

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: expanded
          ? "0 8px 30px rgba(99, 102, 241, 0.12)"
          : "0 2px 12px rgba(0,0,0,0.06)",
        border: "1px solid",
        borderColor: expanded ? "primary.light" : "grey.100",
        transition: "all 0.25s ease",
        "&:hover": { boxShadow: "0 4px 20px rgba(0,0,0,0.08)" },
        position: "relative",
        overflow: "visible",
      }}
    >
      {/* Decorative lightbulb — top right */}
      <TipsAndUpdatesIcon
        sx={{
          position: "absolute",
          top: 14,
          right: 14,
          fontSize: 26,
          color: "grey.200",
          opacity: 0.5,
          pointerEvents: "none",
        }}
      />

      <CardContent sx={{ p: { xs: 2, sm: 3 }, "&:last-child": { pb: { xs: 2, sm: 3 } } }}>
        {/* Title + badges */}
        <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap={1} pr={4}>
          <Box flex={1} minWidth={0}>
            <Box display="flex" alignItems="center" gap={1} flexWrap="wrap" mb={0.5}>
              <Typography
                variant="subtitle1"
                fontWeight={700}
                sx={{
                  cursor: "pointer",
                  "&:hover": { color: "primary.main" },
                  transition: "color 0.2s",
                }}
                onClick={() => setExpanded(!expanded)}
              >
                {feature.title}
              </Typography>
              <StatusBadge status={feature.status} />
              <CategoryTag category={feature.category} />
            </Box>

            {/* Description — renders HTML from rich text editor */}
            <Box
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: expanded ? 999 : 2,
                WebkitBoxOrient: "vertical",
                lineHeight: 1.6,
                color: "text.secondary",
                fontSize: 14,
                "& p": { margin: 0 },
                "& ul, & ol": { pl: 2.5, my: 0.5 },
                "& a": { color: "primary.main" },
                "& code": { bgcolor: "grey.100", borderRadius: 0.5, px: 0.5, fontSize: 13 },
                "& blockquote": { borderLeft: "3px solid", borderColor: "primary.main", pl: 1.5, color: "text.secondary" },
              }}
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(feature.description) }}
            />
          </Box>

          {/* Edit/Delete — ONLY for author or admin */}
          {canModify && (
            <Box display="flex" gap={0.5} flexShrink={0}>
              <Tooltip title={isAuthor ? "Edit your idea" : "Edit (admin)"}>
                <IconButton
                  size="small"
                  onClick={() =>
                    dispatch(
                      openDrawer({
                        title: "Edit Feature",
                        mode: "edit",
                        editData: {
                          id: feature.id,
                          title: feature.title,
                          description: feature.description,
                          category: feature.category,
                        },
                      })
                    )
                  }
                  sx={{ color: "text.secondary", "&:hover": { color: "primary.main" } }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title={isAuthor ? "Delete your idea" : "Delete (admin)"}>
                <IconButton
                  size="small"
                  onClick={() => onDelete?.(feature.id)}
                  sx={{ color: "text.secondary", "&:hover": { color: "error.main" } }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>

        {/* Bottom bar: vote + author + time + comment button */}
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          mt={2}
          flexWrap="wrap"
          gap={1}
        >
          {/* Left: Vote (upvote + downvote) */}
          <VoteButton
            featureId={feature.id}
            upvotes={feature.upvotes ?? 0}
            downvotes={feature.downvotes ?? 0}
            userVote={feature.user_vote ?? null}
          />

          {/* Right: author, time, comment button */}
          <Box display="flex" alignItems="center" gap={{ xs: 1, sm: 2 }} flexWrap="wrap">
            <Box display="flex" alignItems="center" gap={0.5}>
              <Avatar sx={{ width: 20, height: 20, fontSize: 10, bgcolor: "primary.light" }}>
                {feature.author.username.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="caption" fontWeight={600}>
                {feature.author.username}
              </Typography>
            </Box>

            <Box display="flex" alignItems="center" gap={0.5}>
              <AccessTimeIcon sx={{ fontSize: 14, color: "text.disabled" }} />
              <Typography variant="caption" color="text.secondary">
                {timeAgo}
              </Typography>
            </Box>

            {/* Comment button — clear and user-friendly */}
            <Button
              size="small"
              startIcon={<ChatBubbleOutlineIcon sx={{ fontSize: 16 }} />}
              onClick={() => setExpanded(!expanded)}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12,
                color: expanded ? "primary.main" : "text.secondary",
                bgcolor: expanded ? "rgba(99,102,241,0.08)" : "transparent",
                borderRadius: 2,
                px: 1.5,
                py: 0.25,
                minWidth: "auto",
                "&:hover": {
                  bgcolor: "rgba(99,102,241,0.08)",
                  color: "primary.main",
                },
              }}
            >
              {expanded
                ? "Hide Comments"
                : feature.comment_count > 0
                  ? `${feature.comment_count} Comment${feature.comment_count !== 1 ? "s" : ""}`
                  : "Add Comment"}
            </Button>
          </Box>
        </Box>

        {/* Expanded: comments section */}
        <Collapse in={expanded} timeout={300}>
          <Divider sx={{ my: 2 }} />
          <CommentSection featureId={feature.id} />
        </Collapse>
      </CardContent>
    </Card>
  );
}

