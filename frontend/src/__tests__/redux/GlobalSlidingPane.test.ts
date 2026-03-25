import globalSlidingPaneReducer, {
  openDrawer,
  closeDrawer,
} from "@/redux/features/GlobalSlidingPane";

describe("GlobalSlidingPane", () => {
  it("should return the initial state", () => {
    const state = globalSlidingPaneReducer(undefined, { type: "unknown" });
    expect(state.isOpen).toBe(false);
    expect(state.title).toBe("");
    expect(state.mode).toBe("create");
    expect(state.editData).toBeNull();
  });

  it("should handle openDrawer with create mode", () => {
    const state = globalSlidingPaneReducer(
      undefined,
      openDrawer({ title: "New Feature" })
    );
    expect(state.isOpen).toBe(true);
    expect(state.title).toBe("New Feature");
    expect(state.mode).toBe("create");
  });

  it("should handle openDrawer with edit mode", () => {
    const state = globalSlidingPaneReducer(
      undefined,
      openDrawer({
        title: "Edit Feature",
        mode: "edit",
        editData: { id: 1, title: "Test" },
      })
    );
    expect(state.isOpen).toBe(true);
    expect(state.mode).toBe("edit");
    expect(state.editData).toEqual({ id: 1, title: "Test" });
  });

  it("should handle closeDrawer", () => {
    const openState = globalSlidingPaneReducer(
      undefined,
      openDrawer({ title: "Test" })
    );
    const state = globalSlidingPaneReducer(openState, closeDrawer());
    expect(state.isOpen).toBe(false);
    expect(state.title).toBe("");
    expect(state.editData).toBeNull();
  });
});
