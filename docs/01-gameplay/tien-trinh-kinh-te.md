# Tiến trình & kinh tế

> Cập nhật: 24/12/2026 (mục 1.2 Đột phá)
> Trạng thái: **IMPLEMENTED**
>
> Làm ở giai đoạn 3–4 (xem [Lộ trình](../09-roadmap/lo-trinh.md)). Phần cấp, điểm kỹ năng, nâng kỹ năng và phần thưởng cuối trận đã có logic trong `src/core/progress/` (19/10/2026), chơi thử được ở chế độ Tiến trình của `/demo`. Số liệu dưới đây là điểm xuất phát do Claude đặt, chờ Shan duyệt.

## 1. Kinh nghiệm & cấp độ

- Kinh nghiệm **tích lũy để lên cấp**, không bao giờ mất.
- Mỗi lần lên cấp nhận **điểm kỹ năng**.
- Kinh nghiệm thu được trong trận được chia lúc kết thúc trận:
  - **3vs3:** chia đều cho 3 người.
  - **1vs1:** nhân vật chính nhận toàn bộ.

### 1.1 Số liệu (điểm xuất phát, 19/10/2026)

| Mục | Giá trị |
|---|---|
| Cấp tối đa | 30 |
| Kinh nghiệm lên cấp kế tiếp | 100 + 40 × (cấp − 1): cấp 5 cần 640 tổng, cấp 10 cần 2 340, cấp 20 cần 8 740 |
| Kinh nghiệm cơ bản mỗi người ra trận | Thắng 60, thua 20 |
| Mỗi ô sách | 5 kinh nghiệm, cộng vào phần chia đều |
| Chỉ số theo cấp | Máu, ATK, DEF gốc +3% mỗi cấp trên 1 (cấp 30: ×1.87) |
| Điểm kỹ năng | 1 điểm mỗi lần lên cấp (29 điểm ở cấp 30) |
| Nâng kỹ năng | Cấp 1→2 và 2→3: 1 điểm; 3→4 và 4→5: 2 điểm (6 điểm cho 1 kỹ năng lên cấp 5) |
| Mở ô kỹ năng | Ô 1–2 cấp 1, ô 3 cấp 5, ô 4 cấp 10 (tuyệt chiêu), ô 5 cấp 15, ô 6 cấp 20; như nhau cho nhân vật chính và nhân vật kèm |

