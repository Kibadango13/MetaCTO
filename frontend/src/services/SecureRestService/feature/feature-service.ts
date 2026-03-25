import apiNextJs from "@/util/ApiNextjs.utils";
import { Feature, FeatureFilters, PaginatedResponse, Stats } from "@/types/global.types";
import { CreateFeatureRequest, UpdateFeatureRequest } from "./feature-service.types";

export async function serviceGetFeatures(
  filters: FeatureFilters
): Promise<PaginatedResponse<Feature>> {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.category) params.set("category", filters.category);
  if (filters.status) params.set("status", filters.status);
  if (filters.sort_by) params.set("sort_by", filters.sort_by);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  if (filters.mine) params.set("mine", "true");

  const response = await apiNextJs.get(`/api/features?${params.toString()}`);
  return response.data;
}

export async function serviceGetFeature(id: number): Promise<Feature> {
  const response = await apiNextJs.get(`/api/features/${id}`);
  return response.data;
}

export async function serviceCreateFeature(
  data: CreateFeatureRequest
): Promise<Feature> {
  const response = await apiNextJs.post("/api/features", data);
  return response.data;
}

export async function serviceUpdateFeature(
  id: number,
  data: UpdateFeatureRequest
): Promise<Feature> {
  const response = await apiNextJs.patch(`/api/features/${id}`, data);
  return response.data;
}

export async function serviceDeleteFeature(id: number): Promise<void> {
  await apiNextJs.delete(`/api/features/${id}`);
}

export async function serviceGetStats(): Promise<Stats> {
  const response = await apiNextJs.get("/api/features/stats");
  return response.data;
}
