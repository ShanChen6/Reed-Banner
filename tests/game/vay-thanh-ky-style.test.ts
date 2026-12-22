// Tính cách sứ quân ở Vây Thành Kỳ: nghiêng cách chọn nước giữa các nước mạng thấy hợp trình, và nhịp nghĩ.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { WARLORD_ENCOUNTERS } from "@/core";
import { botCharacter } from "@/core/ai/personality";
import { parsePoint, replay } from "@/core/co-vay";
import { chooseMove, type Analysis } from "@/app/game/vay-thanh-ky/katago/player";
import { rivalStyle, styleBias, thinkMs } from "@/app/game/vay-thanh-ky/rivalStyle";

const at = (name: string) => parsePoint(name, 9);
/** Trắng tới lượt; đen E5 còn một khí ở E4. */
const pos = replay(9, "full", ["E5", "E6", "A1", "D5", "A2", "F5", "A3"].map(at))!;
const flat = new Float32Array(81);

describe("Vây Thành Kỳ: tính cách sứ quân", () => {
  it("cả 12 sứ quân đều có tính cách riêng, id lạ thì tùy cơ", () => {
    for (const w of WARLORD_ENCOUNTERS) assert.equal(rivalStyle(w.foes[0]!.id).personality, botCharacter(w.foes[0]!.id)!.personality);
    assert.equal(rivalStyle(undefined).personality, "tuyCo");
  });

  it("mãnh công ưa bắt quân, tích lực ưa chỗ trống, thủ thành tránh đất địch", () => {
    assert.ok(styleBias("manhCong", pos, at("E4"), flat, 0) > styleBias("manhCong", pos, at("J9"), flat, 0));
    assert.ok(styleBias("tichLuc", pos, at("H2"), flat, 0) > styleBias("tichLuc", pos, at("E4"), flat, 0));
    const foeLand = new Float32Array(81).fill(-0.8);
    assert.ok(styleBias("thuThanh", pos, at("H2"), foeLand, 0) < 1);
    assert.ok(styleBias("muuPha", pos, at("H2"), foeLand, 0) > 1);
  });

  it("tùy cơ: dẫn điểm thì thủ, thua điểm thì liều", () => {
    const own = new Float32Array(81).fill(0.5);
    assert.equal(styleBias("tuyCo", pos, at("H2"), own, 20), styleBias("thuThanh", pos, at("H2"), own, 0));
    assert.equal(styleBias("tuyCo", pos, at("H2"), own, -20), styleBias("lieuLinh", pos, at("H2"), own, 0));
  });

  it("tính cách không lôi ra nước mạng đã loại", () => {
    const probs = new Float64Array(82);
    probs[at("H2")] = 0.97;
    probs[at("E4")] = 0.03;
    const analysis: Analysis = { position: pos, probs, winrate: 0.5, score: 0, ownership: flat };
    for (let i = 0; i < 20; i++) assert.equal(chooseMove(analysis, 1, () => i / 20, (p) => (p === at("E4") ? 100 : 1)), at("H2"));
  });

  it("nước ép buộc đáp nhanh, thế mở nghĩ lâu hơn, không quá 3,2 giây", () => {
    const style = rivalStyle("tranLam");
    assert.ok(thinkMs(style, 20, 0.95, 0.5) < 1300);
    assert.ok(thinkMs(style, 20, 0.1, 0.5) > 2000);
    assert.ok(thinkMs(style, 20, 0, 1) <= 3200);
  });
});
