import { Camera, HeartHandshake, Utensils } from "lucide-react";
import { weddingContent } from "@/lib/wedding-content";

const scheduleIcons = {
  camera: Camera,
  ceremony: HeartHandshake,
  meal: Utensils,
};

export function WeddingTimeline() {
  return (
    <section
      id="lich-trinh"
      className="wedding-timeline"
      aria-labelledby="wedding-timeline-title"
    >
      <div className="section-shell">
        <h2
          id="wedding-timeline-title"
          className="section-title"
          data-text-motion="up"
        >
          Lịch trình ngày cưới
        </h2>
        <ol className="wedding-timeline-list" role="list">
          {weddingContent.schedule.map(({ time, activity, icon }, index) => {
            const Icon = scheduleIcons[icon];

            return (
              <li className="wedding-timeline-event" key={time}>
                <span className="wedding-timeline-marker" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.5} />
                </span>
                <div
                  className="wedding-timeline-details"
                  data-text-motion={index % 2 === 0 ? "left" : "right"}
                >
                  <time dateTime={time}>{time}</time>
                  <p>{activity}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
