import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";
import { WARLORD_ENCOUNTERS } from "../../src/core";
import { portraitUrl } from "../../src/app/game/art/portrait-data";

describe("Chân dung tùy tướng của mười hai sứ quân", () => {
  it("mọi người ra trận trong một cuộc gặp sứ quân đều có tranh (Phong Châu từng thiếu)", () => {
    for (const w of WARLORD_ENCOUNTERS)
      for (const foe of w.foes) {
        const url = portraitUrl(foe.id);
        assert.ok(url, `${w.place}: ${foe.name} (${foe.id}) chưa có tranh`);
        assert.ok(existsSync(`public${url.split("?")[0]}`), `${foe.name}: thiếu tệp ${url}`);
      }
  });
});
