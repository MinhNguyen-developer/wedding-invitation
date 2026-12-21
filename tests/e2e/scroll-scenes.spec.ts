import { expect, test } from "@playwright/test";
import { weddingContent } from "../../lib/wedding-content";

test("editorial anchor sits just below navigation without exposing the previous scene", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Khám phá lời mời" }).click();
  await expect
    .poll(async () => {
      const cover = await page.locator("#thiep-cuoi").boundingBox();
      const nav = await page.getByRole("navigation").boundingBox();
      return cover!.y - (nav!.y + nav!.height);
    })
    .toBeLessThanOrEqual(40);
  const cover = await page.locator("#thiep-cuoi").boundingBox();
  const nav = await page.getByRole("navigation").boundingBox();
  expect(cover!.y - (nav!.y + nav!.height)).toBeGreaterThanOrEqual(0);
  expect(cover!.y - (nav!.y + nav!.height)).toBeLessThanOrEqual(40);
});

test("the burgundy opening scrolls with the page and RSVP remains reachable", async ({
  page,
}) => {
  await page.goto("/");
  const stage = page.getByRole("region", { name: "Mở thiệp cưới" });
  await expect(stage).toHaveAttribute("data-curtain-visible", "");
  const title = stage.getByRole("heading", {
    level: 1,
    name: weddingContent.coupleNames,
  });
  await expect(stage).toHaveCSS("background-color", "rgb(101, 31, 45)");
  const curtainBackground = () =>
    stage.evaluate((element) => {
      const style = getComputedStyle(element, "::before");
      return {
        image: style.backgroundImage,
        position: style.backgroundPosition,
        filter: style.filter,
      };
    });
  await expect.poll(curtainBackground).toMatchObject({
    image: expect.stringMatching(/closed-(desktop|portrait)\.webp/),
    position: "50% 100%",
    filter: expect.stringContaining("#curtain-palette"),
  });
  await expect(title).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(stage.locator("canvas")).toHaveCount(0);

  const initialTitleY = (await title.boundingBox())!.y;
  await page.evaluate(() => window.scrollTo({ top: 150, behavior: "instant" }));
  await expect
    .poll(async () => Math.round((await title.boundingBox())!.y))
    .toBe(Math.round(initialTitleY - 150));
  await expect(title).toHaveCSS("opacity", "1");
  expect((await curtainBackground()).position).toBe("50% 100%");

  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Xác nhận tham dự", exact: true })
    .click();
  await expect(
    page.getByLabel("Tên của quý khách", { exact: true }),
  ).toBeInViewport();
});

for (const viewport of [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
  { width: 812, height: 375 },
]) {
  test(`layout fits ${viewport.width} by ${viewport.height} and keeps focused fields below navigation`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize(viewport);
    await page.goto("/#rsvp");
    const field = page.getByLabel("Tên của quý khách", { exact: true });
    await expect(field).toBeInViewport();
    // Native smooth scrolling can still be settling when a field first enters view.
    await expect
      .poll(async () => {
        const section = await page.locator("#rsvp").boundingBox();
        const header = await page.getByRole("navigation").boundingBox();
        return section!.y - (header!.y + header!.height);
      })
      .toBeLessThanOrEqual(40);
    const section = await page.locator("#rsvp").boundingBox();
    const header = await page.getByRole("navigation").boundingBox();
    expect(section!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
    await field.focus();
    await expect(field).toBeInViewport();
    const bounds = await field.boundingBox();
    const nav = await page.getByRole("navigation").boundingBox();
    expect(bounds!.y).toBeGreaterThanOrEqual(nav!.y + nav!.height);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
}

test("mobile navigation offers at least 44px targets", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  for (const link of await page
    .getByRole("navigation")
    .getByRole("link")
    .all()) {
    const bounds = await link.boundingBox();
    expect(bounds!.width).toBeGreaterThanOrEqual(44);
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("shows both scenes, event details and native links without an empty animation runway", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { level: 1, name: weddingContent.coupleNames }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Thiệp cưới của Quốc Minh và Nhật Hà" }),
    ).toBeVisible();
    const opening = await page
      .getByRole("region", { name: "Mở thiệp cưới" })
      .boundingBox();
    expect(opening!.height).toBeLessThanOrEqual(
      await page.evaluate(() => window.innerHeight + 1),
    );
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Địa điểm", exact: true })
      .click();
    await expect(page).toHaveURL(/#dia-diem$/);
    await expect(page.locator("#dia-diem")).toBeInViewport();
    await expect(
      page.getByRole("link", { name: "Chỉ đường", exact: true }),
    ).toBeInViewport();
    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Xác nhận tham dự", exact: true })
      .click();
    await expect(
      page.getByLabel("Tên của quý khách", { exact: true }),
    ).toBeInViewport();
  });
});
