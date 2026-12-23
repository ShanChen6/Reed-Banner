# Điền Trang Ký: làm phú hộ trên đất mười hai sứ quân

> Cập nhật: 27/11/2026 (bản thử đầu tiên)
> Trạng thái: **IMPLEMENTED (bản thử)** — Shan yêu cầu chế độ "phú hộ" theo thể loại cờ tỷ phú và chốt 9 mục thiết kế 27/11/2026. Lối chơi chung của thể loại (đổ xúc xắc, đi vòng, mua đất, xây nhà, thu tô); bàn, ô, quẻ, luật và hình tự làm, không chép trò nào (không đấu giá, không thẻ Cơ hội/Khí vận).

## 1. Định vị

Chế độ đấu trí 2–4 người theo lượt, không dùng bàn match-3. Thẻ ở mục **Giải đố** của Chiến trường (kicker "Đánh cờ"), đường dẫn `/game/tycoon`, scene `DIEN_TRANG_KY`.

Mã: lõi thuần `src/core/dien-trang-ky/` (`board.ts` bàn và số liệu, `game.ts` luật, `omens.ts` 18 quẻ, `bot.ts` máy theo tính cách), server `src/server/dienTrangKy.ts` + `src/server/db/dienTrangKy.ts` (bảng `dtk_matches`, `dtk_rewards`, migration `0020_dtk_matches`), API `src/app/api/tycoon/route.ts`, màn `src/app/game/dien-trang-ky/`. Test ở `tests/core/dien-trang-ky/` và `tests/server/dien-trang-ky.test.ts`. Tắt nhanh phần server bằng `DIEN_TRANG_KY_SERVER_ENABLED=false`.

## 2. Ba cách chơi (Shan chốt mục 5)

