"use client";

import { Chip } from "@mui/material";
import { CategoryEnum } from "@/types/global.types";

const categoryColors: Record<CategoryEnum, string> = {
  [CategoryEnum.GENERAL]: "#6366f1",
  [CategoryEnum.UI]: "#ec4899",
  [CategoryEnum.PERFORMANCE]: "#f59e0b",
  [CategoryEnum.INTEGRATION]: "#10b981",
  [CategoryEnum.SECURITY]: "#ef4444",
  [CategoryEnum.OTHER]: "#8b5cf6",
};

interface CategoryTagProps {
  category: CategoryEnum;
  size?: "small" | "medium";
}

export default function CategoryTag({ category, size = "small" }: CategoryTagProps) {
  const color = categoryColors[category] || categoryColors[CategoryEnum.GENERAL];
  const label = category.charAt(0).toUpperCase() + category.slice(1);

  return (
    <Chip
      label={label}
      size={size}
      sx={{
        backgroundColor: `${color}15`,
        color: color,
        fontWeight: 600,
        border: `1px solid ${color}30`,
      }}
    />
  );
}
