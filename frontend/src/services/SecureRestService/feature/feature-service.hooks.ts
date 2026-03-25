import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { FeatureFilters } from "@/types/global.types";
import { getFirstErrorMessage } from "@/types/BaseResponse";
import {
  serviceCreateFeature,
  serviceDeleteFeature,
  serviceGetFeature,
  serviceGetFeatures,
  serviceGetStats,
  serviceUpdateFeature,
} from "./feature-service";
import { CreateFeatureRequest, UpdateFeatureRequest } from "./feature-service.types";

export function useGetFeatures(filters: FeatureFilters) {
  return useQuery({
    queryKey: ["features", filters],
    queryFn: () => serviceGetFeatures(filters),
  });
}

export function useGetFeature(id: number) {
  return useQuery({
    queryKey: ["feature", id],
    queryFn: () => serviceGetFeature(id),
    enabled: !!id,
  });
}

export function useCreateFeature() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateFeatureRequest) => serviceCreateFeature(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["features"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Feature request submitted!");
    },
    onError: (error) => {
      toast.error(getFirstErrorMessage(error));
    },
  });
}

export function useUpdateFeature() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateFeatureRequest }) =>
      serviceUpdateFeature(id, data),
    onSuccess: (updatedFeature) => {
      queryClient.invalidateQueries({ queryKey: ["features"] });
      queryClient.invalidateQueries({ queryKey: ["feature", updatedFeature.id] });
      toast.success("Feature updated!");
    },
    onError: (error) => {
      toast.error(getFirstErrorMessage(error));
    },
  });
}

export function useDeleteFeature() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => serviceDeleteFeature(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["features"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Feature deleted.");
    },
    onError: (error) => {
      toast.error(getFirstErrorMessage(error));
    },
  });
}

export function useGetStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: serviceGetStats,
  });
}
