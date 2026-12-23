// Vây Thành Kỳ (cờ vây nguyên tố): đấu sứ quân trên trình duyệt, và hai tài khoản đấu người bằng mã phòng (server trọng tài).
import { expect, test, type Page } from "@playwright/test";
import { expectClean, isPhone, playMode, registerAccount, watchProblems } from "./helpers";

/** Bấm giao điểm (x, y) tính từ góc trên trái của bàn `size` (lề một đơn vị quanh bàn). */
async function clickPoint(page: Page, size: number, x: number, y: number) {
  const box = await page.getByTestId("vtk-board").boundingBox();
  if (!box) throw new Error("Không thấy bàn cờ");
  await page.mouse.click(box.x + ((x + 1) / (size + 1)) * box.width, box.y + ((y + 1) / (size + 1)) * box.height);
}

/** Trả tệp mạng KataGo trong repo thay vì tải 27 MB từ Vercel Blob, để mỗi lần test không trừ vào hạn mức tải của kho. */
async function serveLocalNet(page: Page) {
  await page.route("**/tianwu-human-*.svgo", (route) =>
    route.fulfill({
      path: "models/vay-thanh-ky/tianwu-human-b18c384.svgo",
      contentType: "application/octet-stream",
      headers: { "access-control-allow-origin": "*" },
    }),
  );
}

const stones = (page: Page) => page.getByTestId("vtk-board").locator("[data-stone]");

test("Vây Thành Kỳ: đặt quân, sứ quân đáp lại, đất đổi nền theo hệ", async ({ page }) => {
  test.skip(isPhone(), "Điện thoại đặt quân bằng hai lần chạm; luồng giống máy tính, kiểm một lần.");
  const problems = watchProblems(page);
  await serveLocalNet(page);
  await page.goto("/game/go");
  await playMode(page);
  await page.getByRole("group", { name: "Nguyên tố của bạn" }).getByRole("button", { name: "Lôi" }).click();
  await page.getByRole("group", { name: "Độ khó" }).getByRole("button", { name: "Dễ" }).click();
  await page.getByRole("button", { name: /^Vào trận/ }).click();
  await clickPoint(page, 9, 4, 4);
  await expect(stones(page)).toHaveCount(2, { timeout: 15_000 });
  await expect(page.getByTestId("vtk-board").locator('[data-stone="loi"]')).toHaveCount(1);
  await expect(page.getByTestId("vtk-board").locator('[data-ground="loi"]')).toHaveCount(1);
  expectClean(problems);
});

async function openOnline(page: Page) {
  await page.goto("/game/go");
  await playMode(page);
  await page.getByRole("tab", { name: "Luận kỳ" }).click();
}

test("Vây Thành Kỳ: hai tài khoản đấu người bằng mã phòng", async ({ browser }) => {
  test.skip(isPhone(), "Luồng mở phòng trên điện thoại giống máy tính, chỉ khác bảng trượt.");
  test.setTimeout(120_000);
  const host = await (await browser.newContext()).newPage();
  const guest = await (await browser.newContext()).newPage();
  const problems = [...watchProblems(host), ...watchProblems(guest)];
  await registerAccount(host);
  await registerAccount(guest);

  await openOnline(host);
  await host.getByRole("group", { name: "Nguyên tố của bạn" }).getByRole("button", { name: "Hỏa" }).click();
  await host.getByRole("button", { name: "Mở phòng công khai" }).click();
  const codeText = host.getByTestId("vtk-room-code");
  await expect(codeText).toHaveText(/^[A-Z2-9]{6}$/);
  const code = (await codeText.textContent())!.trim();

  await openOnline(guest);
  await guest.getByRole("group", { name: "Nguyên tố của bạn" }).getByRole("button", { name: "Thủy" }).click();
  await guest.getByLabel("Mã phòng của bạn bè").fill(code);
  await guest.getByRole("button", { name: "Vào phòng", exact: true }).click();
  await expect(host.getByTestId("vtk-board")).toBeVisible({ timeout: 10_000 });
  await expect(guest.getByTestId("vtk-board")).toBeVisible();

  // Quân Đen đi trước, ai cầm Đen là bốc ngẫu nhiên: chỉ người tới lượt mới bấm được bàn.
  const canPlay = (page: Page) => page.getByTestId("vtk-board").evaluate((el) => el.classList.contains("cursor-pointer"));
  await expect.poll(async () => Number(await canPlay(host)) + Number(await canPlay(guest))).toBe(1);
  const hostFirst = await canPlay(host);
  const [first, second] = hostFirst ? [host, guest] : [guest, host];
  await clickPoint(first, 9, 2, 2);
  await expect(stones(second)).toHaveCount(1, { timeout: 10_000 });
  await expect(second.getByTestId("vtk-board").locator(`[data-stone="${hostFirst ? "hoa" : "thuy"}"]`)).toHaveCount(1);
  await clickPoint(second, 9, 6, 6);
  await expect(first.getByTestId("vtk-board").locator(`[data-stone="${hostFirst ? "thuy" : "hoa"}"]`)).toHaveCount(1, { timeout: 10_000 });

  await guest.getByRole("button", { name: "Đầu hàng" }).click();
  await guest.getByRole("dialog").getByRole("button", { name: /Đầu hàng/ }).click();
  await expect(host.getByRole("dialog").getByText("Thắng trận!")).toBeVisible({ timeout: 10_000 });
  expectClean(problems);
});

test("Vây Thành Kỳ: đấu sứ quân có thưởng, máy chủ đáp nước rồi đầu hàng thì thua", async ({ page }) => {
  test.skip(isPhone(), "Luồng giống máy tính, chỉ khác bảng trượt.");
  test.setTimeout(90_000);
  const problems = watchProblems(page);
  await registerAccount(page);
  await page.goto("/game/go");
  await playMode(page);
  await page.getByRole("tab", { name: "Đoạt bảo" }).click();
  await page.getByRole("group", { name: "Độ khó" }).getByRole("button", { name: /^Dễ/ }).click();
  await page.getByRole("button", { name: /^Vào trận đấu/ }).click();
  await expect(page.getByText(/Thắng được 20 vàng/)).toBeVisible({ timeout: 10_000 });
  await clickPoint(page, 9, 4, 4);
  await expect(stones(page)).toHaveCount(2, { timeout: 15_000 });
  await page.getByRole("button", { name: "Đầu hàng" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Đầu hàng/ }).click();
  await expect(page.getByRole("dialog").getByText("Bạn đã đầu hàng.")).toBeVisible({ timeout: 10_000 });
  expectClean(problems);
});
