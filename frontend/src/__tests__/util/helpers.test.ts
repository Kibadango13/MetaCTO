import { getTimeAgo, stringToColor, isFeatureOwner } from "@/util/helpers";

describe("getTimeAgo", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-03-24T12:00:00Z"));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns "just now" for times less than 60 seconds ago', () => {
    expect(getTimeAgo("2026-03-24T11:59:30Z")).toBe("just now");
  });

  it("returns minutes ago for times less than 1 hour ago", () => {
    expect(getTimeAgo("2026-03-24T11:50:00Z")).toBe("10m ago");
    expect(getTimeAgo("2026-03-24T11:01:00Z")).toBe("59m ago");
  });

  it("returns hours ago for times less than 1 day ago", () => {
    expect(getTimeAgo("2026-03-24T09:00:00Z")).toBe("3h ago");
    expect(getTimeAgo("2026-03-24T00:00:00Z")).toBe("12h ago");
  });

  it("returns days ago for times less than 7 days ago", () => {
    expect(getTimeAgo("2026-03-23T12:00:00Z")).toBe("1d ago");
    expect(getTimeAgo("2026-03-18T12:00:00Z")).toBe("6d ago");
  });

  it("returns a formatted date for times 7+ days ago", () => {
    const result = getTimeAgo("2026-01-01T00:00:00Z");
    // toLocaleDateString output varies by locale, just check it's not an "ago" string
    expect(result).not.toContain("ago");
    expect(result).not.toBe("just now");
  });
});

describe("stringToColor", () => {
  it("returns a hex color string", () => {
    const color = stringToColor("hello");
    expect(color).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("returns the same color for the same input", () => {
    expect(stringToColor("test")).toBe(stringToColor("test"));
  });

  it("returns a color from the predefined palette", () => {
    const palette = [
      "#6366f1", "#ec4899", "#10b981", "#f59e0b", "#8b5cf6",
      "#ef4444", "#06b6d4", "#84cc16", "#f97316", "#14b8a6",
    ];
    expect(palette).toContain(stringToColor("anything"));
    expect(palette).toContain(stringToColor(""));
  });

  it("can produce different colors for different inputs", () => {
    const colors = new Set(["a", "b", "c", "d", "e", "foo", "bar", "baz"].map(stringToColor));
    // At least 2 distinct colors out of 8 inputs
    expect(colors.size).toBeGreaterThan(1);
  });
});

describe("isFeatureOwner", () => {
  const feature = { author: { id: 42 } };

  it("returns true when userId matches feature author id", () => {
    expect(isFeatureOwner(42, feature)).toBe(true);
  });

  it("returns false when userId does not match", () => {
    expect(isFeatureOwner(99, feature)).toBe(false);
  });

  it("returns false when userId is undefined", () => {
    expect(isFeatureOwner(undefined, feature)).toBe(false);
  });
});
