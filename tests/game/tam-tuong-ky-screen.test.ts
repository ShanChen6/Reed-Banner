// LT-03: logic và dựng màn Tầm Tướng Ký (docs/05-ui-ux/screens/tam-tuong-ky.md).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { HINT_GROUP_NAMES, SLICE_PACK, buildCatalog, catalogForPack, combineNormal, initialDiscovery, makeableRecipes, type DiscoveryState } from "../../src/core/tam-tuong-ky";
import {
  EMPTY_SLOTS,
  clearSlot,
  foldVi,
  hintText,
  LEDGER_GROUPS,
  altarResult,
  defaultLedgerGroup,
  ledger,
  ledgerGroup,
  ledgerGroups,
  ledgerSections,
  libraryGroups,
  libraryNodes,
  noticeFor,
  pickInto,
  padPage,
  pairMemory,
  pickerGrid,
  putInto,
  recipeBook,
  swapSlots,
} from "../../src/app/game/tam-tuong-ky/altar";
import TamTuongKyScreen from "../../src/app/game/tam-tuong-ky/TamTuongKyScreen";
import { markGuideSeen } from "../../src/app/game/ModeGuide";

// Test dựng thẻ Chơi: coi như đã qua màn Hướng dẫn mở đầu (vào chế độ gặp Hướng dẫn trước từ 19/11/2026).
markGuideSeen("TAM_TUONG_KY");
import { SCENE_SLUG, SCENE_TITLE, sceneOfSlug } from "../../src/app/game/scene";
import { tamTuongKyEnabled, tamTuongKyFlagStatus, tamTuongKyRankedEnabled } from "../../src/server/featureFlags";
import { MemoryProfileStore } from "../../src/server/profiles";
import { getTamTuongKy, getTamTuongKyRanked } from "../../src/server/tamTuongKy";
import { MemorySeasonStore } from "../../src/server/seasons";
import { tutorialTip } from "../../src/app/game/tam-tuong-ky/altar";

const catalog = buildCatalog(SLICE_PACK);
const HERO_NAMES = ["Nguyễn Bặc", "Lê Hoàn", "Minh Nguyệt"];
/** Màn chơi chạy Gói 1 (ACTIVE_PACK): 12 tướng. */
const PACK_1_NAMES = [...HERO_NAMES, "Đinh Điền", "Lưu Cơ", "Trịnh Tú", "Đinh Liễn", "Phạm Bạch Hổ", "Đỗ Cảnh Thạc", "Trần Lãm", "Ngô Nhật Khánh", "Trần Vũ Phong"];

function discoverAll(): DiscoveryState {
  let s = initialDiscovery(catalog);
  for (let more = true; more; ) {
    more = false;
    for (const r of makeableRecipes(catalog, s)) {
      s = combineNormal(catalog, s, r.first, r.second).next;
      more = true;
    }
  }
  return s;
}

describe("Tầm Tướng Ký: nhắc cặp đã ghép", () => {
  const catalog = buildCatalog(SLICE_PACK);
  const start = initialDiscovery(catalog);
  const recipe = makeableRecipes(catalog, start)[0]!;

  it("chưa ghép thì không nhắc, ghép ra rồi thì nêu tên thành phẩm", () => {
    assert.equal(pairMemory(catalog, start, [], [recipe.first, recipe.second]), null);
    const done = { ...start, discoveredRecipeIds: [recipe.id] };
    assert.deepEqual(pairMemory(catalog, done, [], [recipe.first, recipe.second]), { kind: "known", name: catalog.nodes.get(recipe.result)!.nameVi });
  });

  it("cặp không ra gì vẫn nhắc như trước; ô trống thì không", () => {
    assert.deepEqual(pairMemory(catalog, start, ["x>y"], ["x", "y"]), { kind: "failed" });
    assert.equal(pairMemory(catalog, start, ["x>y"], ["x", null]), null);
  });
});

