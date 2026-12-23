// Catalog Tầm Tướng Ký: Gói 1 (12 tướng, LT-05) và slice-1 (3 tướng, tập con của Gói 1, dùng cho test).
// Công thức là biểu trưng của trò chơi, không phải diễn giải sử học, và **không dựa vào art nhân vật** (Shan, 04/11/2026):
// công thức cuối của mỗi tướng = node vai trò (nghề × hệ theo roster, tướng đặc biệt: dung hợp) + dấu danh tính lấy từ
// tước hiệu, địa danh, mốc chiến dịch, tên chiêu hoặc lore đã duyệt. Báo cáo: docs/02-game-modes/tam-tuong-ky/goi-1.md.

import { ELEMENTS, type Element, type Profession } from "../battle";
import { historySource } from "../campaign/history";
import { companionById, isHero, isWarlord, specialById } from "../roster/roster";
import { buildCatalog, type Catalog } from "./engine";
import type { CatalogDeps, CatalogNode, CharacterInfo, HeroAnchor, HeroTier, Pack, Recipe, RoleHint } from "./types";

const ELEMENT_NAMES: Readonly<Record<Element, string>> = {
  kim: "Kim",
  moc: "Mộc",
  thuy: "Thủy",
  hoa: "Hỏa",
  tho: "Thổ",
  loi: "Lôi",
  phong: "Phong",
};

/**
 * Tên hiển thị của nhóm gợi ý (`hintGroup`). Xếp nhóm theo *món đó là gì*, không theo món đó dùng để làm gì (Shan, 20/11/2026):
 * Thiên nhiên có sẵn trong tự nhiên, Vật liệu do người làm ra để chế đồ, Danh tích là mọi dấu danh tính của tướng.
 */
export const HINT_GROUP_NAMES: Readonly<Record<string, string>> = {
  "nguyen-to": "Nguyên tố",
  "thien-nhien": "Thiên nhiên",
  "vat-lieu": "Vật liệu",
  ngoc: "Ngọc",
  "quan-bi": "Quân bị",
  "thu-tich": "Thư tịch",
  "cong-trinh": "Công trình",
  "tri-thuc": "Tri thức nghề",
  "vai-tro": "Vai trò",
  "danh-tich": "Danh tích",
  "tuyet-chieu": "Tuyệt chiêu",
};

export const STARTER_NODES: readonly CatalogNode[] = ELEMENTS.map((element) => ({
  id: `elt.${element}`,
  kind: "element",
  nameVi: ELEMENT_NAMES[element],
  element,
  hintGroup: "nguyen-to",
}));

const mat = (id: string, nameVi: string, hintGroup: string, note?: string): CatalogNode => ({
  id: `mat.${id}`,
  kind: "material",
  nameVi,
  hintGroup,
  note,
});

const know = (id: string, nameVi: string, hintGroup: string, note?: string): CatalogNode => ({
  id: `know.${id}`,
  kind: "knowledge",
  nameVi,
  hintGroup,
  note,
});

const role = (id: string, nameVi: string, r: RoleHint, note?: string): CatalogNode => ({ id: `role.${id}`, kind: "knowledge", nameVi, hintGroup: "vai-tro", role: r, note });

const hero = (
  characterId: string,
  nameVi: string,
  tier: HeroTier,
  anchors: readonly HeroAnchor[],
  clue: string,
  historySourceIds?: readonly string[],
  pack = "pack-1",
): CatalogNode => ({ id: `hero.${characterId}`, kind: "character", nameVi, characterId, tier, anchors, clue: { kind: "text", text: clue }, historySourceIds, pack });

/** Tướng theo Đinh Bộ Lĩnh: Việt Nam sử lược, mục Đinh Tiên Hoàng (S04). Sứ quân: danh sách Thập nhị sứ quân (S01, S05). */
const DBL_SOURCES = ["S04"] as const;
const WARLORD_SOURCES = ["S01", "S05"] as const;

