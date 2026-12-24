// Smoke test: mọi màn mở được, không lỗi JS, không lỗi máy chủ, không tràn ngang; vài luồng chính đi được tới trận.
// Không kiểm luật chơi (việc của test đơn vị trong tests/), chỉ kiểm game còn chạy được trên trình duyệt thật.
import { expect, test, type Page } from "@playwright/test";
import { SCENES, SCENE_SLUG, SCENE_TITLE, type Scene } from "../src/app/game/scene";
import { expectClean, expectNoHorizontalOverflow, isPhone, modeTabs, playMode, registerAccount, watchProblems } from "./helpers";

/** Màn tài khoản và màn trận có test riêng; mọi màn còn lại lấy thẳng từ danh sách phân cảnh nên màn mới tự được kiểm. */
const SKIPPED: readonly Scene[] = ["PLAYING", "LOGIN", "REGISTER", "FORGOT_PASSWORD", "RESET_PASSWORD"];
const SCREENS = SCENES.filter((scene) => !SKIPPED.includes(scene));

test("trang chủ mở được", async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("h1").first()).toBeAttached();
  await expectNoHorizontalOverflow(page);
  expectClean(problems);
});

test("trang chủ điện thoại: khối chế độ, sứ quân, nghề, hệ vuốt ngang; Hỏi đáp gọn bốn câu", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 640, "chỉ dưới 640px");
  await page.goto("/");
  const rows = page.locator("#modes ul.swipe-row, #world ul.swipe-row");
  expect(await rows.count(), "có dải vuốt").toBeGreaterThan(3);
  for (const row of await rows.all()) {
    const { display, scroll, client } = await row.evaluate((el) => ({ display: getComputedStyle(el).display, scroll: el.scrollWidth, client: el.clientWidth }));
    expect(display, "dải là một hàng").toBe("flex");
    expect(scroll, "dải cuộn ngang được").toBeGreaterThan(client);
  }
  await expect(page.locator("#faq details:visible")).toHaveCount(4);
  await page.getByRole("button", { name: /Xem thêm câu hỏi/ }).click();
  expect(await page.locator("#faq details:visible").count()).toBeGreaterThan(4);
  await expectNoHorizontalOverflow(page);
});

test("trang chủ: Hỏi đáp một cột, mở một câu không xô câu phía trên hay bên cạnh", async ({ page }) => {
  await page.goto("/");
  // Điện thoại chỉ hiện bốn câu đầu, mở hết bằng nút Xem thêm.
  const more = page.getByRole("button", { name: /Xem thêm câu hỏi/ });
  if (await more.isVisible()) await more.click();
  const items = page.locator("#faq details");
  const count = await items.count();
  expect(count, "có câu hỏi").toBeGreaterThan(1);
  // Tọa độ theo trang (cộng scrollY) vì bấm vào câu có thể làm trang cuộn.
  const boxes = () =>
    page.locator("#faq summary").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y + window.scrollY, width: r.width };
      }),
    );
  const closed = await boxes();
  // Một cột: mọi câu cùng mép trái và bề rộng, nên không còn ô bên cạnh để lệch.
  for (const b of closed) {
    expect(Math.abs((b?.x ?? 0) - (closed[0]?.x ?? 0)), "cùng mép trái").toBeLessThanOrEqual(1);
    expect(Math.abs((b?.width ?? 0) - (closed[0]?.width ?? 0)), "cùng bề rộng").toBeLessThanOrEqual(1);
  }
  for (let i = 0; i < count; i++) {
    await items.nth(i).locator("summary").click();
    const open = await boxes();
    for (let j = 0; j <= i; j++) {
      expect(Math.abs((open[j]?.y ?? 0) - (closed[j]?.y ?? 0)), `mở câu ${i + 1}: câu ${j + 1} đứng yên`).toBeLessThanOrEqual(1);
    }
    await items.nth(i).locator("summary").click();
  }
});

