import assert from "node:assert/strict";
import test from "node:test";

import { rentPrompt } from "../../src/app/game/dien-trang-ky/text";
import { newDtk, type DtkState } from "../../src/core/dien-trang-ky";

const table = (cash: number): DtkState => {
  const s = structuredClone(newDtk({ seats: [{ name: "Bạn", element: "hoa", bot: null }, { name: "Trần Lãm", element: "thuy", bot: "tranLam" }], seed: 1 }));
  s.players[0]!.cash = cash;
  return s;
};
const rent = (amount: number, buyout: number | null, tile = 1) => ({ k: "rent", tile, owner: 1, amount, buyout }) as const;

test("hộp dừng ở đất người khác: đủ tiền, thiếu tiền và ô không mua lại được dùng chung một lời", () => {
  assert.equal(rentPrompt(table(500), rent(54, 240)), "Đất của Trần Lãm. Nộp tô hay mua lại?");
  assert.equal(rentPrompt(table(100), rent(54, 240)), "Đất của Trần Lãm. Mua lại còn thiếu 140 quan.");
  assert.equal(rentPrompt(table(500), rent(50, null, 5)), "Đất của Trần Lãm. Danh thắng không mua lại được.");
  assert.equal(rentPrompt(table(500), rent(90, null)), "Đất của Trần Lãm. Trang ấp không mua lại được.");
  assert.match(rentPrompt(table(500), rent(0, 240)), /đang sửa, chưa thu tô\. Mua lại không\?$/);
});

test("không đủ nộp tô: báo phải bán đất, hoặc nộp là phá sản", () => {
  assert.match(rentPrompt(table(10), rent(54, 240)), /nộp tô là phá sản\.$/);
  const s = table(10);
  s.plots[3] = { owner: 0, level: 4 };
  assert.match(rentPrompt(s, rent(54, 240)), /phải bán bớt đất\.$/);
});