const PACK_1_NODES: readonly CatalogNode[] = [
  ...STARTER_NODES,
  // Bậc 1: hai nguyên tố. Cặp gương: Mộc+Thủy ≠ Thủy+Mộc, Kim+Thổ ≠ Thổ+Kim.
  mat("reed", "Lau sậy", "thien-nhien"),
  mat("herbs", "Dược thảo", "thien-nhien"),
  mat("forgedIron", "Sắt rèn", "vat-lieu"),
  mat("bamboo", "Tre", "thien-nhien"),
  mat("cloth", "Vải gai", "vat-lieu"),
  mat("storm", "Giông tố", "thien-nhien"),
  mat("charcoal", "Than củi", "vat-lieu"),
  mat("dew", "Giọt sương", "thien-nhien"),
  mat("jadeStone", "Đá ngọc thô", "ngoc"),
  mat("rampart", "Lũy đất", "cong-trinh"),
  mat("blackBronze", "Đồng đen", "vat-lieu"),
  mat("mountain", "Núi", "thien-nhien"),
  mat("boulder", "Đá tảng", "thien-nhien"),
  mat("estuary", "Cửa sông", "thien-nhien"),
  mat("cloud", "Mây trời", "thien-nhien"),
  // Vật dụng chung, không gắn với art của tướng nào.
  mat("ink", "Mực", "thu-tich"),
  mat("bambooSlips", "Thẻ tre", "thu-tich"),
  mat("commandFlag", "Cờ lệnh", "quan-bi"),
  mat("weapon", "Binh khí", "quan-bi"),
  mat("armor", "Giáp", "quan-bi"),
  mat("seal", "Ấn đồng", "thu-tich"),
  mat("boat", "Thuyền", "quan-bi"),
  mat("village", "Lũy tre làng", "cong-trinh"),
  mat("gourd", "Quả bầu", "thien-nhien"),
  mat("road", "Đường xa", "cong-trinh"),
  mat("waterOrb", "Ngọc tụ khí", "ngoc"),
  mat("fortress", "Lũy kép", "cong-trinh"),
  mat("hoaLu", "Hoa Lư", "cong-trinh"),
  // Tri thức nghề.
  { ...know("martial", "Võ nghệ", "tri-thuc"), professionHint: "tuongSi" },
  { ...know("troops", "Đội ngũ", "tri-thuc"), professionHint: "binhLinh" },
  { ...know("stratagem", "Mưu kế", "tri-thuc"), professionHint: "muuSi" },
  { ...know("medicine", "Y thuật", "tri-thuc"), professionHint: "ySu" },
  { ...know("warManual", "Binh thư", "tri-thuc"), professionHint: "quanSu" },
  { ...know("magic", "Pháp thuật", "tri-thuc"), professionHint: "phapSu" },
  // Vai trò: tri thức nghề gặp vật mang hệ (ELEMENT_CARRIER). Đổi nghề/hệ trong roster thì validator báo `roleMismatch`.
  role("tuongSiHoa", "Võ nghệ hệ Hỏa", { profession: "tuongSi", element: "hoa" }),
  role("tuongSiTho", "Võ nghệ hệ Thổ", { profession: "tuongSi", element: "tho" }),
  role("binhLinhTho", "Đội ngũ hệ Thổ", { profession: "binhLinh", element: "tho" }),
  role("muuSiKim", "Mưu kế hệ Kim", { profession: "muuSi", element: "kim" }),
  role("ySuMoc", "Y thuật hệ Mộc", { profession: "ySu", element: "moc" }),
  role("quanSuLoi", "Binh thư hệ Lôi", { profession: "quanSu", element: "loi" }),
  role("quanSuThuy", "Binh thư hệ Thủy", { profession: "quanSu", element: "thuy" }),
  role("quanSuPhong", "Binh thư hệ Phong", { profession: "quanSu", element: "phong" }),
  role("phapSuThuy", "Pháp thuật hệ Thủy", { profession: "phapSu", element: "thuy" }),
  role("hybrid", "Vạn tượng", { hybrid: true }, "Dung hợp tám nghề, bảy hệ của tướng đặc biệt"),
  // Dấu danh tính.
  know("reedBanner", "Cờ lau", "danh-tich", "Mốc Bình Loạn: Nguyễn Bặc gia nhập ở “Cờ lau tập trận”"),
  know("outerArmor", "Ngoại giáp", "danh-tich", "Chức Ngoại giáp của Đinh Điền (chiêu Ngoại Giáp Hộ Quân)"),
  know("doHoPhu", "Đô hộ phủ", "danh-tich", "Chức Đô hộ phủ sĩ sư của Lưu Cơ (chiêu Đô Hộ Phủ Lệnh)"),
  know("hoaLuHerbs", "Thảo dược Hoa Lư", "danh-tich", "Chiêu Hoa Lư Thảo Dược của Trịnh Tú"),
  know("tenCircuits", "Thập đạo", "danh-tich", "Chức Thập đạo tướng quân của Lê Hoàn (chiêu Thập Đạo Lôi Binh)"),
  know("royalSeal", "Vương ấn Nam Việt", "danh-tich", "Tước Nam Việt vương của Đinh Liễn (chiêu Nam Việt Vương Ấn)"),
  know("whiteTiger", "Mãnh thú trắng", "danh-tich"),
  know("tigerLeaves", "Hổ xuất sơn", "danh-tich", "Tên Phạm Bạch Hổ, chiêu Bạch Hổ Xuất Sơn"),
  know("steadfast", "Đỗ Động kiên tâm", "danh-tich", "Đất Đỗ Động, chiêu Đỗ Động Kiên Tâm của Đỗ Cảnh Thạc"),
  know("riverGuard", "Bố Hải trấn giang", "danh-tich", "Đất Bố Hải Khẩu, chiêu Bố Hải Trấn Giang của Trần Lãm"),
  know("duongLam", "Đường Lâm phong khởi", "danh-tich", "Đất Đường Lâm, chiêu Đường Lâm Phong Khởi của Ngô Nhật Khánh"),
  know("guardRoad", "Giữ đường cứu người", "danh-tich", "Chủ đề nhiệm vụ mở khóa của Minh Nguyệt: cứu trợ, giữ đường"),
  know("wandering", "Vân du", "danh-tich", "Danh xưng Vân Du Tử, chủ đề rong ruổi tìm người của Trần Vũ Phong"),
  // Tướng. Lời dẫn chế độ Hạng là chữ của trò chơi, không phải trích dẫn lịch sử.
  hero("nguyenBac", "Nguyễn Bặc", "lichSu", [{ kind: "campaign", text: "Cờ lau tập trận" }, { kind: "skill", text: "Định Quốc Hỏa Kỳ" }],
    "Võ tướng mang lửa trong tay, theo về từ buổi tập trận cờ lau.", DBL_SOURCES),
  hero("dinhDien", "Đinh Điền", "lichSu", [{ kind: "title", text: "Ngoại giáp" }, { kind: "skill", text: "Ngoại Giáp Hộ Quân" }],
    "Người giữ chức Ngoại giáp, đứng chắn trước đội ngũ vững như đất.", DBL_SOURCES),
  hero("luuCo", "Lưu Cơ", "lichSu", [{ kind: "title", text: "Đô hộ phủ sĩ sư" }, { kind: "skill", text: "Đô Hộ Phủ Lệnh" }],
    "Người bày mưu trong phủ đô hộ, lặng như mây mà sắc như kim.", DBL_SOURCES),
  hero("trinhTu", "Trịnh Tú", "lichSu", [{ kind: "skill", text: "Hoa Lư Thảo Dược" }, { kind: "place", text: "Hoa Lư" }],
    "Thầy thuốc theo quân, mang thảo dược của đất núi sông Hoa Lư.", DBL_SOURCES),
  hero("leHoan", "Lê Hoàn", "lichSu", [{ kind: "title", text: "Thập đạo tướng quân" }, { kind: "skill", text: "Thập Đạo Lôi Binh" }],
    "Người được giao điều mười đạo quân, ra lệnh nhanh như sấm.", DBL_SOURCES),
  hero("dinhLien", "Đinh Liễn", "lichSu", [{ kind: "title", text: "Nam Việt vương" }, { kind: "skill", text: "Nam Việt Vương Ấn" }],
    "Người mang vương ấn Nam Việt, phép thuật mềm như nước.", DBL_SOURCES),
  hero("phamBachHo", "Phạm Bạch Hổ", "lichSu", [{ kind: "skill", text: "Bạch Hổ Xuất Sơn" }, { kind: "place", text: "Đằng Châu" }],
    "Tên gọi như một mãnh thú trắng; có ngày rời núi đem quân về.", WARLORD_SOURCES),
  hero("doCanhThac", "Đỗ Cảnh Thạc", "lichSu", [{ kind: "place", text: "Đỗ Động" }, { kind: "skill", text: "Đỗ Động Kiên Tâm" }],
    "Chủ một vùng đất mang họ mình, lòng vững như đá tảng.", WARLORD_SOURCES),
  hero("tranLam", "Trần Lãm", "lichSu", [{ kind: "place", text: "Bố Hải Khẩu" }, { kind: "skill", text: "Bố Hải Trấn Giang" }],
    "Người giữ cửa sông nơi nước gặp biển, bày trận trên mặt nước.", WARLORD_SOURCES),
  hero("ngoNhatKhanh", "Ngô Nhật Khánh", "lichSu", [{ kind: "place", text: "Đường Lâm" }, { kind: "skill", text: "Đường Lâm Phong Khởi" }],
    "Gió nổi lên từ một làng cổ; người bày trận theo chiều gió.", WARLORD_SOURCES),
  hero("minhNguyet", "Minh Nguyệt", "dacBiet", [{ kind: "lore", text: "Vạn Tượng Hành Giả" }, { kind: "lore", text: "Cứu trợ, giữ đường" }],
    "Hành giả muôn hình, giữ đường cho người lỡ bước."),
  hero("vuPhong", "Trần Vũ Phong", "dacBiet", [{ kind: "lore", text: "Vân Du Tử" }, { kind: "lore", text: "Rong ruổi tìm người" }],
    "Kẻ rong chơi trên mây, đi khắp các làng để tìm một người."),
];

const r = (id: string, first: string, second: string, result: string, reason: string): Recipe => ({
  id: `r.${id}`,
  first,
  second,
  result,
  reason,
});

/**
 * Vật mang hệ (Shan chốt 23/12/2026): vai trò = tri thức nghề + vật bậc 1 của hệ, không phải nguyên tố thô. Trước đó biết một
 * cặp "nghề + nguyên tố" là suy ra ngay sáu hệ còn lại; giờ phải tìm ra vật của hệ trước.
 */
export const ELEMENT_CARRIER: Readonly<Record<Element, string>> = {
  kim: "mat.forgedIron",
  moc: "mat.bamboo",
  thuy: "mat.dew",
  hoa: "mat.charcoal",
  tho: "mat.rampart",
  loi: "mat.storm",
  phong: "mat.cloud",
};

