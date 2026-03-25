import { CATEGORIES, STATUSES, API_BASE_URL } from "@/util/constants";

describe("Constants", () => {
  it("should have correct number of categories", () => {
    expect(CATEGORIES).toHaveLength(6);
  });

  it("should have correct number of statuses", () => {
    expect(STATUSES).toHaveLength(3);
  });

  it("each category should have value and label", () => {
    CATEGORIES.forEach((cat) => {
      expect(cat).toHaveProperty("value");
      expect(cat).toHaveProperty("label");
      expect(typeof cat.value).toBe("string");
      expect(typeof cat.label).toBe("string");
    });
  });

  it("each status should have value and label", () => {
    STATUSES.forEach((status) => {
      expect(status).toHaveProperty("value");
      expect(status).toHaveProperty("label");
    });
  });

  it("API_BASE_URL should default to localhost", () => {
    expect(API_BASE_URL).toBe("http://localhost:8000");
  });
});
