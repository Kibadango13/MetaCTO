"use client";

import { ReactNode } from "react";
import { Box, Drawer, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useAppDispatch, useAppSelector } from "@/redux/store";
import { closeDrawer } from "@/redux/features/GlobalSlidingPane";

interface DynamicDrawerProps {
  children: ReactNode;
}

export default function DynamicDrawer({ children }: DynamicDrawerProps) {
  const dispatch = useAppDispatch();
  const { isOpen, title } = useAppSelector((state) => state.globalSlidingPane);

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={() => dispatch(closeDrawer())}
      PaperProps={{
        sx: { width: { xs: "100%", sm: "60%", md: "50%", lg: "40%" }, maxWidth: 700, p: 3 },
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">{title}</Typography>
        <IconButton onClick={() => dispatch(closeDrawer())} size="small">
          <CloseIcon />
        </IconButton>
      </Box>
      {children}
    </Drawer>
  );
}
