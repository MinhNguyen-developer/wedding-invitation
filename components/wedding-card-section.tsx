import Image from "next/image";
import { Navigation } from "lucide-react";
import { weddingContent } from "@/lib/wedding-content";

export function WeddingCardSection() {
  return (
    <section
      id="loi-moi"
      className="wedding-card-section"
      aria-labelledby="wedding-card-title"
    >
      <div className="wedding-card">
        <h2 id="wedding-card-title" className="sr-only">
          Hôn lễ tổ chức vào lúc {weddingContent.weddingTime}
        </h2>
        <div className="wedding-card-artwork">
          <Image
            src="/images/1.png"
            width={1240}
            height={2000}
            sizes="(max-width: 612px) calc(100vw - 32px), 580px"
            alt=""
            className="wedding-card-image"
          />
          <div id="dia-diem" className="wedding-card-venue-anchor">
            <div className="sr-only">
              <p>tại {weddingContent.venueHall}</p>
              <p>{weddingContent.venueName}</p>
              <address>{weddingContent.venueAddress}</address>
            </div>
          </div>
        </div>
        <p className="sr-only">{weddingContent.weddingDate}</p>
        <div className="wedding-card-venue">
          <a
            className="primary-button wedding-card-directions"
            href={weddingContent.venueMapUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Navigation aria-hidden="true" size={16} />
            Chỉ đường
          </a>
        </div>
        <dl className="sr-only">
          {weddingContent.families.map(({ label, parents }) => (
            <div key={label}>
              <dt>{label}</dt>
              {parents.map((name) => (
                <dd key={name}>{name}</dd>
              ))}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
