import { useMutation, useQueryClient } from "@tanstack/react-query";


import { serviceToggleVote } from "./vote-service";

export function useToggleVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ featureId, voteType }: { featureId: number; voteType: number }) =>
      serviceToggleVote(featureId, voteType),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["features"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
