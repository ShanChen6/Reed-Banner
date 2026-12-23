# Giao diện Trận Đồ

> Cập nhật: 21/11/2026
> Trạng thái: **DRAFT** — sa bàn là bản đồ, màn chế độ và màn chơi chi tiết đã có code; ô che, 4 icon chướng ngại v1 và đủ 30 ảnh bản đồ thật (Shan tạo) đã tích hợp; Shan test lần 1 rồi góp ý.

Luật chơi ở [GDD Binh Pháp](../../02-game-modes/tran-do/gdd.md); tài liệu này chỉ nói về giao diện. Màn chơi nằm ở `src/app/game/formation/`.

## 1. Quyết định của Shan (02/11/2026)

1. **Sa bàn là một tấm bản đồ**; đặt quân vào thì ô sáng lên lộ mảnh bản đồ bên dưới; cơ chế chơi giữ nguyên.
2. **Một kho ảnh bản đồ xoay theo kỳ**, **địa danh thật của thời Loạn 12 sứ quân** (13 địa danh: Hoa Lư và 12 nơi của 12 sứ quân).
3. **Ô chưa mở** hiển thị bằng **ảnh che theo thiết kế**, đặc kín; **không** để ảnh mờ của bản đồ lộ ra vì dễ nhầm với ô đã mở.
4. **Chướng ngại có bốn biến thể** (núi, rừng, đầm lầy, thành lũy), cần icon riêng, không cần cầu kì nhưng có nét riêng; **ô chướng ngại không dùng ảnh bản đồ làm nền**.
5. **Quân** đủ huy hiệu nghề và hệ nhưng nhỏ vừa đủ.
6. **Hoàn thành một màn thì hiện ảnh đầy đủ** của màn đó.
7. **Chế độ tùy chỉnh** trong Chơi thường: chọn cột × hàng, nghề, hệ, quân đặc biệt (và chướng ngại).
8. Gợi ý giao diện màn chế độ và màn chơi: **triển khai trước**, Shan tham khảo thực tế rồi góp ý sau.

## 2. Đã code

- **Kho bản đồ** (`maps.ts`): 13 địa danh lấy từ danh mục sứ quân của Campaign V2 (`WARLORD_ENCOUNTERS`) cộng Hoa Lư. Bản đồ của một ván chọn bằng `mapFor(bậc, theme)`; `theme` suy từ seed (chơi thường) hoặc từ muối bí mật (xếp hạng) và như nhau với mọi người trong cùng kỳ, mỗi bậc lệch một khoảng nên cùng kỳ các bậc không trùng bản đồ. Thường/Khó đổi bản đồ mỗi ngày, Đại trận mỗi tuần (theo kỳ xếp hạng).
- **Ô che đặc kín** (`public/art/formation/fog.webp`, ảnh Shan tạo, đã duyệt 02/11/2026): nền sơn mài nâu với vân mây cuộn, đè hoàn toàn lên bản đồ. Ô mở thì ô che mờ dần (0,45 giây, tắt khi giảm chuyển động), ô trong suốt lộ bản đồ và viền sáng nhẹ. Ô vẫn sáng sau khi quân bị dọn (vệt khai thông).
- **Chướng ngại** (4 icon webp trong suốt ở `public/art/formation/obstacles/`, Shan tạo, "tạm được" ở v1): núi (đỉnh nhọn có tuyết), rừng (cụm cây tán tròn), đầm lầy (mặt nước gợn và cỏ lau), thành lũy (tường có lỗ châu mai và cổng). Mỗi ô một kiểu theo vị trí (như nhau cho mọi người chơi cùng bàn). Ô chướng ngại có nền đá tối riêng, không lấy ảnh bản đồ.
- **Quân**: chân dung tròn có bóng như con cờ đặt lên bản đồ, kèm **hai huy hiệu tròn nhỏ**: hệ (nền theo màu hệ) ở đáy trái, nghề (nền tối) ở đáy phải; kích thước theo ô, không nhỏ hơn 11px. Quân dung hợp dùng một huy hiệu sao đỏ ở giữa đáy. Quân Lệnh là con cờ sơn son chữ 令 có hai cờ lệnh bắt chéo (`public/art/formation/quan-lenh.webp`, Shan vẽ 21/11/2026); Thu Hồi là con cờ gỗ mun có bàn tay đồng nhấc quân chữ 收 (`thu-hoi.webp`); prompt ở /mnt/project-files/art/prompts/lenh-bai.md mục 3.
- **Hoàn thành**: quân và chướng ngại mờ đi (0,8 giây) để cả bản đồ hiện ra trên sa bàn, và khung kết quả hiện ảnh bản đồ đầy đủ kèm địa danh, một dòng giới thiệu và chú thích "tranh minh họa tái dựng, không phải bản đồ lịch sử chính xác" (theo [sổ nguồn sử](../../02-game-modes/campaign/history-sources.md): vị trí một số địa danh còn tranh luận, ví dụ Bình Kiều).
- **Tùy chỉnh** (`CustomForm.tsx`, trong Chơi thường): cột và hàng 3–10, chướng ngại 0–30%, Quân Lệnh 0–15%, Thu Hồi 0–10%, nhân vật dung hợp 0–10% (khóa tới khi có nhân vật được duyệt), chọn từng nghề (≥2) và từng hệ (≥2). Lựa chọn lưu ở máy; ván tùy chỉnh không ghi điểm cao nhất, không thưởng, không xếp hạng; engine kiểm lại giới hạn khi tạo và khi nạp ván.
- Ảnh giữ chỗ: tranh nền chiến dịch có sẵn (8 ảnh cho 30 bản đồ nên có lặp). Chúng cùng phong cách với ảnh thật sắp tới và cho thấy đúng hiệu ứng lộ dần.

