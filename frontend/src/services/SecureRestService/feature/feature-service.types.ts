import { CategoryEnum, StatusEnum } from "@/types/global.types";

export interface CreateFeatureRequest {
  title: string;
  description: string;
  category?: CategoryEnum;
}

export interface UpdateFeatureRequest {
  title?: string;
  description?: string;
  category?: CategoryEnum;
  status?: StatusEnum;
}
