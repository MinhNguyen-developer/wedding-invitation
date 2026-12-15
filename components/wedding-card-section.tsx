import { Navigation } from "lucide-react";
import { weddingContent } from "@/lib/wedding-content";

export function WeddingCardSection() {
  return (
    <section
      id="thiep-moi"
      className="wedding-card-section"
      aria-labelledby="wedding-card-title"
    >
      <div className="wedding-card">
        <div className="wedding-card-ceremony">
          <h2 id="wedding-card-title" data-text-motion="up">
            Hôn lễ tổ chức vào lúc{" "}
            <time dateTime={weddingContent.weddingTime}>
              {weddingContent.weddingTime}
            </time>
          </h2>
          <p className="wedding-card-date" data-text-motion="up">
            <span className="wedding-card-weekday">
              {weddingContent.weddingWeekday}
              <span className="wedding-card-date-comma">,</span>
            </span>{" "}
            <time
              className="wedding-card-calendar-date"
              dateTime={weddingContent.countdownTarget}
            >
              {weddingContent.weddingCalendarDate}
            </time>
          </p>
          <div id="dia-diem" className="wedding-card-venue">
            <p data-text-motion="up">tại {weddingContent.venueHall}</p>
            <p className="wedding-card-venue-name" data-text-motion="up">
              {weddingContent.venueName}
            </p>
            <address data-text-motion="up">
              {weddingContent.venueAddress}
            </address>
            <a
              className="primary-button wedding-card-directions"
              href={weddingContent.venueMapUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation aria-hidden="true" size={12} />
              Chỉ đường
            </a>
          </div>
        </div>

        <dl className="wedding-card-families">
          {weddingContent.families.map(({ label, parents }, index) => (
            <div key={label} data-text-motion={index === 0 ? "left" : "right"}>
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
