import apiNextJs from "@/util/ApiNextjs.utils";

export interface VoteApiResponse {
  user_vote: number | null;
  upvotes: number;
  downvotes: number;
  score: number;
}

export async function serviceToggleVote(featureId: number, voteType: number = 1): Promise<VoteApiResponse> {
  const response = await apiNextJs.post(`/api/features/${featureId}/vote`, { vote_type: voteType });
  return response.data;
}
