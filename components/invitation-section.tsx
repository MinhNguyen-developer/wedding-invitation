import { ChevronDown } from "lucide-react";
import { EditorialPortrait } from "./editorial-portrait";
import { ScrollReveal } from "./scroll-scenes";
import { SectionEyebrow } from "./ui";
import { WeddingCardSection } from "./wedding-card-section";
import { WeddingCountdown } from "./wedding-countdown";
import { weddingContent } from "@/lib/wedding-content";

export function InvitationSection({ guestName }: { guestName?: string }) {
  const [groom, bride] = weddingContent.coupleNames.split(" & ");

  return (
    <>
      <section
        id="loi-moi"
        className="opening-stage"
        aria-label="Mở thiệp cưới"
      >
        <div className="stage-content">
          <p className="stage-eyebrow">Trân trọng kính mời</p>
          {guestName ? (
            <p className="stage-guest-greeting">{guestName}</p>
          ) : null}
          <p className="stage-invitation-line">tới dự đám cưới của</p>

          <h1 className="stage-title" aria-label={weddingContent.coupleNames}>
            <span>{groom}</span>
            <em>&</em>
            <span>{bride}</span>
          </h1>
          <a
            className="stage-scroll"
            href="#thiep-cuoi"
            aria-label="Khám phá lời mời"
          >
            <span>Cuộn để mở lời hẹn</span>
            <ChevronDown aria-hidden="true" size={18} strokeWidth={1} />
          </a>
        </div>
      </section>

      <section
        id="thiep-cuoi"
        className="editorial-section"
        aria-label="Thiệp cưới của Quốc Minh và Nhật Hà"
      >
        <div className="section-shell">
          {/* <div className="editorial-masthead">
            <span>Chuyện chúng mình</span>
            <span>Ngày chung đôi</span>
          </div> */}
          <div className="editorial-cover">
            <div className="cover-portrait">
              <figure className="cover-figure">
                <EditorialPortrait photo={weddingContent.mainPageImages[1]} />
                <figcaption>
                  <span>Mình cùng viết tiếp</span>
                  <span>Một câu chuyện yêu thương</span>
                </figcaption>
              </figure>
              <h2 className="cover-countdown-heading">
                Từ bạn bè thành bạn đời sau:
              </h2>
              <WeddingCountdown target={weddingContent.countdownTarget} />
            </div>
          </div>
        </div>
        <WeddingCardSection />
        <div className="section-shell">
          <ScrollReveal className="invitation-letter">
            <SectionEyebrow>
              Gửi đến gia đình và những người thương yêu
            </SectionEyebrow>
            <p className="letter-body">{weddingContent.invitationMessage}</p>
            <div className="letter-signature">
              {weddingContent.groomName} & {weddingContent.brideName}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
