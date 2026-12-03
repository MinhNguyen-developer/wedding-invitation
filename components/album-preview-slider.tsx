"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { EffectCards, Parallax } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { isPlaceholderPhoto, type GalleryMediaItem } from "@/lib/gallery-media-schema";
import { WeddingMonogram } from "./wedding-monogram";

const desktopMediaQuery = "(min-width: 1024px)";
const reducedMotionMediaQuery = "(prefers-reduced-motion: reduce)";

function subscribeToSliderMode(onChange: () => void) {
  const queries = [desktopMediaQuery, reducedMotionMediaQuery].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

function getSliderMode() {
  const desktop = window.matchMedia(desktopMediaQuery).matches;
  const reducedMotion = window.matchMedia(reducedMotionMediaQuery).matches;
  if (desktop) return reducedMotion ? "cards-reduced" : "cards";
  return reducedMotion ? "slide-reduced" : "slide";
}

function AlbumPreviewImage({ photo, sizes }: { photo: GalleryMediaItem; sizes: string }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);

  if (failedSource === photo.publicUrl || isPlaceholderPhoto(photo.publicUrl)) {
    return (
      <div className="album-preview-artwork" role="img" aria-label={photo.altText}>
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

export function AlbumPreviewSlider({ photos, children }: { photos: readonly GalleryMediaItem[]; children: ReactNode }) {
  const [carousel, setCarousel] = useState<SwiperInstance | null>(null);
  const [selected, setSelected] = useState(0);
  const mode = useSyncExternalStore(subscribeToSliderMode, getSliderMode, () => "slide");
  const reducedMotion = mode.endsWith("-reduced");
  const effect = mode.startsWith("cards") ? "cards" : "slide";
  const speed = reducedMotion ? 0 : effect === "cards" ? 300 : 600;
  const restoreFocus = useRef(false);

  function scrollTo(index: number) {
    carousel?.slideToLoop(index, speed);
  }

  function previousPhoto() {
    carousel?.slidePrev(speed);
  }

  function nextPhoto() {
    carousel?.slideNext(speed);
  }

  return (
    <div
      className="album-preview-carousel"
      role="region"
      aria-roledescription="băng chuyền"
      aria-label="Ảnh tiền cưới"
      onKeyDown={(event) => {
        let navigate: () => void;
        switch (event.key) {
          case "ArrowLeft": navigate = previousPhoto; break;
          case "ArrowRight": navigate = nextPhoto; break;
          case "Home": navigate = () => scrollTo(0); break;
          case "End": navigate = () => scrollTo(photos.length - 1); break;
          default: return;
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
        modules={[EffectCards, Parallax]}
        effect={effect}
        cardsEffect={{ perSlideOffset: 5 }}
        loop
        loopPreventsSliding={false}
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
        tabIndex={0}
        aria-label="Vuốt hoặc dùng phím mũi tên để chuyển ảnh"
      >
        {photos.map((photo, index) => (
          <SwiperSlide key={photo.storageObjectPath} className="album-preview-slide" role="group" aria-roledescription="ảnh" aria-label={`${index + 1} / ${photos.length}`}>
            <div className="album-preview-image-frame">
              <AlbumPreviewImage photo={photo} sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
            {index === 0 ? (
              <div className="album-preview-overlay" data-swiper-parallax-opacity="0" inert={selected !== 0}>
                {children}
              </div>
            ) : null}
          </SwiperSlide>
        ))}
        <div className="album-preview-controls" slot="container-end">
          <button type="button" aria-label="Ảnh trước" disabled={!carousel} onClick={previousPhoto}>
            <ArrowLeft aria-hidden="true" size={20} />
          </button>
          <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            Ảnh {String(selected + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
          </p>
          <button type="button" aria-label="Ảnh tiếp theo" disabled={!carousel} onClick={nextPhoto}>
            <ArrowRight aria-hidden="true" size={20} />
          </button>
        </div>
      </Swiper>
    </div>
  );
}
