// Chống nhảy giao diện (Shan chốt 12/12/2026, docs/05-ui-ux/design-system/theme.md dòng "Đổi thẻ không giật"):
// kiểm hành vi ở sáu cỡ màn, không so ảnh. Mỗi màn: tải xong không xô (CLS ≤ 0,05), không tràn ngang; đổi từng thẻ
// lúc đã cuộn xuống đáy thì hàng thẻ đứng yên; từ 1280px màn vừa khung không cuộn trang.
import { expect, test, type Page } from "@playwright/test";
import { SCENES, SCENE_SLUG, SCENE_TITLE, type Scene } from "../src/app/game/scene";
import { expectClean, expectNoHorizontalOverflow, registerAccount, watchProblems } from "./helpers";

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1366, height: 768 },
  // Mức đầy đủ thấp nhất của sảnh (ba mức mật độ theo chiều cao, Shan chốt 12/12/2026).
  { width: 1920, height: 900 },
] as const;

const SKIPPED: readonly Scene[] = ["PLAYING", "LOGIN", "REGISTER", "FORGOT_PASSWORD", "RESET_PASSWORD"];
const SCREENS = SCENES.filter((scene) => !SKIPPED.includes(scene));

/** Màn còn cuộn trang từ 1280px (chưa vào khung vừa một màn hình). Làm xong màn nào thì bỏ khỏi danh sách. */
const NOT_FIT_YET: readonly Scene[] = ["MENU", "ACCOUNT"];

/**
 * Màn có hàng thẻ riêng chưa dùng StickyTabBar (đổi thẻ còn giật dưới 1280px). Hiện đã hết; màn mới có thẻ mà chưa
 * dùng StickyTabBar thì thêm vào đây kèm lý do.
 */
const TABS_NOT_STICKY_YET: readonly Scene[] = [];

const MAX_CLS = 0.05;
const MAX_TAB_MOVE = 2;