describe("Đài Hợp Nguyên: chọn ô", () => {
  it("bấm lần lượt điền ô trước rồi ô sau; đủ hai ô thì thay ô sau", () => {
    let s = pickInto(EMPTY_SLOTS, "elt.moc");
    assert.deepEqual(s, ["elt.moc", null]);
    s = pickInto(s, "elt.thuy");
    assert.deepEqual(s, ["elt.moc", "elt.thuy"]);
    assert.deepEqual(pickInto(s, "elt.kim"), ["elt.moc", "elt.kim"]);
  });

  it("chọn từ hộp thoại của một ô: đặt đúng ô đó, ô kia giữ nguyên", () => {
    assert.deepEqual(putInto(EMPTY_SLOTS, 1, "elt.thuy"), [null, "elt.thuy"]);
    assert.deepEqual(putInto(["elt.moc", "elt.thuy"], 0, "elt.kim"), ["elt.kim", "elt.thuy"]);
  });

  it("hộp thoại chọn nguyên liệu co lưới theo khung nhìn, trang thiếu lấp ô trống", () => {
    assert.deepEqual(pickerGrid(1920, 860), { cols: 6, rows: 5 });
    assert.deepEqual(pickerGrid(1366, 640), { cols: 6, rows: 3 });
    assert.deepEqual(pickerGrid(390, 760), { cols: 4, rows: 5 });
    assert.deepEqual(pickerGrid(740, 360), { cols: 6, rows: 2 });
    for (const [w, h] of [[1920, 860], [1366, 640], [390, 667], [1024, 700]] as const) {
      const { rows } = pickerGrid(w, h);
      assert.ok(292 + rows * 90 - 6 <= h, `${w}×${h}`);
    }
    assert.deepEqual(padPage(["a", "b"], 4), ["a", "b", null, null]);
    assert.deepEqual(padPage(["a", "b"], 2), ["a", "b"]);
  });

  it("chọn cùng yếu tố hai lần (A+A)", () => {
    assert.deepEqual(pickInto(pickInto(EMPTY_SLOTS, "elt.moc"), "elt.moc"), ["elt.moc", "elt.moc"]);
  });

  it("bỏ một ô không ghép thêm; đổi chỗ đảo thứ tự", () => {
    assert.deepEqual(clearSlot(["elt.moc", "elt.thuy"], 0), [null, "elt.thuy"]);
    assert.deepEqual(pickInto([null, "elt.thuy"], "elt.kim"), ["elt.kim", "elt.thuy"]);
    assert.deepEqual(swapSlots(["elt.moc", "elt.thuy"]), ["elt.thuy", "elt.moc"]);
  });
});

describe("Vạn Vật Lục", () => {
  it("mới vào chỉ có 7 nguyên tố", () => {
    assert.deepEqual(libraryNodes(catalog, initialDiscovery(catalog), "", null).map((n) => n.id), SLICE_PACK.nodes.filter((n) => n.kind === "element").map((n) => n.id));
  });

  it("tìm không dấu: “thap dao”, “dai dao” ra đúng yếu tố; không liệt kê tướng", () => {
    const all = discoverAll();
    assert.deepEqual(libraryNodes(catalog, all, "thap dao", null).map((n) => n.nameVi), ["Thập đạo"]);
    assert.ok(libraryNodes(catalog, all, "binh khi", null).some((n) => n.nameVi === "Binh khí"));
    assert.equal(foldVi("Đường xa"), "duong xa");
    assert.equal(libraryNodes(catalog, all, "", null).some((n) => n.kind === "character"), false);
  });

  it("lọc nhóm giữ đúng nhóm và có tên tiếng Việt", () => {
    const all = discoverAll();
    const groups = libraryGroups(catalog, all);
    assert.ok(groups.some((g) => g.id === "quan-bi" && g.name === "Quân bị"));
    assert.ok(libraryNodes(catalog, all, "", "quan-bi").every((n) => n.hintGroup === "quan-bi"));
  });

  it("hàng tab theo thứ tự nhóm khai báo, không theo thứ tự node", () => {
    const ids = libraryGroups(catalog, discoverAll()).map((g) => g.id);
    const order = Object.keys(HINT_GROUP_NAMES);
    assert.deepEqual(ids, order.filter((id) => ids.includes(id)));
  });
});

