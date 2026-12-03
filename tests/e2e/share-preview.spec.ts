import { expect, test } from "@playwright/test";
import { weddingContent } from "../../lib/wedding-content";

for (const userAgent of ["facebookexternalhit/1.1", "Twitterbot/1.0"]) {
  test(`serves the invitation preview in initial HTML for ${userAgent}`, async ({ request }) => {
    const response = await request.get("/", { headers: { "user-agent": userAgent } });
    expect(response.status()).toBe(200);
    const html = await response.text();
    const head = html.slice(0, html.indexOf("</head>"));
    const imageUrl = new URL(weddingContent.gallery[0].publicUrl, "https://wedding-minh-and-nhatha.vercel.app").href;

    expect(head).toContain('<meta property="og:title" content="Thiệp mời đám cưới"');
    expect(head).toContain(`<meta property="og:image" content="${imageUrl}"`);
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image"');
    expect(head).toContain('<meta name="twitter:title" content="Thiệp mời đám cưới"');
    expect(head).toContain(`<meta name="twitter:image" content="${imageUrl}"`);

    const image = await request.head(imageUrl);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toMatch(/^image\//);
  });
}
