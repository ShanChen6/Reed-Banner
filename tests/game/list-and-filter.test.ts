// Bộ lọc tướng chung, trí nhớ hình dạng danh sách cho khung chờ, nhận ra tường lửa chặn, cỡ tranh phong thái.
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { describe, it } from "node:test";
import { filterHeroes } from "../../src/app/game/arena/heroFilter";
import { FIGURES } from "../../src/app/game/art/figures";
import { isChallenge } from "../../src/app/game/ConnectionGuard";
import { parseShape, skeletonCount } from "../../src/lib/listMemory";

const LEADER = { name: "Đinh Bộ Lĩnh", element: "hoa", profession: "tuongSi", anyBuild: true } as const;
const OTHERS = [
  { name: "Vũ Lôi", element: "loi", profession: "phapSu" },
  { name: "Hà Vân", element: "hoa", profession: "phapSu" },
] as const;

describe("bộ lọc tướng", () => {
  it("tìm tên không cần dấu, lọc hệ và nghề cùng lúc", () => {
    assert.deepEqual(filterHeroes(OTHERS, "vu loi", "all", "all").map((h) => h.name), ["Vũ Lôi"]);
    assert.deepEqual(filterHeroes(OTHERS, "", "hoa", "phapSu").map((h) => h.name), ["Hà Vân"]);
    assert.equal(filterHeroes(OTHERS, "", "kim", "all").length, 0);
  });

  it("Đinh Bộ Lĩnh hiện ở mọi hệ, nghề và mang đúng hệ, nghề đang lọc; bỏ lọc thì giữ bộ đang dùng", () => {
    const [found] = filterHeroes([LEADER, ...OTHERS], "", "loi", "phapSu");
    assert.deepEqual(found, { ...LEADER, element: "loi", profession: "phapSu" });
    assert.equal(filterHeroes([LEADER], "", "all", "phapSu")[0]?.element, "hoa");
    assert.equal(filterHeroes([LEADER], "", "all", "all")[0], LEADER);
    assert.equal(filterHeroes([LEADER], "hà vân", "all", "all").length, 0);
  });
});

describe("khung chờ theo danh sách lần trước", () => {
  const shape = { cols: 5, shown: 20, total: 77, height: 180, view: "1440x900" };
  it("cùng cỡ cửa sổ thì đúng số thẻ, khác cỡ thì theo tổng số, chưa nhớ thì số mặc định", () => {
    assert.equal(skeletonCount(shape, "1440x900", 8), 20);
    assert.equal(skeletonCount(shape, "390x844", 8), 24);
    assert.equal(skeletonCount({ ...shape, total: 5 }, "390x844", 8), 5);
    assert.equal(skeletonCount(null, "390x844", 8), 8);
  });
  it("dữ liệu hỏng thì coi như chưa nhớ", () => {
    assert.deepEqual(parseShape(JSON.stringify(shape)), shape);
    for (const raw of [null, "", "{", "{}", JSON.stringify({ ...shape, cols: 0 }), JSON.stringify({ ...shape, shown: "9" })]) assert.equal(parseShape(raw), null);
  });
});

describe("mất tín hiệu", () => {
  it("chỉ coi là tường lửa chặn khi có đúng header của Vercel", () => {
    assert.equal(isChallenge(429, new Headers({ "x-vercel-mitigated": "challenge" })), true);
    assert.equal(isChallenge(429, new Headers()), false);
    assert.equal(isChallenge(500, new Headers({ "x-vercel-mitigated": "challenge" })), false);
  });
});

describe("tranh phong thái", () => {
  it("nhân vật nào có tranh cũng có cỡ riêng, để đứng cạnh nhau trông to bằng nhau", () => {
    const root = "public/art/characters";
    const drawn = readdirSync(root).filter((id) => existsSync(`${root}/${id}/style.webp`));
    assert.deepEqual(drawn.filter((id) => !FIGURES[id]), []);
    assert.deepEqual(Object.keys(FIGURES).filter((id) => !drawn.includes(id)), []);
  });
});