const PACK_1_RECIPES: readonly Recipe[] = [
  // Bậc 1.
  r("reed", "elt.moc", "elt.thuy", "mat.reed", "Cây mọc bên nước thành lau sậy"),
  r("herbs", "elt.thuy", "elt.moc", "mat.herbs", "Nước nuôi cây thành dược thảo"),
  r("forgedIron", "elt.kim", "elt.hoa", "mat.forgedIron", "Kim loại đưa vào lửa thành sắt rèn"),
  r("bamboo", "elt.moc", "elt.moc", "mat.bamboo", "Cây chồng cây thành rừng tre"),
  r("cloth", "elt.moc", "elt.phong", "mat.cloth", "Sợi cây phơi gió dệt thành vải gai"),
  r("storm", "elt.loi", "elt.phong", "mat.storm", "Sấm dẫn gió thành giông tố"),
  r("charcoal", "elt.moc", "elt.hoa", "mat.charcoal", "Gỗ cháy thành than củi"),
  r("dew", "elt.thuy", "elt.thuy", "mat.dew", "Nước đọng nước thành giọt sương"),
  r("jadeStone", "elt.tho", "elt.kim", "mat.jadeStone", "Đất ủ kim thạch thành đá ngọc thô"),
  r("rampart", "elt.tho", "elt.tho", "mat.rampart", "Đất đắp lên đất thành lũy"),
  r("blackBronze", "elt.kim", "elt.tho", "mat.blackBronze", "Kim vùi trong đất lâu ngày thành đồng đen"),
  r("mountain", "elt.tho", "elt.phong", "mat.mountain", "Đất dồn đón gió thành núi"),
  r("boulder", "elt.tho", "elt.hoa", "mat.boulder", "Đất nung trong lửa thành đá tảng"),
  r("estuary", "elt.thuy", "elt.tho", "mat.estuary", "Nước gặp đất thành cửa sông"),
  r("cloud", "elt.thuy", "elt.phong", "mat.cloud", "Hơi nước theo gió thành mây"),
  // Cân bằng nguyên tố (Shan, 04/11/2026): Hỏa, Phong, Lôi, Kim có thêm cặp ghép ở bước đầu, ra vật liệu bậc 1 sẵn có
  // bằng đường khác. Không thêm yếu tố mới, không đổi số lần ghép của tướng nào.
  r("bronzeCast", "elt.hoa", "elt.kim", "mat.blackBronze", "Lửa nấu kim, đúc thành đồng đen"),
  r("steam", "elt.hoa", "elt.thuy", "mat.cloud", "Lửa hong nước, hơi bốc thành mây"),
  r("fireStorm", "elt.hoa", "elt.loi", "mat.storm", "Lửa trời gặp sấm, nổi cơn giông"),
  r("bellows", "elt.phong", "elt.kim", "mat.forgedIron", "Bễ gió thổi lò, kim thành sắt rèn"),
  r("oreJade", "elt.kim", "elt.kim", "mat.jadeStone", "Kim thạch tụ lại thành đá ngọc thô"),
  r("windFire", "elt.phong", "elt.hoa", "mat.charcoal", "Gió quạt lửa, củi cháy còn than"),
  r("rainStorm", "elt.loi", "elt.thuy", "mat.storm", "Sấm gọi mưa thành giông tố"),
  r("lightningTree", "elt.loi", "elt.moc", "mat.charcoal", "Sét đánh cây cháy thành than"),
  r("fulgurite", "elt.loi", "elt.tho", "mat.jadeStone", "Sét đánh xuống đất kết đá ngọc thô"),
  r("thunderSteel", "elt.kim", "elt.loi", "mat.forgedIron", "Kim hứng sét tôi thành sắt"),
  r("thunderCloud", "elt.phong", "elt.loi", "mat.cloud", "Gió cuốn tiếng sấm, kéo mây về"),
  // Vật dụng chung.
  r("ink", "mat.charcoal", "elt.thuy", "mat.ink", "Than củi mài với nước thành mực"),
  r("bambooSlips", "mat.bamboo", "elt.kim", "mat.bambooSlips", "Dao kim chẻ tre thành thẻ"),
  r("commandFlag", "mat.bamboo", "mat.cloth", "mat.commandFlag", "Cán tre buộc vải thành cờ lệnh"),
  r("weapon", "mat.forgedIron", "mat.bamboo", "mat.weapon", "Lưỡi sắt tra cán tre thành binh khí"),
  r("armor", "mat.forgedIron", "mat.cloth", "mat.armor", "Sắt rèn kết vào vải thành giáp"),
  r("seal", "mat.blackBronze", "mat.ink", "mat.seal", "Đồng đen khắc chữ, chấm mực thành ấn"),
  r("boat", "mat.bamboo", "elt.thuy", "mat.boat", "Tre thả xuống nước thành thuyền"),
  r("village", "mat.bamboo", "mat.rampart", "mat.village", "Tre trồng quanh lũy thành lũy tre làng"),
  r("gourd", "elt.moc", "mat.dew", "mat.gourd", "Dây leo uống sương kết quả bầu"),
  r("road", "mat.rampart", "elt.phong", "mat.road", "Lũy đất trải theo gió thành đường xa"),
  r("waterOrb", "mat.dew", "mat.jadeStone", "mat.waterOrb", "Sương đọng trên đá ngọc thành ngọc tụ khí"),
  r("fortress", "mat.rampart", "mat.rampart", "mat.fortress", "Lũy đắp thêm lũy"),
  r("hoaLu", "mat.mountain", "mat.boat", "mat.hoaLu", "Thuyền len giữa núi đá: Hoa Lư"),
  // Tri thức nghề.
  r("martial", "mat.weapon", "mat.rampart", "know.martial", "Luyện binh khí trên bãi tập thành võ nghệ"),
  r("troops", "mat.rampart", "mat.commandFlag", "know.troops", "Quân đứng sau lũy theo cờ thành đội ngũ"),
  r("stratagem", "mat.cloud", "mat.ink", "know.stratagem", "Mực vẽ thành mây, kế giấu không ai thấy"),
  r("medicine", "mat.herbs", "mat.gourd", "know.medicine", "Dược thảo cất trong bầu thành y thuật"),
  r("warManual", "mat.bambooSlips", "mat.ink", "know.warManual", "Mực viết lên thẻ tre thành binh thư"),
  r("magic", "mat.waterOrb", "mat.cloud", "know.magic", "Ngọc tụ khí gọi mây thành pháp thuật"),
  // Vai trò.
  r("tuongSiHoa", "know.martial", ELEMENT_CARRIER.hoa, "role.tuongSiHoa", "Võ nghệ rèn bên lò than hồng"),
  r("tuongSiTho", "know.martial", ELEMENT_CARRIER.tho, "role.tuongSiTho", "Đứng tấn trên lũy đất, võ nghệ vững như thành"),
  r("binhLinhTho", "know.troops", ELEMENT_CARRIER.tho, "role.binhLinhTho", "Đội ngũ bám lũy đất mà đứng"),
  r("muuSiKim", "know.stratagem", ELEMENT_CARRIER.kim, "role.muuSiKim", "Mưu kế mài sắc như sắt rèn"),
  r("ySuMoc", "know.medicine", ELEMENT_CARRIER.moc, "role.ySuMoc", "Y thuật lấy tre làm thuốc"),
  r("quanSuLoi", "know.warManual", ELEMENT_CARRIER.loi, "role.quanSuLoi", "Binh thư nhanh như giông tố"),
  r("quanSuThuy", "know.warManual", ELEMENT_CARRIER.thuy, "role.quanSuThuy", "Binh thư mềm như giọt sương"),
  r("quanSuPhong", "know.warManual", ELEMENT_CARRIER.phong, "role.quanSuPhong", "Binh thư theo mây đổi chiều gió"),
  r("phapSuThuy", "know.magic", ELEMENT_CARRIER.thuy, "role.phapSuThuy", "Pháp thuật tụ sương gọi nước"),
  r("hybrid", "mat.cloud", "mat.road", "role.hybrid", "Mây trôi theo đường xa, gặp đủ muôn hình vạn tượng"),
  // Dấu danh tính.
  r("reedBanner", "mat.reed", "mat.commandFlag", "know.reedBanner", "Lau sậy làm cờ lệnh: cờ lau tập trận"),
  r("outerArmor", "mat.armor", "mat.rampart", "know.outerArmor", "Giáp dựng thành lũy chắn ngoài"),
  r("doHoPhu", "mat.seal", "mat.rampart", "know.doHoPhu", "Ấn đồng trong thành lũy: phủ đô hộ"),
  r("hoaLuHerbs", "mat.herbs", "mat.hoaLu", "know.hoaLuHerbs", "Dược thảo hái ở Hoa Lư"),
  r("tenCircuits", "mat.commandFlag", "mat.storm", "know.tenCircuits", "Cờ lệnh phất như giông điều mười đạo quân"),
  r("royalSeal", "mat.seal", "elt.thuy", "know.royalSeal", "Ấn đồng rửa nước thành vương ấn"),
  r("whiteTiger", "mat.mountain", "elt.kim", "know.whiteTiger", "Núi phương Kim sắc trắng, nơi mãnh thú trắng ở"),
  r("tigerLeaves", "know.whiteTiger", "mat.road", "know.tigerLeaves", "Mãnh thú trắng theo đường xuống núi"),
  r("steadfast", "mat.fortress", "mat.boulder", "know.steadfast", "Lũy kép chèn đá tảng, lòng không lay"),
  r("riverGuard", "mat.estuary", "mat.commandFlag", "know.riverGuard", "Cắm cờ lệnh giữ cửa sông"),
  r("duongLam", "mat.village", "mat.storm", "know.duongLam", "Gió nổi lên ở làng cổ"),
  r("guardRoad", "mat.road", "mat.gourd", "know.guardRoad", "Mang bầu nước giữ đường cứu người"),
  r("wandering", "mat.cloud", "mat.village", "know.wandering", "Theo mây qua các làng"),
  // Công thức cuối: vai trò + dấu danh tính.
  r("nguyenBac", "role.tuongSiHoa", "know.reedBanner", "hero.nguyenBac", "Võ nghệ hệ Hỏa dưới cờ lau"),
  r("dinhDien", "role.binhLinhTho", "know.outerArmor", "hero.dinhDien", "Đội ngũ hệ Thổ giữ ngoại giáp"),
  r("luuCo", "role.muuSiKim", "know.doHoPhu", "hero.luuCo", "Mưu kế hệ Kim trong phủ đô hộ"),
  r("trinhTu", "role.ySuMoc", "know.hoaLuHerbs", "hero.trinhTu", "Y thuật hệ Mộc với thảo dược Hoa Lư"),
  r("leHoan", "role.quanSuLoi", "know.tenCircuits", "hero.leHoan", "Binh thư hệ Lôi điều thập đạo"),
  r("dinhLien", "role.phapSuThuy", "know.royalSeal", "hero.dinhLien", "Pháp thuật hệ Thủy mang vương ấn"),
  r("phamBachHo", "role.tuongSiHoa", "know.tigerLeaves", "hero.phamBachHo", "Võ nghệ hệ Hỏa, hổ xuất sơn"),
  r("doCanhThac", "role.tuongSiTho", "know.steadfast", "hero.doCanhThac", "Võ nghệ hệ Thổ, Đỗ Động kiên tâm"),
  r("tranLam", "role.quanSuThuy", "know.riverGuard", "hero.tranLam", "Binh thư hệ Thủy trấn cửa sông"),
  r("ngoNhatKhanh", "role.quanSuPhong", "know.duongLam", "hero.ngoNhatKhanh", "Binh thư hệ Phong, gió nổi Đường Lâm"),
  r("minhNguyet", "role.hybrid", "know.guardRoad", "hero.minhNguyet", "Vạn tượng giữ đường cứu người"),
  r("vuPhong", "role.hybrid", "know.wandering", "hero.vuPhong", "Vạn tượng vân du"),
];