## 3. Yêu cầu ảnh (cho họa sĩ)

**Prompt đầy đủ, dán được ngay, ở [prompt hình ảnh Trận Đồ](../../06-art/prompts/tran-do-hinh-anh.md)** (nguồn duy nhất, không lặp ở đây): 30 bản đồ (13 địa danh sứ quân và Hoa Lư, 7 địa danh Ngô – Đinh, 10 cảnh quan chung), ô che đặc kín và bốn icon chướng ngại. Kho **không giới hạn số ảnh**; cách thêm bản đồ mới ở mục 1.4 tài liệu đó.

Tóm tắt thông số: **tranh vẽ tay 2D điện ảnh đúng phong cách nền Bình Loạn** (cập nhật 02/11/2026, thay cho "bản đồ thủy mặc" của bản đầu vì ảnh tạo ra chưa đạt), ưu tiên vuông 2048×2048 WebP (16:9 vẫn dùng được, sa bàn cắt theo tỉ lệ bàn), chi tiết rải đều toàn khung, tông trung bình để chân dung quân đọc rõ; ô che lát được 256×256 đặc kín; icon chướng ngại 256×256 nền trong suốt.

## 4. Còn thiếu và rủi ro

- Ảnh thật chưa có: cần chỉnh lại độ tương phản của quân và ô che khi có ảnh thật.
- Ô nhỏ trên điện thoại (bàn 10×10 còn khoảng 33px, dưới mức 44px của nút điều khiển); hai huy hiệu bù bằng cỡ tối thiểu 11px nhưng vẫn rất nhỏ.
- Chưa có âm thanh (DEFERRED).
- Một số địa danh có định vị còn tranh luận (Bình Kiều); ảnh phải là tranh minh họa tái dựng và UI đã ghi chú như vậy.
- Kho có 30 bản đồ chọn theo băm nên một bản đồ có thể lặp lại trước khi hết vòng (không xoay tuần tự).

## 5. Màn chế độ (đã code, chờ Shan test lần 1)

Cấu trúc `ModeScreen.tsx` (Shan 18/11/2026): hàng thẻ **Chơi thường** (mặc định khi vào Trận Đồ) · **Xếp hạng** (chỉ khi xếp hạng bật) · **Chiến tích** · **Hướng dẫn**. Tên thẻ và nút không ghi "có thưởng", "tính hạng"; nút thẻ xếp hạng là Chơi / Tiếp tục / Xem ván.

