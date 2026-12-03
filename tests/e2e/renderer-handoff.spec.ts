import { expect, test } from "@playwright/test";
import sharp from "sharp";

test.use({ viewport: { width: 1660, height: 885 }, deviceScaleFactor: 1 });

test("curtain transition never reveals the monogram through the closed fabric", async ({ page }) => {
  await page.addInitScript(() => {
    new MutationObserver((records) => {
      for (const record of records) {
        const target = record.target as Element;
        if (!target.matches?.('.stage-frame[data-renderer="webgl"]')) continue;
        for (const element of target.querySelectorAll(".stage-fallback, .stage-world, .curtain-scene")) {
          for (const animation of element.getAnimations()) {
            animation.pause();
            animation.currentTime = Number(animation.effect!.getTiming().duration) / 2;
          }
        }
      }
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-renderer"] });
  });
  await page.goto("/");
  await expect(page.locator(".stage-frame")).toHaveAttribute("data-renderer", "webgl", { timeout: 20000 });
  const options = { style: ".stage-content, .stage-baseline, .site-nav, nextjs-portal { visibility:hidden !important; }" };
  const middle = await page.locator(".stage-frame").screenshot(options);
  await page.locator(".stage-frame").evaluate((element) => element.getAnimations({ subtree: true }).forEach((animation) => animation.finish()));
  const final = await page.locator(".stage-frame").screenshot(options);
  const crop = { left: 580, top: 220, width: 500, height: 450 };
  const a = await sharp(middle).extract(crop).removeAlpha().raw().toBuffer();
  const b = await sharp(final).extract(crop).removeAlpha().raw().toBuffer();
  let difference = 0;
  for (let index = 0; index < a.length; index++) difference += Math.abs(a[index] - b[index]);
  expect(difference / a.length).toBeLessThan(2);
});

for (const viewport of [{ width: 1660, height: 885 }, { width: 393, height: 852 }]) {
  test(`closed curtain fallback matches its rendered scene at ${viewport.width}`, async ({ browser }) => {
    const normal = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    await normal.goto("/");
    await expect(normal.locator(".stage-frame")).toHaveAttribute("data-renderer", "webgl", { timeout: 20000 });
    const hideCopy = { style: ".stage-content, .stage-baseline, .site-nav, nextjs-portal { visibility:hidden !important; }" };
    const rendered = await normal.locator(".stage-frame").screenshot(hideCopy);
    await normal.close();
    const fallback = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    await fallback.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
        return type.startsWith("webgl") ? null : Reflect.apply(original, this, [type, ...args]);
      };
    });
    await fallback.goto("/");
    await expect(fallback.locator("#loi-moi")).toHaveAttribute("data-motion", "enabled");
    const staticFrame = await fallback.locator(".stage-frame").screenshot(hideCopy);
    const a = await sharp(rendered).removeAlpha().raw().toBuffer();
    const b = await sharp(staticFrame).removeAlpha().raw().toBuffer();
    expect(a.length).toBe(b.length);
    let difference = 0;
    for (let index = 0; index < a.length; index++) difference += Math.abs(a[index] - b[index]);
    expect(difference / a.length).toBeLessThan(6);
    await fallback.close();
  });
}