const set = (id: string, title: string, gold: number, heroIds: readonly string[]) => ({ id: `ttk.pack-1.${id}`, title: `Tầm Tướng Ký: ${title}`, gold, heroIds: heroIds.map((h) => `hero.${h}`) });

export const PACK_1: Pack = {
  id: "pack-1",
  nameVi: "Gói 1: Dẹp loạn",
  contentVersion: 4,
  // Shan duyệt công thức và lời dẫn (L5-6, 04/11/2026). Phát hành tới người chơi do cờ TAM_TUONG_KY_ENABLED quyết định.
  status: "published",
  nodes: PACK_1_NODES,
  recipes: PACK_1_RECIPES,
  // Thành tựu bộ theo P-21: bộ theo hệ có 2 tướng 200 vàng; 2 tướng đặc biệt 300; 6 tướng theo Đinh Bộ Lĩnh 500;
  // 4 sứ quân 400; cả gói 1 000. Mộc và Lôi mỗi hệ 1 tướng nên chưa có bộ.
  achievementSets: [
    set("hoa", "đủ tướng hệ Hỏa", 200, ["nguyenBac", "phamBachHo"]),
    set("tho", "đủ tướng hệ Thổ", 200, ["dinhDien", "doCanhThac"]),
    set("kim", "đủ tướng hệ Kim", 200, ["luuCo", "minhNguyet"]),
    set("thuy", "đủ tướng hệ Thủy", 200, ["dinhLien", "tranLam"]),
    set("phong", "đủ tướng hệ Phong", 200, ["ngoNhatKhanh", "vuPhong"]),
    set("dacBiet", "đủ tướng đặc biệt", 300, ["minhNguyet", "vuPhong"]),
    set("dinhBoLinh", "đủ sáu tướng theo Đinh Bộ Lĩnh", 500, ["nguyenBac", "dinhDien", "luuCo", "trinhTu", "leHoan", "dinhLien"]),
    set("suQuan", "đủ bốn sứ quân", 400, ["phamBachHo", "doCanhThac", "tranLam", "ngoNhatKhanh"]),
    set("all", "đủ Gói 1", 1000, ["nguyenBac", "dinhDien", "luuCo", "trinhTu", "leHoan", "dinhLien", "phamBachHo", "doCanhThac", "tranLam", "ngoNhatKhanh", "minhNguyet", "vuPhong"]),
  ],
};

// ——— Gói 2 (Shan chọn 04/11/2026): 8 sứ quân còn lại + Đinh Bộ Lĩnh (bậc đặc biệt, A-21). ———
// Dùng chung sổ với Gói 1 (gộp bằng `mergePacks`), bật cùng cờ chế độ khi đã duyệt (`published`). Cùng cách dựng: vai trò +
// dấu danh tính (đất phong, tên chiêu riêng), không dựa vào art. Báo cáo: docs/02-game-modes/tam-tuong-ky/goi-2.md.

