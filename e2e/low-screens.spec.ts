// Màn thấp và máy tính bảng (Shan 23/12/2026): Pixel 7 của project mobile cao 839px nên không bắt được các lỗi này.
// Kiểm bằng vị trí thật của phần tử, không so ảnh.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { SCENES } from "../src/app/game/scene";
import { expectNoHorizontalOverflow, registerAccount } from "./helpers";

test.beforeEach(async ({ page }) => {
  test.skip(test.info().project.name !== "desktop", "Tự đặt cỡ màn, chỉ chạy ở project desktop");
  // Bảng Hướng dẫn tự mở lần đầu trên điện thoại che màn: coi như đã xem.
  await page.addInitScript((scenes) => localStorage.setItem("co-lau:guide-sheet-seen", JSON.stringify(scenes)), [...SCENES]);
});

/** Phần tử nằm trọn trong cửa sổ, không phải cuộn. */
async function expectInWindow(page: Page, target: Locator, what: string) {
  const box = (await target.boundingBox())!;
  const { width, height } = page.viewportSize()!;
  expect(box, what).not.toBeNull();
  expect(box.y, `${what}: mép trên`).toBeGreaterThanOrEqual(-1);
  expect(box.y + box.height, `${what}: mép dưới`).toBeLessThanOrEqual(height + 1);
  expect(box.x + box.width, `${what}: mép phải`).toBeLessThanOrEqual(width + 1);
}

/** Hai phần tử không đè lên nhau. */
async function expectApart(a: Locator, b: Locator, what: string) {
  const [p, q] = [(await a.boundingBox())!, (await b.boundingBox())!];
  const over = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x);
  const down = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
  expect(Math.min(over, down), what).toBeLessThanOrEqual(1);
}

for (const { width, height, board } of [
  { width: 390, height: 664, board: 280 },
  { width: 360, height: 640, board: 230 },
  { width: 844, height: 390, board: 360 },
  { width: 750, height: 342, board: 300 },
  { width: 768, height: 1024, board: 400 },
]) {
  test(`${width}×${height}: trận đấu gói trong một màn, bàn cờ đủ lớn`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/game/practice");
    const grid = page.getByRole("grid", { name: "Bàn cờ" });
    await expect(grid).toBeVisible();
    const skills = page.getByLabel("Kỹ năng", { exact: true }).filter({ visible: true }).getByRole("button");
    await expect(skills).toHaveCount(6);
    for (let i = 0; i < 6; i++) await expectInWindow(page, skills.nth(i), `kỹ năng ${i + 1}`);
    await expectInWindow(page, grid, "bàn cờ");
    expect((await grid.boundingBox())!.width, "bề ngang bàn cờ").toBeGreaterThanOrEqual(board);
    await expectApart(page.getByRole("timer").filter({ visible: true }), page.getByRole("button", { name: "Đầu hàng" }).filter({ visible: true }), "nút Đầu hàng đè thanh giờ");
    await expectNoHorizontalOverflow(page);
  });
}

test("844×390: Nhiệm vụ, Tam Quân Kỳ, Viễn Chinh dùng được khi xoay ngang", async ({ page }) => {
  await registerAccount(page);
  await page.setViewportSize({ width: 844, height: 390 });

  await page.goto("/game/quests");
  await expect(page.getByRole("heading", { name: "Nhiệm vụ tuần" })).toBeVisible();
  expect((await page.locator("#quests-panel").boundingBox())!.height, "khung Nhiệm vụ").toBeGreaterThan(200);

  await page.goto("/game/three-armies");
  await page.getByRole("tab", { name: "Luyện kỳ" }).click();
  await page.getByRole("button", { name: "Vào trận" }).filter({ visible: true }).first().click();
  const board = page.getByRole("region", { name: "Vùng chơi" }).last().locator("svg").first();
  await expect(board).toBeVisible();
  await expect.poll(async () => page.evaluate(() => Math.max(...[...document.querySelectorAll('[aria-label="Vùng chơi"] svg, [aria-label="Vùng chơi"] [role="grid"]')].map((e) => e.getBoundingClientRect().height))), { message: "chiều cao sa bàn" }).toBeGreaterThan(230);

  await page.goto("/game/expedition");
  await page.getByRole("tab").first().click();
  const start = page.getByRole("button", { name: /^Xuất quân/ });
  await expectInWindow(page, start, "nút Xuất quân");
  await expectApart(start, page.getByRole("list", { name: "Biệt Đạo" }), "nút Xuất quân đè ô tướng");
});

