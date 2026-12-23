import type { ResolvingMetadata } from "next";
import { expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (read: unknown) => read }));
vi.mock("@/lib/guest-links-service", () => ({
  getGuestLinks: vi
    .fn()
    .mockResolvedValue([{ slug: "ban-minh", displayName: "bạn Minh" }]),
}));
vi.mock("@/components/wedding-invitation", () => ({
  WeddingInvitation: () => null,
}));

import { generateMetadata } from "@/app/for/[slug]/page";

it("keeps the wedding image and adds the recipient to the link preview", async () => {
  const site = "https://www.minhhawedding.online";
  const title = "Thiệp mời đám cưới · Quốc Minh & Nhật Hà";
  const description =
    "Trân trọng kính mời quý khách đến chung vui cùng Quốc Minh và Nhật Hà.";
  const images = [{ url: new URL("/images/wedding-share.jpg", site) }];
  const openGraph = {
    title,
    description,
    url: new URL(site),
    type: "website",
    images,
  };
  const twitter = {
    title: { absolute: title, template: null },
    description,
    card: "summary_large_image",
    images,
  };
  const metadata = await generateMetadata(
    { params: Promise.resolve({ slug: "ban-minh" }) },
    Promise.resolve({
      description,
      openGraph,
      twitter,
    }) as unknown as ResolvingMetadata,
  );

  const personalDescription =
    "Trân trọng kính mời bạn Minh đến chung vui cùng Quốc Minh và Nhật Hà.";
  expect(metadata.title).toBe("Thân mời bạn Minh · Minh & Hà");
  expect(metadata.description).toBe(personalDescription);
  expect(metadata.openGraph).toEqual({
    ...openGraph,
    description: personalDescription,
    url: "/for/ban-minh",
  });
  expect(metadata.twitter).toEqual({
    ...twitter,
    description: personalDescription,
  });
  expect(metadata.robots).toEqual({ index: false, follow: false });
});