const PACK_2_NODES: readonly CatalogNode[] = [
  mat("grain", "Lúa", "thien-nhien"),
  mat("bridge", "Cầu tre", "cong-trinh"),
  mat("lake", "Hồ nước", "thien-nhien"),
  mat("granary", "Kho lương", "cong-trinh"),
  role("tuongSiKim", "Võ nghệ hệ Kim", { profession: "tuongSi", element: "kim" }),
  role("muuSiThuy", "Mưu kế hệ Thủy", { profession: "muuSi", element: "thuy" }),
  role("phapSuLoi", "Pháp thuật hệ Lôi", { profession: "phapSu", element: "loi" }),
  role("binhLinhHoa", "Đội ngũ hệ Hỏa", { profession: "binhLinh", element: "hoa" }),
  know("ngoGia", "Ngô gia di mưu", "danh-tich", "Đất Bình Kiều, chiêu Ngô Gia Di Mưu của Ngô Xương Xí"),
  know("tamDai", "Tam Đái kiên thành", "danh-tich", "Đất Tam Đái, chiêu Tam Đái Kiên Thành của Nguyễn Khoan"),
  know("phongChau", "Phong Châu lôi kích", "danh-tich", "Đất Phong Châu, chiêu Phong Châu Lôi Kích của Kiều Công Hãn"),
  know("hoiHo", "Hồi Hồ sinh khí", "danh-tich", "Đất Hồi Hồ, chiêu Hồi Hồ Sinh Khí của Kiều Thuận"),
  know("phaGiap", "Siêu Loại phá giáp", "danh-tich", "Đất Siêu Loại, chiêu Siêu Loại Phá Giáp của Lý Khuê"),
  know("tienDu", "Tiên Du đoạt lương", "danh-tich", "Đất Tiên Du, chiêu Tiên Du Đoạt Lương của Nguyễn Thủ Tiệp"),
  know("teGiang", "Tế Giang thủy trận", "danh-tich", "Đất Tế Giang, chiêu Tế Giang Thủy Trận của Lữ Đường"),
  know("hoaLuy", "Phù Liệt hỏa lũy", "danh-tich", "Đất Tây Phù Liệt, chiêu Phù Liệt Hỏa Lũy của Nguyễn Siêu"),
  know("daiCoViet", "Dựng nước Đại Cồ Việt", "danh-tich", "Đinh Bộ Lĩnh dẹp loạn, dựng nước Đại Cồ Việt ở Hoa Lư"),
  hero("ngoXuongXi", "Ngô Xương Xí", "lichSu", [{ kind: "place", text: "Bình Kiều" }, { kind: "skill", text: "Ngô Gia Di Mưu" }],
    "Người nhà Ngô giữ đất Bình Kiều, mưu kế sắc như kim.", WARLORD_SOURCES, "pack-2"),
  hero("nguyenKhoan", "Nguyễn Khoan", "lichSu", [{ kind: "place", text: "Tam Đái" }, { kind: "skill", text: "Tam Đái Kiên Thành" }],
    "Chủ thành Tam Đái, đội ngũ đứng vững như đất.", WARLORD_SOURCES, "pack-2"),
  hero("kieuCongHan", "Kiều Công Hãn", "lichSu", [{ kind: "place", text: "Phong Châu" }, { kind: "skill", text: "Phong Châu Lôi Kích" }],
    "Sấm nổ trên đất Phong Châu; người dùng phép gọi sét.", WARLORD_SOURCES, "pack-2"),
  hero("kieuThuan", "Kiều Thuận", "lichSu", [{ kind: "place", text: "Hồi Hồ" }, { kind: "skill", text: "Hồi Hồ Sinh Khí" }],
    "Thầy thuốc bên hồ Hồi Hồ, giữ sinh khí cho quân.", WARLORD_SOURCES, "pack-2"),
  hero("lyKhue", "Lý Khuê", "lichSu", [{ kind: "place", text: "Siêu Loại" }, { kind: "skill", text: "Siêu Loại Phá Giáp" }],
    "Võ tướng đất Siêu Loại, đòn đánh sắc phá cả giáp.", WARLORD_SOURCES, "pack-2"),
  hero("nguyenThuTiep", "Nguyễn Thủ Tiệp", "lichSu", [{ kind: "place", text: "Tiên Du" }, { kind: "skill", text: "Tiên Du Đoạt Lương" }],
    "Người giữ Tiên Du, mưu cướp kho lương theo đường nước.", WARLORD_SOURCES, "pack-2"),
  hero("luDuong", "Lữ Đường", "lichSu", [{ kind: "place", text: "Tế Giang" }, { kind: "skill", text: "Tế Giang Thủy Trận" }],
    "Bày thủy trận trên sông Tế Giang, phép mềm như nước.", WARLORD_SOURCES, "pack-2"),
  hero("nguyenSieu", "Nguyễn Siêu", "lichSu", [{ kind: "place", text: "Tây Phù Liệt" }, { kind: "skill", text: "Phù Liệt Hỏa Lũy" }],
    "Đốt lửa quanh lũy ở Tây Phù Liệt, đội ngũ nóng như lửa.", WARLORD_SOURCES, "pack-2"),
  hero("dinhBoLinh", "Đinh Bộ Lĩnh", "dacBiet", [{ kind: "place", text: "Hoa Lư" }, { kind: "lore", text: "Dẹp loạn, dựng nước Đại Cồ Việt" }],
    "Người từ đất núi sông dẹp loạn mười hai sứ quân, dựng nước Đại Cồ Việt.", DBL_SOURCES, "pack-2"),
];

const PACK_2_RECIPES: readonly Recipe[] = [
  // Bậc 1 và vật dụng mới. Cặp gương với Gói 1: Giông tố+Lũy tre làng ≠ Lũy tre làng+Giông tố.
  r("grain", "elt.tho", "elt.moc", "mat.grain", "Đất nuôi cây thành lúa"),
  r("bridge", "mat.bamboo", "mat.estuary", "mat.bridge", "Tre bắc qua cửa sông thành cầu"),
  r("lake", "mat.estuary", "mat.dew", "mat.lake", "Nước sông đọng sương thành hồ"),
  r("granary", "mat.grain", "mat.rampart", "mat.granary", "Lúa cất sau lũy thành kho lương"),
  // Vai trò.
  r("tuongSiKim", "know.martial", ELEMENT_CARRIER.kim, "role.tuongSiKim", "Võ nghệ sắc như sắt rèn"),
  r("muuSiThuy", "know.stratagem", ELEMENT_CARRIER.thuy, "role.muuSiThuy", "Mưu kế lặng như giọt sương"),
  r("phapSuLoi", "know.magic", ELEMENT_CARRIER.loi, "role.phapSuLoi", "Pháp thuật gọi giông tố"),
  r("binhLinhHoa", "know.troops", ELEMENT_CARRIER.hoa, "role.binhLinhHoa", "Đội ngũ nóng như than hồng"),
  // Dấu danh tính.
  r("ngoGia", "mat.bambooSlips", "mat.bridge", "know.ngoGia", "Mưu nhà Ngô ghi trên thẻ tre, giữ ở bến cầu Bình Kiều"),
  r("tamDai", "mat.village", "mat.rampart", "know.tamDai", "Lũy đắp quanh làng, thành vững"),
  r("phongChau", "mat.storm", "mat.village", "know.phongChau", "Giông sấm đánh xuống làng Phong Châu"),
  r("hoiHo", "mat.lake", "mat.gourd", "know.hoiHo", "Bầu nước múc ở hồ Hồi Hồ giữ sinh khí"),
  r("phaGiap", "mat.armor", "mat.forgedIron", "know.phaGiap", "Sắt rèn xuyên qua giáp"),
  r("tienDu", "mat.granary", "mat.boat", "know.tienDu", "Thuyền chở lương rời kho"),
  r("teGiang", "mat.estuary", "mat.waterOrb", "know.teGiang", "Ngọc tụ khí bày trận trên sông"),
  r("hoaLuy", "mat.fortress", "mat.charcoal", "know.hoaLuy", "Than đốt quanh lũy kép thành hỏa lũy"),
  r("daiCoViet", "mat.hoaLu", "elt.tho", "know.daiCoViet", "Đất Hoa Lư dựng nước"),
  // Công thức cuối.
  r("ngoXuongXi", "role.muuSiKim", "know.ngoGia", "hero.ngoXuongXi", "Mưu kế hệ Kim của nhà Ngô"),
  r("nguyenKhoan", "role.binhLinhTho", "know.tamDai", "hero.nguyenKhoan", "Đội ngũ hệ Thổ giữ thành Tam Đái"),
  r("kieuCongHan", "role.phapSuLoi", "know.phongChau", "hero.kieuCongHan", "Pháp thuật hệ Lôi ở Phong Châu"),
  r("kieuThuan", "role.ySuMoc", "know.hoiHo", "hero.kieuThuan", "Y thuật hệ Mộc bên hồ Hồi Hồ"),
  r("lyKhue", "role.tuongSiKim", "know.phaGiap", "hero.lyKhue", "Võ nghệ hệ Kim phá giáp"),
  r("nguyenThuTiep", "role.muuSiThuy", "know.tienDu", "hero.nguyenThuTiep", "Mưu kế hệ Thủy đoạt lương"),
  r("luDuong", "role.phapSuThuy", "know.teGiang", "hero.luDuong", "Pháp thuật hệ Thủy bày trận Tế Giang"),
  r("nguyenSieu", "role.binhLinhHoa", "know.hoaLuy", "hero.nguyenSieu", "Đội ngũ hệ Hỏa giữ hỏa lũy"),
  r("dinhBoLinh", "role.hybrid", "know.daiCoViet", "hero.dinhBoLinh", "Vạn tượng dựng nước Đại Cồ Việt"),
];