test("844×390: sảnh cờ cuộn được, nút Vào trận luôn trong màn; Hướng dẫn mở từ nút ?", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/game/go");
  const tabs = page.getByRole("tablist", { name: "Màn chế độ" });
  await expect(tabs.getByRole("tab", { name: "Hướng dẫn" })).toHaveCount(0);
  await tabs.getByRole("tab", { name: "Luyện kỳ" }).click();
  const start = page.getByRole("button", { name: "Vào trận" });
  await expectInWindow(page, start, "nút Vào trận");
  const level = page.getByRole("combobox", { name: "Độ khó" });
  await level.scrollIntoViewIfNeeded();
  await expectApart(level, start, "nút Vào trận đè ô chọn độ khó");
  await page.getByRole("button", { name: "Hướng dẫn", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Hướng dẫn" })).toBeVisible();
});

test("360×740: Đoạt bảo hiện sẵn sứ quân, hàng thẻ đủ tên và vuốt ngang được", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const slug of ["go", "three-armies"]) {
    await page.goto(`/game/${slug}`);
    const tabs = page.getByRole("tablist", { name: "Màn chế độ" });
    await tabs.getByRole("tab", { name: "Đoạt bảo" }).click();
    await expect(page.getByRole("group", { name: "Chọn sứ quân" }).filter({ visible: true }).getByRole("button")).toHaveCount(12);
    await expectInWindow(page, page.getByRole("button", { name: "Chuẩn bị", exact: true }), `${slug}: nút Chuẩn bị`);
    // Thẻ hiện đủ tên (Shan 23/12/2026) nên hàng dài hơn màn: một hàng, vuốt ngang tới thẻ cuối, trang không tràn ngang.
    const last = tabs.getByRole("tab").last();
    await last.scrollIntoViewIfNeeded();
    await expectInWindow(page, last, `${slug}: thẻ cuối`);
    const tops = await tabs.getByRole("tab").evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size);
    expect(tops, `${slug}: các thẻ nằm một hàng`).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${slug}: trang tràn ngang`).toBeLessThanOrEqual(361);
  }
});

/** Không khung nào trong màn phải cuộn, trừ danh sách dài có chủ ý: thang tầng hai Tháp (100 và 20 tầng) và danh sách hạng. */
async function expectNothingScrolls(page: Page, name: string) {
  const scrollers = () => page.evaluate(() => [...document.querySelectorAll("main, main *")]
    .filter((el) => /auto|scroll/.test(getComputedStyle(el).overflowY) && el.clientHeight > 0 && el.scrollHeight - el.clientHeight > 2 && !el.matches(".ui-tower__list, ol"))
    .map((el) => `${el.tagName}.${String(el.className).slice(0, 80)} +${el.scrollHeight - el.clientHeight}`));
  await expect.poll(scrollers, { message: `${name}: khung phải cuộn`, timeout: 5_000 }).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight), `${name}: trang phải cuộn`).toBeLessThanOrEqual(1);
}

/**
 * Máy tính bảng có cảm ứng, chỉ màn ngang (Shan chốt 24/12/2026): bố cục vừa một màn, vào ván thì ẩn ảnh bìa và hàng thẻ; cầm dọc
 * thì hiện lời mời xoay máy.
 */
test.describe("máy tính bảng", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("cầm dọc thì mời xoay máy, xoay ngang là vào tiếp đúng chỗ", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/game/practice");
    const invite = page.getByRole("dialog", { name: "Xoay máy nằm ngang" });
    await expect(invite).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(invite).toBeVisible();
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(invite).toBeHidden();
    await expectInWindow(page, page.getByRole("grid", { name: "Bàn cờ" }), "bàn cờ");
  });

  // iPad mini, Surface Pro 10 và iPad Pro 13 như Shan thử bằng Chrome giả lập (24/12/2026).
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1368, height: 912 }, { width: 1376, height: 1032 }]) {
    test(`${viewport.width}×${viewport.height}: các sảnh vừa một màn, không có khung nào phải cuộn`, async ({ page }) => {
      test.setTimeout(180_000);
      await registerAccount(page);
      await page.setViewportSize(viewport);
      for (const slug of ["play", "trial", "destiny", "survival", "arena", "daily", "expedition", "formation", "tam-tuong-ky", "trade", "maze", "go", "three-armies", "tycoon", "combos", "shop", "profile"]) {
        await page.goto(`/game/${slug}`);
        await page.waitForLoadState("networkidle");
        const first = page.getByRole("tablist", { name: "Màn chế độ" }).getByRole("tab").first();
        if (await first.isVisible()) await first.click();
        await expectNothingScrolls(page, slug);
        await expectNoHorizontalOverflow(page);
      }
    });
  }

  test("1024×768: thẻ Công trạng của các chế độ vừa một màn", async ({ page }) => {
    await registerAccount(page);
    await page.setViewportSize({ width: 1024, height: 768 });
    for (const [slug, tab] of [["arena", "Công trạng"], ["destiny", /^Công trạng/], ["survival", "Công trạng"], ["daily", "Công trạng"], ["trade", "Công trạng"], ["tam-tuong-ky", "Công trạng"], ["formation", "Chiến tích"]] as const) {
      await page.goto(`/game/${slug}`);
      await page.getByRole("tablist", { name: "Màn chế độ" }).getByRole("tab", { name: tab }).click();
      await page.waitForLoadState("networkidle");
      await expectNothingScrolls(page, `${slug}, thẻ ${tab}`);
    }
  });

  test("1024×768: bảng chọn tướng của Tháp Thí Luyện rộng gần kín màn", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/game/trial");
    await page.getByRole("tab", { name: "Chinh phạt" }).click();
    await page.getByRole("list", { name: /Đội/ }).getByRole("button").nth(1).click();
    const box = (await page.getByRole("dialog").boundingBox())!;
    expect(box.width, "bề ngang bảng chọn").toBeGreaterThan(800);
    expect(box.height, "bề cao bảng chọn").toBeGreaterThan(600);
  });

  for (const { width, height } of [
    { width: 1024, height: 698 },
    { width: 1180, height: 746 },
  ]) {
    test(`${width}×${height}: hàng kỹ năng đủ lớn để chạm, nằm trọn trong màn`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/game/practice");
      await expect(page.getByRole("grid", { name: "Bàn cờ" })).toBeVisible();
      const skills = page.getByLabel("Kỹ năng", { exact: true }).filter({ visible: true }).getByRole("button");
      await expect(skills).toHaveCount(6);
      for (let i = 0; i < 6; i++) {
        await expectInWindow(page, skills.nth(i), `kỹ năng ${i + 1}`);
        const box = (await skills.nth(i).boundingBox())!;
        expect(Math.min(box.width, box.height), `cỡ nút kỹ năng ${i + 1}`).toBeGreaterThanOrEqual(44);
      }
      await expectNoHorizontalOverflow(page);
    });
  }

  for (const { width, height } of [{ width: 1024, height: 698 }]) {
    test(`${width}×${height}: vào ván cờ thì hàng thẻ ẩn, bàn cờ nằm trọn trong màn`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/game/go");
      const tabs = page.getByRole("tablist", { name: "Màn chế độ" });
      await tabs.getByRole("tab", { name: "Luyện kỳ" }).click();
      await page.getByRole("button", { name: "Vào trận" }).filter({ visible: true }).first().click();
      await expect(tabs).toBeHidden();
      await expectInWindow(page, page.getByTestId("vtk-board"), "bàn cờ");
      await expectNoHorizontalOverflow(page);
    });
  }

  test("1024×698: Tầm Tướng Ký không trượt ngang, Cửa Hàng hiện đủ tên tướng", async ({ page }) => {
    await registerAccount(page);
    await page.setViewportSize({ width: 1024, height: 698 });
    await page.goto("/game/tam-tuong-ky");
    await expect(page.getByRole("tablist", { name: "Màn chế độ" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await page.goto("/game/shop");
    const name = page.getByText("Trần Cương", { exact: true }).filter({ visible: true }).first();
    await expect(name).toBeVisible();
    expect(await name.evaluate((el) => el.scrollWidth - el.clientWidth), "tên tướng bị cắt").toBeLessThanOrEqual(1);
  });

  test("1024×698: vàng nằm trong menu tài khoản, header không đè chữ", async ({ page }) => {
    await registerAccount(page);
    await page.setViewportSize({ width: 1024, height: 698 });
    await page.goto("/game/destiny");
    const header = page.locator("header.game-header");
    await expect(header.locator(".game-header-gold")).toBeHidden();
    await expectApart(header.locator(".game-header-title"), header.locator(".game-header-account"), "bảng tên màn đè nút tài khoản");
    await header.locator(".game-header-account").click();
    await expect(header.getByText(/^[\d.]+ vàng$/)).toBeVisible();
  });
});

/** Khung chờ khớp màn thật ở từng cỡ (Shan 23/12/2026): giữ API lại để chụp lúc chờ, rồi so vị trí với lúc đã tải. */
for (const { width, height, slug } of [
  { width: 390, height: 844, slug: "arena" },
  { width: 844, height: 390, slug: "arena" },
  { width: 768, height: 1024, slug: "arena" },
  { width: 1024, height: 698, slug: "arena" },
  { width: 390, height: 844, slug: "shop" },
  { width: 844, height: 390, slug: "shop" },
  { width: 768, height: 1024, slug: "shop" },
  { width: 1024, height: 698, slug: "shop" },
]) {
  test(`${width}×${height}: khung chờ ${slug} khớp màn thật`, async ({ page }) => {
    await registerAccount(page);
    await page.setViewportSize({ width, height });
    let release = () => {};
    const gate = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/api/**", async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto(`/game/${slug}`);
    /** Mép trái và mép trên của khung chơi đầu tiên (bỏ banner). */
    const firstPanel = () => page.evaluate(() => {
      const frames = [...document.querySelectorAll('[data-slot="mode-card"] :is(.ui-frame, .ui-frame-inset):not(.ui-frame--hero, .ui-frame--hero *, dl *, [data-slot="mode-banner-phone"] *)')];
      const box = frames.map((el) => el.getBoundingClientRect()).find((b) => b.width > 60 && b.height > 40);
      return box ? { x: box.x, y: box.y } : null;
    });
    await expect(page.locator(".ui-skeleton").filter({ visible: true }).first()).toBeVisible();
    const waiting = (await firstPanel())!;
    release();
    await expect(page.locator(".ui-skeleton").filter({ visible: true })).toHaveCount(0);
    const ready = (await firstPanel())!;
    expect(Math.abs(ready.x - waiting.x), "mép trái khung chơi").toBeLessThanOrEqual(12);
    expect(Math.abs(ready.y - waiting.y), "mép trên khung chơi").toBeLessThanOrEqual(24);
  });
}
