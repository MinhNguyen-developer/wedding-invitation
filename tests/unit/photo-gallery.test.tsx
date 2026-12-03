import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PhotoGallery } from "@/components/photo-gallery";
import { weddingContent } from "@/lib/wedding-content";
import { renderWithProviders } from "./test-utils";

describe("PhotoGallery preview", () => {
  it("uses the ten configured photos for the responsive slider", () => {
    renderWithProviders(<PhotoGallery />);
    const slider = screen.getByRole("region", { name: "Ảnh tiền cưới" });
    expect(within(slider).getAllByRole("img")).toHaveLength(10);
    weddingContent.gallery.forEach((photo, index) => {
      const slide = within(slider).getByRole("group", { name: `${index + 1} / 10` });
      expect(within(slide).getByRole("img")).toHaveAttribute("src", photo.publicUrl);
    });
    expect(screen.queryByText(/10 khung hình/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Cùng mở những ngày đẹp nhất/)).not.toBeInTheDocument();
  });
  it("shows its headings without links to the removed album page", () => {
    renderWithProviders(<PhotoGallery />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("keeps slider navigation available when a photo cannot load", () => {
    renderWithProviders(<PhotoGallery />);
    const slider = screen.getByRole("region", { name: "Ảnh tiền cưới" });
    fireEvent.error(within(within(slider).getByRole("group", { name: "1 / 10" })).getByRole("img"));
    expect(within(slider).getByText("Một lời hẹn, một đời bên nhau.")).toBeInTheDocument();
    expect(within(slider).getByRole("button", { name: "Ảnh tiếp theo" })).toBeInTheDocument();
  });
});
