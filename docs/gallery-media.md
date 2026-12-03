# Gallery Media

Pre-wedding images are stored in the Supabase Storage bucket named `pre-wedding`.

## Setup

1. Open the Supabase SQL editor.
2. Run `supabase/storage.sql`.
3. Open Storage and confirm the `pre-wedding` bucket exists.
4. Upload ten optimized images using production object paths `photo-01.jpg` through `photo-10.jpg`.

## Environment

Set this public base URL locally and in production:

```text
NEXT_PUBLIC_SUPABASE_STORAGE_PUBLIC_BASE_URL=https://PROJECT_REF.supabase.co/storage/v1/object/public/pre-wedding
```

If the variable is empty, the invitation slider uses the local fallback paths configured in `lib/wedding-content.ts`. Included demo photo sources are recorded in `public/images/demo/SOURCES.md`.

## Replacement

Replace photos by uploading new optimized files to the same object paths. Keep captions and descriptive alternative text in `lib/wedding-content.ts` aligned with the final images.

Once the public base URL is configured, the invitation slider automatically uses those real photos. You can also replace the local fallback paths in `lib/wedding-content.ts`; remove `demoAltText` for your own local photos.

Each gallery item becomes one slide. Alternative text remains in `lib/wedding-content.ts`. Preview the slider at `/#album`: desktop uses stacked cards, while mobile and tablet use a sliding transition. The slider loops in both directions.

Before launch, check the gallery on desktop and mobile, then verify the rendered image sources use the Supabase Storage URL.