test.describe("chống nhảy giao diện", () => {
  test.beforeEach(async ({ page }) => {
    // Cỡ màn đặt trong test nên chỉ chạy một lần ở project máy tính.
    test.skip(test.info().project.name !== "desktop", "Chỉ chạy ở project desktop");
    await page.addInitScript((scenes) => {
      // Bảng Hướng dẫn tự mở lần đầu trên điện thoại che màn: coi như đã xem.
      localStorage.setItem("co-lau:guide-sheet-seen", JSON.stringify(scenes));
      const w = window as unknown as { __cls: number; __shifts: string[] };
      w.__cls = 0;
      w.__shifts = [];
      type Shift = PerformanceEntry & { value: number; hadRecentInput: boolean; sources?: { node?: Node | null }[] };
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Shift[]) {
          if (entry.hadRecentInput) continue;
          w.__cls += entry.value;
          // Ghi phần tử bị xô để biết sửa ở đâu khi test đỏ.
          const nodes = (entry.sources ?? []).map(({ node }) => (node instanceof Element ? `${node.tagName.toLowerCase()}.${String(node.className).slice(0, 60)}` : "?"));
          w.__shifts.push(`${entry.value.toFixed(3)} ${nodes.join(" | ")}`);
        }
      }).observe({ type: "layout-shift", buffered: true });
    }, [...SCENES]);
    await registerAccount(page);
  });

  for (const viewport of VIEWPORTS) {
    test(`${viewport.width}×${viewport.height}: tải không xô, đổi thẻ không giật`, async ({ page }) => {
      test.setTimeout(300_000);
      await page.setViewportSize(viewport);
      const problems = watchProblems(page);
      for (const scene of SCREENS) {
        const name = SCENE_TITLE[scene];
        await test.step(name, async () => {
          await page.goto(`/game/${SCENE_SLUG[scene]}`);
          await page.waitForLoadState("networkidle");
          const { cls, shifts } = await page.evaluate(() => {
            const w = window as unknown as { __cls: number; __shifts: string[] };
            return { cls: w.__cls, shifts: w.__shifts };
          });
          expect(cls, `${name}: CLS khi tải (${shifts.join("; ")})`).toBeLessThanOrEqual(MAX_CLS);
          await expectNoHorizontalOverflow(page);
          if (viewport.width >= 1280 && !NOT_FIT_YET.includes(scene)) {
            const extra = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
            // Khung giữ tối thiểu 668px (480px với fit="scroll") nên cửa sổ 768px vẫn vừa.
            expect(extra, `${name}: vừa một màn hình, không cuộn trang`).toBeLessThanOrEqual(1);
            await expectNoClippedText(page, name);
          }
          if (!TABS_NOT_STICKY_YET.includes(scene)) {
            // Màn mới có hàng thẻ mà quên StickyTabBar thì bị bắt ở đây.
            if ((await page.locator('main [role="tablist"]').count()) > 0) {
              await expect(page.locator('[data-slot="sticky-tabs"]').first(), `${name}: hàng thẻ dùng StickyTabBar`).toBeAttached();
            }
            await expectTabsStayPut(page, name);
          }
          expectClean(problems);
        });
      }
    });
  }

  // Máy chậm vẽ kịp khung chờ rồi header mới ẩn thì cả màn nhảy lên 48px; đo CLS chỉ bắt được lúc có lúc không,
  // nên xem thẳng HTML server trả về (tắt JS) là khung chờ đó.
  test("844×390: Thao Luyện ẩn header từ lần vẽ đầu, hiện lại ở màn chọn đội hình", async ({ page, browser }) => {
    const viewport = { width: 844, height: 390 };
    const still = await browser.newContext({ javaScriptEnabled: false, viewport });
    const waiting = await still.newPage();
    await waiting.goto(new URL("/game/practice", page.url()).href);
    await expect(waiting.locator(".scene-enter")).toBeAttached();
    await expect(waiting.locator("header.game-header")).toBeHidden();
    await still.close();

    await page.setViewportSize(viewport);
    await page.goto("/game/practice");
    await expect(page.getByRole("grid", { name: "Bàn cờ" })).toBeVisible();
    await expect(page.locator("header.game-header")).toBeHidden();
    await page.getByRole("button", { name: "Đổi đội hình" }).click();
    await expect(page.locator("header.game-header")).toBeVisible();
  });

  test("390×844: Quần Hùng không xô khi hồ sơ hoặc Thư Hùng về trễ", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const slow of ["profile", "pvp"]) {
      const url = `**/api/${slow}`;
      await page.route(url, async (route) => {
        await new Promise((done) => setTimeout(done, 700));
        await route.continue();
      });
      await page.goto("/game/arena");
      await expect(page.getByRole("tab", { name: "Thư Hùng" })).toBeVisible();
      await page.waitForLoadState("networkidle");
      const { cls, shifts } = await page.evaluate(() => {
        const w = window as unknown as { __cls: number; __shifts: string[] };
        return { cls: w.__cls, shifts: w.__shifts };
      });
      expect(cls, `${slow} về trễ (${shifts.join("; ")})`).toBeLessThanOrEqual(MAX_CLS);
      await page.unroute(url);
    }
  });

  // Shan 13/12/2026: Do Thám bàn Khó 30×16 tràn khung; cột trái chuẩn bị ván, sa bàn co vừa phần còn lại ở mọi bậc.
  test("1366×768: Do Thám ba bậc đều vừa khung", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/game/scout");
    await page.getByRole("tab", { name: "Dò bẫy" }).click();
    for (const level of [/^Nhập môn/, /^Thường/, /^Khó/]) {
      await page.getByRole("group", { name: "Bậc độ khó" }).getByRole("button", { name: level }).click();
      await expect(page.getByRole("grid", { name: /Sa bàn Do Thám/ })).toBeVisible();
      const extra = await page.locator('[data-slot="mode-fit-body"]').evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(extra, "phần dưới thẻ không cuộn").toBeLessThanOrEqual(1);
      const box = await page.getByRole("grid", { name: /Sa bàn Do Thám/ }).boundingBox();
      expect(box && box.y + box.height, "sa bàn nằm trong cửa sổ").toBeLessThanOrEqual(768);
    }
  });

  // Shan 13/12/2026: Sử Lộ sảnh hai cột và màn chơi sa bàn cả cột trái đều vừa khung.
  test("1366×768: Sử Lộ sảnh và ván vừa khung", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/game/maze");
    await page.getByRole("tab", { name: "Xuất hành" }).click();
    const body = page.locator('[data-slot="mode-fit-body"]');
    const extra = () => body.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(await extra(), "sảnh không cuộn").toBeLessThanOrEqual(1);
    await page.getByRole("button", { name: "Lên đường" }).click();
    await expect(page.getByRole("group", { name: /Sa bàn mê cung/ })).toBeVisible();
    expect(await extra(), "ván không cuộn").toBeLessThanOrEqual(1);
  });

  // Shan 13/12/2026: Tầm Tướng Ký hai chế độ (Hợp nguyên, Đoạt tướng) vừa khung, đề cử tuần chia trang.
  test("1366×768: Tầm Tướng Ký hai chế độ vừa khung", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/game/tam-tuong-ky");
    const body = page.locator('[data-slot="mode-fit-body"]');
    for (const tab of ["Hợp nguyên", "Đoạt tướng"]) {
      await page.getByRole("tab", { name: tab }).click();
      await expect(page.getByRole("heading", { name: "Đài Hợp Nguyên" })).toBeVisible();
      await page.waitForTimeout(300);
      expect(await body.evaluate((el) => el.scrollHeight - el.clientHeight), `${tab}: không cuộn`).toBeLessThanOrEqual(1);
    }
  });

  // Shan 13/12/2026: Tam Quân Kỳ bốn thẻ cách chơi cùng hàng Hướng dẫn, sảnh chờ hai cột vừa khung, Vào trận mới hiện sa bàn.
  test("1366×768: Tam Quân Kỳ bốn sảnh vừa khung", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/game/three-armies");
    const body = page.locator('[data-slot="mode-fit-body"]');
    for (const tab of ["Đoạt bảo", "Thư hùng", "Luận kỳ", "Luyện kỳ"]) {
      await page.getByRole("tab", { name: tab }).click();
      // Luận kỳ đấu với người nên chỉ chọn đồng hồ, không chọn sứ quân (Shan 23/12/2026).
      await expect(tab === "Luận kỳ" ? page.getByRole("heading", { name: "Đồng hồ mỗi bên" }) : page.getByRole("group", { name: "Chọn sứ quân" })).toBeVisible();
      expect(await body.evaluate((el) => el.scrollHeight - el.clientHeight), `${tab}: không cuộn`).toBeLessThanOrEqual(1);
    }
    await page.getByRole("button", { name: "Vào trận" }).click();
    await expect(page.locator('[aria-label^="Sa bàn Tam Quân Kỳ"]')).toBeVisible();
  });

  // Shan 13/12/2026: Vây Thành Kỳ bốn thẻ cách chơi, sảnh hai cột vừa khung, bàn vừa khung, đếm điểm là hộp giữa màn,
  // hộp kết quả chỉ một nút "Xem lại ván".
  test("1366×768: Vây Thành Kỳ sảnh, bàn và đếm điểm vừa khung", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/game/go");
    const body = page.locator('[data-slot="mode-fit-body"]');
    const noScroll = async (what: string) => expect(await body.evaluate((el) => el.scrollHeight - el.clientHeight), `${what}: không cuộn`).toBeLessThanOrEqual(1);
    for (const tab of ["Đoạt bảo", "Luận kỳ", "Luyện kỳ", "Thư hùng"]) {
      await page.getByRole("tab", { name: tab }).click();
      await expect(page.getByRole("group", { name: "Cỡ bàn" })).toBeVisible();
      await noScroll(tab);
    }
    await page.getByRole("group", { name: "Cỡ bàn" }).getByRole("button", { name: "19×19" }).click();
    await page.getByRole("button", { name: "Vào trận" }).click();
    await expect(page.getByTestId("vtk-board")).toBeVisible();
    await noScroll("bàn 19×19");
    await page.getByRole("button", { name: "Bỏ lượt" }).click();
    await page.getByRole("button", { name: "Bỏ lượt" }).click();
    const score = page.getByRole("dialog", { name: "Đếm điểm" });
    await expect(score.getByRole("button", { name: "Chốt điểm" })).toBeEnabled({ timeout: 15_000 });
    await score.getByRole("button", { name: "Chốt điểm" }).click();
    await expect(page.getByRole("dialog").getByRole("button", { name: "Xem lại ván" })).toHaveCount(1);
    await page.getByRole("dialog").getByRole("button", { name: "Xem lại ván" }).click();
    await expect(page.getByRole("group", { name: "Xem lại ván" })).toBeVisible();
    await noScroll("xem lại ván");
  });

  // Shan 13/12/2026: Điền Trang Ký ba thẻ cách chơi, sảnh hai cột vừa khung (cả khi bốn người cùng máy).
  test("1366×768: Điền Trang Ký ba sảnh vừa khung", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/game/tycoon");
    const sections = page.locator('section[aria-label="Ghế trong ván"], section[aria-label="Chuẩn bị ván"]');
    const noOverflow = async (what: string) => {
      for (const el of await sections.all()) expect(await el.evaluate((n) => n.scrollHeight - n.clientHeight), `${what}: không tràn`).toBeLessThanOrEqual(1);
    };
    for (const tab of ["Thương hội", "Đoạt bảo", "Thư hùng"]) {
      await page.getByRole("tab", { name: tab }).click();
      // Thương hội chia màu ngẫu nhiên lúc vào phòng nên sảnh không có ô chọn màu.
      await expect(sections.first()).toBeVisible();
      await noOverflow(tab);
    }
    await page.getByRole("group", { name: "Số người ngồi chung máy" }).getByRole("button", { name: "4 người" }).click();
    await noOverflow("bốn người cùng máy");
    await page.getByRole("button", { name: "Vào ván 4 người" }).click();
    await expect(page.getByRole("region", { name: "Vùng chơi" }).or(page.getByLabel("Vùng chơi")).first()).toBeVisible();
  });

  // Shan 13/12/2026: bàn Khai Lộ bị cuộn trong khung vì hai cột bên cao hơn bàn; ba cột phải nằm gọn trong khung.
  for (const viewport of [{ width: 1366, height: 768 }, { width: 1920, height: 900 }]) {
    test(`${viewport.width}×${viewport.height}: Khai Lộ thẻ Mở lối không cuộn trong khung`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/game/clear-path");
      await page.getByRole("tab", { name: "Mở lối" }).click();
      await expect(page.getByRole("grid", { name: /Bàn Khai Lộ/ })).toBeVisible();
      const extra = await page.locator('[data-slot="mode-fit-body"]').evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(extra, "phần dưới thẻ không cuộn").toBeLessThanOrEqual(1);
    });
  }
});

