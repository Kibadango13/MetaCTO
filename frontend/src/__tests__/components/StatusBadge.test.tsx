import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import StatusBadge from "@/components/Feature/StatusBadge";
import { StatusEnum } from "@/types/global.types";

describe("StatusBadge", () => {
  it('renders "Open" for StatusEnum.OPEN', () => {
    render(<StatusBadge status={StatusEnum.OPEN} />);
    expect(screen.getByText("Open")).toBeInTheDocument();
  });

  it('renders "In Progress" for StatusEnum.IN_PROGRESS', () => {
    render(<StatusBadge status={StatusEnum.IN_PROGRESS} />);
    expect(screen.getByText("In Progress")).toBeInTheDocument();
  });

  it('renders "Completed" for StatusEnum.COMPLETED', () => {
    render(<StatusBadge status={StatusEnum.COMPLETED} />);
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("renders with medium size when specified", () => {
    render(<StatusBadge status={StatusEnum.OPEN} size="medium" />);
    expect(screen.getByText("Open")).toBeInTheDocument();
  });
});
