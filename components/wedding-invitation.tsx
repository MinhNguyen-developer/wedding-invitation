import { BackgroundMusic } from "./background-music";
import { InvitationSection } from "./invitation-section";
import { PhotoGallery } from "./photo-gallery";
import { RsvpForm } from "./rsvp-form";
import { InvitationMotion } from "./scroll-scenes";
import { SiteNav } from "./site-nav";
import { WeddingTimeline } from "./wedding-timeline";
import { weddingContent } from "@/lib/wedding-content";

export function WeddingInvitation({
  guestName,
  guestSlug,
}: {
  guestName?: string;
  guestSlug?: string;
}) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Bỏ qua điều hướng, đến nội dung chính
      </a>
      <BackgroundMusic />
      <SiteNav />
      <InvitationMotion key={guestSlug} />
      <main id="main-content" tabIndex={-1}>
        <InvitationSection guestName={guestName} />
        <PhotoGallery />
        <WeddingTimeline />
        <RsvpForm key={guestSlug} initialGuestName={guestName} />
      </main>
      <footer className="site-footer">
        <p className="footer-thanks" data-text-motion="up">
          Có quý khách, <br /> ngày vui thêm trọn vẹn.
        </p>
        <a className="footer-names" href="#loi-moi">
          {weddingContent.coupleNames}
        </a>
        <p>{weddingContent.weddingDate}</p>
      </footer>
    </>
  );
}
