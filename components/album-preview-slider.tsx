"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay, EffectCards, Parallax } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  isPlaceholderPhoto,
  type GalleryMediaItem,
} from "@/lib/gallery-media-schema";
import { WeddingMonogram } from "./wedding-monogram";

const desktopMediaQuery = "(min-width: 1024px)";
const phoneMediaQuery = "(max-width: 767px)";
const reducedMotionMediaQuery = "(prefers-reduced-motion: reduce)";

function subscribeToSliderMode(onChange: () => void) {
  const queries = [
    desktopMediaQuery,
    phoneMediaQuery,
    reducedMotionMediaQuery,
  ].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () =>
    queries.forEach((query) => query.removeEventListener("change", onChange));
}

function getSliderMode() {
  const desktop = window.matchMedia(desktopMediaQuery).matches;
  const reducedMotion = window.matchMedia(reducedMotionMediaQuery).matches;
  const layout = desktop
    ? "cards"
    : window.matchMedia(phoneMediaQuery).matches
      ? "phone"
      : "slide";
  return reducedMotion ? `${layout}-reduced` : layout;
}

function AlbumPreviewImage({
  photo,
  sizes,
}: {
  photo: GalleryMediaItem;
  sizes: string;
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);

  if (failedSource === photo.publicUrl || isPlaceholderPhoto(photo.publicUrl)) {
    return (
      <div
        className="album-preview-artwork"
        role="img"
        aria-label={photo.altText}
      >
        <WeddingMonogram />
        <p>Một lời hẹn, một đời bên nhau.</p>
      </div>
    );
  }

  return (
    <Image
      fill
      src={photo.publicUrl}
      alt={photo.altText}
      sizes={sizes}
      className="album-preview-image"
      onError={() => setFailedSource(photo.publicUrl)}
    />
  );
}

export function AlbumPreviewSlider({
  photos,
  children,
}: {
  photos: readonly GalleryMediaItem[];
  children: ReactNode;
}) {
  const [carousel, setCarousel] = useState<SwiperInstance | null>(null);
  const [selected, setSelected] = useState(0);
  const [autoplayPaused, setAutoplayPaused] = useState(false);
  const mode = useSyncExternalStore(
    subscribeToSliderMode,
    getSliderMode,
    () => "slide",
  );
  const reducedMotion = mode.endsWith("-reduced");
  const effect = mode.startsWith("cards") ? "cards" : "slide";
  const speed = reducedMotion ? 0 : effect === "cards" ? 300 : 600;
  const canAutoplay = mode === "phone";
  const shouldAutoplay = canAutoplay && !autoplayPaused;
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (!carousel || carousel.destroyed || !shouldAutoplay) return;

    let inView = false;
    const syncPlayback = () => {
      if (carousel.destroyed) return;

      const shouldPlay = inView && document.visibilityState === "visible";
      if (shouldPlay && !carousel.autoplay.running) carousel.autoplay.start();
      if (!shouldPlay && carousel.autoplay.running) carousel.autoplay.stop();
    };

    const minimumVisibleRatio = 0.25;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= minimumVisibleRatio;
        syncPlayback();
      },
      { threshold: minimumVisibleRatio },
    );
    observer.observe(carousel.el);
    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      if (!carousel.destroyed && carousel.autoplay.running)
        carousel.autoplay.stop();
    };
  }, [carousel, shouldAutoplay]);

  function scrollTo(index: number) {
    carousel?.slideToLoop(index, speed);
  }

  function previousPhoto() {
    carousel?.slidePrev(speed);
  }

  function nextPhoto() {
    carousel?.slideNext(speed);
  }

  function toggleAutoplay() {
    setAutoplayPaused((paused) => !paused);
  }

  return (
    <div
      className="album-preview-carousel"
      role="region"
      aria-roledescription="băng chuyền"
      aria-label="Ảnh tiền cưới"
      onFocus={(event) => {
        if (shouldAutoplay && event.target.matches(":focus-visible"))
          setAutoplayPaused(true);
      }}
      onKeyDown={(event) => {
        if (event.key === " " && canAutoplay && event.target === carousel?.el) {
          event.preventDefault();
          if (!event.repeat) toggleAutoplay();
          return;
        }

        let navigate: () => void;
        switch (event.key) {
          case "ArrowLeft":
            navigate = previousPhoto;
            break;
          case "ArrowRight":
            navigate = nextPhoto;
            break;
          case "Home":
            navigate = () => scrollTo(0);
            break;
          case "End":
            navigate = () => scrollTo(photos.length - 1);
            break;
          default:
            return;
        }
        event.preventDefault();
        carousel?.el.focus({ preventScroll: true });
        navigate();
      }}
    >
      <Swiper
        // Initialize the effect and loop together, including after Fast Refresh.
        key={`${effect}-loop`}
        className="album-preview-viewport"
        modules={[Autoplay, EffectCards, Parallax]}
        effect={effect}
        cardsEffect={{ perSlideOffset: 5 }}
        loop
        loopPreventsSliding={false}
        // Start the timer only once the album is in view.
        autoplay={{ enabled: false, delay: 4000, disableOnInteraction: false }}
        parallax
        slidesPerView={1}
        initialSlide={selected}
        speed={speed}
        grabCursor
        onBeforeDestroy={(swiper) => {
          restoreFocus.current = swiper.el.contains(document.activeElement);
        }}
        onSwiper={(swiper) => {
          setCarousel(swiper);
          if (restoreFocus.current) {
            restoreFocus.current = false;
            swiper.el.focus({ preventScroll: true });
          }
        }}
        onRealIndexChange={(swiper) => setSelected(swiper.realIndex)}
        onTap={(_, event) => {
          if (
            canAutoplay &&
            event.target instanceof Element &&
            event.target.closest(".album-preview-slide")
          ) {
            toggleAutoplay();
          }
        }}
        tabIndex={0}
        aria-label={
          canAutoplay
            ? "Vuốt hoặc dùng phím mũi tên để chuyển ảnh. Chạm ảnh hoặc nhấn phím cách để bật hoặc tạm dừng tự chuyển ảnh."
            : "Vuốt hoặc dùng phím mũi tên để chuyển ảnh"
        }
        aria-keyshortcuts={canAutoplay ? "Space" : undefined}
      >
        {photos.map((photo, index) => (
          <SwiperSlide
            key={photo.storageObjectPath}
            className="album-preview-slide"
            role="group"
            aria-roledescription="ảnh"
            aria-label={`${index + 1} / ${photos.length}`}
          >
            <div className="album-preview-image-frame">
              <AlbumPreviewImage
                photo={photo}
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
            {index === 0 ? (
              <div
                className="album-preview-overlay"
                data-swiper-parallax-opacity="0"
                inert={selected !== 0}
              >
                {children}
              </div>
            ) : null}
          </SwiperSlide>
        ))}
        <div className="album-preview-controls" slot="container-end">
          <button
            type="button"
            aria-label="Ảnh trước"
            disabled={!carousel}
            onClick={previousPhoto}
          >
            <ArrowLeft aria-hidden="true" size={20} />
          </button>
          <p
            className="sr-only"
            role="status"
            aria-live={shouldAutoplay ? "off" : "polite"}
            aria-atomic="true"
          >
            Ảnh {String(selected + 1).padStart(2, "0")} /{" "}
            {String(photos.length).padStart(2, "0")}
          </p>
          <button
            type="button"
            aria-label="Ảnh tiếp theo"
            disabled={!carousel}
            onClick={nextPhoto}
          >
            <ArrowRight aria-hidden="true" size={20} />
          </button>
        </div>
      </Swiper>
    </div>
  );
}
