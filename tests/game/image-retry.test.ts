import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { retryUrl } from "@/app/imageRetry";

const HOST = "https://co-lau.example";

describe("Ảnh hỏng thì tải lại", () => {
  it("ảnh trong /art/ thêm số lần thử", () => {
    assert.equal(retryUrl("/art/home/trade.webp", HOST, 1), "/art/home/trade.webp?r=1");
    assert.equal(retryUrl(`${HOST}/art/home/trade.webp?r=1`, HOST, 2), "/art/home/trade.webp?r=2");
  });

  it("ảnh qua bộ thu nhỏ thì về tệp gốc", () => {
    assert.equal(retryUrl("/_next/image?url=%2Fart%2Fhome%2Ftrade.webp&w=640&q=75", HOST, 1), "/art/home/trade.webp?r=1");
  });

  it("bỏ qua ảnh máy chủ khác, ảnh dữ liệu và đường dẫn lạ", () => {
    for (const src of ["https://lh3.googleusercontent.com/a.png", "data:image/png;base64,AA", "/_next/image?url=https%3A%2F%2Fx.y%2Fart%2Fa.png", "/_next/image?url=%2F%2Fx.y%2Fart%2Fa.png", "/api/avatar"]) assert.equal(retryUrl(src, HOST, 1), null);
  });
});
