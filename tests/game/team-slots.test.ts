import assert from "node:assert/strict";
import { test } from "node:test";
import { pickHero } from "../../src/app/game/arena/teamSlots";

test("bảng chọn của ô đội hình: thêm, thay, rút, đủ đội thì giữ nguyên", () => {
  assert.deepEqual(pickHero([], 0, "a", 2), ["a"]);
  assert.deepEqual(pickHero(["a"], 1, "b", 2), ["a", "b"]);
  // Mở từ ô trống xa hơn vẫn thêm vào cuối, không để lỗ giữa đội.
  assert.deepEqual(pickHero(["a"], 5, "b", 8), ["a", "b"]);
  assert.deepEqual(pickHero(["a", "b"], 0, "c", 2), ["c", "b"]);
  assert.deepEqual(pickHero(["a", "b"], 0, "b", 2), ["a"]);
  assert.deepEqual(pickHero(["a", "b"], 2, "c", 2), ["a", "b"]);
});
