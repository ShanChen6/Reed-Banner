// Tam Quân Kỳ đấu người 1vs1: hai tài khoản trên hai trình duyệt, một người mở phòng, người kia vào bằng mã, mỗi bên đi một nước
// và thấy nước của bên kia (server làm trọng tài, src/server/tamQuanKy.ts). Quân bốc ngẫu nhiên khi đủ hai người.
import { expect, test, type Page } from "@playwright/test";
import { FILES, RANKS, fileOf, legalMoves, newGame, play, rankOf } from "../src/core/tam-quan-ky/logic";
import { isPhone, playMode, registerAccount, watchProblems, expectClean } from "./helpers";

/** Bấm vào giao điểm của ô `s` trên sa bàn (lề một đơn vị quanh bàn, xoay nửa vòng khi cầm Xanh). */
async function clickSquare(page: Page, s: number, flipped: boolean) {
  const box = await page.locator('[aria-label^="Sa bàn Tam Quân Kỳ"] svg').boundingBox();
  if (!box) throw new Error("Không thấy sa bàn");
  const col = flipped ? FILES - fileOf(s) : fileOf(s) + 1;
  const row = flipped ? rankOf(s) + 1 : RANKS - rankOf(s);
  await page.mouse.click(box.x + (col / (FILES + 1)) * box.width, box.y + (row / (RANKS + 1)) * box.height);
}

async function openOnline(page: Page) {
  await page.goto("/game/three-armies");
  await playMode(page);
  await page.getByRole("tab", { name: "Luận kỳ" }).click();
}

test("Tam Quân Kỳ: hai tài khoản đấu online bằng mã phòng", async ({ browser }) => {
  test.skip(isPhone(), "Luồng mở phòng trên điện thoại giống máy tính, chỉ khác bảng trượt; kiểm một lần trên máy tính.");
  test.setTimeout(120_000);
  const host = await (await browser.newContext()).newPage();
  const guest = await (await browser.newContext()).newPage();
  const problems = [...watchProblems(host), ...watchProblems(guest)];
  await registerAccount(host);
  await registerAccount(guest);

  await openOnline(host);
  await host.getByRole("button", { name: "Khóa, vào bằng mã" }).click();
  await host.getByRole("button", { name: "Mở phòng khóa" }).click();
  const codeText = host.getByTestId("tqk-room-code");
  await expect(codeText).toHaveText(/^[A-Z2-9]{6}$/);
  const code = (await codeText.textContent())!.trim();

  await openOnline(guest);
  await guest.getByLabel("Mã phòng của bạn bè").fill(code);
  await guest.getByRole("button", { name: "Vào phòng", exact: true }).click();
  const board = (page: Page) => page.locator('[aria-label^="Sa bàn Tam Quân Kỳ"] svg');
  await expect(board(guest)).toBeVisible();
  await expect(board(host)).toBeVisible({ timeout: 10_000 });

  // Quân Đỏ đi trước, ai cầm Đỏ là bốc ngẫu nhiên: mỗi người thấy quân mình ở dưới.
  const hostIsRed = (await board(host).getAttribute("data-bottom")) === "red";
  await expect(board(guest)).toHaveAttribute("data-bottom", hostIsRed ? "blue" : "red");
  const [red, blue] = hostIsRed ? [host, guest] : [guest, host];

  // Đỏ đi nước hợp lệ đầu tiên; Xanh thấy nước đó trong nhật ký rồi đi lại.
  const start = newGame();
  const first = legalMoves(start).find((m) => m.unit === "stack" && m.kind === "move")!;
  await expect(red.getByText("tới lượt")).toBeVisible();
  await clickSquare(red, first.from, false);
  await clickSquare(red, first.to, false);
  await expect(red.getByText("Nhật ký trận").locator("..").locator("li")).toHaveCount(1);
  await expect(blue.getByText("Nhật ký trận").locator("..").locator("li")).toHaveCount(1, { timeout: 10_000 });

  const reply = legalMoves(play(start, first)).find((m) => m.unit === "stack" && m.kind === "move")!;
  await clickSquare(blue, reply.from, true);
  await clickSquare(blue, reply.to, true);
  await expect(red.getByText("Nhật ký trận").locator("..").locator("li")).toHaveCount(2, { timeout: 10_000 });

  // Xanh đầu hàng: Đỏ thấy mình thắng.
  await blue.getByRole("button", { name: "Đầu hàng" }).click();
  await blue.getByRole("dialog").getByRole("button", { name: /Đầu hàng/ }).click();
  await expect(red.getByRole("dialog").getByText("Thắng trận!")).toBeVisible({ timeout: 10_000 });
  expectClean(problems);
});

test("Tam Quân Kỳ: phòng công khai hiện trong danh sách, hủy phòng là về sảnh", async ({ browser }) => {
  test.skip(isPhone(), "Danh sách phòng trên điện thoại nằm trong bảng trượt, cùng thành phần; kiểm một lần trên máy tính.");
  test.setTimeout(90_000);
  const host = await (await browser.newContext()).newPage();
  const guest = await (await browser.newContext()).newPage();
  const problems = [...watchProblems(host), ...watchProblems(guest)];
  const hostName = await registerAccount(host);
  await registerAccount(guest);

  // Hủy phòng rồi tải lại trang: vẫn ở sảnh, không kẹt màn chờ (Shan 23/12/2026).
  await openOnline(host);
  await host.getByRole("button", { name: "Mở phòng công khai" }).click();
  await host.getByRole("button", { name: "Hủy phòng" }).click();
  await expect(host.getByRole("button", { name: "Tìm trận" })).toBeVisible();
  await openOnline(host);
  await expect(host.getByRole("button", { name: "Tìm trận" })).toBeVisible();

  await host.getByRole("button", { name: "Mở phòng công khai" }).click();
  await expect(host.getByTestId("tqk-room-code")).toBeVisible();
  await openOnline(guest);
  await guest.getByRole("button", { name: `Vào phòng của ${hostName}` }).click();
  await expect(guest.locator('[aria-label^="Sa bàn Tam Quân Kỳ"] svg')).toBeVisible();
  await expect(host.locator('[aria-label^="Sa bàn Tam Quân Kỳ"] svg')).toBeVisible({ timeout: 10_000 });
  expectClean(problems);
});