export const PACK_2: Pack = {
  id: "pack-2",
  nameVi: "Gói 2: Thập nhị sứ quân",
  contentVersion: 2,
  // Shan duyệt công thức, lời dẫn và vàng thành tựu ngày 04/11/2026. Người chơi thấy Gói 2 khi cờ TAM_TUONG_KY_ENABLED bật.
  status: "published",
  nodes: PACK_2_NODES,
  recipes: PACK_2_RECIPES,
  // Theo khung P-21 (Shan duyệt 04/11/2026): bộ hệ 200, đủ 8 sứ quân Gói 2 600, đủ 12 sứ quân (hai gói) 800, đủ 3 tướng đặc biệt 300,
  // đủ Gói 2 1 000. Bộ hệ Mộc, Lôi gộp tướng hai gói (mỗi gói một tướng).
  achievementSets: [
    { id: "ttk.pack-2.kim", title: "Tầm Tướng Ký: đủ tướng hệ Kim Gói 2", gold: 200, heroIds: ["hero.ngoXuongXi", "hero.lyKhue"] },
    { id: "ttk.pack-2.thuy", title: "Tầm Tướng Ký: đủ tướng hệ Thủy Gói 2", gold: 200, heroIds: ["hero.nguyenThuTiep", "hero.luDuong"] },
    { id: "ttk.pack-2.moc", title: "Tầm Tướng Ký: đủ tướng hệ Mộc", gold: 200, heroIds: ["hero.trinhTu", "hero.kieuThuan"] },
    { id: "ttk.pack-2.loi", title: "Tầm Tướng Ký: đủ tướng hệ Lôi", gold: 200, heroIds: ["hero.leHoan", "hero.kieuCongHan"] },
    { id: "ttk.pack-2.suQuan", title: "Tầm Tướng Ký: đủ tám sứ quân Gói 2", gold: 600, heroIds: ["hero.ngoXuongXi", "hero.nguyenKhoan", "hero.kieuCongHan", "hero.kieuThuan", "hero.lyKhue", "hero.nguyenThuTiep", "hero.luDuong", "hero.nguyenSieu"] },
    { id: "ttk.pack-2.thapNhi", title: "Tầm Tướng Ký: đủ mười hai sứ quân", gold: 800, heroIds: ["hero.phamBachHo", "hero.doCanhThac", "hero.tranLam", "hero.ngoNhatKhanh", "hero.ngoXuongXi", "hero.nguyenKhoan", "hero.kieuCongHan", "hero.kieuThuan", "hero.lyKhue", "hero.nguyenThuTiep", "hero.luDuong", "hero.nguyenSieu"] },
    { id: "ttk.pack-2.dacBiet", title: "Tầm Tướng Ký: đủ ba tướng đặc biệt", gold: 300, heroIds: ["hero.minhNguyet", "hero.vuPhong", "hero.dinhBoLinh"] },
    { id: "ttk.pack-2.all", title: "Tầm Tướng Ký: đủ Gói 2", gold: 1000, heroIds: ["hero.ngoXuongXi", "hero.nguyenKhoan", "hero.kieuCongHan", "hero.kieuThuan", "hero.lyKhue", "hero.nguyenThuTiep", "hero.luDuong", "hero.nguyenSieu", "hero.dinhBoLinh"] },
  ],
};

// ——— Gói 3 (Shan, 04/11/2026: “đưa mọi tướng vào Tầm Tướng Ký”): 56 tướng thường, 8 nghề × 7 hệ, mỗi tổ hợp một người. ———
// Bậc thường, đúng 8 lần ghép: công thức cuối = vai trò sơ học (nghề + vật mang hệ, 4 lần ghép) + tuyệt chiêu riêng (3 lần ghép).
// Không dựa vào art. Cần Gói 2 (dùng Lúa). Ra mắt khi Shan duyệt và đổi `status` sang `published` (cùng cờ TAM_TUONG_KY_ENABLED).
// Báo cáo: docs/02-game-modes/tam-tuong-ky/goi-3.md.

const PROFESSION_VI: Readonly<Record<Profession, string>> = {
  tuongSi: "Tướng sĩ",
  phapSu: "Pháp sư",
  binhLinh: "Binh lính",
  ySu: "Y sư",
  muuSi: "Mưu sĩ",
  quanSu: "Quân sư",
  xaThu: "Xạ thủ",
  satThu: "Sát thủ",
};

/** Tri thức sơ học của từng nghề (2 lần ghép): một yếu tố cơ bản + một nguyên tố. */
const BASICS: readonly { profession: Profession; nameVi: string; first: string; second: string; reason: string }[] = [
  { profession: "tuongSi", nameVi: "Võ nghệ sơ học", first: "mat.forgedIron", second: "elt.tho", reason: "Cầm sắt rèn tập trên bãi đất" },
  { profession: "binhLinh", nameVi: "Đội ngũ sơ học", first: "mat.rampart", second: "elt.kim", reason: "Đứng sau lũy, tay cầm giáo" },
  { profession: "ySu", nameVi: "Y thuật sơ học", first: "mat.herbs", second: "elt.thuy", reason: "Sắc dược thảo với nước" },
  { profession: "muuSi", nameVi: "Mưu kế sơ học", first: "mat.charcoal", second: "elt.tho", reason: "Lấy than vạch kế lên đất" },
  { profession: "quanSu", nameVi: "Binh thư sơ học", first: "mat.bamboo", second: "elt.phong", reason: "Phất cờ tre trong gió làm hiệu" },
  { profession: "phapSu", nameVi: "Pháp thuật sơ học", first: "mat.jadeStone", second: "elt.loi", reason: "Đá ngọc hút sấm" },
  { profession: "xaThu", nameVi: "Cung nỏ sơ học", first: "mat.reed", second: "elt.kim", reason: "Thân lau, mũi kim thành mũi tên" },
  { profession: "satThu", nameVi: "Ẩn thân sơ học", first: "mat.cloud", second: "elt.moc", reason: "Ẩn mình như mây trong rừng" },
];

