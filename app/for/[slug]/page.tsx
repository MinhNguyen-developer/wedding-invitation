import { cache } from "react";
import type { Metadata, ResolvingMetadata } from "next";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { WeddingInvitation } from "@/components/wedding-invitation";
import { getGuestLinks } from "@/lib/guest-links-service";
import {
  GUEST_LINKS_CACHE_TAG,
  guestInvitationPath,
  guestSlugSchema,
} from "@/lib/guest-link";

export const dynamic = "force-dynamic";
const readGuests = unstable_cache(
  getGuestLinks,
  [
    GUEST_LINKS_CACHE_TAG,
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID ?? "",
    process.env.GOOGLE_SHEETS_GUESTS_SHEET_NAME ?? "GuestLinks",
  ],
  { revalidate: 60, tags: [GUEST_LINKS_CACHE_TAG] },
);
const findGuest = cache(async (slug: string) =>
  guestSlugSchema.safeParse(slug).success
    ? (await readGuests()).find((guest) => guest.slug === slug)
    : undefined,
);
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const guest = await findGuest((await params).slug);
  const shared = await parent;
  const title = guest
    ? `Thân mời ${guest.displayName} · Minh & Hà`
    : "Lời mời · Minh & Hà";
  const description = guest
    ? `Trân trọng kính mời ${guest.displayName} đến chung vui cùng Quốc Minh và Nhật Hà.`
    : (shared.description ?? undefined);

  return {
    title,
    description,
    openGraph: {
      ...shared.openGraph,
      description,
      url: guest ? guestInvitationPath(guest.slug) : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: shared.twitter?.title,
      description,
      images: shared.twitter?.images,
    },
    robots: { index: false, follow: false },
  };
}

export default async function PersonalInvitation({ params }: Props) {
  const { slug } = await params;
  const guest = await findGuest(slug);
  if (!guest) notFound();
  return <WeddingInvitation guestName={guest.displayName} guestSlug={slug} />;
}