describe("Thông báo và gợi ý", () => {
  it("mỗi kết quả có lời riêng", () => {
    const s = initialDiscovery(catalog);
    assert.match(noticeFor(catalog, combineNormal(catalog, s, "elt.moc", "elt.thuy")).text, /Khám phá mới: Lau sậy/);
    const known = combineNormal(catalog, s, "elt.moc", "elt.thuy").next;
    assert.match(noticeFor(catalog, combineNormal(catalog, known, "elt.moc", "elt.thuy")).text, /Đã biết/);
    assert.match(noticeFor(catalog, combineNormal(catalog, s, "elt.loi", "elt.loi")).text, /Chưa tìm được mối liên hệ/);
    assert.equal(noticeFor(catalog, combineNormal(catalog, s, "mat.reed", "elt.kim")).tone, "invalid");
  });

  it("ghép ra tướng thì báo tên tướng đó", () => {
    const all = discoverAll();
    const s: DiscoveryState = {
      ...all,
      discoveredNodeIds: all.discoveredNodeIds.filter((id) => id !== "hero.leHoan"),
      discoveredRecipeIds: all.discoveredRecipeIds.filter((id) => id !== "r.leHoan"),
    };
    const n = noticeFor(catalog, combineNormal(catalog, s, "role.quanSuLoi", "know.tenCircuits"));
    assert.equal(n.tone, "hero");
    assert.match(n.text, /Lê Hoàn/);
  });

  it("lời gợi ý không chứa tên tướng hay tên node chưa mở", () => {
    const text = hintText({ level: 2, hintGroup: "vat-lieu", ingredientId: "mat.cloth" }) + hintText({ level: 1, hintGroup: "ngoc" });
    for (const name of HERO_NAMES) assert.doesNotMatch(text, new RegExp(name));
  });
});

describe("Tướng Lục", () => {
  it("bóng mờ đủ số tướng, chưa tìm không có tên hay characterId", () => {
    const entries = ledger(catalog, initialDiscovery(catalog));
    assert.equal(entries.length, 3);
    for (const e of entries) {
      assert.equal(e.found, false);
      // Nhóm Tướng Lục (mục 7.2) lộ được vì nhóm nào cũng có từ 2 người; không có tên hay characterId.
      assert.deepEqual(Object.keys(e).sort(), ["found", "group", "nodeId", "pack", "tier"]);
    }
  });

  it("nhóm theo quan hệ: Cờ lau Hoa Lư 7, Thập nhị sứ quân 12, Kỳ nhân 2, tám nghề × 7", () => {
    const groups = ledgerGroups(ledger(catalogForPack("pack-1-2-3"), { discoveredNodeIds: [], discoveredRecipeIds: [] } as unknown as DiscoveryState));
    assert.deepEqual(
      groups.map((g) => [g.name, g.entries.length]),
      [["Cờ lau Hoa Lư", 7], ["Thập nhị sứ quân", 12], ["Kỳ nhân", 2], ...["Tướng sĩ", "Binh lính", "Y sư", "Mưu sĩ", "Quân sư", "Pháp sư", "Xạ thủ", "Sát thủ"].map((n) => [n, 7])],
    );
    assert.equal(LEDGER_GROUPS.length, 11);
    // Đinh Bộ Lĩnh (bậc đặc biệt) xếp vào Hoa Lư, không vào Kỳ nhân; sứ quân ở Gói 1 vẫn vào Thập nhị sứ quân.
    assert.deepEqual(["dinhBoLinh", "nguyenBac", "phamBachHo", "minhNguyet", "vuPhong", "docAnh"].map(ledgerGroup), ["hoaLu", "hoaLu", "suQuan", "kyNhan", "kyNhan", "nghe.satThu"]);
    assert.equal(defaultLedgerGroup(groups), "hoaLu");
    // Bộ lọc tầng trên luôn 4 mục dù có thêm nghề; tầng dưới là 8 nghề.
    const sections = ledgerSections(groups);
    assert.deepEqual(sections.map((x) => [x.name, x.total]), [["Hoa Lư", 7], ["Sứ quân", 12], ["Kỳ nhân", 2], ["Tướng thường", 56]]);
    assert.equal(sections[3]!.groups.length, 8);
  });

  it("nhóm mặc định là nhóm đầu tiên chưa tìm đủ", () => {
    const c = catalogForPack("pack-1-2-3");
    const hoaLu = c.pack.nodes.filter((n) => n.characterId && ledgerGroup(n.characterId) === "hoaLu").map((n) => n.id);
    const groups = ledgerGroups(ledger(c, { discoveredNodeIds: hoaLu, discoveredRecipeIds: [] } as unknown as DiscoveryState));
    assert.equal(groups[0]!.found, 7);
    assert.equal(defaultLedgerGroup(groups), "suQuan");
  });

  it("tìm thấy thì có nghề/hệ từ roster và vật biểu trưng", () => {
    const e = ledger(catalog, discoverAll()).find((x) => x.nodeId === "hero.nguyenBac");
    assert.ok(e && e.found);
    assert.deepEqual([e.info.profession, e.info.element, e.tier], ["tuongSi", "hoa", "lichSu"]);
    assert.deepEqual(e.symbols, ["Cờ lau"]);
  });
});

