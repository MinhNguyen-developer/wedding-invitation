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
        <h2 id="wedding-timeline-title" className="section-title">
          Lịch trình ngày cưới
        </h2>
        <ol className="wedding-timeline-list" role="list">
          {weddingContent.schedule.map(({ time, activity, icon }) => {
            const Icon = scheduleIcons[icon];

            return (
              <li className="wedding-timeline-event" key={time}>
                <span className="wedding-timeline-marker" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.5} />
                </span>
                <div className="wedding-timeline-details">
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
