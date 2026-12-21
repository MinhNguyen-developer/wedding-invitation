import { expect, test } from "@playwright/test";
import { weddingContent } from "../../lib/wedding-content";

test("guest can read the wedding card and venue details", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: weddingContent.coupleNames }),
  ).toBeVisible();
  await expect(
    page.getByText("Trân trọng kính mời quý khách", { exact: true }),
  ).toBeVisible();
  const editorial = page.getByRole("region", {
    name: "Thiệp cưới của Quốc Minh và Nhật Hà",
  });
  const card = editorial.getByRole("region", {
    name: `Hôn lễ tổ chức vào lúc ${weddingContent.weddingTime}`,
  });
  const venue = card.locator("#dia-diem");
  await expect(
    card.getByRole("heading", {
      name: `Hôn lễ tổ chức vào lúc ${weddingContent.weddingTime}`,
    }),
  ).toBeAttached();
  const cardImage = card.locator(".wedding-card-image");
  await expect(cardImage).toHaveAttribute("src", /(?:%2F|\/)1\.png/);
  await expect(card.getByText(weddingContent.weddingDate)).toBeVisible();
  await expect(
    venue.getByText(`tại ${weddingContent.venueHall}`, { exact: true }),
  ).toBeVisible();
  await expect(venue.getByText(weddingContent.venueName)).toBeVisible();
  const venueAddress = venue.getByText(weddingContent.venueAddress);
  await expect(venueAddress).toBeVisible();
  const timer = await editorial.getByRole("timer").boundingBox();
  const cardSection = await card.boundingBox();
  const letter = await editorial
    .getByText("Gửi đến gia đình Cùng những người thương yêu", { exact: true })
    .boundingBox();
  expect(cardSection!.y).toBeGreaterThanOrEqual(timer!.y + timer!.height);
  expect(cardSection!.y + cardSection!.height).toBeLessThan(letter!.y);

  const directions = card.getByRole("link", {
    name: "Chỉ đường",
    exact: true,
  });
  await expect(directions).toBeVisible();
  await expect(directions).toHaveAttribute("href", weddingContent.venueMapUrl);
  await expect(directions).toHaveAttribute("target", "_blank");
  const directionsBox = await directions.boundingBox();
  const imageBox = await cardImage.boundingBox();
  expect(directionsBox!.y).toBeGreaterThan(imageBox!.y + imageBox!.height);
  for (const [label, father, mother] of [
    ["Nhà trai", "Ông Nguyễn Quốc Việt", "Bà Nguyễn Thu Chinh"],
    ["Nhà gái", "Ông Nguyễn Minh Quang", "Bà Lê Thu Hằng"],
  ]) {
    const family = card.getByText(label, { exact: true });
    await expect(family).toBeVisible();
    const column = family.locator("..");
    await expect(column.getByText(father, { exact: true })).toBeVisible();
    await expect(column.getByText(mother, { exact: true })).toBeVisible();
  }
  await page.setViewportSize({ width: 320, height: 700 });
  const paper = await card.locator(".wedding-card").boundingBox();
  expect(paper!.x).toBeGreaterThan(0);
  expect(paper!.x + paper!.width).toBeLessThan(320);
});
