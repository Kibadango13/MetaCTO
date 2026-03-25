export interface CreateCommentRequest {
  body: string;
  parent_id?: number | null;
}

export interface CommentListResponse {
  items: import("@/types/global.types").Comment[];
  total: number;
}