describe("Sổ công thức của yếu tố (thẻ dưới hai ô)", () => {
  it("chỉ hiện công thức đã tự ghép ra; còn công thức chưa tìm thì báo, không nói cặp nào", () => {
    const fresh = initialDiscovery(catalog);
    const before = recipeBook(catalog, fresh, "elt.moc");
    assert.deepEqual([before.madeFrom, before.usedIn], [[], []]);
    assert.equal(before.open, true);
    const all = discoverAll();
    const reed = catalog.pack.recipes.find((r) => r.result === "mat.reed")!;
    const book = recipeBook(catalog, all, "mat.reed");
    assert.deepEqual(book.madeFrom, [[reed.first, reed.second]]);
    const used = catalog.pack.recipes.filter((r) => all.discoveredRecipeIds.includes(r.id) && (r.first === "mat.reed" || r.second === "mat.reed"));
    assert.ok(used.length > 0);
    assert.deepEqual(book.usedIn, used.map((r) => ({ first: r.first, second: r.second, result: r.result })));
    assert.equal(book.open, false);
  });
});

describe("Thẻ kết quả hợp nguyên", () => {
  it("phân loại mới / đã biết / tướng / không ra gì; ghép không hợp lệ thì không hiện thẻ", () => {
    const from = ["elt.moc", "elt.thuy"] as const;
    assert.equal(altarResult({ status: "created", nodeId: "mat.reed" }, 1, from)?.kind, "new");
    assert.equal(altarResult({ status: "created", nodeId: "mat.reed", nodeAlreadyKnown: true }, 2, from)?.kind, "known");
    assert.equal(altarResult({ status: "alreadyKnown", nodeId: "mat.reed" }, 3, from)?.kind, "known");
    assert.deepEqual(altarResult({ status: "created", nodeId: "hero.nguyenBac", isCharacter: true }, 4, from, 120), { seq: 4, from, points: 120, kind: "hero", nodeId: "hero.nguyenBac" });
    assert.deepEqual(altarResult({ status: "noRecipe" }, 5, from), { seq: 5, from, kind: "miss" });
    assert.equal(altarResult({ status: "invalid", reason: "unknownInput" }, 6, from), null);
  });
});

