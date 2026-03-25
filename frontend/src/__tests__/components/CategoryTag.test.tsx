import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import CategoryTag from "@/components/Feature/CategoryTag";
import { CategoryEnum } from "@/types/global.types";

describe("CategoryTag", () => {
  it.each([
    [CategoryEnum.GENERAL, "General"],
    [CategoryEnum.UI, "Ui"],
    [CategoryEnum.PERFORMANCE, "Performance"],
    [CategoryEnum.INTEGRATION, "Integration"],
    [CategoryEnum.SECURITY, "Security"],
    [CategoryEnum.OTHER, "Other"],
  ])("renders the correct label for %s", (category, expectedLabel) => {
    render(<CategoryTag category={category} />);
    expect(screen.getByText(expectedLabel)).toBeInTheDocument();
  });

  it("renders with medium size when specified", () => {
    render(<CategoryTag category={CategoryEnum.GENERAL} size="medium" />);
    expect(screen.getByText("General")).toBeInTheDocument();
  });
});
