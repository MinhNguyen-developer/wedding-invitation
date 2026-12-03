import { expect, test, type Locator } from "@playwright/test";

async function expectControlsInsidePhoto(slider: Locator) {
  await expect(slider.locator(".album-preview-viewport.swiper-initialized")).toBeVisible();
  const layout = await slider.evaluate((element) => ({
    photo: element.querySelector(".album-preview-viewport")!.getBoundingClientRect().toJSON(),
    buttons: Array.from(element.querySelectorAll("button"), (button) => button.getBoundingClientRect().toJSON()),
    status: element.querySelector('[role="status"]')!.getBoundingClientRect().toJSON(),
    background: getComputedStyle(element.querySelector(".album-preview-controls")!).backgroundColor,
  }));
  expect(layout.background).toBe("rgba(0, 0, 0, 0)");
  expect(layout.status.width).toBeLessThanOrEqual(1);
  expect(layout.status.height).toBeLessThanOrEqual(1);
  for (const button of layout.buttons) {
    expect(button.x).toBeGreaterThanOrEqual(layout.photo.x);
    expect(button.y).toBeGreaterThanOrEqual(layout.photo.y);
    expect(button.right).toBeLessThanOrEqual(layout.photo.right);
    expect(button.bottom).toBeLessThanOrEqual(layout.photo.bottom);
    expect(button.width).toBeGreaterThanOrEqual(44);
    expect(button.height).toBeGreaterThanOrEqual(44);
  }
}

test("desktop shows a stacked card deck in the right column and keeps its copy visible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#album", { waitUntil: "domcontentloaded" });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  const section = page.locator("#album");
  await expect(section.getByRole("heading", { level: 2 })).toBeVisible();
  await expect(section.getByText(/10 khung hình/)).toHaveCount(0);
  const slider = section.getByRole("region", { name: "Ảnh tiền cưới" });
  await expect(slider).toBeVisible();
  await expect(slider.locator(".album-preview-viewport.swiper-cards")).toBeVisible();
  await expectControlsInsidePhoto(slider);
  await expect(slider.getByRole("group")).toHaveCount(10);
  await expect(slider.locator(".album-preview-overlay")).toBeHidden();
  const { bounds, photo } = await section.evaluate((element) => ({
    bounds: element.getBoundingClientRect().toJSON(),
    photo: element.querySelector(".album-preview-carousel")!.getBoundingClientRect().toJSON(),
  }));
  expect(photo.x).toBeCloseTo(bounds.x + bounds.width / 2, 0);
  expect(photo.y).toBeCloseTo(bounds.y, 0);
  expect(photo.width).toBeCloseTo(bounds.width / 2, 0);
  expect(photo.height).toBeCloseTo(bounds.height, 0);
  const deck = await slider.evaluate((element) => {
    const viewport = element.querySelector(".album-preview-viewport")!;
    const front = element.querySelector(".swiper-slide-active")!;
    const back = element.querySelector(".swiper-slide-next")!;
    return {
      viewport: viewport.getBoundingClientRect().toJSON(),
      front: front.getBoundingClientRect().toJSON(),
      back: back.getBoundingClientRect().toJSON(),
      overflow: getComputedStyle(viewport).overflow,
    };
  });
  expect(deck.viewport.width).toBeLessThan(photo.width);
  expect(deck.viewport.width).toBeGreaterThan(photo.width * .8);
  expect(deck.viewport.height).toBeGreaterThan(photo.height * .85);
  expect(deck.overflow).toBe("visible");
  expect(deck.back.x).toBeLessThan(deck.front.right);
  expect(deck.back.right).toBeGreaterThan(deck.front.right + 2);
  await section.screenshot({ path: test.info().outputPath("desktop.png") });
  await slider.getByRole("button", { name: "Ảnh tiếp theo" }).click();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 02 / 10");
  await expect(section.getByRole("heading", { level: 2 })).toBeVisible();
  await expect(section.getByRole("link")).toHaveCount(0);
  await slider.getByRole("button", { name: "Ảnh trước", exact: true }).click();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 01 / 10");
  await slider.locator(".album-preview-viewport").focus();
  await page.keyboard.press("End");
  await expect(slider.getByRole("status")).toHaveText("Ảnh 10 / 10");
  await expect(slider.getByRole("button", { name: "Ảnh tiếp theo" })).toBeEnabled();
  await slider.getByRole("button", { name: "Ảnh tiếp theo" }).click();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 01 / 10");
  await slider.getByRole("button", { name: "Ảnh trước", exact: true }).click();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 10 / 10");
  await slider.locator(".album-preview-viewport").focus();
  await page.keyboard.press("Home");
  await expect(slider.getByRole("status")).toHaveText("Ảnh 01 / 10");
});

