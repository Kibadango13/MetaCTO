"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Skeleton,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import VoteButton from "@/components/Feature/VoteButton";
import StatusBadge from "@/components/Feature/StatusBadge";
import CategoryTag from "@/components/Feature/CategoryTag";
import CommentSection from "@/components/Feature/CommentSection";
import DynamicDeleteModal from "@/components/Global/Admin/DynamicDeleteModal";
import DynamicDrawer from "@/components/Global/Admin/DynamicDrawer";
import FeatureForm from "./FeatureForm";
import {
  useGetFeature,
  useDeleteFeature,
} from "@/services/SecureRestService/feature/feature-service.hooks";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { openDrawer } from "@/redux/features/GlobalSlidingPane";

interface FeatureDetailLayoutProps {
  featureId: number;
}

export default function FeatureDetailLayout({ featureId }: FeatureDetailLayoutProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.user.user);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const { data: feature, isLoading } = useGetFeature(featureId);
  const deleteFeature = useDeleteFeature();

  const isAuthor = currentUser && feature && currentUser.id === feature.author.id;

  const handleDelete = () => {
    deleteFeature.mutate(featureId, {
      onSuccess: () => {
        setDeleteModalOpen(false);
        router.push("/features");
      },
    });
  };

  if (isLoading) {
    return (
      <Box>
        <Skeleton variant="rounded" height={300} />
      </Box>
    );
  }

  if (!feature) {
    return (
      <Box textAlign="center" py={8}>
        <Typography variant="h6" color="text.secondary">
          Feature not found
        </Typography>
        <Button onClick={() => router.push("/features")} sx={{ mt: 2 }}>
          Back to Features
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => router.push("/features")}
        sx={{ mb: 2 }}
      >
        Back to Features
      </Button>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" gap={3}>
            <VoteButton
              featureId={feature.id}
              upvotes={feature.upvotes ?? 0}
              downvotes={feature.downvotes ?? 0}
              userVote={feature.user_vote ?? null}
            />

            <Box flex={1}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Box display="flex" alignItems="center" gap={1} mb={1} flexWrap="wrap">
                    <Typography variant="h5">{feature.title}</Typography>
                    <StatusBadge status={feature.status} />
                    <CategoryTag category={feature.category} />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    Submitted by <strong>{feature.author.username}</strong> on{" "}
                    {new Date(feature.created_at).toLocaleDateString()}
                  </Typography>
                </Box>

                {isAuthor && (
                  <Box display="flex" gap={0.5}>
                    <IconButton
                      size="small"
                      onClick={() =>
                        dispatch(
                          openDrawer({
                            title: "Edit Feature",
                            mode: "edit",
                            editData: {
                              id: feature.id,
                              title: feature.title,
                              description: feature.description,
                              category: feature.category,
                            },
                          })
                        )
                      }
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setDeleteModalOpen(true)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="body1" sx={{ whiteSpace: "pre-wrap" }}>
                {feature.description}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <CommentSection featureId={featureId} />

      <DynamicDrawer>
        <FeatureForm />
      </DynamicDrawer>

      <DynamicDeleteModal
        open={deleteModalOpen}
        title="Delete Feature"
        message="Are you sure you want to delete this feature request? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteModalOpen(false)}
        loading={deleteFeature.isPending}
      />
    </Box>
  );
}
