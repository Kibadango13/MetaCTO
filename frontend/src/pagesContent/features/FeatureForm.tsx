"use client";

import { useRef, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Typography,
} from "@mui/material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CloseIcon from "@mui/icons-material/Close";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import ImageIcon from "@mui/icons-material/Image";

import FormTextField from "@/components/Form/FormTextField";
import FormSelect from "@/components/Form/FormSelect";
import RichTextEditor from "@/components/Form/RichTextEditor";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { closeDrawer } from "@/redux/features/GlobalSlidingPane";
import { useCreateFeature, useUpdateFeature } from "@/services/SecureRestService/feature/feature-service.hooks";
import { CATEGORIES } from "@/util/constants";
import { CategoryEnum } from "@/types/global.types";
import apiNextJs from "@/util/ApiNextjs.utils";

const validationSchema = Yup.object({
  title: Yup.string().min(3, "Min 3 characters").max(200, "Max 200 characters").required("Give your idea a clear title"),
  description: Yup.string().min(10, "Please add more detail").required("Describe the feature you'd like"),
  category: Yup.string().required("Pick a category"),
});

interface FeatureFormProps {
  onSuccess?: () => void;
}

export default function FeatureForm({ onSuccess }: FeatureFormProps) {
  const dispatch = useAppDispatch();
  const { mode, editData } = useAppSelector((state) => state.globalSlidingPane);
  const createFeature = useCreateFeature();
  const updateFeature = useUpdateFeature();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  const isEdit = mode === "edit" && editData;

  const initialValues = {
    title: (isEdit ? (editData?.title as string) : "") || "",
    description: (isEdit ? (editData?.description as string) : "") || "",
    category: (isEdit ? (editData?.category as string) : CategoryEnum.GENERAL) || CategoryEnum.GENERAL,
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter((f) => f.size <= 10 * 1024 * 1024); // 10MB max
    setPendingFiles((prev) => [...prev, ...validFiles]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadFiles = async (featureId: number) => {
    for (const file of pendingFiles) {
      const formData = new FormData();
      formData.append("file", file);
      await apiNextJs.post(`/api/features/${featureId}/attachments`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
  };

  return (
    <Box>
      {!isEdit && (
        <Box display="flex" alignItems="center" gap={1.5} mb={3} p={2} borderRadius={2}
          sx={{ bgcolor: "#f0f0ff" }}
        >
          <LightbulbIcon sx={{ color: "primary.main" }} />
          <Typography variant="body2" color="text.secondary">
            Use rich formatting to describe your idea clearly. Add bold text, lists, code blocks, and attach files.
          </Typography>
        </Box>
      )}

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        enableReinitialize
        onSubmit={async (values, { resetForm, setSubmitting }) => {
          try {
            const payload = { ...values, category: values.category as CategoryEnum };
            if (isEdit && editData?.id) {
              await updateFeature.mutateAsync({ id: editData.id as number, data: payload });
            } else {
              const newFeature = await createFeature.mutateAsync(payload);
              if (pendingFiles.length > 0 && newFeature?.id) {
                await uploadFiles(newFeature.id);
              }
            }
            resetForm();
            setPendingFiles([]);
            dispatch(closeDrawer());
            onSuccess?.();
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, setFieldValue, errors, touched }) => (
          <Form>
            <Box display="flex" flexDirection="column" gap={2.5}>
              <FormTextField
                name="title"
                label="What's your idea?"
                placeholder="e.g., Dark mode for the dashboard"
              />

              {/* Rich text description */}
              <Box>
                <Typography variant="caption" fontWeight={600} color="text.secondary" mb={0.5} display="block">
                  Tell us more
                </Typography>
                <RichTextEditor
                  value={values.description}
                  onChange={(html) => setFieldValue("description", html)}
                  placeholder="Describe the problem, who benefits, and how you'd imagine it working. Use formatting to make it clear!"
                  error={touched.description && Boolean(errors.description)}
                  helperText={touched.description ? (errors.description as string) : undefined}
                  maxLength={5000}
                />
              </Box>

              {/* Category */}
              <Box>
                <Typography variant="caption" fontWeight={600} color="text.secondary" mb={0.5} display="block">
                  What area does this relate to?
                </Typography>
                <FormSelect name="category" label="Category" options={CATEGORIES} />
              </Box>

              {/* File attachments */}
              {!isEdit && (
                <Box>
                  <Typography variant="caption" fontWeight={600} color="text.secondary" mb={0.5} display="block">
                    Attachments (optional)
                  </Typography>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    hidden
                    accept="image/*,.pdf,.doc,.docx,.txt,.csv"
                    onChange={handleFileSelect}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AttachFileIcon />}
                    onClick={() => fileInputRef.current?.click()}
                    sx={{ mb: 1 }}
                  >
                    Add Files
                  </Button>
                  <Typography variant="caption" color="text.disabled" display="block" mb={1}>
                    Max 10MB per file. Images, PDF, Word, Text, CSV.
                  </Typography>

                  {pendingFiles.length > 0 && (
                    <Box display="flex" flexWrap="wrap" gap={1}>
                      {pendingFiles.map((file, i) => (
                        <Chip
                          key={i}
                          icon={
                            file.type.startsWith("image/") ? (
                              <ImageIcon sx={{ fontSize: 16 }} />
                            ) : (
                              <InsertDriveFileIcon sx={{ fontSize: 16 }} />
                            )
                          }
                          label={`${file.name} (${(file.size / 1024).toFixed(0)}KB)`}
                          onDelete={() => removeFile(i)}
                          deleteIcon={<CloseIcon sx={{ fontSize: 14 }} />}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  )}
                </Box>
              )}

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={createFeature.isPending || updateFeature.isPending}
                startIcon={
                  createFeature.isPending || updateFeature.isPending ? (
                    <CircularProgress size={20} />
                  ) : (
                    <LightbulbIcon />
                  )
                }
                sx={{ mt: 1 }}
              >
                {isEdit ? "Save Changes" : "Submit Idea"}
              </Button>
            </Box>
          </Form>
        )}
      </Formik>
    </Box>
  );
}