- **Thẻ bậc dùng ảnh thumbnail cố định của bậc** (Shan chốt 06/11/2026, xem [lộ trình UI V2-02](../implementation/roadmap.md#v2-02--trận-đồ-ảnh-thumbnail-cố-định-cho-từng-bậc)). Thiết kế cũ (ảnh bản đồ phủ ô che lộ dần theo tiến độ, `MapCard.tsx`) đã bỏ; thành phần đó xóa 12/11/2026.
- **Thẻ xếp hạng gọn**: hàng nhãn tròn (cỡ bàn, đồng hồ kỳ "Còn 5 giờ 12 phút" theo giờ server, số người đã thắng, vàng hạng nhất), một khối trạng thái ván (chưa chơi; đang dở kèm thanh khai thông; đã thắng kèm điểm, hạng và thưởng dự kiến; đã thua), rồi nút. Không còn thang thưởng trên thẻ và khoảng trống cố định.
- **Chiến tích** gộp Bảng xếp hạng, Ban thưởng và Bộ sưu tập địa danh (thay hai thẻ Công trạng, Ban thưởng cũ): khung **Bậc Trận Đồ** theo số ván xếp hạng đã thắng (dải sáu bậc, Nhận thưởng một lần mỗi bậc, xem [GDD mục 12](../../02-game-modes/tran-do/gdd.md#12-xếp-hạng-và-thưởng-đã-code-mặc-định-tắt)); thưởng chờ nhận và nút Nhận ở đầu (chấm đỏ trên tên thẻ khi còn thưởng); chọn bậc Thường/Khó/Đại trận để xem bảng kỳ hiện tại kiểu bục vinh danh (`RankBoard`, top 20, thanh "Bạn") mỗi hạng có **chip thưởng cuối kỳ** cùng hàng với hạng và điểm, cả ở bục ba hạng đầu và thanh "Bạn" (`RewardChip`, trường `reward` của `RankBoard`); bảng luôn đủ **10 hạng** (hạng chưa có người hiện "Còn trống"), hơn 10 người thì danh sách cuộn trong khung 7 dòng; Shan 19/11/2026 bỏ thang thưởng và bảng thưởng theo hạng riêng; **bộ sưu tập địa danh** `n/30` (khai thông trọn một sa bàn, chơi thường hay xếp hạng, thì thêm địa danh). Xếp hạng tắt thì Chiến tích chỉ còn bộ sưu tập.
- Khách thấy thẻ Xếp hạng và Chiến tích có lời nhắc đăng nhập (không có bảng), chơi thường vẫn đầy đủ.

## 6. Màn chơi chi tiết (đã code, chờ Shan test lần 1)

- **Bản đồ là trung tâm**, vệt sáng quét qua hàng hoặc cột vừa dọn (0,7 giây; giảm chuyển động thì chỉ nháy sáng). Dòng dưới sa bàn nói ô đang rê "hàng x, cột y đặt được" đã bỏ (Shan 21/11/2026: không cần ghi rõ).
- **Lệnh bài** (`Hud.tsx`, `CommandCard`): thẻ giấy dó viền card (vạch đồng trong, bốn góc hoa văn); bên trái là tấm lệnh bài gỗ sơn son chữ 令 Shan vẽ (`public/art/formation/lenh-bai.webp`, 21/11/2026) có chân dung quân đang cầm lồng vào ô tròn giữa tấm; bên phải là biểu tượng lệnh bài nhỏ (`lenh-bai-icon.webp`) kèm chữ "Lệnh bài", tên lớn, nghề và hệ dạng nhãn tròn, rồi một dòng luật đặt quân của quân đó (quân đặc biệt: công dụng). Prompt ở /mnt/project-files/art/prompts/lenh-bai.md.
- **Thanh Bỏ Lệnh là ba ngọn lửa**: mỗi lần bỏ một ngọn bùng lên, ngọn cuối đổi màu đỏ khi bỏ nữa là thua; đặt quân thì dịu đi.
- **Bố cục hai cột** (Shan 21/11/2026, thay bố cục ba cột có vạch dọc): máy tính chia **cột màn chơi** và **cột hỗ trợ**, đều là card có góc hoa văn như các chế độ khác và cao bằng nhau. Cột màn chơi là khung sa bàn, phía sau phủ mờ tranh thẻ bậc (`public/art/formation/levels/<bậc>.webp`, tối dần ra mép; bậc tùy chỉnh dùng tranh Đại trận), dòng thông báo có nền tối ngay dưới bàn. Cột hỗ trợ: lệnh bài, card Bỏ Lệnh (ngọn lửa, tiến độ, nút gợi ý ô đặt kèm chữ), "Thống kê ván", rồi tranh kèm thơ lấp phần còn lại (`ColumnFill` mục `formation`: tranh `public/art/column-fill/formation.webp` Shan vẽ (sa bàn trong trướng tướng), thơ Nguyễn Trãi "Bình Ngô đại cáo" (Sơn xuyên chi phong vực ký thù…)). Phóng to màn chơi thì hai cột giãn hết chiều cao khung. Điện thoại xếp dọc, điều khiển ở thanh đáy.
- **Tiến độ** là thanh đầy dần kèm phần trăm; thống kê khô (điểm, quân đã đặt, hàng đã dọn, điểm cao nhất) luôn hiện trong thẻ "Thống kê ván" (Shan 24/12/2026: trang vừa một màn nên bấm mở thì bị khuất). Khối "Luật chơi" trong ván đã bỏ (Shan 20/11/2026): luật nằm ở thẻ Hướng dẫn.
- **Điện thoại**: thanh cố định ở đáy màn hình (`MobileBar`) có quân đang cầm thu nhỏ, ba ngọn lửa, nút Bỏ Lệnh và phần trăm khai thông, để ngón cái chạm tới; ẩn ở màn rộng.
- **Gợi ý ô đặt được** là nút biểu tượng tròn (sa bàn có chấm sáng) kèm chữ trong card Bỏ Lệnh ở cột hỗ trợ trên máy tính (21/11/2026), và trong thanh đáy trên điện thoại, thay nút chữ dưới bàn (Shan 20/11/2026); bật tắt, nhớ lựa chọn ở máy; **mặc định bật ở bậc Hướng dẫn, tắt ở các bậc khác** (đề xuất, chờ góp ý).
- **Hướng dẫn từng bước** ở Hướng dẫn (`TutorialTip`): bước 1 chạm ô đầu tiên, bước 2 luật kề và khớp, nhắc Bỏ Lệnh khi hết nước, nhắc dọn hàng; bấm "Đã hiểu" thì không hiện lại.
- **Kết quả**: sa bàn mờ quân và chướng ngại để hiện cả bản đồ; kết quả hiện thành hộp giữa màn (`ResultModal`, Shan 21/11/2026) có bản đồ đầy đủ kèm địa danh, nút Chơi lại / Đổi bậc (xếp hạng: Về danh sách) và "Ngắm bản đồ" để đóng hộp; cột hỗ trợ còn card kết quả gọn có nút "Xem kết quả" mở lại hộp. Thắng thì thêm vào bộ sưu tập.

## 7. Câu hỏi còn mở

1. Kho đã mở rộng lên 30 bản đồ (Cổ Loa, Đại La, Bạch Đằng, … và cảnh quan chung) và không giới hạn; còn địa danh nào anh muốn thêm?
2. Chọn bản đồ theo băm (có thể lặp trong vòng) hay xoay tuần tự để mỗi bản đồ xuất hiện đều?
3. Sau khi test lần 1: chỉnh gì ở mục 5 và 6 (mặc định gợi ý, độ lớn ô trên điện thoại, nội dung thẻ)?

## 8. Góp ý bản 2 (06/11/2026)

Shan góp ý sau khi chơi: ảnh thumbnail cố định cho từng bậc ở cả hai tab, thẻ cao bằng nhau, thêm tab Bảng xếp hạng và tab thưởng riêng, đưa Bộ sưu tập địa danh vào Thành tựu. Chi tiết và thứ tự làm ở [lộ trình UI, mục 9 (V2-02 … V2-05)](../implementation/roadmap.md#9-bản-2-sửa-lỗi-và-chỉnh-uiux-06112026). Chưa triển khai.