- Kinh nghiệm cả phe = 60 (hoặc 20) × số người + 5 × số ô sách, rồi chia đều. Mô phỏng: mỗi phe ghép khoảng 17 ô sách và 17 ô vàng mỗi trận, nên một trận 1vs1 thắng cho khoảng 150 kinh nghiệm (cấp 5 sau khoảng 4–5 trận thắng, cấp 10 sau khoảng 15, cấp 20 sau khoảng 60); 3vs3 mỗi người khoảng 90.
- Mọi nhân vật nâng kỹ năng **theo ô** (ô 1–6), không theo từng kỹ năng, nên nhân vật chính đổi nghề/nguyên tố trước trận không mất điểm đã tiêu. Từ 20/10/2026 nhân vật kèm cũng vậy ([Danh sách nhân vật](../03-characters/danh-sach-nhan-vat.md#1-khung-chung-của-nhân-vật-kèm)); hồ sơ cổ nâng chiêu nghề được hoàn đúng điểm đã chi; hồ sơ khóa ô giữ nguyên, kể cả ô tạm khóa theo mốc mới ([20](../03-characters/ky-nang/README.md)).
- Mỗi nhân vật có 6 chủ động (36 điểm để nâng hết) và 4 bị động mở cấp1 không nâng riêng theo [thiết kế22](../03-characters/ky-nang/README.md); chỉ có 29 điểm ở cấp 30, nên phải chọn ô nào nâng trước; bảy điểm còn lại đến từ [đột phá](#12-đột-phá-sau-cấp-30-24122026).
- Đối thủ AI cùng cấp dùng tiến trình tự dựng: tiêu đều điểm vào kỹ năng thấp nhất (tùy tướng chiến dịch còn mua cả hai chiêu nhánh và luân phiên mang một).
- Lịch sử trước cải tổ 22/10/2026: mô phỏng `pnpm sim -- --level N` (180 trận, AI Thường, Mộc): 3vs3 phe nhân vật chính thắng 62% ở cấp 1, **77% ở cấp 5** (ô 3 mở ra khi nhân vật kèm mới có chiêu nhánh), 62% ở cấp 10 và 20, 60% ở cấp 30; Luyện tập mở hết là 67%. 1vs1 49–59%. Trung vị 3vs3 ở cấp 30 là 33.5 lượt mỗi phe, dài hơn mục tiêu 20–30 vì máu tăng theo cấp nhanh như sát thương mà Tinh thần mới giảm từ lượt 25.

### 1.2 Đột phá sau cấp 30 (24/12/2026)

Cấp tối đa vẫn là 30. Kinh nghiệm nhận thêm sau đó, kể cả phần đã dư từ trước, dùng để đột phá năm bậc cho chính người đó. Bấm nút ở thẻ Tổng quan trong Doanh Trại; không tốn vàng. Số liệu do Claude đặt, chờ Shan duyệt.

| Bậc | Kinh nghiệm cần thêm | Máu, Công, Thủ gốc | Điểm kỹ năng |
|---|---|---|---|
| 1 | 2 000 | +3% | 1 |
| 2 | 3 000 | +3% | 1 |
| 3 | 4 000 | +3% | 1 |
| 4 | 5 000 | +3% | 2 |
| 5 | 6 000 | +3% | 2 |
| Tổng | 20 000 | +15% | 7 |

- 3% tính trên chỉ số cấp 1, bằng đúng một cấp. Đủ năm bậc thì Máu, Công, Thủ ở cấp 30 tăng khoảng 8%, và 29 + 7 = 36 điểm vừa đủ nâng hết sáu ô.
- Tổng 20 000 gần bằng quãng đường từ cấp 1 tới cấp 30 (19 140), tức khoảng 220 trận thắng 3vs3 hoặc 80 sách kinh nghiệm (9 600 vàng) cho một tướng.
- Kinh nghiệm không bị trừ: `progress.breakthrough` ghi bậc đã làm, mỗi bậc cần tổng kinh nghiệm cao hơn (`breakthroughTotalXp`). Hồ sơ cũ không có trường này là bậc 0.
- **Phá Doanh không tính** phần chỉ số của đột phá, cho cả đội đánh lẫn đội phòng thủ (`arenaTeam`), cùng tinh thần với trần trang bị. Điểm kỹ năng đã nhận thì vẫn dùng. Thư Hùng và các chế độ khác tính đủ.
- Đối thủ máy không đột phá.
- Mô phỏng 1 000 trận 3vs3 mỗi dòng, cấp 30, AI Thường, cả hai phe tiêu đều điểm kỹ năng, đội đột phá đấu đội chưa đột phá:

| Đội đột phá | Tỉ lệ thắng |
|---|---|
| Bậc 1 | 54,1% |
| Bậc 2 | 57,7% |
| Bậc 3 | 59,0% |
| Bậc 4 | 62,5% |
| Bậc 5 | 65,2% |
| Bậc 5, chỉ tính chỉ số | 62,2% |
| Bậc 5, chỉ tính điểm kỹ năng | 52,3% |
| Bậc 5, cả hai phe mặc đủ đồ Tím +5 | 62,6% |

## 2. Vàng

- Dùng để mua nhân vật kèm, mua trang bị, và đổi lương (**10 vàng = 10 lương**).
- **Không chặn cày** (Shan chốt 18/10/2026): không có trần vàng hay sách mỗi trận, không giảm dần theo số lượt. Thua trận vẫn **giữ 100%** vàng và sách đã nhặt.
  - **Đầu hàng** (Shan chốt 23/12/2026; bỏ dở quá 24 giờ áp cùng luật): không có kinh nghiệm và đồ rơi. Trước lượt 5 của phe thì mất cả vàng đã nhặt, từ lượt 5 trở đi thì giữ. Trấn Ải đã vượt đợt nào thì theo luật Trấn Ải ở dòng dưới.
  - **Trấn Ải** (Shan chốt 23/12/2026, `SURVIVAL_WIN_WAVES`): vượt từ 3 đợt mới tính là thắng trận (kinh nghiệm, 20 vàng thắng trận, đồ rơi, nhiệm vụ thắng trận). Dừng ở đợt 1 hoặc 2 thì tính như trận thua. Vàng theo đợt, điểm mùa và kỷ lục không đổi.
  - Chấp nhận được vì BXH xếp theo tiến độ chiến dịch, người cày chỉ đi nhanh hơn chứ không ảnh hưởng ai.
  - Hệ quả: giá cửa hàng phải cân theo **người cày nhiều nhất**, không theo người chơi trung bình.

- Mỗi ô vàng: **3 vàng**; thắng trận thêm **20 vàng** (điểm xuất phát 19/10/2026, khoảng 70 vàng mỗi trận thắng). Đội có Mưu sĩ +10% vàng, đội có Quân sư +10% kinh nghiệm; không cộng dồn.

### 2.1 Thưởng bỏ quên và Hòm thư (Shan chốt 22/12/2026)

Thưởng đã đủ điều kiện mà người chơi quên bấm nhận thì server **tự nhận thay, phát đủ 100%**, rồi gửi một lá thư vào **Hòm thư** ở header để báo (mẫu "Thư hệ thống"). Vàng, phiếu, gói nguyên tố, Đá Cường Hóa cộng ngay lúc tự nhận; thư chỉ để báo, đọc xong xóa được, và tự xóa sau 30 ngày kể từ lúc gửi (`MAIL_KEEP_DAYS`, Shan 23/12/2026). Có thư mới thì lá mới nhất tự mở khi vào game.

| Nguồn | Khi nào tự nhận |
| --- | --- |
| Nhiệm vụ ngày/tuần | Lần ghi hồ sơ đầu tiên sau khi sang ngày/tuần (mở game, xong trận, điểm danh...), trước khi tiến độ kỳ cũ bị xóa. Phiếu Tầm Tướng Ký kèm như khi tự bấm. Áp cả lữ khách. |
| Thưởng hạng (Nhật Lệnh, Quần Hùng, Trấn Ải, Tháp Thiên Mệnh, Tầm Tướng Ký, Hành Thương Ký) | Kỳ đã khép **quá 1 ngày** mà chưa nhận, còn trong khung 7 kỳ. Dò mỗi ngày một lần khi mở game. Chỉ tài khoản đã ghi danh. |
| Ván thắng Trận Đồ | Kỳ đã khép quá 1 ngày mà chưa nhận. Dò cùng lúc với thưởng hạng. |

Điểm danh không tự làm (là việc người chơi chủ động). Mốc lãi ngày Hành Thương Ký chưa tự nhận. Tháp Thiên Mệnh tự nhận thưởng chu kỳ cũ từ trước (không gửi thư). Hòm thư là một mục trong menu avatar (chấm son ở avatar khi có thư chưa xem, Shan 23/12/2026). Code: `src/core/progress/autoRewards.ts`, `settleForgottenQuests` (profile.ts), `src/server/autoRewards.ts`, `src/app/game/mail/`.

## 3. Cửa hàng

- Bán nhân vật kèm (xem [Danh sách nhân vật](../03-characters/danh-sach-nhan-vat.md)) và trang bị cố định giá cao (xem [Trang bị](../04-equipment/trang-bi.md)).

- **Nhân vật kèm** (Claude đặt 19–20/10/2026, chờ Shan duyệt): 37 tướng thường giá 1 500 hoặc 3 000 vàng ([danh sách](../03-characters/danh-sach-nhan-vat.md#4-tướng-thường)) và 12 sứ quân giá 3 000 vàng, mỗi sứ quân mở bán sau khi qua màn chiến dịch của người đó ([danh sách](../03-characters/danh-sach-nhan-vat.md#6-sứ-quân)). Mua hết tốn khoảng 120 000 vàng, đủ dài cho người cày nhiều nhất. Mua bằng thao tác `buyCompanion` trên hồ sơ (server trừ vàng, kiểm tra màn đã qua); cửa hàng lọc được theo nghề và hệ.

- **Màn Cửa Hàng** (`/game/shop`, 31/10/2026): một trang riêng gom mua tướng (`buyCompanion`), trang bị Lục/Lam (`buyGear`) và vật phẩm (lương Bình Loạn, `buyFood`). Không thêm luật hay giá mới; chỉ dùng lại các thao tác hồ sơ sẵn có. Tab "Đội hình & cửa hàng" ở Hồ sơ vẫn giữ để đổi đội.

- **Phiếu Tầm Tướng Ký** (Shan cho bán 23/12/2026, giao Claude đặt giá): **300 vàng** một phiếu, bằng giá gói nguyên tố đầu tuần, khoảng bốn trận thắng. Chỉ bán cho người đã vào Tầm Tướng Ký, giữ tối đa 20 phiếu.

> TODO: danh sách trang bị cố định của cửa hàng và giá.
