import Image from "next/image";
import { weddingContent } from "@/lib/wedding-content";

const width = 1240;
const height = 2800;
const sizes = "(max-width: 620px) 100vw, 620px";
const artwork = "/images/2.png";
const paper = "/images/background-thiệp.png";

// Text crops from the supplied artwork, measured in its intrinsic pixels.
type Crop = readonly [left: number, top: number, width: number, height: number];
const headingCrop: Crop = [280, 360, 725, 260];
const eventCrops = {
  "10:30": [875, 710, 225, 160],
  "10:45": [135, 910, 240, 150],
  "11:15": [875, 1140, 210, 160],
  "11:30": [200, 1360, 160, 160],
} as const;

function asPercent(value: number, total: number) {
  return `${(value / total) * 100}%`;
}

function TimelineReveal({
  crop: [left, top, cropWidth, cropHeight],
  motion,
}: {
  crop: Crop;
  motion: "up" | "left" | "right";
}) {
  const fullImageStyle = {
    left: asPercent(-left, cropWidth),
    top: asPercent(-top, cropHeight),
    width: asPercent(width, cropWidth),
    height: asPercent(height, cropHeight),
  };

  return (
    <span
      aria-hidden="true"
      className="wedding-timeline-cutout"
      style={{
        left: asPercent(left, width),
        top: asPercent(top, height),
        width: asPercent(cropWidth, width),
        height: asPercent(cropHeight, height),
      }}
    >
      <span className="wedding-timeline-detail" data-text-motion={motion}>
        <Image
          src={artwork}
          width={width}
          height={height}
          sizes={sizes}
          alt=""
          style={fullImageStyle}
        />
      </span>
      <span className="wedding-timeline-paper">
        <Image
          src={paper}
          width={width}
          height={height}
          sizes={sizes}
          alt=""
          style={fullImageStyle}
        />
      </span>
    </span>
  );
}

export function WeddingTimeline() {
  return (
    <section
      id="lich-trinh"
      className="wedding-timeline"
      aria-labelledby="wedding-timeline-title"
    >
      <h2 id="wedding-timeline-title" className="sr-only">
        Lịch trình ngày cưới
      </h2>
      <div className="wedding-timeline-artwork">
        <Image
          src={artwork}
          width={width}
          height={height}
          sizes={sizes}
          alt=""
          className="wedding-timeline-image"
        />
        <TimelineReveal crop={headingCrop} motion="up" />
        <ol role="list">
          {weddingContent.schedule.map(({ time, activity }, index) => (
            <li key={time}>
              <span className="sr-only">
                <time dateTime={time}>{time}</time> {activity}
              </span>
              <TimelineReveal
                crop={eventCrops[time]}
                motion={index % 2 === 0 ? "right" : "left"}
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
