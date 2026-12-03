import { expect, test } from "@playwright/test";

test("invitation keeps its photo slider without links to a separate album page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Album", exact: true })).toHaveCount(0);
  await expect(page.locator('a[href^="/album"]')).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Khám phá album" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Những khoảnh khắc của chúng mình" })).toHaveCount(0);
  const slider = page.getByRole("region", { name: "Ảnh tiền cưới" });
  await expect(slider.getByRole("group")).toHaveCount(10);
  await slider.getByRole("button", { name: "Ảnh tiếp theo" }).click();
  await expect(slider.getByRole("status")).toHaveText("Ảnh 02 / 10");
});

test("removed album routes return not found", async ({ request }) => {
  for (const path of ["/album", "/album?for=ban-minh"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});
