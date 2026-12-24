import { expect, test } from "@playwright/test";

test("guest sees validation and can add the wedding to a calendar after RSVP", async ({
  page,
  request,
}) => {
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
  await expect(page.getByRole("group", { name: "Thêm vào lịch" })).toHaveCount(
    0,
  );

  await page.getByLabel("Tên của quý khách").fill("Nguyễn Văn A");
  await page.getByLabel("Số lượng người đi cùng").fill("2");
  await page
    .getByLabel("Lời nhắn yêu thương tới cô dâu & chú rể", { exact: true })
    .fill("Chúc hai bạn hạnh phúc mãi mãi");
  await page.getByRole("button", { name: /Gửi phản hồi/ }).click();

  await expect(page.getByText("Cảm ơn quý khách đã phản hồi.")).toBeVisible();

  const calendars = page.getByRole("group", { name: "Thêm vào lịch" });
  const apple = calendars.getByRole("link", { name: "Lịch iPhone (.ics)" });
  await expect(apple).toBeVisible();
  const path = await apple.getAttribute("href");
  expect(path).toBe("/lich-cuoi.ics");
  const response = await request.get(path!);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("text/calendar");
  const calendar = await response.text();
  expect(
    calendar.split("\r\n").every((line) => Buffer.byteLength(line) <= 75),
  ).toBe(true);
  const fields = calendar.replace(/\r\n /g, "");
  expect(fields).toContain(
    "DTSTART:20270123T033000Z\r\nDTEND:20270123T063000Z",
  );
  expect(fields).toContain("LOCATION:Sảnh Marigold tầng 1\\, Promes Center");

  const google = calendars.getByRole("link", { name: "Google Calendar" });
  const googleUrl = new URL((await google.getAttribute("href"))!);
  expect(googleUrl.origin).toBe("https://calendar.google.com");
  expect(googleUrl.searchParams.get("dates")).toBe(
    "20270123T033000Z/20270123T063000Z",
  );
  expect(googleUrl.searchParams.get("ctz")).toBe("Asia/Ho_Chi_Minh");
  expect(googleUrl.searchParams.get("location")).toContain("Promes Center");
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
