# Doanh Trại

> Cập nhật: 24/12/2026 (bảy chỉ số, Giải nghĩa, So sánh)
> Trạng thái: **IMPLEMENTED**

Doanh Trại thay tên hiển thị của màn Hồ sơ cũ (phân cảnh `PROFILE`). Đường dẫn giữ nguyên `/game/profile` để link cũ không hỏng. Mục Tài khoản (`/game/account`) không đổi. Code ở `src/app/game/profile/`.

## 1. Điều hướng

| Mục | Nội dung |
|---|---|
| Tướng sĩ | Danh sách mọi nhân vật đã có, chi tiết, trang bị, kỹ năng của từng người |
| Đội hình | Đội 3vs3: chủ tướng Đinh Bộ Lĩnh cố định và 2 nhân vật kèm (`chooseTeam`) |
| Kho đồ | Kho đồ (sức chứa `BAG_LIMIT`), lọc loại ô, mặc/tháo/bán, Ghép đồ |
| Cửa hàng | Nút riêng sang phân cảnh `SHOP` (tuyển tướng, mua trang bị, lương) |

Kỹ năng nâng theo từng nhân vật nên nằm trong chi tiết tướng sĩ (thẻ Kỹ năng), không có mục riêng. Chức năng của thẻ cũ "Đội hình & cửa hàng" chia sang mục Đội hình và Cửa hàng.

## 2. Tướng sĩ

