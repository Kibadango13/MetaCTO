"use client";

import { useParams } from "next/navigation";
import FeatureDetailLayout from "@/pagesContent/features/FeatureDetailLayout";

export default function FeatureDetailPage() {
  const params = useParams();
  const id = params.id as string;

  return <FeatureDetailLayout featureId={parseInt(id, 10)} />;
}
