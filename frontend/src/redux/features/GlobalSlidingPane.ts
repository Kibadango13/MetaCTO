import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface GlobalSlidingPaneState {
  isOpen: boolean;
  title: string;
  mode: "create" | "edit";
  editData: Record<string, unknown> | null;
}

const initialState: GlobalSlidingPaneState = {
  isOpen: false,
  title: "",
  mode: "create",
  editData: null,
};

const globalSlidingPaneSlice = createSlice({
  name: "globalSlidingPane",
  initialState,
  reducers: {
    openDrawer: (
      state,
      action: PayloadAction<{
        title: string;
        mode?: "create" | "edit";
        editData?: Record<string, unknown> | null;
      }>
    ) => {
      state.isOpen = true;
      state.title = action.payload.title;
      state.mode = action.payload.mode || "create";
      state.editData = action.payload.editData || null;
    },
    closeDrawer: (state) => {
      state.isOpen = false;
      state.title = "";
      state.mode = "create";
      state.editData = null;
    },
  },
});

export const { openDrawer, closeDrawer } = globalSlidingPaneSlice.actions;
export default globalSlidingPaneSlice.reducer;
