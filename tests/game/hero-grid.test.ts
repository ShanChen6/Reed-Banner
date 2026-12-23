import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { filterHeroes } from "../../src/app/game/arena/HeroFilterBar";
import LeaderBuildPicker from "../../src/app/game/arena/LeaderBuildPicker";
import { ElementDropdown, ProfessionDropdown } from "../../src/app/game/art/KindDropdown";
import type { IconDropdownProps } from "../../src/components/ui/IconDropdown";

const heroes = [
  { id: "haVan", name: "Hà Vân", element: "kim", profession: "phapSu" },
  { id: "leThach", name: "Lê Thạch", element: "tho", profession: "binhLinh" },
  { id: "dinhBoLinh", name: "Đinh Bộ Lĩnh", element: "moc", profession: "tuongSi" },
] as const;

describe("lưới tướng Đấu người", () => {
  it("tìm tên không dấu, lọc theo hệ và nghề", () => {
    assert.deepEqual(filterHeroes(heroes, "ha van", "all", "all").map((h) => h.id), ["haVan"]);
    assert.deepEqual(filterHeroes(heroes, "dinh", "all", "all").map((h) => h.id), ["dinhBoLinh"]);
    assert.deepEqual(filterHeroes(heroes, "", "tho", "all").map((h) => h.id), ["leThach"]);
    assert.deepEqual(filterHeroes(heroes, "", "all", "phapSu").map((h) => h.id), ["haVan"]);
    assert.deepEqual(filterHeroes(heroes, "", "kim", "binhLinh"), []);
  });

  it("chọn nghề và hệ Đinh Bộ Lĩnh bằng hai ô thả xuống, hiện tên mục đang chọn", () => {
    const html = renderToStaticMarkup(createElement(LeaderBuildPicker, { element: "moc", profession: "tuongSi", onChange: () => {} }));
    assert.match(html, /aria-haspopup="listbox"[^>]*aria-label="Nghề của Đinh Bộ Lĩnh: Tướng sĩ"/);
    assert.match(html, /aria-haspopup="listbox"[^>]*aria-label="Hệ của Đinh Bộ Lĩnh: Mộc"/);
  });

  it("mục bị cấm ở lượt chọn 3vs3 không chọn được", () => {
    // Bảng của ô thả xuống chỉ vẽ khi mở, nên kiểm danh sách mục đưa vào ô.
    const disabled = (dropdown: { props: IconDropdownProps<string> }) => dropdown.props.options.filter((o) => o.disabled).map((o) => o.value);
    assert.deepEqual(disabled(ElementDropdown({ value: "moc", allLabel: null, banned: ["hoa"], onChange: () => {} })), ["hoa"]);
    assert.deepEqual(disabled(ProfessionDropdown({ value: "tuongSi", allLabel: null, banned: ["ySu"], onChange: () => {} })), ["ySu"]);
  });
});
