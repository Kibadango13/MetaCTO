"use client";

import { Chip } from "@mui/material";
import { StatusEnum } from "@/types/global.types";

const statusConfig: Record<StatusEnum, { label: string; color: "info" | "warning" | "success" }> = {
  [StatusEnum.OPEN]: { label: "Open", color: "info" },
  [StatusEnum.IN_PROGRESS]: { label: "In Progress", color: "warning" },
  [StatusEnum.COMPLETED]: { label: "Completed", color: "success" },
};

interface StatusBadgeProps {
  status: StatusEnum;
  size?: "small" | "medium";
}

export default function StatusBadge({ status, size = "small" }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig[StatusEnum.OPEN];

  return <Chip label={config.label} color={config.color} size={size} variant="outlined" />;
}
