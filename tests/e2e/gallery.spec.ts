import { expect, test } from "@playwright/test";

test("invitation keeps its photo slider without links to a separate album page", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page
      .getByRole("navigation")
      .getByRole("link", { name: "Album", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator('a[href^="/album"]')).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Khám phá album" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("link", { name: "Những khoảnh khắc của chúng mình" }),
  ).toHaveCount(0);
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

test("the wedding timeline follows the photo gallery in chronological order", async ({
  page,
}) => {
  await page.goto("/");
  const timeline = page.getByRole("region", { name: "Lịch trình ngày cưới" });
  await expect(timeline).toBeVisible();
  await expect(timeline.getByRole("listitem")).toHaveText([
    /^10:30\s*Chụp ảnh photobooth$/,
    /^10:45\s*Check-in cùng Minh & Hà$/,
    /^11:15\s*Nghi lễ kết đôi$/,
    /^11:30\s*Bắt đầu tiệc cưới$/,
  ]);
  await expect(page.locator("#album + #lich-trinh")).toBeVisible();
});
