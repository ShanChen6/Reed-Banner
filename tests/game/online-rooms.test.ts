// Phần thuần của các màn đấu người: nhớ ván dở theo từng cách chơi, và gom nhật ký Điền Trang Ký.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { DtkEvent } from "@/core/dien-trang-ky";
import { mergeLog } from "@/app/game/dien-trang-ky/useGameLog";
import { parseSavedMatches } from "@/app/game/rooms/savedMatch";

describe("Ván dở trên máy chủ", () => {
  it("mỗi cách chơi một ván, đọc được bản lưu cũ chỉ có một ván", () => {
    assert.deepEqual(parseSavedMatches('{"id":"a1","kind":"online"}'), { last: "online", ids: { online: "a1" } });
    assert.deepEqual(parseSavedMatches('{"last":"reward","ids":{"online":"a1","reward":"b2"}}'), { last: "reward", ids: { online: "a1", reward: "b2" } });
  });

  it("bản lưu hỏng thì bỏ qua, cách chơi gần nhất đã xóa thì lấy cách còn lại", () => {
    for (const raw of [null, "", "{", "null", "[]", '{"last":"online","ids":{}}', '{"last":"online","ids":{"online":3}}']) assert.equal(parseSavedMatches(raw), null, String(raw));
    assert.deepEqual(parseSavedMatches('{"last":"online","ids":{"reward":"b2"}}'), { last: "reward", ids: { reward: "b2" } });
  });
});

describe("Nhật ký Điền Trang Ký", () => {
  const salary = (n: number, amount = 200): DtkEvent => ({ n, seat: 0, k: "salary", amount });

  it("giữ việc cũ đã rơi khỏi trạng thái ván và nối việc mới theo thứ tự", () => {
    const kept = [salary(1), salary(2), salary(3)];
    assert.deepEqual(mergeLog(kept, [salary(3), salary(4)], 4).map((e) => e.n), [1, 2, 3, 4]);
    assert.equal(mergeLog(kept, [salary(2), salary(3)], 3), kept, "không có việc mới thì giữ nguyên mảng để React không vẽ lại");
  });

  it("ván khác thì bỏ nhật ký cũ", () => {
    const next = [salary(1, 50)];
    assert.equal(mergeLog([salary(1), salary(2)], next, 1), next);
    assert.equal(mergeLog([salary(1)], next, 5), next, "cùng số thứ tự mà khác nội dung");
  });
});
