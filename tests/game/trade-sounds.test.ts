import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { actionCue, encounterCue } from "../../src/app/game/trade/sounds";

describe("Hành Thương Ký: tiếng mua bán và đi đường", () => {
  it("mua, bán, lên đường mỗi việc một tiếng; lệnh khác im", () => {
    assert.equal(actionCue("buy"), "trade.buy");
    assert.equal(actionCue("sell"), "trade.sell");
    assert.equal(actionCue("depart"), "trade.travel");
    assert.equal(actionCue("swap"), null);
  });

  it("gặp nạn: chỉ nộp mãi lộ có tiếng riêng", () => {
    assert.equal(encounterCue("toll"), "trade.toll");
    assert.equal(encounterCue("won"), null);
    assert.equal(encounterCue("lost"), null);
  });
});