/** Cuộn xuống đáy rồi bấm lần lượt từng thẻ: hàng thẻ không được nhích (dính đỉnh hoặc đứng yên trong khung). */
async function expectTabsStayPut(page: Page, name: string): Promise<void> {
  const bar = page.locator('[data-slot="sticky-tabs"]').first();
  if (!(await bar.isVisible())) return;
  // Thẻ chuẩn (role=tab) hoặc nút điều hướng trong nav như thẻ Sử ký của Bình Loạn; bỏ nút mở hộp ("?" Hướng dẫn).
  const tabs = bar.locator('[role="tab"], nav button:not([aria-haspopup])');
  const count = await tabs.count();
  for (let i = 0; i < count; i++) {
    const tab = tabs.nth(i);
    if (!(await tab.isVisible())) continue;
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    const before = await bar.evaluate((el) => el.getBoundingClientRect().top);
    await tab.click();
    await page.waitForTimeout(150);
    const after = await bar.evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(after - before), `${name}: đổi sang thẻ ${i + 1} hàng thẻ không nhích`).toBeLessThanOrEqual(MAX_TAB_MOVE);
  }
}

/**
 * Khung vừa màn hình không được cắt chữ ngầm (Shan 12/12/2026: màn thấp "mất thông tin"): chữ nằm vắt qua mép dưới
 * của một khung `overflow: hidden/clip` là bị che mà người chơi không biết. Ô tự cuộn (auto) thì được, vì cuộn thấy và
 * mép có viền mờ báo còn nội dung (.ui-scroll-fade).
 */
async function expectNoClippedText(page: Page, name: string): Promise<void> {
  const cut = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("main :is(p, span, h2, h3, li, button)")) {
      if (el.childElementCount > 0 && !["LI", "BUTTON"].includes(el.tagName)) continue;
      const text = el.textContent?.trim();
      const box = el.getBoundingClientRect();
      if (!text || box.height < 2 || getComputedStyle(el).visibility === "hidden") continue;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const overflow = getComputedStyle(a).overflowY;
        if (overflow === "visible") continue;
        const frame = a.getBoundingClientRect();
        if (box.top >= frame.bottom - 1) break; // khuất hẳn trong ô cuộn: cuộn là thấy
        if ((overflow === "hidden" || overflow === "clip") && box.bottom > frame.bottom + 1 && box.top < frame.bottom - 1) {
          out.push(`"${text.slice(0, 30)}" bị cắt bởi ${a.tagName.toLowerCase()}.${String(a.className).slice(0, 50)}`);
        }
        break;
      }
    }
    return out;
  });
  expect(cut, `${name}: chữ bị khung cắt mất`).toEqual([]);
}
