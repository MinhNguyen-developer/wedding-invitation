"use client";

import { useEffect, useState } from "react";

const countdownUnits = [
  { label: "Ngày", seconds: 86_400 },
  { label: "Giờ", seconds: 3_600, limit: 24 },
  { label: "Phút", seconds: 60, limit: 60 },
  { label: "Giây", seconds: 1, limit: 60 },
];

export function WeddingCountdown({ target }: { target: string }) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    const deadline = Date.parse(target);
    let timeout: number | undefined;

    function updateCountdown() {
      const millisecondsLeft = Math.max(0, deadline - Date.now());
      setSecondsLeft(Math.ceil(millisecondsLeft / 1000));

      if (millisecondsLeft > 0) {
        timeout = window.setTimeout(
          updateCountdown,
          millisecondsLeft % 1000 || 1000,
        );
      }
    }

    updateCountdown();
    return () => window.clearTimeout(timeout);
  }, [target]);

  return (
    <div
      className="wedding-countdown"
      role="timer"
      aria-label="Đếm ngược đến giờ cưới"
    >
      {countdownUnits.map(({ label, seconds, limit }) => {
        const remainingUnits = Math.floor((secondsLeft ?? 0) / seconds);
        const value =
          limit === undefined ? remainingUnits : remainingUnits % limit;

        return (
          <div className="wedding-countdown-unit" key={label}>
            <span className="wedding-countdown-value">
              {secondsLeft === null ? "–" : String(value).padStart(2, "0")}
            </span>
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
