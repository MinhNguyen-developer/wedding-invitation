import { expect, test } from "@playwright/test";

const previewTitle = "Thiệp mời đám cưới · Quốc Minh &amp; Nhật Hà";
const imagePath = "/images/wedding-share.jpg";
const site = "https://www.minhhawedding.online";

for (const userAgent of ["Zalo", "facebookexternalhit/1.1", "Twitterbot/1.0"]) {
  test(`serves the invitation preview in initial HTML for ${userAgent}`, async ({
    request,
  }) => {
    const response = await request.get("/", {
      headers: { "user-agent": userAgent },
    });
    expect(response.status()).toBe(200);
    const head = (await response.text()).split("</head>")[0];
    const imageUrl = `${site}${imagePath}`;

    expect(head).toContain(
      `<meta property="og:title" content="${previewTitle}"`,
    );
    expect(head).toContain(
      '<meta property="og:description" content="Trân trọng kính mời quý khách đến chung vui cùng Quốc Minh và Nhật Hà."',
    );
    expect(head).toContain(`<meta property="og:url" content="${site}"`);
    expect(head).toContain(`<meta property="og:image" content="${imageUrl}"`);
    expect(head).toContain('<meta property="og:image:width" content="1200"');
    expect(head).toContain('<meta property="og:image:height" content="630"');
    expect(head).toContain(
      '<meta property="og:image:type" content="image/jpeg"',
    );
    expect(head).toContain(
      '<meta name="twitter:card" content="summary_large_image"',
    );
    expect(head).toContain(
      `<meta name="twitter:title" content="${previewTitle}"`,
    );
    expect(head).toContain(`<meta name="twitter:image" content="${imageUrl}"`);

    const image = await request.head(imagePath);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toContain("image/jpeg");
  });
}
