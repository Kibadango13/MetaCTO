"use client";

import { Avatar, Box, IconButton, Skeleton, TextField, Typography } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import ReplyIcon from "@mui/icons-material/Reply";
import { useState } from "react";
import {
  useGetComments,
  useCreateComment,
} from "@/services/SecureRestService/comment/comment-service.hooks";
import { useAppSelector } from "@/redux/store";
import { Comment } from "@/types/global.types";
import { getTimeAgo, stringToColor } from "@/util/helpers";

interface CommentSectionProps {
  featureId: number;
}

export default function CommentSection({ featureId }: CommentSectionProps) {
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: number; username: string } | null>(null);
  const { data, isLoading } = useGetComments(featureId);
  const createComment = useCreateComment(featureId);
  const currentUser = useAppSelector((state) => state.user.user);

  const handleSubmit = () => {
    if (!body.trim()) return;
    createComment.mutate(
      { body: body.trim(), parent_id: replyTo?.id || null },
      {
        onSuccess: () => {
          setBody("");
          setReplyTo(null);
        },
      }
    );
  };

  const handleReply = (commentId: number, username: string) => {
    setReplyTo({ id: commentId, username });
    setBody(`@${username} `);
  };

  return (
    <Box>
      {/* Comment input */}
      <Box mb={2}>
        {replyTo && (
          <Box
            display="flex"
            alignItems="center"
            gap={1}
            mb={0.5}
            px={1}
          >
            <ReplyIcon sx={{ fontSize: 14, color: "primary.main" }} />
            <Typography variant="caption" color="primary.main" fontWeight={600}>
              Replying to {replyTo.username}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ cursor: "pointer", "&:hover": { color: "error.main" } }}
              onClick={() => {
                setReplyTo(null);
                setBody("");
              }}
            >
              Cancel
            </Typography>
          </Box>
        )}
        <Box display="flex" gap={1.5} alignItems="center">
          <Avatar
            sx={{ width: 32, height: 32, fontSize: 13, bgcolor: "primary.main", flexShrink: 0 }}
          >
            {currentUser?.username?.charAt(0).toUpperCase() || "?"}
          </Avatar>
          <Box
            flex={1}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              bgcolor: "grey.50",
              borderRadius: 3,
              px: 2,
              py: 0.5,
              border: "1px solid",
              borderColor: replyTo ? "primary.light" : "grey.200",
              "&:focus-within": { borderColor: "primary.main", bgcolor: "white" },
              transition: "all 0.2s",
            }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder={replyTo ? `Reply to ${replyTo.username}...` : "Write a comment..."}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
                if (e.key === "Escape") {
                  setReplyTo(null);
                  setBody("");
                }
              }}
              multiline
              maxRows={4}
              variant="standard"
              InputProps={{ disableUnderline: true }}
              sx={{ "& .MuiInputBase-input": { py: 0.75, fontSize: 14 } }}
            />
            <IconButton
              size="small"
              onClick={handleSubmit}
              disabled={!body.trim() || createComment.isPending}
              color="primary"
            >
              <SendIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* Comments list */}
      {isLoading ? (
        <Box display="flex" flexDirection="column" gap={1.5}>
          {[1, 2].map((i) => (
            <Box key={i} display="flex" gap={1.5}>
              <Skeleton variant="circular" width={32} height={32} />
              <Skeleton variant="rounded" height={50} sx={{ flex: 1, borderRadius: 2 }} />
            </Box>
          ))}
        </Box>
      ) : data?.items.length === 0 ? (
        <Typography variant="caption" color="text.disabled" textAlign="center" display="block" py={1}>
          No comments yet. Be the first to share your thoughts!
        </Typography>
      ) : (
        <Box display="flex" flexDirection="column" gap={1}>
          {data?.items.map((comment) => (
            <CommentBubble
              key={comment.id}
              comment={comment}
              onReply={handleReply}
              depth={0}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

/** Recursive comment bubble with nested replies */
function CommentBubble({
  comment,
  onReply,
  depth,
}: {
  comment: Comment;
  onReply: (id: number, username: string) => void;
  depth: number;
}) {
  const maxIndent = 3; // Max nesting visual depth

  return (
    <Box ml={depth > 0 ? Math.min(depth, maxIndent) * 4 : 0}>
      <Box display="flex" gap={1.5} alignItems="flex-start">
        <Avatar
          sx={{
            width: depth > 0 ? 26 : 32,
            height: depth > 0 ? 26 : 32,
            fontSize: depth > 0 ? 11 : 13,
            bgcolor: stringToColor(comment.user.username),
            flexShrink: 0,
          }}
        >
          {comment.user.username.charAt(0).toUpperCase()}
        </Avatar>
        <Box flex={1} minWidth={0}>
          <Box
            sx={{
              bgcolor: depth > 0 ? "grey.100" : "grey.50",
              borderRadius: 2.5,
              px: 2,
              py: 1,
              display: "inline-block",
              maxWidth: "100%",
            }}
          >
            <Typography variant="caption" fontWeight={700} display="block" lineHeight={1.2}>
              {comment.user.username}
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.25, lineHeight: 1.5, wordBreak: "break-word" }}>
              {comment.body}
            </Typography>
          </Box>
          {/* Actions: time + reply */}
          <Box display="flex" alignItems="center" gap={1.5} ml={1} mt={0.25}>
            <Typography variant="caption" color="text.disabled">
              {getTimeAgo(comment.created_at)}
            </Typography>
            <Typography
              variant="caption"
              fontWeight={600}
              color="text.secondary"
              sx={{
                cursor: "pointer",
                "&:hover": { color: "primary.main" },
              }}
              onClick={() => onReply(comment.id, comment.user.username)}
            >
              Reply
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <Box mt={0.5} display="flex" flexDirection="column" gap={0.5}>
          {comment.replies.map((reply) => (
            <CommentBubble
              key={reply.id}
              comment={reply}
              onReply={onReply}
              depth={depth + 1}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

