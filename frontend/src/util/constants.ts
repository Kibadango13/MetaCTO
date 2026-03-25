export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const CRYPTO_SECRET_KEY = process.env.NEXT_PUBLIC_CRYPTO_KEY || "feature-voting-secret-key";

export const COOKIE_ACCESS_TOKEN = "access_token";
export const COOKIE_REFRESH_TOKEN = "refresh_token";

export const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "ui", label: "UI/UX" },
  { value: "performance", label: "Performance" },
  { value: "integration", label: "Integration" },
  { value: "security", label: "Security" },
  { value: "other", label: "Other" },
];

export const STATUSES = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export const COLORS = {
  VOTE_UP: "#10b981",
  VOTE_DOWN: "#ef4444",
  PRIMARY: "#6366f1",
  SCORE: "#f59e0b",
  VOTE_UP_BG: "#ecfdf5",
  VOTE_DOWN_BG: "#fef2f2",
  PRIMARY_BG: "#eef2ff",
};
