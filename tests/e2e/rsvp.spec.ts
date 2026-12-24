import { devices, expect, test } from "@playwright/test";

const googleCalendarPattern = "https://calendar.google.com/calendar/render?**";

test("guest sees validation and can add the wedding to a calendar after RSVP", async ({
  page,
  isMobile,
}) => {
  const openedCalendars: string[] = [];
  await page.route(googleCalendarPattern, async (route) => {
    openedCalendars.push(route.request().url());
    await route.fulfill({ status: 204 });
  });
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
  await expect(calendars.getByRole("link")).toHaveCount(1);
  const google = calendars.getByRole("link", {
    name: "Google Calendar",
    exact: true,
  });
  await expect(google).toBeVisible();
  const googleUrl = new URL((await google.getAttribute("href"))!);
  expect(googleUrl.origin).toBe("https://calendar.google.com");
  expect(googleUrl.searchParams.get("dates")).toBe(
    "20270123T033000Z/20270123T063000Z",
  );
  expect(googleUrl.searchParams.get("ctz")).toBe("Asia/Ho_Chi_Minh");
  expect(googleUrl.searchParams.get("location")).toContain("Promes Center");
  // The mobile project uses a Pixel. A 204 from the calendar keeps the RSVP
  // page visible while verifying the actual same-tab navigation.
  await expect
    .poll(() => openedCalendars)
    .toEqual(isMobile ? [googleUrl.href] : []);
});

test("guest sees retry message when RSVP submission fails", async ({
  page,
}) => {
  const openedCalendars: string[] = [];
  await page.route(googleCalendarPattern, async (route) => {
    openedCalendars.push(route.request().url());
    await route.fulfill({ status: 204 });
  });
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
  expect(openedCalendars).toHaveLength(0);
});

test.describe("iPhone calendar", () => {
  test.use({ userAgent: devices["iPhone 15 Pro"].userAgent });

  test("opens the iCalendar file and shows only Lịch after an attending RSVP", async ({
    page,
    request,
  }) => {
    let attendanceStatus: string | undefined;
    await page.route("**/api/rsvp", async (route) => {
      attendanceStatus = route.request().postDataJSON().attendanceStatus;
      await route.fulfill({
        status: 201,
        json: { ok: true, message: "Cảm ơn quý khách đã phản hồi." },
      });
    });

    await page.goto("/#rsvp");
    await page.getByLabel("Tên của quý khách").fill("Nguyễn Văn A");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Gửi phản hồi" }).click(),
    ]);
    expect(attendanceStatus).toBe("attending");
    expect(download.suggestedFilename()).toBe("le-cuoi-quoc-minh-nhat-ha.ics");
    await expect(page.getByText("Cảm ơn quý khách đã phản hồi.")).toBeVisible();

    const calendars = page.getByRole("group", { name: "Thêm vào lịch" });
    await expect(calendars.getByRole("link")).toHaveCount(1);
    const apple = calendars.getByRole("link", { name: "Lịch", exact: true });
    await expect(apple).toBeVisible();
    await expect(apple).toHaveAttribute("href", "/lich-cuoi.ics");
    const response = await request.get("/lich-cuoi.ics");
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
  });
});

test("a successful RSVP declining the invitation does not open a calendar", async ({
  page,
}) => {
  await page.route(googleCalendarPattern, async (route) => {
    throw new Error(`Unexpected calendar request: ${route.request().url()}`);
  });
  await page.route("**/api/rsvp", async (route) => {
    expect(route.request().postDataJSON().attendanceStatus).toBe(
      "not_attending",
    );
    await route.fulfill({
      status: 201,
      json: { ok: true, message: "Cảm ơn quý khách đã phản hồi." },
    });
  });
  await page.goto("/#rsvp");
  await page.getByLabel("Tên của quý khách").fill("Nguyễn Văn A");
  await page
    .getByRole("radio", { name: "Rất tiếc, tôi không thể tham dự" })
    .check();
  await page.getByRole("button", { name: "Gửi phản hồi" }).click();
  await expect(page.getByText("Cảm ơn quý khách đã phản hồi.")).toBeVisible();
  await expect(page.getByRole("group", { name: "Thêm vào lịch" })).toHaveCount(
    0,
  );
});