describe("Màn chơi", () => {
  it("chưa có dữ liệu server thì hiện chờ, không vẽ sổ", () => {
    assert.match(renderToStaticMarkup(createElement(TamTuongKyScreen)), /Đang mở Tướng Lục/);
  });

  it("dựng lúc mới vào: có ba vùng, phiếu, nút mở lượt, không lộ tên tướng, không có chữ thưởng/chiêu mộ", async () => {
    const r = await getTamTuongKy({ profiles: new MemoryProfileStore(), now: Date.parse("2026-11-04T05:00:00Z"), enabled: true, isSignedIn: async () => true }, "acc-1");
    assert.ok(r.ok);
    const html = renderToStaticMarkup(createElement(TamTuongKyScreen, { initial: r.view }));
    assert.match(html, />Phiếu<\/div><div[^>]*>3\/20<\/div>/);
    assert.match(html, /Mở lượt mới, 1 phiếu/);
    assert.match(html, /Mẹo: chọn Mộc vào ô trước và Mộc vào ô sau/);
    for (const t of ["Vạn Vật Lục", "Đài Hợp Nguyên", "Tướng Lục", "Ô trước", "Ô sau", "aria-live"]) assert.match(html, new RegExp(t));
    assert.equal(tutorialTip(r.view.discovery) !== null, true);
    for (const name of PACK_1_NAMES) assert.doesNotMatch(html, new RegExp(name));
    assert.match(html, /Công thức biểu trưng của trò chơi, không phải diễn giải sử học/);
    for (const bad of ["Nhận tướng", "Chiêu mộ", "vàng"]) assert.doesNotMatch(html, new RegExp(bad));
    // Tướng Lục chia nhóm và phân trang (mục 7.2): 12 tướng Gói 1, nhóm đầu Cờ lau Hoa Lư có 6 người, vừa một trang.
    assert.match(html, /Tướng Lục – 0\/12/);
    assert.match(html, /Cờ lau Hoa Lư/);
    // Ô chân dung: chữ cho máy đọc màn hình, mỗi ô một lần.
    assert.equal((html.match(/>Tướng chưa tìm thấy</g) ?? []).length, 6);
  });

  it("có phân cảnh /game/tam-tuong-ky; cờ mặc định tắt, chỉ chuỗi true mới bật", () => {
    assert.equal(sceneOfSlug("tam-tuong-ky"), "TAM_TUONG_KY");
    assert.equal(SCENE_SLUG.TAM_TUONG_KY, "tam-tuong-ky");
    assert.equal(SCENE_TITLE.TAM_TUONG_KY, "Tầm Tướng Ký");
    assert.equal(tamTuongKyEnabled({}), false);
    assert.equal(tamTuongKyEnabled({ TAM_TUONG_KY_ENABLED: "1" }), false);
    assert.equal(tamTuongKyEnabled({ TAM_TUONG_KY_ENABLED: "true" }), true);
    // Giá trị dán vào bảng biến môi trường hay dính khoảng trắng, xuống dòng hoặc viết hoa.
    for (const v of ["TRUE", " true", "true\n", "True\r\n"]) assert.equal(tamTuongKyEnabled({ TAM_TUONG_KY_ENABLED: v }), true, JSON.stringify(v));
    for (const v of ["1", "yes", "", "tru e"]) assert.equal(tamTuongKyEnabled({ TAM_TUONG_KY_ENABLED: v }), false, JSON.stringify(v));
  });

  it("một biến duy nhất: Hạng và các gói đã duyệt đi cùng cờ chế độ; biến cũ không còn tác dụng", () => {
    assert.equal(tamTuongKyRankedEnabled({ TAM_TUONG_KY_RANKED_ENABLED: "true" }), false);
    assert.equal(tamTuongKyRankedEnabled({ TAM_TUONG_KY_ENABLED: "true\n" }), true);
    assert.deepEqual(tamTuongKyFlagStatus({ TAM_TUONG_KY_ENABLED: "true" }), { enabled: true, ranked: true, pack2: true, pack3: true, invalid: [], obsolete: [] });
    assert.deepEqual(tamTuongKyFlagStatus({ TAM_TUONG_KY_ENABLED: "1", TAM_TUONG_KY_PACK3_ENABLED: "true" }), { enabled: false, ranked: false, pack2: false, pack3: false, invalid: ["TAM_TUONG_KY_ENABLED"], obsolete: ["TAM_TUONG_KY_PACK3_ENABLED"] });
    assert.deepEqual(tamTuongKyFlagStatus({ TAM_TUONG_KY_RANKED_ENABLED: "true", TAM_TUONG_KY_PACK2_ENABLED: "true" }), { enabled: false, ranked: false, pack2: false, pack3: false, invalid: [], obsolete: ["TAM_TUONG_KY_RANKED_ENABLED", "TAM_TUONG_KY_PACK2_ENABLED"] });
  });

  it("chế độ Thường: yếu tố có dấu “còn công thức chưa tìm” trong nhãn đọc màn hình", async () => {
    const r = await getTamTuongKy({ profiles: new MemoryProfileStore(), now: Date.parse("2026-11-04T05:00:00Z"), enabled: true, isSignedIn: async () => true }, "acc-1");
    assert.ok(r.ok);
    const html = renderToStaticMarkup(createElement(TamTuongKyScreen, { initial: r.view }));
    assert.match(html, /aria-label="Lôi, còn công thức chưa tìm"/);
  });

  it("chế độ Hạng: tab Đoạt tướng, 7 lời dẫn, túi và cửa hàng; không lộ tên tướng, không có gợi ý", async () => {
    const r = await getTamTuongKyRanked(
      { profiles: new MemoryProfileStore(), now: Date.parse("2026-11-04T05:00:00Z"), enabled: true, rankedEnabled: true, seasons: new MemorySeasonStore(), isSignedIn: async () => true },
      "acc-1",
    );
    assert.ok(r.ok);
    const html = renderToStaticMarkup(createElement(TamTuongKyScreen, { ranked: true, initialRanked: r.view, initialMode: "ranked" }));
    assert.match(html, /Đoạt tướng/);
    assert.match(html, />Túi nguyên tố<\/div><div[^>]*>21<\/div>/);
    assert.doesNotMatch(html, /Mua 1 gói/, "mua gói chỉ ở Cửa Hàng");
    assert.equal((html.match(/Tướng chưa tìm thấy, /g) ?? []).length, 7);
    for (const name of PACK_1_NAMES) assert.doesNotMatch(html, new RegExp(name));
    assert.doesNotMatch(html, /Gợi ý nhóm|Gợi ý nguyên liệu/);
  });
});

