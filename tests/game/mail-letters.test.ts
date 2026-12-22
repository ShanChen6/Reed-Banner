import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { AutoReward } from "../../src/core";
import { lettersOf, periodLabel } from "../../src/app/game/mail/letters";
import { MailList } from "../../src/app/game/mail/MailList";

const r = (x: Partial<AutoReward> & Pick<AutoReward, "source" | "key" | "period">): AutoReward => ({ gold: 10, at: 1, ...x });

describe("Hòm thư: gom thưởng tự nhận thành thư", () => {
  it("nhiệm vụ cùng ngày chung một thư, nhiệm vụ tuần thư riêng; thưởng hạng mỗi kỳ một thư; mới nhất lên đầu", () => {
    const letters = lettersOf([
      r({ source: "quest", key: "d.play3", period: "2026-11-03", gold: 60, at: 5 }),
      r({ source: "quest", key: "d.win2", period: "2026-11-03", gold: 80, tickets: 1, at: 5 }),
      r({ source: "quest", key: "w.win15", period: "2026-11-02", gold: 400, at: 4 }),
      r({ source: "rank", key: "daily", period: "2026-11-03", gold: 100, at: 9 }),
      r({ source: "formation", key: "dai-tran", period: "2026-11-02", gold: 300, bundles: 2, at: 7 }),
    ]);
    assert.deepEqual(letters.map((l) => [l.title, l.gold]), [
      ["Thưởng xếp hạng Nhật Lệnh", 100],
      ["Thưởng Trận Đồ – Đại trận", 300],
      ["Thưởng nhiệm vụ ngày", 140],
      ["Thưởng nhiệm vụ tuần", 400],
    ]);
    const day = letters[2]!;
    assert.deepEqual(day.lines, ["Đánh 3 trận", "Thắng 2 trận"]);
    assert.equal(day.tickets, 1);
    assert.deepEqual(day.ids, ["quest:d.play3:2026-11-03", "quest:d.win2:2026-11-03"]);
    assert.equal(letters[1]!.bundles, 2);
    assert.match(letters[0]!.body, /03\/11\/2026/);
  });

  it("kỳ dạng ngày đổi sang dd/mm/yyyy, dạng khác giữ nguyên", () => {
    assert.equal(periodLabel("2026-12-22"), "22/12/2026");
    assert.equal(periodLabel("c-12"), "c-12");
  });

  it("hòm thư trống báo chưa có thư và không có nút xóa; có thư thì có nút xóa", () => {
    const noop = () => {};
    const html = (letters: ReturnType<typeof lettersOf>) =>
      renderToStaticMarkup(createElement(MailList, { letters, seen: 0, busy: false, onRead: noop, onDeleteAll: noop }));
    assert.match(html([]), /Chưa có thư nào/);
    assert.doesNotMatch(html([]), /Xóa hết thư/);
    const one = html(lettersOf([r({ source: "rank", key: "daily", period: "2026-11-03" })]));
    assert.match(one, /Xóa hết thư/);
    assert.doesNotMatch(one, /Chưa có thư nào/);
  });
});