/** 56 tướng thường: tuyệt chiêu riêng và hai yếu tố cơ bản gợi tới nó (ô trước + ô sau). */
const COMMONERS: readonly { id: string; skill: string; first: string; second: string; fullSkill?: string }[] = [
  // Tướng sĩ
  { id: "tranCuong", skill: "Kim Qua Thiết Mã", first: "blackBronze", second: "forgedIron" },
  { id: "lyLiet", skill: "Xích Hỏa Đoạt Kỳ", first: "charcoal", second: "cloth" },
  { id: "lamTung", skill: "Trúc Lâm Phá Trận", first: "bamboo", second: "bamboo" },
  { id: "hoLang", skill: "Lãng Đào Trảm", first: "estuary", second: "storm" },
  { id: "khaSon", skill: "Sơn Hà Trấn Kích", first: "mountain", second: "estuary" },
  { id: "tongTan", skill: "Lôi Đao Liên Trảm", first: "storm", second: "forgedIron" },
  { id: "huaLang", skill: "Truy Phong Đoạt Mệnh", first: "cloud", second: "cloud" },
  // Binh lính
  { id: "leThach", skill: "Trấn Sơn Hộ Quân", first: "mountain", second: "rampart" },
  { id: "hoangMoc", skill: "Rễ Già Giữ Thành", first: "herbs", second: "rampart" },
  { id: "caoKien", skill: "Thiết Bích Đồng Thành", first: "blackBronze", second: "rampart" },
  { id: "thaiHa", skill: "Thủy Trại Liên Hoàn", first: "estuary", second: "rampart" },
  { id: "truongViem", skill: "Viêm Giáp Hộ Doanh", first: "charcoal", second: "forgedIron" },
  { id: "ongChan", skill: "Chấn Lôi Thiết Vệ", first: "storm", second: "rampart" },
  { id: "manhTuong", skill: "Phong Lũy Hộ Kỳ", first: "cloth", second: "rampart" },
  // Y sư
  { id: "maiThanh", skill: "Cam Lộ Hồi Xuân", first: "dew", second: "herbs" },
  { id: "lucDiep", skill: "Xuân Mộc Vạn Sinh", first: "herbs", second: "herbs" },
  { id: "bachSuong", skill: "Gió Lành Tẩy Uế", first: "cloud", second: "herbs" },
  { id: "chauNgoc", skill: "Kim Châm Độ Mệnh", first: "forgedIron", second: "herbs" },
  { id: "hongDan", skill: "Đan Hỏa Hồi Nguyên", first: "charcoal", second: "herbs" },
  { id: "beLien", skill: "Hậu Thổ Dưỡng Nguyên", first: "grain", second: "herbs" },
  { id: "tieuMinh", skill: "Lôi Châm Khởi Tử", first: "storm", second: "herbs" },
  // Mưu sĩ
  { id: "toKim", skill: "Kim Ngân Ly Tán", first: "blackBronze", second: "cloud" },
  { id: "ninhHoa", skill: "Hỏa Thiêu Kho Lương", first: "charcoal", second: "grain" },
  { id: "quachAn", skill: "Thủy Độn Ly Gián", first: "dew", second: "cloud" },
  { id: "nhanTruc", skill: "Trúc Độc Mê Hồn", first: "bamboo", second: "herbs" },
  { id: "maNhac", skill: "Đoạn Đạo Tuyệt Lương", first: "boulder", second: "grain" },
  { id: "tuKinh", skill: "Kinh Lôi Đoạt Khí", first: "storm", second: "cloud" },
  { id: "buiPhieu", skill: "Phiêu Phong Ly Gián", first: "cloud", second: "reed" },
  // Quân sư
  { id: "phungPhong", skill: "Phong Vân Biến Trận", first: "cloud", second: "storm" },
  { id: "taThach", skill: "Bát Trận Thạch Lũy", first: "boulder", second: "rampart" },
  { id: "macVan", skill: "Lôi Trận Kinh Hồn", first: "storm", second: "storm" },
  { id: "nghiemThiet", skill: "Thiết Trận Phá Giáp", first: "forgedIron", second: "forgedIron" },
  { id: "samTue", skill: "Thanh Lâm Bày Trận", first: "bamboo", second: "reed" },
  { id: "viTrieu", skill: "Triều Dâng Vây Thành", first: "estuary", second: "estuary" },
  { id: "tonDiem", skill: "Hỏa Công Liên Kế", first: "charcoal", second: "charcoal" },
  // Pháp sư
  { id: "haVan", skill: "Hỏa Vũ Liệu Nguyên", first: "charcoal", second: "reed" },
  { id: "daoLam", skill: "Băng Hà Phong Tỏa", first: "dew", second: "mountain" },
  { id: "vuLoi", skill: "Thiên Lôi Giáng Thế", first: "storm", second: "mountain" },
  { id: "chuNgan", skill: "Ngân Châm Tán Xạ", first: "forgedIron", second: "cloud" },
  { id: "damThao", skill: "Kinh Cức Triền Thân", first: "herbs", second: "bamboo" },
  { id: "doanNham", skill: "Địa Mạch Bùng Phát", first: "boulder", second: "boulder" },
  { id: "lieuYen", skill: "Phong Ấn Cuồng Lưu", first: "cloud", second: "estuary" },
  // Xạ thủ
  { id: "bachNoLang", skill: "Thiết Nỏ Phá Thành", first: "forgedIron", second: "rampart" },
  { id: "thanhLamXa", skill: "Lục Tiễn Trói Đường", first: "reed", second: "reed" },
  { id: "lamGiangPhiDiep", skill: "Liễu Diệp Tỏa Giang", first: "reed", second: "estuary" },
  { id: "xichDiemLuan", skill: "Xích Luân Liệt Trận", first: "charcoal", second: "storm" },
  { id: "tranSonThach", skill: "Trấn Sơn Hộ Trận", first: "mountain", second: "mountain" },
  { id: "loiMinhXa", skill: "Lôi Châm Tước Khí", first: "storm", second: "reed" },
  { id: "tatPhongLang", skill: "Phong Lăng Nhiễu Trận", first: "cloud", second: "bamboo" },
  // Sát thủ
  { id: "bachPhongDao", skill: "Thiết Ấn Đoạt Mệnh", first: "blackBronze", second: "blackBronze" },
  // Tên chiêu chứa tên tướng: yếu tố và lời dẫn dùng phần còn lại, dấu danh tính ghi đủ tên chiêu.
  { id: "docAnh", skill: "Tiềm Châm", first: "herbs", second: "forgedIron", fullSkill: "Độc Ảnh Tiềm Châm" },
  { id: "hanGiangKhach", skill: "Hàn Giang Tàng Nhận", first: "estuary", second: "forgedIron" },
  { id: "xichDa", skill: "Song Sát", first: "charcoal", second: "blackBronze", fullSkill: "Xích Dạ Song Sát" },
  { id: "diaAn", skill: "Địa Phục Liệt Trảo", first: "boulder", second: "forgedIron" },
  { id: "loiAnh", skill: "Bạo Vũ Lê Hoa", first: "storm", second: "dew" },
  { id: "voAnh", skill: "Vô Thanh Đoạt Phách", first: "cloud", second: "forgedIron" },
];

function buildPack3(): { nodes: CatalogNode[]; recipes: Recipe[] } {
  const nodes: CatalogNode[] = [];
  const recipes: Recipe[] = [];
  for (const b of BASICS) {
    nodes.push({ ...know(`basic.${b.profession}`, b.nameVi, "tri-thuc"), professionHint: b.profession });
    recipes.push(r(`basic.${b.profession}`, b.first, b.second, `know.basic.${b.profession}`, b.reason));
  }
  for (const c of COMMONERS) {
    const info = rosterCharacter(c.id);
    if (!info) throw new Error(`Gói 3: không có ${c.id} trong roster`);
    const { profession, element } = info;
    const roleId = `role.basic.${profession}.${element}`;
    if (!nodes.some((n) => n.id === roleId)) {
      nodes.push(role(`basic.${profession}.${element}`, `${PROFESSION_VI[profession]} hệ ${ELEMENT_NAMES[element]}`, { profession, element }));
      recipes.push(r(`basic.${profession}.${element}`, `know.basic.${profession}`, ELEMENT_CARRIER[element], roleId, `${PROFESSION_VI[profession]} theo hệ ${ELEMENT_NAMES[element]}`));
    }
    nodes.push(know(`skill.${c.id}`, c.skill, "tuyet-chieu", `Tuyệt chiêu riêng của tướng thường ${c.id}`));
    recipes.push(r(`skill.${c.id}`, `mat.${c.first}`, `mat.${c.second}`, `know.skill.${c.id}`, `Hai thứ gợi tới tuyệt chiêu “${c.skill}”`));
    const name = companionById(c.id)!.name;
    nodes.push({
      ...hero(c.id, name, "thuong", [{ kind: "skill", text: c.fullSkill ?? c.skill }], `${PROFESSION_VI[profession]} hệ ${ELEMENT_NAMES[element]}, tuyệt chiêu mang tên “${c.skill}”.`, undefined, "pack-3"),
    });
    recipes.push(r(c.id, roleId, `know.skill.${c.id}`, `hero.${c.id}`, `${PROFESSION_VI[profession]} hệ ${ELEMENT_NAMES[element]} dùng “${c.skill}”`));
  }
  return { nodes, recipes };
}

const PACK_3_CONTENT = buildPack3();

