import { AlbumPreviewSlider } from "./album-preview-slider";
import { SectionEyebrow } from "./ui";
import { weddingContent } from "@/lib/wedding-content";

function AlbumPreviewCopy({ titleId }: { titleId: string }) {
  return (
    <>
      <SectionEyebrow>Pre-wedding moments</SectionEyebrow>
      <h2 id={titleId} className="section-title" data-text-motion="up">
        Chúng mình,
        <br />
        <em>trong từng khoảnh khắc.</em>
      </h2>
    </>
  );
}

export function PhotoGallery() {
  return (
    <section
      id="album"
      className="gallery-section"
      aria-labelledby="gallery-title"
    >
      <div className="album-preview">
        <div className="album-preview-copy">
          <AlbumPreviewCopy titleId="gallery-title" />
        </div>
        <AlbumPreviewSlider photos={weddingContent.gallery}>
          <AlbumPreviewCopy titleId="gallery-slider-title" />
        </AlbumPreviewSlider>
      </div>
    </section>
  );
}