describe("tab Tầm Tướng Ký trên trang Xếp hạng", () => {
  it("vẽ điểm và số nguyên tố đã tiêu; hạng của mình ngoài top hiện riêng", async () => {
    const { TtkBoard } = await import("../../src/app/game/leaderboard/boards");
    const html = renderToStaticMarkup(
      createElement(TtkBoard, { data: { week: "2026-11-02", top: [{ rank: 1, name: "Shan", mine: false, points: 500, unitsSpent: 90 }], mine: { rank: 7, points: 200, unitsSpent: 10 } } }),
    );
    // Hạng 1 đứng trên bục, kèm số nguyên tố đã tiêu; thanh "Bạn" dính đáy ghi hạng và điểm của mình.
    assert.match(html, /aria-label="Ba hạng đầu"/);
    assert.match(html, />500 điểm</);
    assert.match(html, /tiêu 90 nguyên tố/);
    assert.match(html, /Đứng thứ 7/);
    assert.match(html, />200 điểm</);
    assert.match(html, /tuần bắt đầu 2026-11-02/);
    assert.match(renderToStaticMarkup(createElement(TtkBoard, { data: { week: "2026-11-02", top: [], mine: null } })), /chưa ai ghép ra tướng đề cử/);
  });
});

describe("Tướng Lục khi bật Gói 2", () => {
  it("chia nhóm theo quan hệ thay cho gói, bộ lọc một hàng, không lộ tên", async () => {
    const r = await getTamTuongKy({ profiles: new MemoryProfileStore(), now: Date.parse("2026-11-04T05:00:00Z"), enabled: true, pack2: true, isSignedIn: async () => true }, "acc-1");
    assert.ok(r.ok && r.view.packId === "pack-1-2");
    const html = renderToStaticMarkup(createElement(TamTuongKyScreen, { initial: r.view }));
    assert.match(html, /Tướng Lục – 0\/21/);
    // Tầng trên: Hoa Lư · Sứ quân · Kỳ nhân (Gói 1 + 2 chưa có tướng thường nên không có mục Tướng thường).
    for (const chip of [/>Hoa Lư<\/span><span[^>]*>0\/7</, />Sứ quân<\/span><span[^>]*>0\/12</, />Kỳ nhân<\/span><span[^>]*>0\/2</]) assert.match(html, chip);
    assert.doesNotMatch(html, />Tướng thường</);
    assert.doesNotMatch(html, /Gói 1: Dẹp loạn|Gói 2: Thập nhị sứ quân/);
    // Nhóm mặc định Cờ lau Hoa Lư: 7 ô, vừa một trang 9 ô.
    assert.equal((html.match(/>Tướng chưa tìm thấy</g) ?? []).length, 7);
    assert.doesNotMatch(html, /Trang 1\/2/);
    for (const name of ["Đinh Bộ Lĩnh", "Lý Khuê", "Ngô Xương Xí"]) assert.doesNotMatch(html, new RegExp(name));
  });
});
