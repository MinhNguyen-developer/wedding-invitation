import { act, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvitationSection } from "@/components/invitation-section";
import { VenueSection } from "@/components/venue-section";
import { weddingContent } from "@/lib/wedding-content";
import { renderWithProviders } from "./test-utils";

describe("InvitationSection", () => {
  it("shows the wedding invitation text on its own line below the guest name", () => {
    renderWithProviders(<InvitationSection guestName="bạn Hoàng Anh" />);
    const opening = screen.getByRole("region", { name: "Mở thiệp cưới" });
    expect(
      within(opening).getByText("Trân trọng kính mời quý khách", {
        selector: "p",
      }),
    ).toBeInTheDocument();
    const guest = within(opening).getByText("bạn Hoàng Anh", { selector: "p" });
    expect(guest.nextElementSibling).toBe(
      within(opening).getByText("tới dự đám cưới của", { selector: "p" }),
    );
  });

  it("renders Vietnamese invitation content and required event details", () => {
    renderWithProviders(
      <>
        <InvitationSection />
        <VenueSection />
      </>,
    );

    expect(
      screen.getByRole("heading", { name: weddingContent.coupleNames }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(weddingContent.invitationMessage, {
        normalizer: (text) => text,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(weddingContent.weddingDate).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(weddingContent.weddingTime).length,
    ).toBeGreaterThan(0);
    const venue = within(screen.getByRole("region", { name: /Chúng mình/ }));
    expect(venue.getByText(weddingContent.venueName)).toBeInTheDocument();
    expect(venue.getByText(weddingContent.venueAddress)).toBeInTheDocument();
  });

  it("links to the full invitation from an opening without a date or RSVP button", () => {
    renderWithProviders(<InvitationSection />);
    const opening = screen.getByRole("region", { name: "Mở thiệp cưới" });
    const editorial = screen.getByRole("region", {
      name: "Thiệp cưới của Quốc Minh và Nhật Hà",
    });

    expect(
      within(opening).getByRole("heading", {
        level: 1,
        name: weddingContent.coupleNames,
      }),
    ).toBeInTheDocument();
    expect(
      within(opening).getByText("tới dự đám cưới của"),
    ).toBeInTheDocument();
    expect(
      within(opening).queryByText(weddingContent.weddingDate),
    ).not.toBeInTheDocument();
    expect(
      within(opening).queryByRole("link", { name: "Xác nhận tham dự" }),
    ).not.toBeInTheDocument();
    expect(
      within(opening).getByRole("link", { name: "Khám phá lời mời" }),
    ).toHaveAttribute("href", "#loi-moi");
    expect(
      within(editorial).getByText(weddingContent.invitationMessage, {
        normalizer: (text) => text,
      }),
    ).toBeInTheDocument();
  });

  it("counts down to 10:30 Vietnam time below the portrait and stops at zero", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2027-01-22T01:26:56Z"));
      const { unmount } = renderWithProviders(<InvitationSection />);
      const editorial = screen.getByRole("region", {
        name: "Thiệp cưới của Quốc Minh và Nhật Hà",
      });
      const portrait = within(editorial).getByRole("img", {
        name: "Quốc Minh và Nhật Hà trên ảnh cưới Save The Date",
      });
      const heading = within(editorial).getByRole("heading", {
        name: /^Từ bạn bè thành bạn đời/,
      });
      const timer = within(editorial).getByRole("timer", {
        name: "Đếm ngược đến giờ cưới",
      });

      expect(portrait).toHaveAttribute(
        "src",
        "/images/pre-wedding/ảnh-bìa.png",
      );
      expect(portrait.nextElementSibling).toBe(heading);
      expect(heading.nextElementSibling).toBe(timer);
      expect(timer).toHaveTextContent(
        /01\s*Ngày\s*02\s*Giờ\s*03\s*Phút\s*04\s*Giây/,
      );

      vi.setSystemTime(new Date("2027-01-23T03:29:57Z"));
      act(() => vi.advanceTimersByTime(1000));
      expect(within(timer).getByText("02")).toBeInTheDocument();
      expect(within(timer).getAllByText("00")).toHaveLength(3);

      act(() => vi.advanceTimersByTime(1000));
      expect(within(timer).getByText("01")).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(2000));
      expect(within(timer).getAllByText("00")).toHaveLength(4);
      unmount();
    } finally {
      vi.useRealTimers();
    }
  });
});
