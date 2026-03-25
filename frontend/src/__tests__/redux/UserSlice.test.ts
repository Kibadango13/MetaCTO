import userReducer, { setUser, clearUser } from "@/redux/features/UserSlice";
import { User } from "@/types/global.types";

describe("UserSlice", () => {
  const mockUser: User = {
    id: 1,
    email: "test@example.com",
    username: "testuser",
    first_name: "Test",
    last_name: "User",
    is_active: true,
    created_at: "2024-01-01T00:00:00Z",
  };

  it("should return the initial state", () => {
    const state = userReducer(undefined, { type: "unknown" });
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it("should handle setUser", () => {
    const state = userReducer(undefined, setUser(mockUser));
    expect(state.user).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
  });

  it("should handle clearUser", () => {
    const loggedInState = userReducer(undefined, setUser(mockUser));
    const state = userReducer(loggedInState, clearUser());
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });
});
