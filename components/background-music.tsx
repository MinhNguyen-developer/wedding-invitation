"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type SyntheticEvent } from "react";

function isPageActive() {
  return document.visibilityState === "visible" && document.hasFocus();
}

function syncPlayback(audio: HTMLAudioElement) {
  if (!isPageActive()) {
    audio.pause();
  } else if (audio.paused) {
    void audio.play().catch(() => {
      // When autoplay is blocked, retry on a click or key press.
    });
  }
}

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isAudible, setIsAudible] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const sync = () => syncPlayback(audio);
    const pause = () => audio.pause();
    const retry = (event: Event) => {
      // The button handles its own click, including keyboard activation.
      if (
        event.target instanceof Node &&
        buttonRef.current?.contains(event.target)
      ) {
        return;
      }
      sync();
    };

    document.addEventListener("visibilitychange", sync);
    document.addEventListener("click", retry);
    document.addEventListener("keydown", retry);
    window.addEventListener("focus", sync);
    window.addEventListener("blur", pause);
    window.addEventListener("pageshow", sync);
    window.addEventListener("pagehide", pause);
    sync();

    return () => {
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("click", retry);
      document.removeEventListener("keydown", retry);
      window.removeEventListener("focus", sync);
      window.removeEventListener("blur", pause);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("pagehide", pause);
      pause();
    };
  }, []);

  function toggleSound() {
    const audio = audioRef.current;
    if (!audio) return;

    audio.muted = !audio.paused && !audio.muted;
    syncPlayback(audio);
  }

  function updateSound({
    currentTarget: audio,
  }: SyntheticEvent<HTMLAudioElement>) {
    if (!audio.paused && !isPageActive()) audio.pause();
    setIsAudible(!audio.paused && !audio.muted && !audio.error);
  }

  const Icon = isAudible ? Volume2 : VolumeX;

  return (
    <>
      <audio
        ref={audioRef}
        src="/Beautiful%20In%20White.mp3"
        preload="none"
        loop
        onPlay={updateSound}
        onPause={updateSound}
        onVolumeChange={updateSound}
        onError={updateSound}
      />
      <button
        ref={buttonRef}
        className="background-music-toggle"
        type="button"
        aria-label="Nhạc nền"
        aria-pressed={isAudible}
        title={isAudible ? "Tắt tiếng nhạc nền" : "Bật tiếng nhạc nền"}
        onClick={toggleSound}
      >
        <Icon size={20} aria-hidden="true" />
      </button>
    </>
  );
}
