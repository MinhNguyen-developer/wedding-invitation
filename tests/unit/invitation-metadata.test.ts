import type { ResolvingMetadata } from "next";
import { expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (read: unknown) => read }));
vi.mock("@/lib/guest-links-service", () => ({
  getGuestLinks: vi.fn().mockResolvedValue([{ slug: "ban-minh", displayName: "bạn Minh" }]),
}));
vi.mock("@/components/wedding-invitation", () => ({ WeddingInvitation: () => null }));

import { generateMetadata } from "@/app/for/[slug]/page";

it("keeps the shared preview image and text on a personal invitation", async () => {
  const openGraph = {
    title: "Thiệp mời đám cưới",
    description: "Trân trọng mời bạn đến chung vui cùng Quốc Minh và Nhật Hà.",
    url: new URL("https://wedding-minh-and-nhatha.vercel.app"),
    type: "website",
    images: [{ url: new URL("https://wedding-minh-and-nhatha.vercel.app/images/pre-wedding/anh-bia.JPG") }],
  };
  const metadata = await generateMetadata(
    { params: Promise.resolve({ slug: "ban-minh" }) },
    Promise.resolve({ openGraph }) as unknown as ResolvingMetadata,
  );

  expect(metadata.title).toBe("Thân mời bạn Minh · Minh & Hà");
  expect(metadata.openGraph).toEqual({ ...openGraph, url: "/for/ban-minh" });
  expect(metadata.robots).toEqual({ index: false, follow: false });
});
