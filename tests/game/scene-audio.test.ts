import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AMBIENCE_IDS, MUSIC_IDS } from "../../src/app/game/audio/cues";
import { MUSIC_ROTATION, ROTATION, SELF, soundOfScene } from "../../src/app/game/audio/sceneMusic";
import { SCENES } from "../../src/app/game/scene";

describe("âm thanh theo phân cảnh", () => {
  it("vòng xoay chỉ dùng mã nhạc đã có, ưu tiên tiếng sáo: bắt đầu bằng home và home xen giữa mọi bài", () => {
    for (const id of MUSIC_ROTATION) assert.ok((MUSIC_IDS as readonly string[]).includes(id), id);
    assert.equal(MUSIC_ROTATION[0], "home");
    MUSIC_ROTATION.forEach((id, i) => assert.equal(id === "home", i % 2 === 0, `vị trí ${i}`));
    for (const loud of ["arena", "survival", "tower_destiny", "tam_quan_ky", "vay_thanh_ky", "dien_trang_ky", "trade"]) assert.ok(!(MUSIC_ROTATION as readonly string[]).includes(loud), `${loud} chỉ phát khi đang chơi`);
    for (const scene of SCENES) {
      const a = soundOfScene(scene).ambience;
      if (a !== null) assert.ok((AMBIENCE_IDS as readonly string[]).includes(a), `${scene}: ${a}`);
    }
  });

  it("phân cảnh tự lo nhạc: Trận Đồ, trận đánh, Sử Lộ, Do Thám, Khai Lộ", () => {
    for (const s of ["FORMATION", "PLAYING", "PRACTICE", "SU_LO", "DO_THAM", "KHAI_LO"] as const) assert.equal(soundOfScene(s).music, SELF);
  });

  it("mọi phân cảnh khác dùng chung vòng xoay; bản đồ chiến dịch thêm âm thanh nền", () => {
    for (const s of ["MENU", "SHOP", "PROFILE", "LOGIN", "QUESTS", "DAILY", "TRADE", "TAM_QUAN_KY", "ARENA", "TRIAL"] as const)
      assert.deepEqual(soundOfScene(s), { music: ROTATION, ambience: null });
    assert.deepEqual(soundOfScene("CAMPAIGN"), { music: ROTATION, ambience: "atlas" });
  });
});
