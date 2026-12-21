import { expect, test } from "@playwright/test";

test("guest sees validation and success states for RSVP", async ({ page }) => {
  await page.route("**/api/rsvp", async (route) => {
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        message: "Cảm ơn quý khách đã phản hồi.",
      }),
    });
  });

  await page.goto("/");
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Xác nhận tham dự", exact: true })
    .click();
  await page.getByRole("button", { name: /Gửi phản hồi/ }).click();
  await expect(page.getByText("Vui lòng nhập họ và tên.")).toBeVisible();

  await page.getByLabel("Tên của quý khách").fill("Nguyễn Văn A");
  await page.getByLabel("Số lượng người đi cùng").fill("2");
  await page
    .getByLabel("Lời nhắn yêu thương tới cô dâu & chú rể", { exact: true })
    .fill("Chúc hai bạn hạnh phúc mãi mãi");
  await page.getByRole("button", { name: /Gửi phản hồi/ }).click();

  await expect(page.getByText("Cảm ơn quý khách đã phản hồi.")).toBeVisible();
});

test("guest sees retry message when RSVP submission fails", async ({
  page,
}) => {
  await page.route("**/api/rsvp", async (route) => {
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        ok: false,
        message: "Hiện chưa thể gửi phản hồi. Vui lòng thử lại sau.",
      }),
    });
  });

  await page.goto("/");
  await page.getByLabel("Tên của quý khách").fill("Lan");
  await page.getByLabel("Số lượng người đi cùng").fill("1");
  await page.getByRole("button", { name: /Gửi phản hồi/ }).click();

  await expect(
    page.getByText("Hiện chưa thể gửi phản hồi. Vui lòng thử lại sau."),
  ).toBeVisible();
});