const commonersOf = (profession: Profession) =>
  COMMONERS.filter((c) => rosterCharacter(c.id)?.profession === profession).map((c) => `hero.${c.id}`);

export const PACK_3: Pack = {
  id: "pack-3",
  nameVi: "Gói 3: Tướng thường",
  contentVersion: 2,
  // Chờ Shan duyệt công thức, lời dẫn và vàng thành tựu.
  // Shan duyệt công thức, lời dẫn và vàng thành tựu ngày 04/11/2026; mở cùng cờ TAM_TUONG_KY_ENABLED.
  status: "published",
  nodes: PACK_3_CONTENT.nodes,
  recipes: PACK_3_CONTENT.recipes,
  // Đề xuất: mỗi nghề đủ 7 tướng 250 vàng (8 bộ), đủ 56 tướng thường 1 500.
  achievementSets: [
    ...(Object.keys(PROFESSION_VI) as Profession[]).map((p) => ({
      id: `ttk.pack-3.${p}`,
      title: `Tầm Tướng Ký: đủ bảy ${PROFESSION_VI[p].toLowerCase()} thường`,
      gold: 250,
      heroIds: commonersOf(p),
    })),
    { id: "ttk.pack-3.all", title: "Tầm Tướng Ký: đủ Gói 3", gold: 1500, heroIds: COMMONERS.map((c) => `hero.${c.id}`) },
  ],
};

/**
 * Gộp các gói thành một sổ: node và công thức trùng ID chỉ giữ một bản (gói sau không được đổi nghĩa ID đã có).
 * Thành tựu của từng gói giữ nguyên.
 */
export function mergePacks(id: string, nameVi: string, packs: readonly Pack[]): Pack {
  const nodes = new Map<string, CatalogNode>();
  const recipes = new Map<string, Recipe>();
  for (const p of packs) {
    for (const n of p.nodes) if (!nodes.has(n.id)) nodes.set(n.id, n);
    for (const x of p.recipes) if (!recipes.has(x.id)) recipes.set(x.id, x);
  }
  return {
    id,
    nameVi,
    contentVersion: Math.max(...packs.map((p) => p.contentVersion)),
    status: packs.every((p) => p.status === "published") ? "published" : "draft",
    nodes: [...nodes.values()],
    recipes: [...recipes.values()],
    achievementSets: packs.flatMap((p) => p.achievementSets ?? []),
  };
}

/** Sổ gộp Gói 1 + Gói 2 (khi cờ Gói 2 bật). */
export const PACK_1_2: Pack = mergePacks("pack-1-2", "Gói 1 + Gói 2", [PACK_1, PACK_2]);
/** Sổ gộp ba gói (khi cờ Gói 3 bật; Gói 3 cần Gói 2). */
export const PACK_1_2_3: Pack = mergePacks("pack-1-2-3", "Gói 1 + Gói 2 + Gói 3", [PACK_1, PACK_2, PACK_3]);

/** Mọi node và công thức của mọi gói đã viết: khi rút một gói, sổ người chơi không mất khám phá của gói đó. */
export const KNOWN_NODE_IDS: ReadonlySet<string> = new Set(PACK_1_2_3.nodes.map((n) => n.id));
export const KNOWN_RECIPE_IDS: ReadonlySet<string> = new Set(PACK_1_2_3.recipes.map((x) => x.id));

/** Sổ theo mã server trả về (`TtkView.packId`), để client vẽ đúng sổ đang chạy. Mã lạ thì dùng Gói 1. */
const PACKS_BY_ID: Readonly<Record<string, Pack>> = { "pack-1": PACK_1, "pack-1-2": PACK_1_2, "pack-1-2-3": PACK_1_2_3 };
const CATALOG_CACHE = new Map<string, Catalog>();
export function catalogForPack(packId: string | undefined): Catalog {
  const pack = (packId && PACKS_BY_ID[packId]) || PACK_1;
  let hit = CATALOG_CACHE.get(pack.id);
  if (!hit) CATALOG_CACHE.set(pack.id, (hit = buildCatalog(pack)));
  return hit;
}

/** Sổ server đang chạy theo cờ: Gói 1; Gói 1 + 2; hoặc cả ba gói (Gói 3 cần Gói 2). */
export function activePack(pack2: boolean, pack3 = false): Pack {
  if (pack2 && pack3) return PACK_1_2_3;
  return pack2 ? PACK_1_2 : PACK_1;
}

/** Tập con của một pack gồm các tướng chọn và mọi node, công thức trên đường tới họ (cùng ID). */
export function subPack(pack: Pack, id: string, nameVi: string, heroIds: readonly string[]): Pack {
  const byResult = new Map(pack.recipes.map((x) => [x.result, x]));
  const keep = new Set<string>(pack.nodes.filter((n) => n.kind === "element").map((n) => n.id));
  const visit = (nodeId: string) => {
    if (keep.has(nodeId)) return;
    keep.add(nodeId);
    const x = byResult.get(nodeId);
    if (x) {
      visit(x.first);
      visit(x.second);
    }
  };
  heroIds.forEach(visit);
  return {
    id,
    nameVi,
    contentVersion: pack.contentVersion,
    status: "draft",
    nodes: pack.nodes.filter((n) => keep.has(n.id)),
    recipes: pack.recipes.filter((x) => keep.has(x.result)),
    achievementSets: [
      { id: `ttk.${id}.lichSu`, title: "Tầm Tướng Ký: đủ tướng lịch sử gói thử", gold: 200, heroIds: heroIds.filter((h) => pack.nodes.find((n) => n.id === h)?.tier === "lichSu") },
      { id: `ttk.${id}.all`, title: "Tầm Tướng Ký: đủ gói thử", gold: 1000, heroIds },
    ],
  };
}

/** Slice 3 tướng (LT-01): Nguyễn Bặc, Lê Hoàn, Minh Nguyệt; tập con của Gói 1, dùng cho test. */
export const SLICE_PACK: Pack = subPack(PACK_1, "slice-1", "Slice thử nghiệm", ["hero.nguyenBac", "hero.leHoan", "hero.minhNguyet"]);

/** Gói server đang chạy khi cờ bật. */
export const ACTIVE_PACK: Pack = PACK_1;

/**
 * Gói đã duyệt nội dung: thành tựu của chúng nằm trong danh sách thành tựu. Trang Nhiệm vụ chỉ hiện thành tựu `ttk.*` khi
 * cờ TAM_TUONG_KY_ENABLED bật; cờ tắt thì không ai có tiến độ nên cũng không nhận được.
 */
export const PUBLISHED_PACKS: readonly Pack[] = [PACK_1, PACK_2, PACK_3].filter((p) => p.status === "published");

/** Bậc và nghề/hệ đọc từ roster, không chép vào catalog. Đinh Bộ Lĩnh chưa có (P-27, gói 2). */
export function rosterCharacter(characterId: string): CharacterInfo | undefined {
  // Đinh Bộ Lĩnh là nhân vật chính, nghề/hệ đổi theo người chơi; trong Tầm Tướng Ký là bậc đặc biệt (A-21, P-27).
  // Nghề/hệ dưới đây là mặc định của hồ sơ mới, chỉ để hiển thị.
  if (characterId === "dinhBoLinh") return { profession: "tuongSi", element: "moc", tier: "dacBiet" };
  const special = specialById(characterId);
  if (special) return { profession: special.profession, element: special.element, tier: "dacBiet" };
  const c = companionById(characterId);
  if (!c) return undefined;
  return { profession: c.profession, element: c.element, tier: isHero(c.id) || isWarlord(c.id) ? "lichSu" : "thuong" };
}

/** Phụ thuộc mặc định trong core; chân dung nằm ở tầng app nên test truyền vào. */
export const CORE_CATALOG_DEPS: CatalogDeps = {
  character: rosterCharacter,
  hasHistorySource: (id) => historySource(id) !== undefined,
};
