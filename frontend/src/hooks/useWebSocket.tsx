"use client";

import { useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useAppSelector } from "@/redux/store";
import { Box, Button, Typography } from "@mui/material";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000/ws";

interface WsMessage {
  event: string;
  data: Record<string, unknown>;
}

/** Navigate to a specific idea via query param */
function navigateToIdea(featureId: number) {
  const url = new URL(window.location.href);
  url.searchParams.set("idea", String(featureId));
  window.history.pushState({}, "", url.toString());
  // Dispatch custom event so FeaturesLayout picks it up
  window.dispatchEvent(new CustomEvent("idea-navigate", { detail: { id: featureId } }));
}

/** Toast with a "View" button */
function ToastWithView({ message, featureId }: { message: string; featureId: number }) {
  return (
    <Box display="flex" alignItems="center" justifyContent="space-between" gap={1}>
      <Typography variant="body2" sx={{ flex: 1 }}>{message}</Typography>
      <Button
        size="small"
        variant="outlined"
        onClick={() => {
          navigateToIdea(featureId);
          toast.dismiss();
        }}
        sx={{ whiteSpace: "nowrap", fontSize: 11, py: 0.25, px: 1, minWidth: "auto", color: "white", borderColor: "rgba(255,255,255,0.5)" }}
      >
        View
      </Button>
    </Box>
  );
}

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const connectedRef = useRef(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const pendingKeysRef = useRef<Set<string>>(new Set());
  const queryClient = useQueryClient();
  const currentUser = useAppSelector((state) => state.user.user);
  const usernameRef = useRef(currentUser?.username);
  usernameRef.current = currentUser?.username;

  const invalidateDebounced = useCallback(
    (keys: string[][]) => {
      // Accumulate keys so rapid calls don't lose earlier ones
      keys.forEach((key) => pendingKeysRef.current.add(JSON.stringify(key)));

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        const snapshot = Array.from(pendingKeysRef.current);
        pendingKeysRef.current.clear();
        snapshot.forEach((serialized) =>
          queryClient.invalidateQueries({ queryKey: JSON.parse(serialized) })
        );
      }, 500);
    },
    [queryClient]
  );

  useEffect(() => {
    if (!currentUser || connectedRef.current) return;
    connectedRef.current = true;

    const connect = () => {
      if (wsRef.current?.readyState === WebSocket.OPEN) return;

      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg: WsMessage = JSON.parse(event.data);
          const myUsername = usernameRef.current;

          switch (msg.event) {
            case "feature_created": {
              const author = msg.data.author as string;
              const featureId = msg.data.id as number;
              if (author !== myUsername) {
                toast.info(
                  <ToastWithView message={`New idea: "${msg.data.title}" by ${author}`} featureId={featureId} />,
                  { autoClose: 6000, toastId: `feature-created-${featureId}` }
                );
              }
              invalidateDebounced([["features"], ["stats"]]);
              break;
            }
            case "vote_updated":
              invalidateDebounced([["features"]]);
              break;
            case "comment_created": {
              const commenter = msg.data.username as string;
              const featureId = msg.data.feature_id as number;
              if (commenter !== myUsername) {
                toast.info(
                  <ToastWithView message={`${commenter} commented on an idea`} featureId={featureId} />,
                  { autoClose: 5000, toastId: `comment-${featureId}` }
                );
              }
              invalidateDebounced([["features"], ["comments"]]);
              break;
            }
          }
        } catch {
          // Ignore
        }
      };

      ws.onclose = () => {
        if (connectedRef.current) setTimeout(connect, 3000);
      };
      ws.onerror = () => ws.close();
    };

    connect();

    return () => {
      connectedRef.current = false;
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [currentUser, invalidateDebounced]);
}