for (const width of [375, 820]) {
  test(`slider fades the first caption and supports navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#album", { waitUntil: "domcontentloaded" });
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    const slider = page.getByRole("region", { name: "Ảnh tiền cưới" });
    const caption = slider.locator(".album-preview-overlay");
    const status = slider.getByRole("status");
    await expect(slider).toBeVisible();
    await expect(slider.locator(".album-preview-viewport")).not.toHaveClass(/swiper-cards/);
    await expectControlsInsidePhoto(slider);
    await expect(slider.getByRole("group")).toHaveCount(10);
    await expect(caption).toHaveCSS("opacity", "1");
    await expect(slider.getByRole("button", { name: "Ảnh trước", exact: true })).toBeEnabled();
    await expect(slider.getByRole("button", { name: "Ảnh tiếp theo" })).toBeEnabled();
    await slider.screenshot({ path: test.info().outputPath("first-slide.png") });
    await slider.getByRole("button", { name: "Ảnh tiếp theo" }).click();
    await expect(status).toHaveText("Ảnh 02 / 10");
    await expect(caption).toHaveCSS("opacity", "0");
    await slider.getByRole("button", { name: "Ảnh trước", exact: true }).click();
    await expect(status).toHaveText("Ảnh 01 / 10");
    await expect.poll(() => caption.evaluate((element) => Number(getComputedStyle(element).opacity))).toBeGreaterThan(.999);
    await slider.locator(".album-preview-viewport").focus();
    await page.keyboard.press("End");
    await expect(status).toHaveText("Ảnh 10 / 10");
    await expect(slider.getByRole("button", { name: "Ảnh tiếp theo" })).toBeEnabled();
    await slider.getByRole("button", { name: "Ảnh tiếp theo" }).click();
    await expect(status).toHaveText("Ảnh 01 / 10");
    await expect(caption).toHaveCSS("opacity", "1");
    await slider.locator(".album-preview-viewport").focus();
    await page.keyboard.press("Home");
    await expect(status).toHaveText("Ảnh 01 / 10");
    await slider.locator(".album-preview-viewport").focus();
    await page.keyboard.press("ArrowRight");
    await expect(status).toHaveText("Ảnh 02 / 10");
    await expect(slider.locator(".album-preview-viewport")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(status).toHaveText("Ảnh 03 / 10");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("dragging fades the caption progressively and can return to the first photo", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/#album", { waitUntil: "domcontentloaded" });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  const slider = page.getByRole("region", { name: "Ảnh tiền cưới" });
  await expect(slider.getByRole("button", { name: "Ảnh tiếp theo" })).toBeEnabled();
  const viewport = slider.locator(".album-preview-viewport");
  await viewport.scrollIntoViewIfNeeded();
  const bounds = (await viewport.boundingBox())!;
  const x = bounds.x + bounds.width * .8;
  const y = Math.max(100, bounds.y + bounds.height * .4);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - bounds.width * .25, y, { steps: 12 });
  const caption = slider.locator(".album-preview-overlay");
  await expect.poll(() => caption.evaluate((element) => Number(getComputedStyle(element).opacity))).toBeLessThan(.9);
  expect(await caption.evaluate((element) => Number(getComputedStyle(element).opacity))).toBeGreaterThan(.1);
  await page.mouse.move(x, y, { steps: 12 });
  await page.mouse.up();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 01 / 10");
  await expect.poll(() => caption.evaluate((element) => Number(getComputedStyle(element).opacity))).toBeGreaterThan(.999);
});

test("slider stays usable with reduced motion in phone landscape", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#album", { waitUntil: "domcontentloaded" });
  const slider = page.getByRole("region", { name: "Ảnh tiền cưới" });
  await slider.getByRole("button", { name: "Ảnh tiếp theo" }).click();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 02 / 10");
  await slider.getByRole("button", { name: "Ảnh trước", exact: true }).click();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 01 / 10");
  await expect(slider.locator(".album-preview-overlay")).toHaveCSS("opacity", "1");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("keeps the current photo when switching desktop cards, tablet slide, and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#album", { waitUntil: "domcontentloaded" });
  const slider = page.getByRole("region", { name: "Ảnh tiền cưới" });
  const viewport = slider.locator(".album-preview-viewport");
  const status = slider.getByRole("status");
  await expect(viewport).toHaveClass(/swiper-cards/);
  await slider.getByRole("button", { name: "Ảnh tiếp theo" }).click();
  await expect(status).toHaveText("Ảnh 02 / 10");
  await page.setViewportSize({ width: 820, height: 900 });
  await expect(viewport).not.toHaveClass(/swiper-cards/);
  await expect(status).toHaveText("Ảnh 02 / 10");
  await slider.getByRole("button", { name: "Ảnh tiếp theo" }).click();
  await expect(status).toHaveText("Ảnh 03 / 10");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(viewport).toHaveClass(/swiper-cards/);
  await expect(status).toHaveText("Ảnh 03 / 10");
  await viewport.focus();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(viewport).toHaveClass(/swiper-cards/);
  await expect(status).toHaveText("Ảnh 03 / 10");
  await expect(viewport).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(status).toHaveText("Ảnh 04 / 10");
  await expect(slider.locator(".swiper-slide-active")).toHaveCSS("transition-duration", "0s");
});

test("desktop card tilts while dragging and can return to the first photo", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#album", { waitUntil: "domcontentloaded" });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  const slider = page.getByRole("region", { name: "Ảnh tiền cưới" });
  const viewport = slider.locator(".album-preview-viewport.swiper-cards");
  await expect(viewport).toBeVisible();
  await viewport.scrollIntoViewIfNeeded();
  const bounds = (await viewport.boundingBox())!;
  const x = bounds.x + bounds.width * .8;
  const y = Math.max(100, bounds.y + bounds.height * .4);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - bounds.width * .25, y, { steps: 12 });
  const firstPhoto = slider.getByRole("group", { name: "1 / 10", exact: true });
  await expect.poll(() => firstPhoto.evaluate((element) => Math.abs(new DOMMatrixReadOnly(getComputedStyle(element).transform).m12))).toBeGreaterThan(.05);
  await page.locator("#album").screenshot({ path: test.info().outputPath("desktop-cards-drag.png") });
  await page.mouse.move(x, y, { steps: 12 });
  await page.mouse.up();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 01 / 10");
  await expect.poll(() => firstPhoto.evaluate((element) => Math.abs(new DOMMatrixReadOnly(getComputedStyle(element).transform).m12))).toBeLessThan(.001);
});

test("desktop shows the card stack on initial load with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#album", { waitUntil: "domcontentloaded" });
  const slider = page.getByRole("region", { name: "Ảnh tiền cưới" });
  await expect(slider.locator(".album-preview-viewport.swiper-cards")).toBeVisible();
  await expectControlsInsidePhoto(slider);
  await slider.getByRole("button", { name: "Ảnh tiếp theo" }).click();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 02 / 10");
  await expect(slider.locator(".swiper-slide-active")).toHaveCSS("transition-duration", "0s");
});

test("desktop loops from the last card to the first by dragging", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/#album", { waitUntil: "domcontentloaded" });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  const slider = page.getByRole("region", { name: "Ảnh tiền cưới" });
  const viewport = slider.locator(".album-preview-viewport.swiper-cards");
  await expect(viewport).toBeVisible();
  await viewport.focus();
  await page.keyboard.press("End");
  await expect(slider.getByRole("status")).toHaveText("Ảnh 10 / 10");
  await page.waitForFunction(() => !((document.querySelector(".album-preview-viewport") as HTMLElement & { swiper: { animating: boolean } }).swiper.animating));
  await viewport.scrollIntoViewIfNeeded();
  const bounds = (await viewport.boundingBox())!;
  const x = bounds.x + bounds.width * .8;
  const y = Math.max(100, bounds.y + bounds.height * .35);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - bounds.width * .65, y, { steps: 18 });
  await page.mouse.up();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 01 / 10");
  await expect(slider.locator(".swiper-slide-active")).toHaveAttribute("aria-label", "1 / 10");
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`desktop cards keep looping when dragged in both directions with ${reducedMotion} motion`, async ({ page }) => {
    test.setTimeout(60_000); // Allow four full passes with the native transition duration.
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.emulateMedia({ reducedMotion });
    await page.goto("/#album", { waitUntil: "domcontentloaded" });
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    const slider = page.getByRole("region", { name: "Ảnh tiền cưới" });
    const viewport = slider.locator(".album-preview-viewport.swiper-cards");
    await expect(viewport).toBeVisible();
    await viewport.scrollIntoViewIfNeeded();
    const bounds = (await viewport.boundingBox())!;
    const y = Math.max(100, bounds.y + bounds.height * .35);
    let selected = 0;

    for (const direction of [1, -1]) {
      for (let step = 0; step < 22; step++) {
        await page.waitForFunction(() => !((document.querySelector(".album-preview-viewport") as HTMLElement & { swiper: { animating: boolean } }).swiper.animating));
        const x = bounds.x + bounds.width * (direction === 1 ? .8 : .2);
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x - direction * bounds.width * .6, y, { steps: 12 });
        await page.mouse.up();
        selected = (selected + direction + 10) % 10;
        await expect(slider.getByRole("status")).toHaveText(`Ảnh ${String(selected + 1).padStart(2, "0")} / 10`);
        await expect(slider.locator(".swiper-slide-active")).toHaveAttribute("aria-label", `${selected + 1} / 10`);
      }
    }
  });
}
