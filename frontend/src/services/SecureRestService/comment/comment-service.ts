import apiNextJs from "@/util/ApiNextjs.utils";
import { Comment } from "@/types/global.types";
import { CommentListResponse, CreateCommentRequest } from "./comment-service.types";

export async function serviceGetComments(featureId: number): Promise<CommentListResponse> {
  const response = await apiNextJs.get(`/api/features/${featureId}/comments`);
  return response.data;
}

export async function serviceCreateComment(
  featureId: number,
  data: CreateCommentRequest
): Promise<Comment> {
  const response = await apiNextJs.post(`/api/features/${featureId}/comments`, data);
  return response.data;
}
