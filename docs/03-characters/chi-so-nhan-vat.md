# Chỉ số nhân vật

> Cập nhật: 24/12/2026
> Trạng thái: **IMPLEMENTED** (Shan 24/12/2026: "thêm thông tin chỉ số cho nhân vật"; số liệu chờ Shan duyệt)

Nguồn chính cho Máu, Công, Thủ gốc và bốn chỉ số riêng của mọi nhân vật. Code: `src/core/roster/stats.ts` (số), `src/core/battle/state.ts` (`ExtraStats`), `src/core/battle/battle.ts` (cách tính). Luật trận chung ở [Trận đấu](../01-gameplay/tran-dau.md).

## 1. Bảy chỉ số

| Chỉ số | Tác dụng trong trận | Tăng theo cấp, trang bị |
|---|---|---|
| Máu | Hết thì gục | Có |
| Công | Nhân với hệ số của kiếm và chiêu | Có |
| Thủ | Giảm sát thương nhận vào: nhận `100 / (100 + Thủ)` | Có |
| Xuyên giáp | Đòn kiếm, chiêu, truy kích bỏ qua phần Thủ này của mục tiêu; nhân dồn với phần xuyên của chiêu và hệ Kim (20% và 25% là 40%) | Không |
| Hút máu | Hồi cho mình theo sát thương kiếm và chiêu vừa gây lên đối thủ, tính cả phần Khiên đỡ | Không |
| Sức hồi phục | Mọi lượng máu người này hồi cho mình và đồng đội tăng thêm phần này: ô tim, chiêu, truy kích, Hồi phục mỗi lượt, hút máu. Không tăng Khiên | Không |
| Kháng khống chế | Xác suất gạt Đóng băng hoặc Câm lặng; gạt được thì thẻ hiện chữ "Kháng" | Không |

- Bốn chỉ số sau là tỉ lệ cố định của từng người. Vắng mặt nghĩa là không có: trận lưu trước 24/12/2026, tùy tướng AI không có bảng và công trình chạy đúng như cũ, không tốn thêm lượt ngẫu nhiên.
- Không có chí mạng, né, điểm tiềm năng; trang bị không có chỉ số phụ.

## 2. Cách đặt số

- Mốc là bảng theo nghề. Mỗi tướng lệch quanh mốc theo lối đánh (Máu tối đa 20%, Công tối đa 12%) và có một tới ba chỉ số riêng. Người được chỉ số riêng mạnh thì bớt Máu hoặc Công.
- Giá trị quy đổi đo bằng 12.000 trận AI đấu AI 3vs3 (cấp 10, 20, 30; không đồ, đồ Lam, đồ Tím). Thêm 10% Máu tăng khoảng 2,5 điểm tỉ lệ thắng của đội; các chỉ số khác quy về cùng thước đo đó:

| Thêm | Tương đương thêm Máu |
|---|---:|
| 10% Công | 12% |
| 10% Thủ | 1% |
| 20% Xuyên giáp | 5% |
| 10% Hút máu | 9% |
| 20% Sức hồi phục | 5% |
| 40% Kháng khống chế | 2% |

- Giới hạn: Xuyên giáp 40%, Hút máu 15%, Sức hồi phục 50%, Kháng khống chế 60%.

## 3. Kết quả mô phỏng

Ngày 24/12/2026, AI Thường đấu nhau 3vs3, đội bốc ngẫu nhiên từ 76 tướng.

- **Giữa các tướng (10.000 trận với bảng cuối):** đội có một tướng bất kỳ thắng từ 44% tới 58%, phần lớn trong khoảng 47% tới 53%. Riêng sai số của phép đo đã là ±2,2 điểm. Độ lệch thật giữa các tướng (sau khi trừ sai số) còn khoảng một nửa so với khi dùng số chung theo nghề.
- **Thời lượng:** trung vị 17,5 lượt mỗi bên, như trước.
- **Độ khó khi đấu máy**, trước và sau, cùng đội và cùng cấp gợi ý (đo trước lần chỉnh nhỏ sáu tướng cuối cùng):

| Chế độ | Số trận mỗi bên | Trước | Sau |
|---|---:|---:|---:|
| Bình Loạn, 5 nhiệm vụ có trận (M15 tới M20) | 1.500 | 61% | 59% |
| Tái đấu sứ quân, bậc 1 | 900 | 45% | 46% |
| Tái đấu sứ quân, bậc 2 | 900 | 39% | 43% |
| Tái đấu sứ quân, bậc 3 | 900 | 36% | 40% |
| Trấn Ải cấp 10, số đợt trung bình | 60 lượt | 11,5 | 11,5 |

