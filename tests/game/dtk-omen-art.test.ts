import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { OMENS } from "../../src/core/dien-trang-ky";

test("Điền Trang Ký: mỗi quẻ có tranh thẻ, kèm mặt sau", () => {
  assert.equal(OMENS.length, 18);
  for (const o of OMENS) assert.ok(existsSync(`public/art/dien-trang-ky/omens/${o.id}.webp`), o.id);
  assert.ok(existsSync("public/art/dien-trang-ky/omens/mat-sau.webp"));
});