- Desktop (từ 1024px): vùng trái khoảng 38% (tìm, Bộ lọc, sắp xếp, nhãn lọc xóa được, "n / tổng tướng sĩ", lưới thẻ cuộn riêng), vùng phải khoảng 62% (chi tiết cuộn riêng). Khung cao theo màn hình, tối thiểu 34rem nên màn thấp vẫn cuộn trang được.
- Máy tính bảng xoay ngang (Shan 24/12/2026: cột danh sách ít tướng, nhiều trang): bỏ cột danh sách, thay bằng nút **Đổi tướng** mở hộp chọn lớn và hai mũi tên sang tướng trước, tướng sau; tranh tướng lớn lên, thẻ Kỹ năng hiện đủ bốn kỹ năng (`PICK_IN_DIALOG`, biến thể `hero-dialog:`).
- Lưới chia trang (Shan 18/11/2026, thay nút "Hiện thêm tướng"). Từ 1024px danh sách không cuộn: số tướng mỗi trang tính theo chỗ trống, luôn đủ hàng, nút trang đứng yên ở đáy (`useFitPageSize`, Shan 23/12/2026); hẹp hơn thì mỗi trang 15 tướng. Trang trước/Trang sau và "Trang x/y" dưới lưới. Đổi tướng đang chọn, lọc hoặc sắp xếp thì mở trang có tướng đang chọn (không có thì trang đầu).
- Thẻ: chân dung, tên (tối đa 2 dòng), cấp, hệ, dấu cờ khi đang trong đội. Thẻ đang chọn viền vàng; lưới dùng mũi tên, Home, End.
- Tìm theo tên không dấu, không phân biệt hoa thường. Lọc theo hệ, nghề, trong/ngoài đội. Sắp xếp: đội hình trước, cấp giảm/tăng, tên. Không có lực chiến hay phẩm chất vì game chưa có các thuộc tính đó.
- Bộ lọc ẩn nhân vật đang xem thì chi tiết vẫn giữ người đó và danh sách báo rõ, có nút Bỏ lọc.
- Chi tiết: tên, cấp, hệ, nghề, trạng thái đội (Thêm vào đội hình = chọn người được thay); tranh với 9 ô trang bị (4 trái, 4 phải, vũ khí dưới); thẻ Tổng quan (kinh nghiệm, từ cấp 30 là tiến độ và nút [đột phá](../../01-gameplay/tien-trinh-kinh-te.md#12-đột-phá-sau-cấp-30-24122026), biểu đồ sáu trục, bảy chỉ số, một câu tả tướng theo sáu trục từ `heroTraits.ts`, tên chiêu ô 4), Kỹ năng (nâng theo ô), Chi tiết (tiểu sử). Rê chuột (hoặc giữ tiêu điểm) vào ô trang bị thì hiện chỉ số món, bộ và cộng hưởng (Shan 23/12/2026). Vàng là tài nguyên chung nên ở thanh trên, không nằm trong chỉ số.
- **Bố cục không cuộn từ 1280px (Shan 22/12/2026):** ba cột danh sách (30%), tranh với 9 ô (cố định, cao bằng cột), ba thẻ Tổng quan/Kỹ năng/Chi tiết (cột tự cuộn khi nội dung dài). Dưới 1280px vẫn xếp dọc như cũ. Hệ và nghề của Đinh Bộ Lĩnh là hai ô thả xuống trên dòng tên và cấp (Shan 23/12/2026). Danh sách một trang vẫn hiện hàng phân trang (Shan 23/12/2026). Bỏ hàng tiêu đề "Tướng quân 77" ở danh sách (trùng thẻ và dòng đếm). Bộ lọc là bảng nổi đè lên lưới, lọc ngay khi bấm.
- **Hàng nâng cấp (Shan 24/12/2026: "làm đơn giản, không tốn nhiều không gian"):** một hàng gồm thanh kinh nghiệm cần để lên cấp, số sách (bớt, gõ số, thêm) và icon sách, bấm icon là dùng ngay; không ghi sẽ lên cấp mấy. Mở ra đã chọn sẵn đủ sách cho cấp kế, phần nhạt trên thanh là kinh nghiệm sẽ thêm. Từ cấp 30 thì đủ sách là lên luôn một bậc đột phá; đã đủ kinh nghiệm mà chưa lên thì nút ghi "Đột phá". Hết sách thì khóa cả hàng. Kho đồ dùng chung hàng này (`LevelPanel.tsx`, số từ `booksToNextGrowth`).
- **Thẻ Kỹ năng (Shan 24/12/2026, bỏ kiểu xếp cả mười thẻ):** sáu chiêu chủ động và bốn bị động là ô biểu tượng, bấm ô nào mở một thẻ của chiêu đó (`SkillsTab.tsx`), mọi thiết bị. Ô chủ động ghi cấp chiêu hoặc cấp mở, có dấu cộng khi đủ điểm nâng. Luật chung đọc ở Hướng dẫn và Hợp Kích.
- **Bảy chỉ số (Shan 24/12/2026):** cạnh biểu đồ là Máu, Công, Thủ (kèm phần cộng từ đồ), Xuyên giáp, Hút máu, Sức hồi phục, Kháng khống chế; chỉ số không có thì mờ. Dưới biểu đồ có hai nút: **So sánh** (hộp đặt hai tướng cạnh nhau, hai hình chồng trên một biểu đồ, xem theo "Đang có" hoặc "Gốc cấp 1", số cao hơn tô xanh) và **Giải nghĩa** (mỗi chỉ số một dòng, nói số này làm được gì). Thẻ Kỹ năng ghi số sát thương sau phần trăm Công, chưa trừ Thủ và chưa tính khắc hệ. Luật và số: [Chỉ số nhân vật](../../03-characters/chi-so-nhan-vat.md). Cửa Hàng: rê hoặc chạm chân dung để xem chỉ số và chiêu trước khi mua.
- **Biểu đồ mạng nhện sáu tố chất** (Shan yêu cầu 23/12/2026): Máu, Thủ, Hồi phục, Khống chế, Sát chiêu, Công. Biểu đồ chỉ để xem, tính từ chỉ số gốc và bộ kỹ năng đã có rồi so với mọi tướng (`aptitudesOf`, `src/core/roster/aptitude.ts`); không phải chỉ số mới, không vào công thức trận.
- Bỏ ô đếm "Trang bị 8/9" và danh sách "Đang mặc" (23/12/2026): chín ô quanh tranh đã cho thấy món nào đang mặc, ô nào trống.
- **Tiểu sử (thẻ Chi tiết):** ngoại hiệu, một dòng phụ (phe, tuổi, quê, năm mất), lời giới thiệu 1–2 câu (`intro`), nút **Xem chi tiết** mở hộp giấy dó (FrameDialog) có chân dung, tiểu sử đầy đủ chia đoạn, tính cách, câu nói, Quan hệ (bấm tên để sang tướng đó nếu đã có).
- Bấm ô trang bị mở bảng chọn đồ của đúng ô: món đang mặc, món cùng ô trong kho (vũ khí: đúng nghề), ai đang dùng, so sánh chỉ số trước khi thay (`gearComparison`). Món đang ở người khác cần bấm xác nhận chuyển.
- Điện thoại: danh sách trước, chạm thẻ mở chi tiết. Trong chi tiết (24/12/2026, bớt hàng thẻ) ba thẻ của màn nhường chỗ cho một hàng dính đỉnh: mũi tên về danh sách, tên, cấp, hệ, nghề và nút đội; Tổng quan/Kỹ năng/Chi tiết là chữ gạch chân, bỏ khung con. Quay lại giữ chỗ cuộn, tìm kiếm và bộ lọc. Bảng chọn đồ là tấm trượt từ đáy.

## 3. Kho đồ

Kệ **Vật phẩm** (19/11/2026) cạnh Tất cả/Vũ khí/Phục sức/Trang sức: ô lương, Đá Cường Hóa, sách kinh nghiệm kèm số đang có (ảnh `public/art/items/` qua `art/items.tsx`, danh mục `items/catalog.ts`); bấm một ô thì khung phải ghi công dụng, nơi dùng và lối sang Cửa Hàng. Kho đồ cao hết màn (máy tính) và hiện **cả ô trống** (Shan 18/11/2026): không lọc thì lưới đủ `BAG_LIMIT` ô, có lọc thì đủ trang cuối của kết quả. Mỗi trang 96 ô (8 cột điện thoại và máy tính bảng, 12 cột màn rộng), Trang trước/Trang sau ở đáy. Lọc Tất cả/Vũ khí/Phục sức/Trang sức và theo ô. Chọn món xem chỉ số, người đang dùng, Mặc (chọn nhân vật), Tháo ra, Bán. Khung Cường hóa (24/12/2026) có mười vạch, mốc +5 và +10 to hơn, hai nút lên một cấp và lên thẳng mốc kế; khay ghép ghi số đá trả lại. "Ghép đồ" mới mở khay 3 món; món không ghép chung được với món đầu bị làm mờ. Điều kiện, phí và kết quả ghép giữ nguyên (`mergeGear`).

## 4. Xem thử

Trang thử `/demo/barracks` (hồ sơ giả nhiều tướng) đã gỡ ngày 20/11/2026 khi dọn code thừa; thử danh sách dài bằng tài khoản thật hoặc e2e.