- **Tháp Thí Luyện:** 23 trên 100 tầng khó quá ngưỡng của tầng nên đã hạ `power` đối thủ và tăng `contentVersion`; cả 100 tầng đạt ngưỡng ở [luật hai tháp](../02-game-modes/dual-tower/00-02-rules.md).

Chạy lại: `pnpm sim -- --roster`, `pnpm sim -- --mission west`, `pnpm sim -- --raid 1`.

## 4. Bảng chỉ số cấp 1

Máu, Công, Thủ tăng 3% mỗi cấp trên 1 và mỗi bậc [đột phá](../01-gameplay/tien-trinh-kinh-te.md#12-đột-phá-sau-cấp-30-24122026). Ô trống là không có. `tests/core/battle/hero-stats.test.ts` kiểm bảng này khớp với code.

### Đinh Bộ Lĩnh và tùy tướng của sứ quân, theo nghề

| Nghề | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Tướng sĩ | theo lựa chọn | 500 | 55 | 10 | 15% | 4% | | 30% |
| Pháp sư | theo lựa chọn | 450 | 55 | 8 | 30% | | | 15% |
| Binh lính | theo lựa chọn | 575 | 45 | 14 | | | +20% | 40% |
| Y sư | theo lựa chọn | 475 | 45 | 10 | | | +30% | 10% |
| Mưu sĩ | theo lựa chọn | 475 | 50 | 10 | | 6% | | 30% |
| Quân sư | theo lựa chọn | 475 | 50 | 10 | 15% | | +15% | |
| Xạ thủ | theo lựa chọn | 475 | 55 | 9 | 30% | | | 10% |
| Sát thủ | theo lựa chọn | 450 | 58 | 8 | | 8% | | 20% |

### Tướng sĩ

| Tướng | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Trần Cương | Kim | 515 | 53 | 12 | 30% | | | 25% |
| Lý Liệt | Hỏa | 440 | 59 | 9 | 10% | 8% | | |
| Lâm Tùng | Mộc | 435 | 51 | 9 | | 15% | +10% | |
| Hồ Lãng | Thủy | 500 | 56 | 10 | | 8% | | 35% |
| Kha Sơn | Thổ | 585 | 52 | 13 | | | | 55% |
| Tống Tấn | Lôi | 440 | 55 | 10 | 25% | | | 20% |
| Hứa Lăng | Phong | 440 | 57 | 9 | 15% | 6% | | |
| Nguyễn Bặc | Hỏa | 475 | 56 | 11 | 10% | | | 50% |
| Phạm Bạch Hổ | Hỏa | 440 | 58 | 10 | | 15% | | |
| Lý Khuê | Kim | 475 | 56 | 10 | 40% | | | |
| Đỗ Cảnh Thạc | Thổ | 510 | 55 | 13 | 10% | | | 45% |

### Pháp sư

| Tướng | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Hà Vân | Hỏa | 390 | 57 | 7 | 20% | | | |
| Vi Lam | Thủy | 485 | 53 | 9 | | | +20% | 30% |
| Vũ Lôi | Lôi | 395 | 56 | 8 | 20% | | | 20% |
| Chu Ngân | Kim | 395 | 54 | 9 | 30% | | | 25% |
| Đàm Thảo | Mộc | 395 | 51 | 9 | | 8% | +15% | |
| Doãn Nham | Thổ | 470 | 52 | 11 | | | +10% | 40% |
| Liễu Yên | Phong | 420 | 56 | 7 | | 8% | | 30% |
| Đinh Liễn | Thủy | 475 | 55 | 9 | | | +10% | 60% |
| Kiều Công Hãn | Lôi | 390 | 56 | 7 | 20% | | | |
| Lữ Đường | Thủy | 400 | 56 | 9 | 15% | | +20% | |

### Binh lính

| Tướng | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Lê Thạch | Thổ | 675 | 44 | 18 | | | | 45% |
| Hoàng Mộc | Mộc | 595 | 44 | 13 | | | +30% | 15% |
| Cao Kiên | Kim | 625 | 45 | 18 | 20% | | | |
| Thái Hà | Thủy | 660 | 46 | 15 | | | +20% | 40% |
| Trương Viêm | Hỏa | 505 | 49 | 12 | | 12% | | |
| Ông Chấn | Lôi | 565 | 46 | 15 | | | | 60% |
| Mạnh Tường | Phong | 525 | 48 | 11 | 15% | 6% | | |
| Đinh Điền | Thổ | 605 | 46 | 16 | | | | 50% |
| Nguyễn Khoan | Thổ | 600 | 42 | 19 | | | +10% | 25% |
| Nguyễn Siêu | Hỏa | 545 | 47 | 15 | 10% | 8% | | |

### Y sư

| Tướng | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Mai Thanh | Thủy | 540 | 46 | 10 | | | +50% | 20% |
| Lục Diệp | Mộc | 500 | 45 | 9 | | | +50% | |
| Bạch Sương | Phong | 510 | 45 | 10 | | | +25% | 45% |
| Trần Ngọc | Kim | 480 | 47 | 12 | 20% | | +25% | |
| Hồng Đan | Hỏa | 440 | 49 | 10 | | 6% | +20% | |
| Mã Liên | Thổ | 525 | 42 | 13 | | | +35% | |
| Tiêu Minh | Lôi | 430 | 47 | 10 | 10% | | +30% | 15% |
| Trịnh Tú | Mộc | 525 | 45 | 11 | | | +50% | 25% |
| Kiều Thuận | Mộc | 510 | 43 | 11 | | | +50% | |

### Mưu sĩ

| Tướng | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Tô Kim | Kim | 445 | 50 | 11 | 30% | | | 20% |
| Ninh Hỏa | Hỏa | 425 | 52 | 9 | | 12% | | |
| Quách Ẩn | Thủy | 530 | 48 | 12 | | | +10% | 50% |
| Nhan Trúc | Mộc | 400 | 46 | 9 | | 6% | +15% | 15% |
| Mã Nhạc | Thổ | 500 | 47 | 13 | | | | 40% |
| Từ Kinh | Lôi | 450 | 53 | 9 | 20% | | | |
| Bùi Phiêu | Phong | 420 | 49 | 10 | | 6% | | 45% |
| Lưu Cơ | Kim | 445 | 50 | 11 | 20% | | | 45% |
| Ngô Xương Xí | Kim | 440 | 53 | 10 | 35% | | | |
| Nguyễn Thủ Tiệp | Thủy | 445 | 49 | 11 | | 10% | +20% | |

### Quân sư

| Tướng | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Phùng Phong | Phong | 500 | 50 | 10 | | 8% | | 35% |
| Tạ Thạch | Thổ | 535 | 48 | 14 | | | | 40% |
| Mạc Vân | Lôi | 480 | 51 | 10 | 15% | | | 30% |
| Nghiêm Thiết | Kim | 475 | 51 | 12 | 30% | | | |
| Sầm Tuệ | Mộc | 450 | 48 | 11 | | | +30% | |
| Vi Triều | Thủy | 525 | 51 | 10 | | | +15% | 45% |
| Tôn Diệm | Hỏa | 475 | 54 | 9 | | 12% | | |
| Lê Hoàn | Lôi | 450 | 53 | 11 | 20% | | | 35% |
| Trần Lãm | Thủy | 510 | 48 | 12 | | | +30% | 20% |
| Ngô Nhật Khánh | Phong | 420 | 52 | 9 | 15% | 10% | | |

### Xạ thủ

| Tướng | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Đoàn Cự | Kim | 550 | 56 | 11 | 40% | | | |
| Quản Hiên | Mộc | 465 | 54 | 9 | | 6% | +30% | |
| Thái Diệp | Thủy | 530 | 58 | 8 | | 10% | | 35% |
| Lý Diệm | Hỏa | 510 | 58 | 9 | 15% | | | 25% |
| Kha Thạch | Thổ | 535 | 52 | 13 | | | | 40% |
| Lương Triệt | Lôi | 485 | 56 | 9 | 30% | | | 20% |
| Giáp Yến | Phong | 560 | 57 | 9 | | 10% | | 35% |

### Sát thủ

| Tướng | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Phan Quyên | Kim | 475 | 58 | 9 | 35% | | | |
| Nông Sâm | Mộc | 400 | 58 | 8 | | 15% | +15% | |
| Âu Thu | Thủy | 485 | 59 | 9 | | 10% | | 40% |
| Tiết Dạ | Hỏa | 435 | 63 | 7 | | 15% | | |
| Cát Tàng | Thổ | 490 | 55 | 12 | 20% | | | |
| Mẫn Tuyên | Lôi | 440 | 60 | 7 | 30% | 6% | | |
| Liễu Thiều | Phong | 455 | 61 | 7 | 15% | | | 35% |

### Nhân vật đặc biệt

| Tướng | Hệ | Máu | Công | Thủ | Xuyên giáp | Hút máu | Sức hồi phục | Kháng khống chế |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Minh Nguyệt | Kim | 535 | 50 | 11 | | | +20% | 35% |
| Trần Vũ Phong | Phong | 480 | 52 | 9 | | 8% | | 40% |
