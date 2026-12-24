# Reed Banner — Cường hóa trang bị, Đá Cường Hóa và sách kinh nghiệm

> Cập nhật: 24/12/2026 (trần +10, thưởng mốc, trả đá khi ghép)
> Trạng thái: **IMPLEMENTED** — đã có code; số liệu là điểm xuất phát, chờ Shan duyệt balance.

## Cường hóa trang bị

- Mỗi món trong kho có cấp cường hóa **+0..+10** (`GearItem.enhance`, không có là +0), thành công 100%. Trần nâng từ +5 lên +10 ngày 24/12/2026 (Shan chọn phần 2 của đợt nâng cấp).
- Mỗi cấp **+4% chỉ số riêng của món** (`ENHANCE_BONUS`). Chạm mốc **+5 cộng thêm 10%**, mốc **+10 cộng thêm 20%** (`ENHANCE_MILESTONES`), nên +5 là 30% và +10 là 70% (`enhanceBonus`). Nhân vào `itemStat` sau phẩm và hệ; không thêm chỉ số phụ, không đổi 9 ô, phẩm Trắng–Cam, thưởng bộ hay cộng hưởng. Quần Hùng vẫn chặn trang bị bằng `ARENA_GEAR_CAP`. Món đã +5 từ trước tự nhận phần thưởng mốc.
- Giá lên cấp +n+1: **n+1 Đá Cường Hóa** và **20 × (n+1) × phẩm** vàng (`enhanceCostTo`; trước 24/12/2026 là 50). Một món lên +5 tốn 15 đá, lên +10 tốn 55 đá.
- Lên từng cấp hoặc **lên thẳng mốc kế**: trả tổng giá các cấp ở giữa, thiếu đá hoặc vàng thì không lên cấp nào.
- **Ghép ba món** giữ cấp cường hóa của món chính. Hai món phụ **trả lại một nửa số đá** đã dùng, làm tròn lên từng món (`mergeStoneRefund`); vàng không trả. Bán món không trả lại đá.
- Thao tác hồ sơ `{ type: "enhance", item, to? }` (`enhanceItem` trong `src/core/progress/inventory.ts`), server kiểm tra lại qua `/api/profile`. Giao diện: khung **Cường hóa** trong chi tiết món ở Kho đồ (Doanh Trại) với mười vạch, hai mốc to hơn; nhãn `+n` ở góc ô món, tên món ghi `+n`; khung Ghép đồ báo số đá trả lại.

### Mô phỏng 24/12/2026

3vs3, AI Thường, đội bốc ngẫu nhiên, hai bên cùng cấp và cùng đủ 9 món, 400 trận mỗi dòng (sai số khoảng 2,5 điểm):

| Phe mình và đối thủ | Phe mình thắng | Lượt mỗi bên (trung vị) |
|---|---:|---:|
| Cấp 30, đồ Cam +5 gặp +0 | 63% | 21,5 |
| Cấp 30, đồ Cam +10 gặp +0 | 82% | 21 |
| Cấp 30, đồ Cam +10 gặp +5 | 64% | 24 |
| Cấp 30, đồ Cam +10 gặp +10 | 51% | 25,5 |
| Cấp 20, đồ Lam +10 gặp +0 | 75% | 19 |
| Cấp 10, đồ Trắng +10 gặp +0 | 68% | 18 |

Chạy lại: `pnpm sim -- --gear-tier 5 --level 30 --enhance 10 --foe-enhance 0 --battles 400`.

Đinh Bộ Lĩnh Tướng sĩ cấp 30, đủ chín món Cam cùng hệ, không bộ nào đạt mốc:

| Cường hóa chín món | Máu | Công | Thủ | Tổng giá |
|---|---:|---:|---:|---|
| +0 | 1501 | 145 | 46 | |
| +5 | 1639 | 157 | 55 | 135 đá, 13.500 vàng |
| +10 | 1820 | 172 | 64 | 495 đá, 49.500 vàng |

## Đá Cường Hóa

Tiền tệ tài khoản (`profile.stones`). Nhận khi leo Tháp Thí Luyện, Tháp Thiên Mệnh như trước; từ 19/11/2026 mua thêm ở **Cửa Hàng › Vật phẩm** giá **200 vàng/viên** và tiêu khi cường hóa. Giữ tối đa 999.

## Sách kinh nghiệm

- Mua ở **Cửa Hàng › Vật phẩm** giá **120 vàng/cuốn** (`SHOP_ITEM_PRICE.xpBook`), giữ tối đa 999 (`profile.xpBooks`).
- Mỗi cuốn **+250 kinh nghiệm** (`XP_BOOK_XP`) cho một tướng đã có; lên cấp vẫn nhận điểm kỹ năng như thường. Dùng ở thẻ **Tổng quan** của tướng trong Doanh Trại (một cuốn, đủ để lên cấp kế hoặc đủ bậc đột phá kế, hoặc mười cuốn); không tiêu quá số cuốn cần để đủ năm bậc [đột phá](../01-gameplay/tien-trinh-kinh-te.md#12-đột-phá-sau-cấp-30-24122026).
- Thao tác hồ sơ `{ type: "buyItem", item: "stone" | "xpBook", amount }` và `{ type: "useXpBook", character, amount }` (`src/core/progress/profile.ts`).

## Giao diện vật phẩm

Ba vật phẩm (lương, Đá Cường Hóa, sách kinh nghiệm) có biểu tượng riêng: ảnh Shan vẽ ở `public/art/items/` (28/11/2026) trong khung tròn SVG (`src/app/game/art/items.tsx`), dùng chung một danh mục (`src/app/game/items/catalog.ts`) cho quầy **Vật phẩm** ở Cửa Hàng (lưới thẻ nhỏ: biểu tượng, giá, số đang có, nút +1/+10) và kệ **Vật phẩm** trong Kho đồ (Doanh Trại). Thêm vật phẩm mới là thêm một dòng danh mục và một ảnh.

## Còn mở

- Mô phỏng kinh tế đá và vàng 7/30/90 ngày; có cần giới hạn mua đá theo tuần không.
