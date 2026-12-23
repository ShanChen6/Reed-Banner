// Cuộn và phân trang (Shan 23/12/2026): về Chiến Trường cuộn được ngay, lật trang không xê nút, điện thoại vuốt là cuộn,
// Điền Trang Ký tự nằm ngang khi cầm dọc.
import { expect, test, type Page } from "@playwright/test";
import { registerAccount } from "./helpers";

// Thanh cuộn hiện như máy thật: nút phân trang từng xê vì trang có thanh cuộn, trang không.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

test.beforeEach(async ({ page }) => {
  test.skip(test.info().project.name !== "desktop", "Cỡ màn đặt trong test nên chạy một lần ở project desktop");
  // Bảng Hướng dẫn tự mở lần đầu trên điện thoại che màn: coi như đã xem.
  await page.addInitScript(() => {
    localStorage.setItem("co-lau:guide-sheet-seen", JSON.stringify(["TRIAL", "SURVIVAL", "ARENA", "FORMATION", "EXPEDITION", "TAM_QUAN_KY", "VAY_THANH_KY", "TRADE", "DIEN_TRANG_KY"]));
  });
  await registerAccount(page);
});

const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

test("về Chiến Trường thì lăn chuột cuộn được ngay, không bị kéo ngược lên đầu", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/game/shop");
  await page.waitForLoadState("networkidle");
  await page.getByRole("banner").getByRole("button", { name: /Chiến Trường/ }).or(page.getByRole("banner").getByRole("link", { name: /Chiến Trường/ })).first().click();
  await expect(page.getByRole("heading", { name: "Bình Loạn" }).first()).toBeVisible();
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => scrollY(page), { timeout: 1_500 }).toBeGreaterThan(400);
  await page.waitForTimeout(600);
  expect(await scrollY(page)).toBeGreaterThan(400);
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }]) {
  test(`${viewport.width}×${viewport.height}: lật trang Cửa Hàng thì nút và lưới đứng yên`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/game/shop");
    const pager = page.getByRole("navigation", { name: /^Phân trang/ }).first();
    const next = pager.getByRole("button", { name: /Trang sau/ });
    await expect(next).toBeEnabled();
    const place = async () => {
      const [b, g] = [await next.boundingBox(), await page.locator('[data-list="shop"]').boundingBox()];
      return [b!.x, b!.width, g!.x, g!.width].map(Math.round);
    };
    const first = await place();
    while (await next.isEnabled()) {
      await next.click();
      expect(await place(), "nút Trang sau và lưới không xê ngang").toEqual(first);
    }
  });
}

test("Cửa Hàng: bộ lọc một hàng tìm tên không dấu, lọc nghề và hệ", async ({ page }) => {
  await page.goto("/game/shop");
  const row = page.getByRole("group", { name: "Bộ lọc tướng" });
  await row.getByRole("searchbox").fill("vu loi");
  await expect(page.locator('[data-list="shop"] > li')).toHaveCount(1);
  await row.getByRole("searchbox").fill("");
  // Đúng ba ô: tên, nghề, hệ (Shan 24/12/2026: "Mọi nghề", "Mọi hệ" thay cho "Tất cả" rồi).
  await expect(row.getByRole("button")).toHaveCount(2);
  const all = await page.locator('[data-list="shop"] > li').count();
  await row.getByRole("button", { name: /hệ/i }).click();
  await page.getByRole("option", { name: "Hỏa" }).click();
  expect(await page.locator('[data-list="shop"] > li').count()).toBeLessThanOrEqual(all);
  await expect(page.locator('[data-list="shop"] > li').first()).toBeVisible();
});

test.describe("điện thoại", () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });

  test("màn dài hơn cửa sổ thì vuốt ở giữa màn là cuộn", async ({ page }) => {
    test.setTimeout(120_000);
    const cdp = await page.context().newCDPSession(page);
    for (const slug of ["trial", "survival", "arena", "formation", "expedition", "three-armies", "go", "trade"]) {
      await page.goto(`/game/${slug}`);
      await page.waitForLoadState("networkidle");
      const state = () => page.evaluate(() => {
        const boxes = [document.documentElement, ...document.querySelectorAll<HTMLElement>("main, main *")];
        return { extra: document.documentElement.scrollHeight - window.innerHeight, moved: window.scrollY + boxes.reduce((n, el) => n + (el === document.documentElement ? 0 : el.scrollTop), 0) };
      });
      const before = await state();
      if (before.extra <= 8) continue;
      const point = (y: number) => ({ touchPoints: [{ x: 187, y }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", ...point(480) });
      for (let y = 460; y >= 200; y -= 20) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", ...point(y) });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await expect.poll(async () => (await state()).moved, { message: `${slug}: vuốt phải cuộn được` }).toBeGreaterThan(before.moved);
    }
  });

  test("Điền Trang Ký: vào ván thì bàn chơi nằm ngang lấp kín màn", async ({ page }) => {
    await page.goto("/game/tycoon");
    await page.getByRole("button", { name: "Chuẩn bị" }).click();
    await page.getByRole("button", { name: "Vào ván" }).last().click();
    const board = page.locator(".land-play");
    await expect(board).toHaveAttribute("data-upright", /.*/);
    const box = (await board.boundingBox())!;
    expect([box.x, box.y, box.width, box.height].map(Math.round)).toEqual([0, 0, 375, 667]);
  });
});