test("khách chơi được trận Thao Luyện", async ({ page }) => {
  const problems = watchProblems(page);
  // Thao Luyện vào thẳng một trận offline, không qua sảnh chọn đội.
  await page.goto("/game/practice");
  await expect(page.getByRole("grid", { name: "Bàn cờ" })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  expectClean(problems);
});

test("Thao Luyện: điện thoại dọc thấy trọn bàn cờ và hàng kỹ năng, không phải cuộn", async ({ page }) => {
  test.skip(!isPhone(), "Chỉ kiểm khổ điện thoại (quy tắc 21/11/2026)");
  await page.goto("/game/practice");
  const board = page.getByRole("grid", { name: "Bàn cờ" });
  await expect(board).toBeVisible();
  const height = page.viewportSize()!.height;
  const width = page.viewportSize()!.width;
  const boardBox = (await board.boundingBox())!;
  const skillsBox = (await page.locator('[aria-label="Kỹ năng"]:visible').boundingBox())!;
  expect(boardBox.width, "Bàn cờ lấp gần hết bề ngang").toBeGreaterThan(width - 40);
  expect(skillsBox.y + skillsBox.height, "Hàng kỹ năng nằm trong màn đầu").toBeLessThanOrEqual(height);
});

test("Thao Luyện: điện thoại xoay ngang có bố cục riêng, thấy trọn bàn cờ và kỹ năng", async ({ page }) => {
  test.skip(!isPhone(), "Chỉ kiểm khổ điện thoại (Shan chọn 2A, 21/11/2026)");
  const portrait = page.viewportSize()!;
  await page.setViewportSize({ width: portrait.height, height: portrait.width });
  await page.goto("/game/practice");
  const board = page.getByRole("grid", { name: "Bàn cờ" });
  await expect(board).toBeVisible();
  // Header chung ẩn để bàn cờ vừa chiều cao.
  await expect(page.getByRole("banner").filter({ hasText: "Thao Luyện" })).toBeHidden();
  const height = portrait.width;
  // Màn vào bằng hiệu ứng trượt lên 6px (.scene-enter); đo khi đang trượt thì dải kỹ năng còn thấp hơn chỗ đứng thật.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => (a as CSSAnimation).animationName === "scene-enter").map((a) => a.finished.catch(() => undefined))));
  const boardBox = (await board.boundingBox())!;
  const skillsBox = (await page.locator('[aria-label="Kỹ năng"]:visible').boundingBox())!;
  expect(boardBox.y + boardBox.height, "Bàn cờ nằm trọn trong màn").toBeLessThanOrEqual(height);
  expect(skillsBox.y + skillsBox.height, "Dải kỹ năng nằm trọn trong màn").toBeLessThanOrEqual(height);
});

test("Do Thám: điện thoại thấy trọn sa bàn, bàn Khó xoay dọc và phóng to được", async ({ page }) => {
  test.skip(!isPhone(), "Chỉ kiểm khổ điện thoại (Shan chọn 4A, 21/11/2026)");
  const problems = watchProblems(page);
  await page.goto("/game/scout");
  await playMode(page);
  const width = page.viewportSize()!.width;
  // Chọn bậc và đạo cụ nằm trong bảng trượt mở từ hàng thao tác.
  await page.getByRole("toolbar", { name: "Thao tác và đạo cụ" }).getByRole("button", { name: /đạo cụ$/ }).click();
  const setup = page.getByRole("dialog", { name: "Chuẩn bị ván" });
  await setup.getByRole("button", { name: /^Khó, 30×16/ }).click();
  await setup.getByRole("button", { name: "Đóng" }).click();
  const board = page.getByRole("grid", { name: /Sa bàn Do Thám 30 hàng 16 cột, đã xoay dọc/ });
  await expect(board).toBeVisible();
  const box = (await board.boundingBox())!;
  expect(box.x + box.width, "Sa bàn không tràn mép phải").toBeLessThanOrEqual(width);
  await expectNoHorizontalOverflow(page);
  await page.getByRole("button", { name: "Phóng to sa bàn" }).click();
  await expect.poll(async () => (await board.boundingBox())!.width).toBeGreaterThan(box.width * 1.4);
  // Phóng to chỉ cuộn trong khung sa bàn, trang vẫn không tràn ngang.
  await expectNoHorizontalOverflow(page);
  expectClean(problems);
});

test("Thao Luyện: máy tính dùng sân khấu cố định co giãn đều, cửa sổ nhỏ dùng bố cục cũ", async ({ page }) => {
  test.skip(isPhone(), "Sân khấu chỉ dùng cho cửa sổ máy tính (Shan chốt 12/12/2026)");
  const board = page.getByRole("grid", { name: "Bàn cờ" });
  const stage = page.locator('[data-slot="stage"].ui-stage');
  for (const size of [{ width: 1280, height: 720 }, { width: 1600, height: 700 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(size);
    if (size.width === 1280) await page.goto("/game/practice");
    await expect(board).toBeVisible();
    await expect(stage, `${size.width}×${size.height}: có sân khấu`).toBeVisible();
    const box = (await board.boundingBox())!;
    expect(box.y + box.height, `${size.width}×${size.height}: thấy trọn bàn cờ`).toBeLessThanOrEqual(size.height);
    // Sáu nút kỹ năng trong cột Phe bạn không đè lên nhau.
    const skills = await page.locator('button[title*=", phím "]:visible').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => ({ left: r.left, right: r.right })));
    expect(skills.length).toBe(6);
    for (let i = 1; i < 6; i++) expect(skills[i]!.left, `${size.width}×${size.height}: kỹ năng ${i + 1} không đè nút trước`).toBeGreaterThanOrEqual(skills[i - 1]!.right - 1);
    const extra = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    expect(extra, `${size.width}×${size.height}: không cuộn trang`).toBeLessThanOrEqual(1);
  }
  // Hệ số dưới 0,7 thì bỏ sân khấu, bàn cờ vẫn hiện.
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(stage).toHaveCount(0);
  await expect(board).toBeVisible();
});

test("Thao Luyện: Đầu hàng hỏi lại trước khi chốt thua", async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto("/game/practice");
  await expect(page.getByRole("grid", { name: "Bàn cờ" })).toBeVisible();
  await page.getByRole("button", { name: "Đầu hàng" }).click();
  const dialog = page.getByRole("dialog", { name: "Đầu hàng?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Chơi tiếp" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Đầu hàng" }).click();
  await dialog.getByRole("button", { name: "Đầu hàng" }).click();
  // Hộp kết quả giữa bàn báo thắng thua; chữ trạng thái phía trên sân đấu chỉ còn cho trình đọc màn hình.
  await expect(page.getByRole("paragraph").filter({ hasText: /^Chúa công thua$/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Đầu hàng" })).toHaveCount(0);
  expectClean(problems);
});

test("khách bị chặn ở chế độ xếp hạng và thấy màn nhắc đăng nhập", async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto("/game/destiny");
  await expect(page.getByRole("link", { name: "Trình danh để chơi" })).toBeVisible();
  expectClean(problems);
});

test("Viễn Chinh: sa bàn có tranh riêng, chia đạo quân có lọc và tự chia", async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto("/game/expedition");
  await playMode(page);
  const art = await page.request.get("/art/expedition/ai-bac.webp");
  expect(art.ok()).toBe(true);
  if (isPhone()) {
    // Điện thoại (16/12/2026): dải hai đạo quân dưới sa bàn, bấm mở màn chia quân toàn phần.
    await page.getByTestId("phone-team-strip").click();
    await expect(page.getByRole("button", { name: "Về chọn sa bàn" })).toBeVisible();
    await page.getByRole("button", { name: "Tự chia theo cấp" }).click();
    await page.getByRole("button", { name: "Xong" }).click();
    await expect(page.getByTestId("phone-team-strip")).toHaveAccessibleName(/^Hai đạo quân: Đinh Bộ Lĩnh(, [^,]+){5}\./);
    expectClean(problems);
    return;
  }
  await page.getByRole("button", { name: "Tự chia theo cấp" }).click();
  await expect(page.getByText(/Đạo Chính, 3\/3/)).toBeVisible();
  await expect(page.getByText(/Biệt Đạo, 3\/3/)).toBeVisible();
  // Bấm ô mở bảng chọn lớn; bấm tướng đang trong đạo thì rút ra, bảng ở lại để chọn người thay (Shan 24/12/2026).
  await page.getByRole("button", { name: "Đổi Hà Vân" }).click();
  const picker = page.getByRole("dialog", { name: /^Chọn tướng cho Đạo/ });
  await picker.getByRole("button").filter({ hasText: "Hà Vân" }).first().click();
  await expect(picker).toBeVisible();
  await picker.getByRole("button").filter({ hasText: "Hà Vân" }).first().click();
  await expect(picker).toBeHidden();
  await expect(page.getByText(/Biệt Đạo, 3\/3/)).toBeVisible();
  expectClean(problems);
});

test.describe("tài khoản đã đăng nhập", () => {
  test.beforeEach(async ({ page }) => {
    await registerAccount(page);
  });

  test("mọi màn mở được, không lỗi, không tràn ngang", async ({ page }) => {
    test.setTimeout(240_000);
    const problems = watchProblems(page);
    for (const scene of SCREENS) {
      const name = SCENE_TITLE[scene];
      await test.step(name, async () => {
        await page.goto(`/game/${SCENE_SLUG[scene]}`);
        await page.waitForLoadState("networkidle");
        await expect(page.getByRole("banner"), `${name}: thanh đầu trang hiện tên màn`).toContainText(name);
        await expect(page.getByText(/^(Không tải được|Chưa mở được|Chưa nhận được)/), `${name}: tải được dữ liệu`).toHaveCount(0);
        await expectNoHorizontalOverflow(page);
        expectClean(problems);
      });
    }
  });

  test("Cửa Hàng: tướng đã có vẫn hiện mờ; trang bị và vật phẩm là lưới ô, bấm ô mở hộp có nút Mua", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/shop");
    // Quầy Tướng: lọc bằng nghề và hệ; tướng đã có đứng sau, ghi "Đã sở hữu".
    await expect(page.getByRole("group", { name: "Bộ lọc tướng" })).toBeVisible();
    const quay = page.getByRole("tablist", { name: "Quầy hàng" });
    await quay.getByRole("tab", { name: /Trang bị/ }).click();
    const gear = page.getByRole("list", { name: "Trang bị bày bán" }).getByRole("button");
    await expect(gear.first()).toBeVisible();
    await page.getByRole("button", { name: /^Hệ: / }).click();
    await page.getByRole("option", { name: "Hỏa" }).click();
    await expect(gear.first()).toHaveAccessibleName(/hệ Hỏa/);
    await gear.first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("button", { name: /^Mua / })).toBeVisible();
    await page.keyboard.press("Escape");
    await quay.getByRole("tab", { name: /Vật phẩm/ }).click();
    await page.getByRole("list", { name: "Vật phẩm bày bán" }).getByRole("button", { name: /^Lương thực/ }).click();
    await expect(page.getByRole("dialog").getByRole("button", { name: /^Mua 1 phần Lương thực/ })).toBeVisible();
    // Ô số lượng: khách chưa có vàng nên không tăng được số và nút Mua khóa.
    await expect(page.getByRole("dialog").getByRole("textbox", { name: "Số lượng" })).toHaveValue("1");
    await expect(page.getByRole("dialog").getByRole("button", { name: /^Mua 1 phần Lương thực/ })).toBeDisabled();
    expectClean(problems);
  });

  test("Doanh Trại: bảy chỉ số, hộp Giải nghĩa và So sánh hai tướng", async ({ page }) => {
    await page.goto("/game/profile");
    // Điện thoại hiện danh sách trước, chạm thẻ mới mở chi tiết.
    const compare = page.getByRole("button", { name: "So sánh", exact: true });
    const list = page.locator(".ui-pick-card").first();
    await expect(compare.or(list).first()).toBeVisible();
    if (!(await compare.isVisible())) await list.click();
    await page.getByRole("button", { name: "Giải nghĩa", exact: true }).click();
    const explain = page.getByRole("dialog", { name: /^Chỉ số của/ });
    for (const name of ["Máu", "Công", "Thủ", "Xuyên giáp", "Hút máu", "Sức hồi phục", "Kháng khống chế"])
      await expect(explain.getByText(name, { exact: true })).toBeVisible();
    await explain.getByRole("button", { name: "Đóng" }).click();
    await compare.click();
    const dialog = page.getByRole("dialog", { name: "So sánh tướng" });
    await expect(dialog.getByRole("row")).toHaveCount(8);
    await dialog.getByRole("button", { name: "Gốc cấp 1" }).click();
    await expect(dialog.getByText("Cấp 1", { exact: false }).first()).toBeVisible();
  });

  test("Doanh Trại: ô nâng cấp và thẻ Kỹ năng mở từng chiêu", async ({ page }) => {
    await page.goto("/game/profile");
    const level = page.getByRole("region", { name: "Nâng cấp" });
    const list = page.locator(".ui-pick-card").first();
    await expect(level.or(list).first()).toBeVisible();
    if (!(await level.isVisible())) await list.click();
    // Tài khoản mới chưa có sách: thanh vẫn ghi kinh nghiệm cần, các nút khóa.
    await expect(level.getByText("0 / 100")).toBeVisible();
    for (const button of await level.getByRole("button").all()) await expect(button).toBeDisabled();
    await expect(level.getByRole("button", { name: "Dùng 0 sách kinh nghiệm" })).toBeVisible();
    await expect(level.getByRole("textbox")).toBeDisabled();
    await page.getByRole("tab", { name: "Kỹ năng" }).click();
    const skills = page.getByRole("list", { name: "Chiêu chủ động" }).getByRole("button");
    await expect(skills).toHaveCount(6);
    await expect(page.getByRole("list", { name: "Bị động" }).getByRole("button")).toHaveCount(4);
    await skills.nth(3).click();
    await expect(skills.nth(3)).toHaveAttribute("aria-pressed", "true");
    const name = (await skills.nth(3).getAttribute("title"))!;
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(page.getByRole("tabpanel").getByText("Mở ở cấp 10", { exact: true })).toBeVisible();
  });

  test("Giao Tranh online tạo được trận trên máy chủ", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/play");
    await page.getByRole("button", { name: "Vào trận" }).click();
    await expect(page.getByRole("grid", { name: "Bàn cờ" })).toBeVisible();
    expectClean(problems);
  });

  test("Tháp Thiên Mệnh: khóa đội hình, chuẩn bị tầng 1, vào trận", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/destiny");
    await playMode(page);
    // Mặc định đã chọn các tướng cấp cao nhất, tối đa 8 (tài khoản mới có 5 tướng nên chọn hết).
    if (isPhone()) {
      // Điện thoại (16/12/2026): thân tháp vừa một màn, dải đội mở màn chọn đội toàn phần; khóa ở nút dính đáy.
      expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight), "màn tháp không cuộn").toBeLessThanOrEqual(1);
      await page.getByTestId("phone-team-strip").click();
      await expect(page.getByRole("list", { name: "Tướng chưa chọn" }).or(page.getByText("Đã chọn hết tướng đang có."))).toBeVisible();
      await page.getByRole("button", { name: "Về thân tháp" }).click();
      await page.getByRole("button", { name: "Khóa đội và leo" }).click();
      // Chuẩn bị tầng: dải ba tướng ra trận, thông tin tầng ở bảng trượt; dừng phải xác nhận.
      await page.getByRole("button", { name: "Xem tầng 1" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "Dừng lượt leo" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "Leo tiếp" }).click();
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Đánh tầng 1" }).click();
      await expect(page.getByRole("grid", { name: "Bàn cờ" })).toBeVisible();
      expectClean(problems);
      return;
    } else {
      await page.getByRole("button", { name: "Khóa đội hình và bắt đầu leo" }).click();
    }
    await expect(page.getByRole("heading", { name: /Chuẩn bị tầng 1\// })).toBeVisible();
    // Dừng phải xác nhận; bấm Leo tiếp thì giữ nguyên lượt leo.
    await page.getByRole("button", { name: "Dừng lượt leo" }).click();
    await page.getByRole("button", { name: "Leo tiếp" }).click();
    await page.getByRole("button", { name: "Đánh tầng 1" }).click();
    await expect(page.getByRole("grid", { name: "Bàn cờ" })).toBeVisible();
    expectClean(problems);
  });

  test("Trấn Ải: chọn đội, vào đợt 1, quay lại thấy lượt chơi đang dở", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/survival");
    await playMode(page);
    await page.getByRole("tab", { name: "Công trạng" }).click();
    await expect(page.getByRole("heading", { name: "Công trạng mùa này" })).toBeVisible();
    // Bậc Trấn Ải: tài khoản mới chưa vượt đợt nào nên bậc Đồng còn khóa.
    await expect((await tierLadder(page, "Bậc Trấn Ải")).getByRole("button", { name: "Bậc Đồng: chưa đạt mốc" })).toHaveText("Còn 1 đợt");
    await page.getByRole("tab", { name: "Trấn thủ" }).click();
    if (isPhone()) await page.getByTestId("phone-team-strip").click();
    await page.getByRole("button", { name: "Tự chọn đội mạnh" }).click();
    if (isPhone()) await page.getByRole("button", { name: "Xong" }).click();
    await page.getByRole("button", { name: "Bắt đầu Trấn Ải" }).click();
    await expect(page.getByRole("grid", { name: "Bàn cờ" })).toBeVisible();
    // Lượt chơi lưu trên máy chủ: về màn Trấn Ải thấy tiến độ và nút vào lại, không mở lượt mới chồng lên.
    await page.goto("/game/survival");
    await playMode(page);
    await expect(page.getByRole("heading", { name: /Đang đánh dở đợt 1/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Bắt đầu Trấn Ải" })).toHaveCount(0);
    await page.getByRole("button", { name: "Vào lại đợt 1" }).click();
    await expect(page.getByRole("grid", { name: "Bàn cờ" })).toBeVisible();
    expectClean(problems);
  });

  test("Điểm danh và nhiệm vụ ngày nằm ở Nhật Lệnh, màn Nhiệm vụ chỉ dẫn sang", async ({ page }) => {
    const problems = watchProblems(page);
    // Màn Nhiệm vụ chỉ còn thẻ dẫn sang Nhật Lệnh.
    await page.goto("/game/quests");
    const link = page.getByRole("link", { name: "Sang Nhật Lệnh" });
    await expect(link).toBeVisible();
    await expect(page.getByRole("meter", { name: "Nhận Nhật Lệnh", exact: true })).toHaveCount(0);
    await link.click();
    await playMode(page);
    // Điện thoại: ba khối là ba thẻ con (Shan 15/12/2026).
    const parts = page.getByRole("tablist", { name: "Phần Nhật Lệnh" });
    const phone = await parts.isVisible();
    if (phone) await parts.getByRole("tab", { name: "Nhiệm vụ" }).click();
    await expect(page.getByRole("heading", { name: "Nhiệm vụ ngày" })).toBeVisible();
    if (phone) await parts.getByRole("tab", { name: "Điểm danh" }).click();
    await page.getByRole("button", { name: "Điểm danh", exact: true }).click();
    // Lịch tháng: điểm danh xong thì ô hôm nay được tích và nút đổi thành dòng "Đã điểm danh".
    const calendar = page.getByRole("list", { name: /Lịch điểm danh tháng/ });
    await expect(calendar.locator('[aria-current="date"]')).toHaveAttribute("data-state", "got");
    await expect(page.getByText("Đã điểm danh", { exact: true })).toBeVisible();
    if (phone) await parts.getByRole("tab", { name: "Nhiệm vụ" }).click();
    await expect(page.getByRole("meter", { name: "Nhận Nhật Lệnh", exact: true })).toBeVisible();
    await page.getByRole("tab", { name: "Công trạng" }).click();
    await expect(page.getByRole("heading", { name: "Bảng hôm nay" })).toBeVisible();
    await expect((await tierLadder(page, "Bậc Nhật Lệnh")).getByRole("button", { name: "Bậc Đồng: chưa đạt mốc" })).toHaveText("Còn 1 ngày");
    expectClean(problems);
  });

  test("Công Trạng, thẻ Ban thưởng: gom dải bậc của mọi chế độ xếp hạng, nhận một lần rồi khóa", async ({ page }) => {
    const problems = watchProblems(page);
    // Đường dẫn cũ của màn Ban Thưởng mở đúng thẻ (Shan 23/12/2026 gộp vào Công Trạng).
    await page.goto("/game/tier-rewards");
    await expect(page).toHaveURL(/\/game\/leaderboard\?tab=rewards$/);
    await page.goto("/game");
    await expect(page.getByRole("link", { name: "Ban Thưởng", exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: "Công Trạng", exact: true }).first().click();
    await page.getByRole("tab", { name: /^Ban thưởng/ }).click();
    for (const mode of ["Quần Hùng", "Quần Hùng – Thư Hùng", "Trấn Ải", "Trận Đồ", "Nhật Lệnh", "Tháp Thiên Mệnh", "Tầm Tướng Ký"])
      await expect(page.getByRole("region", { name: `Bậc ${mode}`, exact: true })).toBeVisible();
    // Chưa vào Quần Hùng thì dải khóa; Thư Hùng nhận Đồng rồi khóa.
    await expect(page.getByRole("region", { name: "Bậc Quần Hùng", exact: true }).getByRole("button", { name: "Bậc Đồng: chưa vào chế độ" })).toBeDisabled();
    await expect(page.getByText("Vào Quần Hùng một lần để mở dải bậc này.")).toBeVisible();
    const pvp = page.getByRole("region", { name: "Bậc Quần Hùng – Thư Hùng", exact: true });
    await pvp.getByRole("button", { name: "Nhận thưởng bậc Đồng" }).click();
    await expect(page.getByText(/Đã nhận 50 vàng thưởng bậc Đồng/)).toBeVisible();
    await expect(pvp.getByRole("button", { name: "Bậc Đồng: đã nhận thưởng" })).toBeDisabled();
    await expect(page.getByRole("region", { name: "Bậc Trấn Ải", exact: true }).getByRole("button", { name: "Bậc Đồng: chưa đạt mốc" })).toHaveText("Còn 1 đợt");
    expectClean(problems);
  });

  test("Tầm Tướng Ký: Vạn Vật Lục chỉ xem công thức; bấm ô trống mở hộp thoại chọn nguyên liệu cho đúng ô đó", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/tam-tuong-ky");
    await playMode(page);
    // Điện thoại (Shan 17/12/2026): Vạn Vật Lục và Tướng Lục là hai thẻ trên hàng thẻ chế độ.
    if (isPhone()) await page.getByRole("tab", { name: "Vạn Vật Lục" }).click();
    // Bấm yếu tố ở Vạn Vật Lục chỉ mở sổ công thức, không đặt vào ô (Shan 20/11/2026).
    await page.locator("#ttk-library").getByRole("button", { name: /^Mộc/ }).click();
    await expect(page.locator("#ttk-library").getByRole("button", { name: /^Mộc/ })).toHaveAttribute("aria-current", "true");
    if (isPhone()) {
      await page.getByRole("tab", { name: "Hợp nguyên" }).click();
      await expect(page.locator("#ttk-library")).toBeHidden();
    }
    await expect(page.getByRole("button", { name: "Chọn nguyên liệu cho ô trước" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Bỏ Mộc khỏi/ })).toHaveCount(0);
    await page.getByRole("button", { name: "Chọn nguyên liệu cho ô sau" }).click();
    const dialog = page.getByRole("dialog", { name: "Chọn nguyên liệu cho ô sau" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("searchbox").fill("thuy");
    await dialog.getByRole("button", { name: /^Thủy/ }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Bỏ Thủy khỏi ô sau" })).toBeVisible();
    // Ô trước vẫn trống, vẫn mở được hộp thoại; Esc đóng.
    await page.getByRole("button", { name: "Chọn nguyên liệu cho ô trước" }).click();
    await expect(page.getByRole("dialog", { name: "Chọn nguyên liệu cho ô trước" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Chọn nguyên liệu cho ô trước" })).toBeHidden();
    expectClean(problems);
  });

  test("Sử Lộ: sa bàn vẽ trên bản đồ của thời kỳ", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/maze");
    await playMode(page);
    // Điện thoại (16/12/2026): độ khó, tướng đi cùng và nút Lên đường gộp trong một bảng trượt.
    if (isPhone()) await page.getByRole("button", { name: "Chuẩn bị" }).click();
    await page.getByRole("button", { name: /Lên đường/ }).click();
    await expect(page.getByRole("group", { name: /^Sa bàn mê cung .*, bản đồ sông Bạch Đằng$/ })).toBeVisible();
    expectClean(problems);
  });

  test("Sử Lộ: chọn mê cung ở màn riêng, trong ván chỉ đầu hàng mới về màn chọn", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/maze");
    await playMode(page);
    await page.getByRole("radio", { name: /Loạn sứ quân/ }).click();
    // Điện thoại: bấm mê cung mở bảng trượt gộp độ khó, tướng đi cùng và Lên đường.
    await page.getByRole("radio", { name: /^Khó/ }).click();
    await page.getByRole("button", { name: "Lên đường" }).click();
    await expect(page.getByRole("group", { name: /^Sa bàn mê cung 7 hàng 10 cột, bản đồ thành đất của sứ quân$/ })).toBeVisible();
    // Trong ván không còn chỗ đổi mê cung.
    await expect(page.getByRole("radiogroup", { name: "Mê cung" })).toHaveCount(0);
    await page.getByRole("button", { name: "Đầu hàng" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Chơi tiếp" }).click();
    await expect(page.getByRole("group", { name: /^Sa bàn mê cung/ })).toBeVisible();
    await page.getByRole("button", { name: "Đầu hàng" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Đầu hàng" }).click();
    await expect(page.getByRole("radiogroup", { name: "Mê cung" })).toBeVisible();
    // Ván dở đã xóa: tải lại vẫn ở màn chọn.
    await page.reload();
    await playMode(page);
    await expect(page.getByRole("radiogroup", { name: "Mê cung" })).toBeVisible();
    expectClean(problems);
  });

  test("Tài khoản: tải ảnh đại diện từ máy, ảnh hiện ở thanh đầu trang", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/account");
    await page.getByRole("button", { name: "Đổi ảnh đại diện" }).click();
    // Ảnh PNG 40×20 dựng ngay trong test; trình duyệt cắt vuông, thu về 256px rồi mới gửi.
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAACgAAAAUCAIAAABwJOjsAAAAJ0lEQVR4nGPcoiHHMBCAaUBsHbV41OJRi0ctHrV41OJRi0ctHhAAAAEEASIER3dmAAAAAElFTkSuQmCC", "base64");
    await page.getByRole("dialog", { name: "Chọn ảnh đại diện" }).locator('input[type="file"]').setInputFiles({ name: "anh.png", mimeType: "image/png", buffer: png });
    await expect(page.getByRole("img", { name: "Ảnh đại diện" })).toHaveAttribute("src", /^data:image\/(webp|jpeg);base64,/);
    expectClean(problems);
  });

  test("Hợp Kích: ghép ba tướng bất kỳ, Đinh Bộ Lĩnh theo bộ lọc, chuỗi phản ứng và liên kết theo cặp", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/combos");
    const grid = page.getByRole("group", { name: "Chọn tướng phối hợp" });
    // Bấm ô tướng mở lưới chọn: bảng trượt trên điện thoại, bảng lớn ở màn rộng (Shan 24/12/2026). Bảng lớn ở lại và nhảy sang ô
    // trống kế tiếp tới khi đủ ba người.
    const openSlot = async (slot: number) => {
      if (isPhone() || slot === 1) await page.getByRole("button", { name: `Ô tướng ${slot}`, exact: true }).click();
      else await expect(page.getByRole("dialog", { name: `Chọn tướng ${slot}` })).toBeVisible();
    };
    // Lưới luôn có đủ mọi tướng (nhiều trang): tìm theo tên rồi chọn.
    const choose = async (name: string) => {
      await grid.getByRole("searchbox").fill(name);
      await grid.getByRole("button").filter({ hasText: name }).first().click();
    };
    // Hệ và nghề là hai ô thả ngay cạnh ô tìm, mọi cỡ màn (23/12/2026).
    const filterBy = async (element: string) => {
      await grid.getByRole("button", { name: /^Lọc theo hệ/ }).click();
      await page.getByRole("option", { name: element }).click();
    };
    await openSlot(1);
    await choose("Hà Vân");
    await expect(page.getByRole("button", { name: "Ô tướng 1: Hà Vân" })).toBeVisible();
    // Đinh Bộ Lĩnh khớp mọi bộ lọc; bấm ông khi đang lọc hệ Hỏa thì ông mang hệ Hỏa.
    await openSlot(2);
    await filterBy("Hỏa");
    await choose("Đinh Bộ Lĩnh");
    await expect(page.getByRole("button", { name: /^Hệ của Đinh Bộ Lĩnh/ })).toContainText("Hỏa");
    await openSlot(3);
    await filterBy("Mọi hệ");
    await choose("Mai Thanh");
    await expect(page.getByRole("table", { name: /Số liên kết theo người phát tín hiệu/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Chuỗi phản ứng" })).toBeVisible();
    // Màn rộng: chuỗi và cặp là hai thẻ chia trang.
    if (!isPhone()) await page.getByRole("tab", { name: /^Theo cặp/ }).click();
    await expect(isPhone() ? page.locator("summary").filter({ hasText: "liên kết" }).first() : page.getByRole("list", { name: "Danh sách liên kết" })).toBeVisible();
    expectClean(problems);
  });

  test("Quần Hùng: Phá Doanh, Thư Hùng, Công trạng cùng một hàng thẻ, đối thủ chỉ tên và đội hình, 1vs1 chọn nghề hệ bằng ô thả", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/arena");
    await playMode(page);
    // Hai cách đấu là thẻ ngang hàng Công trạng, Hướng dẫn; không còn thẻ Chơi (Shan 21/11/2026).
    await expect(page.getByRole("tablist", { name: "Màn chế độ" }).getByRole("tab")).toHaveText(modeTabs("Phá Doanh", "Thư Hùng", "Công trạng"));
    if (isPhone()) {
      // Điện thoại (16/12/2026): dải đội trên danh sách đối thủ, bấm mở màn chọn đội toàn phần.
      await page.getByTestId("phone-team-strip").click();
      await page.getByRole("button", { name: "Bỏ Hà Vân khỏi đội ra trận" }).click();
      await expect(page.getByRole("button", { name: "Xong" })).toBeDisabled();
      await page.getByRole("button", { name: "Cấp cao nhất" }).click();
      await page.getByRole("button", { name: "Xong" }).click();
    } else {
      await expect(page.getByRole("heading", { name: "Đội ra trận" })).toBeVisible();
      // Ô đội ra trận là thẻ tranh, bấm mở bảng chọn lớn; bấm tướng đang trong đội thì rút ra (24/12/2026).
      await page.getByRole("button", { name: "Đổi Hà Vân" }).click();
      const picker = page.getByRole("dialog", { name: /Chọn tướng ra trận/ });
      await picker.getByRole("button").filter({ hasText: "Hà Vân" }).first().click();
      await expect(picker).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("button", { name: "Đánh" }).first()).toBeDisabled();
      await page.getByRole("button", { name: "Theo Doanh Trại", exact: true }).click();
    }
    await expect(page.getByRole("button", { name: "Đánh" }).first()).toBeEnabled();
    await page.getByRole("tab", { name: "Công trạng" }).click();
    // Hai cột như Trận Đồ (Shan 14/12/2026): bậc bên trái đổi Phá Doanh/Thư Hùng, bảng mùa bên phải theo cách đấu.
    await expect(page.getByRole("heading", { name: "Công trạng mùa Phá Doanh" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Bậc hạng Quần Hùng" })).toBeVisible();
    const arenaTiers = await tierSheet(page, "Bậc hạng Quần Hùng");
    await arenaTiers.getByRole("button", { name: "Nhận thưởng bậc Đồng" }).click();
    await expect(page.getByText(/Đã nhận 50 vàng thưởng bậc Đồng và .* Lương phẩm hệ .* \(đã vào kho đồ\)\./)).toBeVisible();
    // Nhận một lần rồi nút khóa; bậc chưa đạt cũng khóa.
    await expect(arenaTiers.getByRole("button", { name: "Bậc Đồng: đã nhận thưởng" })).toBeDisabled();
    await expect(arenaTiers.getByRole("button", { name: "Bậc Bạc: chưa đạt mốc" })).toBeDisabled();
    if (isPhone()) await page.keyboard.press("Escape");
    // Thư Hùng: một dải chung 1vs1 và 3vs3, nhận Đồng rồi khóa.
    await page.getByRole("tablist", { name: "Cách đấu" }).getByRole("tab", { name: "Thư Hùng" }).click();
    await expect(page.getByRole("heading", { name: "Công trạng mùa Thư Hùng" })).toBeVisible();
    const pvpTiers = await tierSheet(page, "Bậc hạng Thư Hùng");
    await pvpTiers.getByRole("button", { name: "Nhận thưởng bậc Đồng" }).click();
    await expect(pvpTiers.getByRole("button", { name: "Bậc Đồng: đã nhận thưởng" })).toBeDisabled();
    if (isPhone()) await page.keyboard.press("Escape");
    await page.getByRole("tablist", { name: "Màn chế độ" }).getByRole("tab", { name: "Thư Hùng" }).click();
    // Hệ và nghề là ô thả xuống ở mọi cỡ màn (Shan 24/12/2026); điện thoại để trong bảng trượt của hàng 1vs1.
    if (isPhone()) await page.getByRole("button", { name: /^1vs1/ }).click();
    await page.getByRole("button", { name: /^Hệ của Đinh Bộ Lĩnh/ }).click();
    await page.getByRole("option", { name: "Lôi" }).click();
    await expect(page.getByRole("button", { name: "Hệ của Đinh Bộ Lĩnh: Lôi" })).toBeVisible();
    expectClean(problems);
  });

  test("Trận Đồ: mặc định Bày trận, Chiến tích gộp bảng, thưởng và bộ sưu tập", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/formation");
    await playMode(page);
    // Thẻ đổi tên theo việc và có icon (Shan 13/12/2026): Bày trận (chơi thường), Tranh kỳ (xếp hạng).
    const tabs = page.getByRole("tablist", { name: "Màn chế độ" }).getByRole("tab");
    await expect(tabs).toHaveText(modeTabs("Bày trận", "Tranh kỳ", "Chiến tích"));
    await expect(page.getByRole("tab", { name: "Bày trận" })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("tab", { name: "Tranh kỳ" }).click();
    await expect(page.getByRole("button", { name: "Chơi", exact: true }).first()).toBeVisible();
    await page.getByRole("tab", { name: /Chiến tích/ }).click();
    await expect(page.getByText(/Bộ sưu tập địa danh/)).toBeVisible();
    await expect((await tierSheet(page, "Bậc Trận Đồ")).getByRole("button", { name: "Bậc Đồng: chưa đạt mốc" })).toHaveText("Còn 1 ván");
    if (isPhone()) await page.keyboard.press("Escape");
    // Bảng luôn đủ 10 hạng (ô trống khi chưa có người, điện thoại ẩn ô trống); thưởng cuối kỳ nằm cùng hàng hạng và điểm.
    if (!isPhone()) await expect(page.getByRole("list", { name: /^Hạng 4 tới/ }).first()).toBeVisible();
    expectClean(problems);
  });

  test("Tháp Thí Luyện: mở tầng 1 và thấy nút Khiêu chiến", async ({ page }) => {
    const problems = watchProblems(page);
    await page.goto("/game/trial");
    await playMode(page);
    // Điện thoại kiểu app (Shan 15/12/2026): màn tháp vừa một màn hình, Quét tháp dính đáy; Xem tầng mở bảng trượt
    // chi tiết, Chọn đội sang màn đội toàn phần có nút quay về thân tháp.
    if (isPhone()) {
      await expect(page.getByRole("button", { name: "Quét tháp" })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(1);
      await page.getByRole("button", { name: "Xem tầng" }).click();
      await page.getByRole("dialog").getByRole("button", { name: /Chọn đội/ }).click();
      await expect(page.getByRole("button", { name: "Về thân tháp" })).toBeVisible();
    }
    await expect(page.getByRole("button", { name: "Khiêu chiến" })).toBeVisible();
    if (isPhone()) {
      await page.getByRole("button", { name: "Về thân tháp" }).click();
      await expect(page.getByRole("button", { name: "Xem tầng" })).toBeVisible();
    }
    expectClean(problems);
  });
});

/** Dải bậc thưởng ở Quần Hùng, Trận Đồ: máy tính hiện thẳng; điện thoại là nút mở bảng trượt đủ các bậc (Shan 16/12/2026). */
async function tierSheet(page: Page, name: string) {
  const region = page.getByRole("region", { name });
  if (!isPhone()) return region;
  await region.getByRole("button", { name: new RegExp(`^${name}: xem cả`) }).click();
  return page.getByRole("dialog", { name });
}

/** Dải bậc thưởng ở chế độ xếp hạng tuần: máy tính nằm trong thẻ Công trạng; điện thoại là thẻ Phân bậc riêng (Shan 23/12/2026). */
async function tierLadder(page: Page, name: string) {
  if (isPhone()) await page.getByRole("tab", { name: "Phân bậc" }).click();
  return page.getByRole("region", { name });
}
