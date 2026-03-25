export interface BaseResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  role: "user" | "admin";
  is_active: boolean;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Feature {
  id: number;
  title: string;
  description: string;
  category: CategoryEnum;
  status: StatusEnum;
  author: {
    id: number;
    username: string;
  };
  thumbnail_url: string | null;
  upvotes: number;
  downvotes: number;
  score: number;
  user_vote: number | null; // 1=upvote, -1=downvote, null=no vote
  comment_count: number;
  created_at: string;
  updated_at: string;
  attachments: Attachment[];
}

export interface Attachment {
  id: number;
  filename: string;
  url: string;
  content_type: string;
  size: number;
}

export interface Comment {
  id: number;
  feature_id: number;
  parent_id: number | null;
  body: string;
  user: {
    id: number;
    username: string;
  };
  created_at: string;
  replies: Comment[];
}

export interface FeatureFilters {
  search?: string;
  category?: CategoryEnum;
  status?: StatusEnum;
  sort_by?: "newest" | "oldest" | "votes";
  page?: number;
  limit?: number;
  mine?: boolean;
}

export interface VoteResponse {
  user_vote: number | null;
  upvotes: number;
  downvotes: number;
  score: number;
}

export interface Stats {
  total_features: number;
  total_votes: number;
  total_comments: number;
  top_categories: { category: string; count: number }[];
}

export enum CategoryEnum {
  GENERAL = "general",
  UI = "ui",
  PERFORMANCE = "performance",
  INTEGRATION = "integration",
  SECURITY = "security",
  OTHER = "other",
}

export enum StatusEnum {
  OPEN = "open",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
}
