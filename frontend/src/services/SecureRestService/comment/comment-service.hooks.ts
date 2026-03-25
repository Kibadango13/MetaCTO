import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { getFirstErrorMessage } from "@/types/BaseResponse";
import { serviceCreateComment, serviceGetComments } from "./comment-service";
import { CreateCommentRequest } from "./comment-service.types";

export function useGetComments(featureId: number) {
  return useQuery({
    queryKey: ["comments", featureId],
    queryFn: () => serviceGetComments(featureId),
    enabled: !!featureId,
  });
}

export function useCreateComment(featureId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCommentRequest) => serviceCreateComment(featureId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", featureId] });
      queryClient.invalidateQueries({ queryKey: ["feature", featureId] });
      queryClient.invalidateQueries({ queryKey: ["features"] });
      toast.success("Comment added!");
    },
    onError: (error) => {
      toast.error(getFirstErrorMessage(error));
    },
  });
}