| Cách chơi | Chạy ở | Thưởng |
| --- | --- | --- |
| Đấu sứ quân có thưởng: một người với 1–3 sứ quân máy | Server trọng tài, máy đi ngay trong request | Vàng theo hạng |
| Cùng máy: 2–4 ghế, mỗi ghế là người ngồi chung máy hoặc sứ quân máy | Trình duyệt, lưu ván dở ở máy | Không |
| Thương hội (Shan 23/12/2026): Tìm trận ghép tới 4 người, quá 60 giây thì sứ quân ngồi vào ghế trống; hoặc mở phòng công khai, phòng khóa ([luật phòng](../README.md#510-phòng-và-tìm-trận-shan-23122026)), chủ phòng thêm sứ quân máy vào ghế trống rồi khai cuộc | Server trọng tài, hỏi lại mỗi 1,5 giây | Vàng theo hạng |

Mọi ván, kể cả đấu sứ quân (Shan 23/12/2026): mỗi quyết định 45 giây, vòng giờ chạy quanh thẻ người tới lượt. Đấu sứ quân thì đồng hồ dừng khi rời trang. Quá giờ thì tự đổ xúc xắc và chỉ đi tới ô: không mua, không xây, không mua lại, không chọn ô; tô bắt buộc vẫn nộp, thiếu tiền thì bán đất như máy (`timeoutAction`). Phòng mã quá giờ hai lần liền thì cứ thế đi thay tới khi người đó ra lệnh lại. Phòng chờ hết hạn sau 30 phút.

## 3. Bàn 40 ô (mục 2)

Lưới 11×11, Hoa Lư ở góc dưới phải, đi ngược chiều kim đồng hồ.

- **24 ô đất** chia 9 dãy mang tên vùng của 9 sứ quân: dãy đôi Đỗ Động (60 quan), dãy ba Hồi Hồ (80), Đường Lâm (100), Phong Châu (140), Tây Phù Liệt (180), Tiên Du (220), Siêu Loại (260), dãy đôi Đằng Châu (300) và Bố Hải Khẩu (350). Mỗi cạnh: cạnh 1 có 5 ô đất, cạnh 2 và 3 mỗi cạnh 6, cạnh 4 có 7. Ba sứ quân Nguyễn Khoan, Ngô Xương Xí, Lữ Đường không có dãy nhưng vẫn làm máy chơi.
- **4 danh thắng** ở giữa mỗi cạnh (ô 5, 15, 25, 35): Đền Hùng, Núi Tản Viên, Chùa Dâu, Tràng An. Giá 200 quan, không xây nhà; tô theo số danh thắng cùng chủ: 50, 100, 200, 400 quan. Chỉ mua được khi còn trống; đã có chủ thì không ai mua lại được (Shan chốt 27/11). Mở hội được như đất thường.
- **4 góc**: Kinh thành Hoa Lư (xuất phát, đi qua lĩnh 200 quan lương vòng), Lao Ngục (ô 10; dừng thường chỉ là ghé qua), Hội Cờ Lau (ô 20; mở hội trên một ô của mình: tô gấp đôi tới khi mở hội nơi khác), Bến Sông Đáy (ô 30; trả 50 quan tiền đò để tới ô bất kỳ).
- **8 ô riêng**: 4 Vận khí, Thuế đinh (một phần mười tiền mặt, ít nhất 20), Cống nạp (50 quan cộng 15 quan mỗi bậc nhà), 2 Sở Điền Địa (mua một ô đất trống bất kỳ theo giá gốc).
- **Bị giam**: rút quẻ “Bị quan bắt giam” thì về Lao Ngục, không lĩnh lương, hết lượt. Mỗi lượt sau đổ thử một lần: ra đôi thì ra và đi luôn (không được đổ thêm); hỏng 3 lần thì mãn hạn, đi theo lần đổ cuối. Đầu lượt có thể nộp 100 quan chuộc để ra rồi đổ như thường. Trong ngục vẫn thu tô. Phúc miễn tô chỉ còn qua quẻ “Phúc ấm tổ tiên”.

Thứ tự ô và tên ở `TILES` trong `board.ts`.

## 4. Lượt chơi

1. Đổ hai xúc xắc, đi đủ số ô. Đổ ra đôi được đổ thêm một lần, tối đa một lần mỗi lượt.
2. Xử ô dừng:
   - Đất trống: được mua, lúc mua được dựng luôn tới bậc 3.
   - Đất của mình: được xây thêm bậc.
   - Hộp mua đất và xây nhà luôn bày đủ sáu bậc (đất trống tới bậc cao nhất). Bậc đã qua ghi "Đã qua", bậc đang có ghi "Đang có", bậc chưa đủ tiền hoặc chưa được dựng thì khóa kèm lý do; chỉ bấm được bậc làm được (Shan 23/12/2026).
   - Đất người khác: **nộp tô hoặc mua lại** (mục 4). Mua lại tốn gấp đôi giá trị ô (đất và nhà), trả cho chủ đất, nhà giữ nguyên; mua xong còn tiền thì được xây thêm. Trang ấp và danh thắng không mua lại được. Đủ hay thiếu tiền mua lại đều dừng ở cùng một hộp hỏi, bấm Nộp tô mới trừ tiền (Shan 23/12/2026).
   - Ô riêng và góc như mục 3.
3. Hết lượt.

## 5. Nhà năm bậc (mục 3)

Giá đất khác nhau theo khu (60 tới 350 quan). Giá xây và tô đều tính theo phần trăm (Shan 27/11): giá xây theo giá đất của khu (`BUILD_RATE`), tô theo giá trị ngôi nhà, tức tổng vốn đã bỏ vào ô (`RENT_RATE`).

| Bậc | Tên | Giá xây (% giá đất) | Giá trị ô (lần giá đất) | Tô (% giá trị ô) | Ví dụ ô giá 200: tô |
| --- | --- | --- | --- | --- | --- |
| 0 | Đất (đã có chủ, chưa xây) | 100 (mua đất) | 1 | 15 | 30 |
| 1 | Nhà tranh | 50 | 1,5 | 30 | 90 |
| 2 | Nhà gỗ | 50 | 2 | 45 | 180 |
| 3 | Nhà ngói | 50 | 2,5 | 60 | 300 |
| 4 | Dinh thự | 50 | 3 | 70 | 420 |
| 5 | Trang ấp | 100, chỉ khi hùng cứ | 4 | 75 | 600 |

Nguyên tắc: một lần thu tô (chưa tính hùng cứ, lễ hội) không vượt giá trị ô. Bảng cũ (tô 4,5 lần giá đất ở Trang ấp) làm Dinh thự gỡ vốn sau một lần dừng.

- **Dãy và hùng cứ** (Shan chọn 27/11: 3 dãy đôi, 6 dãy ba): chỉ khi giữ đủ dãy mới nhân tô (Shan 27/11): dãy đôi nhân 1,5, dãy ba nhân 2. Giữ đủ dãy mới xây được Trang ấp.
- **Lễ hội nhỏ**: đầu ván chọn ngẫu nhiên theo seed 3 ô đất có lễ hội suốt ván (trên bàn nghiêng: dây đèn lồng lớn nhấp nháy và nhãn ×1,5 ở dải giá; ô chợ phiên của Hội Cờ Lau cũng có dây đèn và nhãn nhân tô, Shan 14/12/2026). Giá không đổi, tô nhân 1,5; cộng dồn với hùng cứ và Hội Cờ Lau.
- **Thiên tai** (Shan 27/11): người rút quẻ chọn một ngôi nhà của nhà khác (bậc 1 tới 4). Động đất: nhà đó sập một bậc. Bão lũ: nhà đó giữ nguyên bậc nhưng phải sửa 1 tới 3 lượt của chủ (ngẫu nhiên), trong lúc sửa không thu tô, người dừng chỉ được chọn mua lại hoặc đi tiếp. Hai hiệu ứng không xảy ra cùng lúc. Đất chưa xây và Trang ấp (nhà cao cấp) không bị ảnh hưởng. Không có nhà nào hợp lệ thì quẻ qua.
- **Nguyên tố** chỉ quyết định kiểu nhà (vật trên nóc, chi tiết), không đổi tô hay luật.
- **Màu nhà** (Shan 28/11): mỗi ghế một màu trong 8 màu (`DTK_COLORS`: đỏ son, lam, lục, vàng nghệ, tím, cam, hồng, chàm), tô mái nhà, viền ô đất, quân và khung tên, nên hai nhà cùng hệ vẫn phân biệt được. Người thật tự chọn; màu đã có người chọn bị khóa. Cùng máy: mỗi ghế người thật chọn hệ và màu riêng ở sảnh. Phòng mã (Shan 14/12/2026): server chia màu ngẫu nhiên trong các màu còn trống lúc mở hoặc vào phòng, trong phòng chờ đổi được sang màu chưa ai giữ, server từ chối màu trùng. Máy lấy màu còn trống.
- **Thứ tự đi** (Shan 14/12/2026): lúc khai cuộc bốc ngẫu nhiên thứ tự ghế (`seatOrder`) ở cả ba cách chơi. Vào ván hiện bảng thứ tự đi của từng nhà trước, xem xong mới có lượt đầu, kể cả khi máy bốc được lượt đầu (Shan 23/12/2026).
- **Hiển thị trong ván** (Shan 23/12/2026): quân đi tới nơi rồi mới hiện thông tin ô; tiền và tài sản trên thẻ đổi ngay theo việc đang diễn; ô thuế và cống nạp hỏi trước rồi mới trừ; hộp mua đất luôn hiện đủ giá các bậc, bậc không đủ tiền thì khóa; bấm một ô để xem, bấm chỗ khác trên bàn để đóng, thẻ thông tin ô tách khỏi kết quả xúc xắc; nút đổ thử và nộp tiền chuộc chỉ hiện ở lượt của mình; ô có lễ hội khác hẳn ô thường và mở hội xong là thấy ngay; nhật ký giữ mọi việc của ván.
- **Hoạt ảnh** (Shan 28/11): luật chạy xong ngay trong lõi, màn diễn lại nhật ký mới (`usePlayback.ts`): xúc xắc lăn khoảng nửa giây, quân nhảy từng ô (đi xa thì nhanh hơn, tối đa 1,5 giây), dừng một nhịp ở việc đáng đọc. Trong lúc diễn bàn giữ hình trước nước đi, nút khóa, máy chờ diễn xong mới đi. Máy bật giảm chuyển động thì diễn rút gọn.

## 6. Vận khí

18 quẻ thời loạn (`omens.ts`), xếp lại theo seed đầu ván rồi rút vòng: được mùa, giặc đốt kho, Hoa Lư ban thưởng, về Hoa Lư, lũ tràn bờ đê (20 quan mỗi bậc nhà), khao quân (trả mỗi người 30), các làng góp lễ (nhận của mỗi người 30), ngựa trạm gấp (tiến 3), sạt lở (lùi 3), thầy địa lý (tới ô đất trống gần nhất), phúc ấm (miễn tô một lần), bị quan bắt giam (vào Lao Ngục), gọi đò (tới Bến Sông Đáy), thợ làng dựng giúp (ô thấp nhất lên một bậc), thuế muối (một phần mười tiền mặt), thương lái trả nợ, động đất (chọn nhà người khác, sập một bậc), bão lũ (chọn nhà người khác, phải sửa); xem Thiên tai ở mục 5.

## 7. Hết tiền và kết thúc (mục 6, 7)

- Thiếu tiền thì chọn một hay nhiều ô đất để bán lại cho triều đình được nửa giá trị; bán một lần, được bán dư số đang thiếu để giữ tiền (Shan 23/12/2026). Bán hết vẫn thiếu là **phá sản**: tiền còn lại về chủ nợ, đất về trống, rời ván. Không đổi hay bán đất giữa người chơi.
- Rời ván giữa chừng tính như phá sản.
- **Thắng ngay** (Shan 27/11): giữ hết đất trên một cạnh bàn (không tính danh thắng), hoặc giữ đủ bốn danh thắng. Người thắng xếp hạng nhất, những người còn lại xếp theo tài sản.
- Không ai thắng ngay thì chơi tới khi chỉ còn một người. Ván trên server hay cùng máy (Thư hùng, Shan 14/12/2026) mà không còn người thật nào thì chốt ngay, xếp các máy còn lại theo tài sản. Chốt an toàn 1.600 lượt (chạy thử chưa ván nào chạm).
- Xếp hạng: người còn lại hạng nhất, rồi ngược thứ tự phá sản.

## 8. Thưởng (mục 8)

Vàng theo thứ hạng trong ván (mức Claude đặt, chờ Shan duyệt; `DTK_GOLD` trong `board.ts`):

| Số người | Hạng 1 | Hạng 2 | Hạng 3 | Hạng 4 |
| --- | --- | --- | --- | --- |
| 2 | 40 | 0 | | |
| 3 | 60 | 25 | 0 | |
| 4 | 80 | 40 | 15 | 0 |

Mỗi tài khoản tối đa 3 ván có vàng mỗi ngày (giờ Việt Nam). Không có xếp hạng mùa. Ván cùng máy không có vàng.

## 9. Máy chơi

Mười hai sứ quân, mỗi người một tính cách (cùng tên bộ tính cách của bot nhân vật): Mãnh công (Phạm Bạch Hổ, Lý Khuê, Nguyễn Siêu) mua hăng, xây cao, giữ ít tiền; Thủ thành (Nguyễn Khoan, Kiều Thuận) giữ tiền chắc; Mưu phá (Ngô Xương Xí, Ngô Nhật Khánh) chuyên mua lại để phá hùng cứ; Tích lực (Kiều Công Hãn, Lữ Đường) gom đất trước, đủ tiền mới xây; Liều lĩnh (Đỗ Cảnh Thạc); Lão luyện (Trần Lãm); Tùy cơ (Nguyễn Thủ Tiệp) giàu thì giữ, nghèo thì liều. Máy chỉ nhìn bàn như người chơi, không biết trước xúc xắc hay quẻ. Máy nghĩ nhanh chậm theo tính cách (Shan 13/12/2026): Mãnh công, Liều lĩnh đổ và quyết gần như ngay; Thủ thành, Lão luyện chờ 1 tới 1,5 giây; mỗi quyết định không quá 2 giây. Lượt của máy hay nhà khác không hiện bảng lệnh, thẻ nhà tới lượt sáng nhịp theo màu nhà.

Chạy thử 300 ván mỗi cỡ (máy với máy, có thắng ngay, máy gặp danh thắng là mua khi chưa tới hai nhà giữ danh thắng, sau đó cân theo tiền; mua lại để chặn): trung vị 75 / 112 / 150 lượt cho 2 / 3 / 4 người (khoảng 38 / 37 / 38 vòng), không ván nào chạm chốt an toàn. Cách kết thúc: đủ bốn danh thắng khoảng 47–50%, giữ hết một cạnh khoảng 22–25%, phá sản tới người cuối khoảng 27–31%.

## 10. Hình

Nhà năm bậc × bảy hệ đã có tranh (28/11): `public/art/dien-trang-ky/house/<bậc>-<hệ>.webp` cộng lớp mặt nạ `-mask.webp` tách từ vùng #ff00ff, game tô mặt nạ bằng màu ghế. Prompt nhà ở `/mnt/project-files/art/prompts/dien-trang-ky-nha.md`.

Quân là tượng tướng theo hệ (`public/art/dien-trang-ky/pawn/`). Trên bàn nghiêng, tám ô đặc biệt là vật đứng `public/art/dien-trang-ky/tiles/<loại ô>.webp`; bốn danh thắng có hai bậc `public/art/dien-trang-ky/scenic/<nơi>-<1|2>.webp` kèm mặt nạ cờ tô màu chủ (chưa có chủ thì màu trung tính), bậc 2 có đèn lồng hiện khi chủ giữ từ hai danh thắng (lúc tô tăng). Ô đặc biệt ngoài góc xếp như ô đất (nền tranh, tên, dải ghi việc của ô). Mọi tranh trên bàn (nhà, danh thắng, ô đặc biệt) đã cắt bỏ thành đế dày, chuẩn hóa mặt đế rộng 80% ảnh, tâm 50% 68%; nền ô dưới tranh cùng màu đất của tranh (nhà dùng màu cỏ chung) để tranh liền mặt bàn. Bàn phẳng ở màn thấp vẫn dùng icon vẽ bằng code. Thẻ quẻ (Shan gửi 14/12/2026): `public/art/dien-trang-ky/omens/<mã quẻ>.webp` và `mat-sau.webp` (512×768, đã cắt viền giấy và dấu góc); rút quẻ thì thẻ lật giữa bàn từ mặt sau sang tranh, game vẽ khung (quẻ lành viền vàng đồng, quẻ dữ viền son), tên và lời quẻ, giữ tới lần đổ xúc xắc kế tiếp (`OmenCard.tsx`). Tranh thẻ `public/art/home/dien-trang.webp` (đổi tên 23/12/2026 để bộ nhớ đệm ảnh không trả tranh cũ), banner. Prompt ở `/mnt/project-files/art/prompts/dien-trang-ky.md`.
