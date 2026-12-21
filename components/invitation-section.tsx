import { ChevronDown } from "lucide-react";
import { EditorialPortrait } from "./editorial-portrait";
import { SectionEyebrow } from "./ui";
import { WeddingCardSection } from "./wedding-card-section";
import { WeddingCountdown } from "./wedding-countdown";
import { weddingContent } from "@/lib/wedding-content";

export function InvitationSection({ guestName }: { guestName?: string }) {
  const [groom, bride] = weddingContent.coupleNames.split(" & ");

  return (
    <>
      <section
        // id="loi-moi"
        className="opening-stage"
        aria-label="Mở thiệp cưới"
      >
        <svg className="absolute" width="0" height="0" aria-hidden="true">
          <filter id="curtain-palette" colorInterpolationFilters="sRGB">
            {/* Normalize the poster's 218–248 luma range before mapping the
                fabric to burgundy and the brightest pixels below it to
                the shared invitation beige (#F5F3EB). */}
            <feColorMatrix
              values="1.807 6.079 0.614 0 -7.267
                      1.807 6.079 0.614 0 -7.267
                      1.807 6.079 0.614 0 -7.267
                      0     0     0     1  0"
            />
            <feComponentTransfer>
              <feFuncR
                type="table"
                tableValues=".25 .30 .34 .39 .45 .51 .57 .62 .961 .961 .961"
              />
              <feFuncG
                type="table"
                tableValues=".08 .09 .10 .12 .15 .18 .21 .24 .953 .953 .953"
              />
              <feFuncB
                type="table"
                tableValues=".11 .12 .14 .17 .21 .25 .28 .31 .922 .922 .922"
              />
            </feComponentTransfer>
          </filter>
        </svg>
        <div className="stage-content">
          <p className="stage-eyebrow" data-text-motion="up">
            Trân trọng kính mời quý khách
          </p>
          {guestName ? (
            <p className="stage-guest-greeting" data-text-motion="up">
              {guestName}
            </p>
          ) : null}
          <p className="stage-invitation-line" data-text-motion="up">
            tới dự đám cưới của
          </p>

          <h1 className="stage-title" aria-label={weddingContent.coupleNames}>
            <span data-text-motion="up">{groom}</span>
            <em data-text-motion="pulse">&</em>
            <span data-text-motion="up">{bride}</span>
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
                <figcaption data-text-motion="up">
                  <span>Mình cùng viết tiếp</span>
                  <span>Một câu chuyện yêu thương</span>
                </figcaption>
              </figure>
              <h2 className="cover-countdown-heading" data-text-motion="up">
                Từ bạn bè thành bạn đời sau:
              </h2>
              <WeddingCountdown target={weddingContent.countdownTarget} />
            </div>
          </div>
        </div>
        <WeddingCardSection />
        <div className="section-shell">
          <div className="invitation-letter" data-text-motion="up">
            <SectionEyebrow>
              Gửi đến gia đình
              <br /> Cùng những người thương yêu
            </SectionEyebrow>
            <p className="letter-body">{weddingContent.invitationMessage}</p>
            <div className="letter-signature">
              {weddingContent.groomName} & {weddingContent.brideName}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
