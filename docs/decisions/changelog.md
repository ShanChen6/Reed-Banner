# Nhật ký thay đổi thiết kế

> Trạng thái: **REFERENCE** — nhật ký quyết định theo ngày.

## 24/12/2026

**Dọn tài liệu (Shan yêu cầu, nhánh `update-docs`)**
- Xóa nghiệm thu Campaign V2 và Tầm Tướng Ký, báo cáo nghiệm thu nghề Xạ thủ/Sát thủ, hai kiểm kê 07/11 (UI, Bình Loạn), lộ trình UI cũ và hồ sơ chat dựng hình; danh sách ở [MOVED.md](../MOVED.md#đã-xóa).
- Đổi nhãn sang **IMPLEMENTED** cho tài liệu đã có code trên `develop`: Tầm Tướng Ký (engine, server, Hạng tuần, Gói 1, cân bằng và cảnh báo, màn chơi), màn Trận Đồ, Khai Lộ, Cửa Biển của Viễn Chinh.

**Mỗi tướng một bộ chỉ số (Shan: không thêm chế độ mới, nâng cấp cái đang có; chọn "Phần 1 trước, rồi lần lượt")**
- 76 tướng có Máu, Công, Thủ riêng thay cho số chung theo nghề; thêm bốn chỉ số Xuyên giáp, Hút máu, Sức hồi phục, Kháng khống chế ([bảng và cách cân](../03-characters/chi-so-nhan-vat.md)). Số liệu chờ Shan duyệt.
- Doanh Trại hiện đủ bảy chỉ số, có Giải nghĩa và So sánh hai tướng; thẻ chiêu ghi số sát thương; Cửa Hàng xem được chỉ số trước khi mua ([Doanh Trại](../05-ui-ux/screens/doanh-trai.md)).

**Cường hóa tới +10 (Shan duyệt phần 1 và chọn làm tiếp phần 2)**
- Mốc +5 thưởng thêm 10%, mốc +10 thưởng thêm 20% chỉ số món; giá vàng mỗi cấp giảm từ 50 còn 20; ghép đồ trả lại một nửa số đá của hai món phụ ([Cường hóa trang bị](../04-equipment/cuong-hoa-todo.md)).

**Hiệu ứng bộ trang bị trong trận và nút mặc đồ tốt nhất (phần 3)**
- Ba bộ Cờ Lau, Hoa Lư, Đồng Cổ có hiệu ứng trong trận ở mốc 6 và 9 món; Quần Hùng không áp dụng ([Trang bị](../04-equipment/trang-bi.md#hiệu-ứng-bộ-trong-trận)).
- Doanh Trại có nút tự mặc chín món mạnh nhất, không lấy đồ của người khác.

**Đột phá năm bậc sau cấp 30 (phần 4)**
- Kinh nghiệm dư sau cấp 30 đổi được năm bậc đột phá, mỗi bậc thêm chỉ số bằng một cấp và điểm kỹ năng; đủ năm bậc thì nâng hết được sáu ô. Sách kinh nghiệm dùng được sau cấp 30. Phá Doanh không tính phần chỉ số này ([Tiến trình mục 1.2](../01-gameplay/tien-trinh-kinh-te.md#12-đột-phá-sau-cấp-30-24122026)).

**Doanh Trại gọn lại (Shan góp ý bốn mục)**
- Thẻ Kỹ năng còn ô biểu tượng và một thẻ chi tiết; phần lên cấp gọn một hàng: thanh kinh nghiệm, số sách gõ được, bấm icon sách là dùng; chi tiết tướng trên điện thoại chỉ còn một hàng thẻ; chiêu làm nên tên tuổi chỉ ghi tên ([Doanh Trại](../05-ui-ux/screens/doanh-trai.md)).
- Đổi tên chỉ số Xuyên thủ thành **Xuyên giáp**.

**Máy tính bảng chỉ chơi màn ngang (Shan: "chỉ hỗ trợ hiển thị ngang")**
- Cầm dọc thì mời xoay máy; điện thoại vẫn cầm dọc. 17 sảnh vừa một màn ở cỡ iPad mini, Surface Pro 10 và iPad Pro 13 ([quy tắc](../05-ui-ux/design-system/theme.md#điện-thoại-chốt-21112026)).

**Chọn đội bằng ô tướng (Shan chọn "Bấm ô tướng, mở bảng chọn lớn")**
- Hai Tháp, Trấn Ải, Quần Hùng, Viễn Chinh, Hợp Kích: đội hình là ô lớn, bấm ô thì mở bảng chọn khoảng 24 tướng mỗi trang. Doanh Trại trên máy tính bảng dùng nút Đổi tướng thay cột danh sách.

**Sử Lộ: cột phải một khung (Shan chọn "Một khung thay phiên")**
- Câu hỏi, lượt đi và thông tin trùm thay phiên trong một khung; bàn giao tranh lớn hơn ([GDD mục 12.1](../02-game-modes/su-lo/gdd.md#121-giao-diện-phác)).

**Phá Doanh: ba ô kết quả sang thẻ Công trạng (Shan chọn "Chuyển sang Công trạng")**
- Áp cho mọi thiết bị ([mục 5.3](../02-game-modes/README.md)).

**Bỏ ô lọc nhóm tướng (Shan: "mọi nghề, mọi hệ thay cho tất cả rồi")**
- Quầy Tướng ở Cửa Hàng và mọi bảng chọn tướng chỉ còn tìm tên, nghề, hệ.

## 23/12/2026

**Quần Hùng không giới hạn lượt đánh (Shan chọn "Vàng giữ số trận đầu mỗi ngày")**
- Trận nào cũng tính điểm hạng, kinh nghiệm, món rơi; vàng chỉ có ở 10 trận đầu mỗi ngày ([mục 5.3](../02-game-modes/README.md)).

**Công Trạng gộp Ban Thưởng (Shan chọn "Gộp, một màn hai thẻ")**
- Một màn hai thẻ: Thứ hạng và Ban thưởng. Bỏ màn Ban Thưởng riêng ([mục 5.3](../02-game-modes/README.md)).

**Một loại bộ lọc cho mọi màn (Shan chọn "Một hàng: tìm tên, nghề, hệ")**
- Lọc riêng của từng màn thành ô thả xuống cùng kiểu, thay ô lõm `FilterBar` ([quy tắc](../05-ui-ux/design-system/theme.md)).

**Điền Trang Ký trên điện thoại chỉ chơi ngang (Shan yêu cầu)**
- Vào ván tự nằm ngang, bỏ bố cục dọc. Điện thoại có thang cỡ chữ riêng; hàng thẻ chế độ hiện đủ tên ([quy tắc](../05-ui-ux/design-system/theme.md#điện-thoại-chốt-21112026)).

**Máy tính bảng: vừa một màn khi xoay ngang, vào ván thì chỉ còn bàn cờ (Shan chọn "Sửa 9 lỗi, làm 3 đề xuất")**
- Xoay ngang từ 1024px dùng bố cục vừa một màn như máy tính. Trận đấu có hàng kỹ năng to luôn trong màn. Đang trong ván cờ thì ẩn ảnh bìa và hàng thẻ, xong ván mới hiện lại ([quy tắc](../05-ui-ux/design-system/theme.md#điện-thoại-chốt-21112026)).
- Bỏ ô vàng ở header dưới 1280px vì bảng tên màn đè lên; số vàng nằm ở đầu menu ảnh đại diện.

**Điện thoại: bày riêng, không bê nguyên giao diện máy tính (Shan "đồng ý và triển khai")**
- Thẻ chế độ đang mở có thêm tên cạnh icon, thay quy tắc 12/12 "chỉ icon". Bàn Điền Trang Ký bỏ chữ trong ô, chạm ô mới hiện tên và giá. Đoạt bảo của Vây Thành Kỳ, Tam Quân Kỳ hiện luôn danh sách sứ quân. Bộ lọc quầy Trang bị một hàng vuốt ngang. Xoay ngang thì Hướng dẫn là bảng cuộn mở từ nút "?" ([quy tắc](../05-ui-ux/design-system/theme.md#điện-thoại-chốt-21112026)).

**Tầm Tướng Ký: công thức vai trò dùng vật mang hệ (Shan chọn "Thay nguyên tố bằng vật mang hệ")**
- Vai trò ghép từ Tri thức nghề với một vật mang hệ (sắt rèn, tre, sương, than…) thay cho nguyên tố gốc. Mỗi tướng thêm một lần ghép: thường 8, đặc biệt 10, lịch sử 13. Vật phẩm đã tìm được giữ nguyên ([Design Freeze](../02-game-modes/tam-tuong-ky/design-freeze.md)).

**Hộp Đổi phó tướng thu gọn (Shan chọn "Thu gọn vừa phải")**
- Rộng 60rem, cao tối đa 47,5rem, 24 tướng mỗi trang.

## 07/12/2026

**Tam Quân Kỳ: Cờ Lau thành nơi duy nhất giữ luật cờ tư lệnh (Shan: "cờ giờ chỉ còn trong dự án cờ lau")**
- Shanverse gỡ Cờ Việt Nam. Bỏ quy ước "sửa luật thì sửa cả hai repo"; nguồn luật, thế xếp quân và sáu điểm cách hiểu đã chốt chuyển vào [GDD mục 2.1](../02-game-modes/tam-quan-ky/gdd.md).

## 27/11/2026

**Hành Thương Ký: 40 món hàng, chợ dạng thẻ, chạy thử nhanh (Shan chốt "Chốt 40 mặt hàng")**
- 40 món trong 5 nhóm, 3 phẩm cấp (14 thường dụng, 20 thượng phẩm, 6 kỳ trân). Mỗi điểm 2 đặc sản (nhãn cố định, phẩm cấp nào cũng được). Mỗi chợ khoảng 20 món mỗi phiên (16 cố định, 8 theo phiên), 1–2 món Hiếm là món chợ vốn không bày; Hiếm và Đặc sản không chồng nhau ([GDD mục 3](../02-game-modes/hanh-thuong-ky/gdd.md)).
- Lượng tồn cân cho máy chủ khoảng 1 000 người, chợ hồi 15% mỗi phiên ([mục 4](../02-game-modes/hanh-thuong-ky/gdd.md)).
- Màn chợ thành lưới thẻ hàng như ảnh mẫu Shan gửi. Biến `TRADE_SPEED` để chạy thử nhanh (kho riêng), để trống khi chạy thật.

## 26/11/2026

**Hành Thương Ký: chế độ buôn bán mới (Shan duyệt thiết kế, "Đồng ý và triển khai")**
- Buôn bán theo mùa tuần giữa 13 điểm trên bản đồ Bình Loạn (thêm Cửa Đại Ác, Bình Loạn không đổi), kho chung cho mọi người, giá đổi mỗi 2 giờ, 5 lộ phiếu mỗi ngày không tích. Gặp nạn đánh ghép ô rất dễ hoặc nộp mãi lộ; giao thương giữa đường khi hai đoàn gặp nhau, mỗi chuyến một lần, kim tiền người khác chỉ hiện trên bảng Công trạng. Hết mùa thưởng vàng và Đá Cường Hóa ([GDD](../02-game-modes/hanh-thuong-ky/gdd.md)). Thẻ ở mục Giải đố, tắt mặc định (`TRADE_ENABLED`).

## 23/11/2026

**Vây Thành Kỳ có thưởng và nhiệm vụ ngày đánh cờ (Shan chọn "Thêm thưởng và nhiệm vụ")**
- Vây Thành Kỳ thêm cách chơi "Đấu sứ quân có thưởng" chạy trên server, cùng mức vàng và giới hạn ngày với Tam Quân Kỳ ([GDD mục 4](../02-game-modes/vay-thanh-ky/gdd.md)). Ván luyện trên trình duyệt giữ nguyên, không vàng.
- Nhiệm vụ ngày mới "Đánh xong một ván Tam Quân Kỳ hoặc Vây Thành Kỳ", 40 vàng ([mục 5.2](../02-game-modes/README.md)).

**Đưa Tam Quân Kỳ và Vây Thành Kỳ vào chế độ chơi; thưởng hạng Tháp Thiên Mệnh sang tab Công trạng (Shan yêu cầu)**
- Hai chế độ cờ rời mục Sắp ra mắt, vào mục Giải đố của Chiến trường (nhãn "Đánh cờ") và nhóm "Binh pháp, đánh cờ và giải đố" ở trang giới thiệu. Vây Thành Kỳ dùng tranh thẻ Shan vẽ; chưa có biểu tượng chế độ.
- Khối "Thưởng hạng chờ nhận" của Tháp Thiên Mệnh chuyển từ tab Chơi sang tab Công trạng tuần, như Trấn Ải.
- Bấm logo hoặc chữ "Cờ Lau" ở footer về trang chủ.

**Tam Quân Kỳ: đấu sứ quân có thưởng và đấu online 1vs1 (Shan yêu cầu, chốt "server làm trọng tài")**
- Hai cách chơi mới chạy trên server: server kiểm lượt, luật và đồng hồ cho từng nước đi (bảng `tqk_matches`, migration 0016). Đấu sứ quân có thưởng: thắng được 20, 40, 80 vàng theo độ khó, tối đa 3 ván có vàng mỗi ngày (Claude đặt mức, chờ Shan duyệt). Đấu online: mở phòng nhận mã, người kia nhập mã; bắt buộc đồng hồ; giao hữu, không vàng ([GDD Tam Quân Kỳ mục 6](../02-game-modes/tam-quan-ky/gdd.md)).

## 21/11/2026

**Sử Lộ: mở sa bàn Nhà Đinh và Nhà Tiền Lê (Shan yêu cầu)**
- Sổ nguồn thêm S12–S17 (bản sao Toàn thư kỷ nhà Đinh, kỷ nhà Lê) và claim SL03–SL32 ([sổ nguồn Sử Lộ](../02-game-modes/su-lo/nguon-su.md)). Kho câu thêm 23 câu nhà Đinh (tới năm 980) và 27 câu nhà Tiền Lê (980–1009), Claude duyệt lần 1, chờ Shan duyệt lần 2.
- Shan gửi bản PDF Toàn thư (Viện KHXH, NXB KHXH 1993), ghi là nguồn S18: mọi câu trích nhà Đinh, Tiền Lê khớp nguyên văn; năm mất Lê Hoàn lấy 1005 theo chính văn. Kiểm lại 47 câu mê cung I, II: sửa cách viết Lữ Đường, câu "lập ai làm hậu", rút câu Bình Kiều vì lời chú S18 định vị ở Thanh Hóa.
- Quân giặc trấn cổng: chiến thuyền Chiêm Thành của Ngô Nhật Khánh (Toàn thư chép năm 980) và quân Tống năm 981; hai sa bàn hết khóa "Chờ nguồn sử".

## 20/11/2026

**Hợp Kích: chuỗi phản ứng gọn khi nhiều combo (Shan yêu cầu)**
- Chuỗi cùng dây bị động gộp làm một (`groupChains` trong `combos/links.ts`), chiêu mở xếp theo người (chồng biểu tượng kèm tên chiêu); các bước xếp lưới đều cột thay cho hàng mũi tên tràn dòng. Mọi chiêu mở đều được tính (trước giới hạn 8 chuỗi), chia trang 3 dây mỗi trang, giữ chiều cao khi trang cuối thiếu.

**Dọn code không dùng (Shan yêu cầu)**
- Gỡ các trang thử chỉ cho người làm game: `/demo/art`, `/demo/characters`, `/demo/ui`, `/demo/barracks` (`src/app/demo`). Đường dẫn cũ `/demo` vẫn chuyển về Thao Luyện (iframe ShanVerse).
- Gỡ bản thử tĩnh `public/prototypes/water-mage.html`, hằng `TILE_COLOR`, lớp CSS không còn dùng (`demo-bg`, `fm-fogfill`, `ui-screen`).
- Test xem thử nhân vật đổi thành `tests/game/character-rigs.test.ts`: kiểm mọi rig đủ tệp và dung lượng, không phụ thuộc trang demo.

**Lốc xoáy kiểu xoay vòng, trang giới thiệu và Cẩm nang (Shan yêu cầu)**
- Kỹ năng xoay hệ Phong: rê chuột hiện vòng tròn quanh 8 ô và xem trước, bấm là xoay; chỉ theo chiều kim đồng hồ; cảm ứng chạm hai lần ([màn trận](../05-ui-ux/screens/battle.md)).
- Trang giới thiệu thiết kế lại: chung cho 14 chế độ (mở đầu có bàn cờ tự chơi và số liệu thật, Đinh Bộ Lĩnh qua ba thời, chế độ chơi, thế giới với lưới thẻ 8 nghề và 7 hệ, hỏi đáp, lời mời), mọi mục cùng khổ, nút Chơi ngay nổi ở điện thoại. Trang mới `/cam-nang` (Cẩm nang chiến trận): ba bước một lượt, chuỗi Hợp Kích, điểm nhấn luật chơi, bảng ô, nội tại nghề, kỹ năng từng hệ, hệ số khắc chế.
- Ô bản mạnh: lửa nền mờ đi để vật phẩm nổi rõ (bàn cờ trong trận cũng đổi).
- Trang giới thiệu, Cẩm nang: đếm số lượng trong câu chữ viết bằng chữ (`numberWords` trong `src/app/home/words.ts`; dải số liệu mở đầu giữ chữ số), vai trò nghề viết hoa đầu câu như hệ; câu mô tả mở đầu viết lại; nền đúng nền màn game thay hoa văn sóng nước; mỗi mục bao trong khung gỗ viền vàng góc hoa văn (`OrnateFrame` mức raised, `SITE_FRAME`) như khối chính của màn game; Cẩm nang có phần mở đầu tranh Hoa Lư kèm lối tắt từng mục, chọn nghề bằng chip có icon, khối lời mời cuối trang dùng chung `FinalCta` có tranh chủ tướng.

## 19/11/2026

**Dùng vật phẩm, sảnh Giao Tranh, màn rộng (Shan yêu cầu)**
- Kho đồ › Vật phẩm: chọn vật phẩm là dùng được ngay. Sách kinh nghiệm chọn tướng rồi đọc (một cuốn, đủ lên cấp kế, mười cuốn); Đá Cường Hóa có nút sang kệ trang bị, chọn sẵn món tướng đang mặc để mở khung Cường hóa; Lương thực có nút sang Bình Loạn.
- Sảnh Giao Tranh: khối chọn đội dùng lưới chung `HeroGrid` (tìm tên, lọc hệ, lọc nghề, phân trang 15 tướng, người ra trận đứng đầu, nhãn Ra trận), trải hết bề ngang thay vì bó 896 px; màn rộng 4–5 cột.
- Trang giới thiệu nới khổ ở màn từ 1536 px (nội dung tới 96rem, lưới chế độ 4 cột).

**Hướng dẫn trước khi chơi, kệ Vật phẩm, chuỗi Hợp Kích (Shan yêu cầu)**
- Vào chế độ nào cũng mở thẻ Hướng dẫn trước, nút Vào chơi ở cuối ([đặc tả](../05-ui-ux/design-system/game-mode-ui-spec.md)).
- Tranh thẻ mới (`public/art/home/`, dùng chung Chiến Trường, biển đầu màn và trang giới thiệu) cho Tháp Thí Luyện, Tháp Thiên Mệnh, Trấn Ải, Viễn Chinh, Khai Lộ, Do Thám, thêm Thao Luyện và Giao Tranh. Bình Loạn, Nhật Lệnh, Quần Hùng, Trận Đồ, Sử Lộ, Tầm Tướng Ký giữ tranh cũ (Shan thấy đẹp hơn).
- Icon chế độ: đủ 14 ảnh vẽ (`public/art/modes/`) thay bản SVG; thêm prompt tranh thẻ Thao Luyện, Giao Tranh ([thumbnail](../06-art/prompts/thumbnail-chien-truong.md#6-thao-luyện--sân-tập-võ-19112026-đã-có-tranh)).
- Trang giới thiệu: mục Chế độ chơi đủ 14 chế độ, chia hai nhóm, thẻ có tranh, biểu tượng SVG mới cho Trận Đồ, Khai Lộ, Do Thám, Sử Lộ, Tầm Tướng Ký, Viễn Chinh ([art bible](../06-art/art-bible.md)); điều kiện kích hoạt bị động ở mục 7 nguyên tố thu gọn, nhãn bị động theo loại như trong game; "8 nghề đồng đội".
- Kho đồ › Vật phẩm cùng khuôn lưới với trang bị: ô vuông, ô trống đủ trang, phân trang.
- Chuỗi phản ứng ở Hợp Kích bỏ truy kích giảm Thủ không mạnh hơn mức mục tiêu đang chịu, như bộ máy (`existingArmor`): hai Kim phá trong đội chỉ cái đầu tiên theo vị trí có tác dụng; chiêu tự giảm Thủ mạnh hơn (Phá trận 30%) thì Kim phá không theo sau.

**Trả lại hệ số tương sinh, tương khắc ban đầu (Shan yêu cầu)**
- Bỏ lần chỉnh 70/30 cùng ngày: khắc ×1,25, tương sinh ×1,1, bị khắc ×0,75 như cũ ([nguyên tố](../01-gameplay/nguyen-to.md#4-trong-trận)). 18 tầng Tháp Thí Luyện về sức mạnh đối thủ cũ, `contentVersion` tăng thêm một bậc để không đối chiếu sai trận đã chơi ở bản 70/30.

**Vai trò nghề, hệ; cân Binh lính và Kim (Shan yêu cầu)**
- Nguyên tắc cân bằng mới: mỗi nghề, hệ một chức năng, không ép tỉ lệ thắng bằng nhau; tiêu chí và bảng vai trò ở [danh sách nhân vật](../03-characters/danh-sach-nhan-vat.md#13-vai-trò-nghề-hệ-và-vòng-cân-binh-lính-kim-19112026). `profession-balance.ts` in thêm bảng đối đầu hệ × hệ, nghề × nghề.
- Binh lính máu gốc 600 → 575, Thủ 15 → 14. Kim: nội tại thêm 20% sát thương, Kim phá 12%, Kim truy 40%, Luyện Kim Thành Kiếm 5 ô, chiêu Kim ô 6 160% Công, phần Kim tuyệt chiêu Đinh Bộ Lĩnh mạnh hơn. Kim vẫn thua Thổ ở 1v1 (tương sinh), chờ quyết.
- Sửa thẻ nhân vật lúc diễn lượt: Khiên vừa đặt rồi bị đánh ngay trong cùng lượt bị trừ hai lần và biến mất (`heldSides.ts`).
- Tháp Thí Luyện cân lại 7 tầng (21, 32, 38, 63, 65, 76, 97).

**Cân chiêu nghề theo nghề (Shan yêu cầu)**
- Đo nhân vật kèm ở cấp 10, 20, 30: lệch theo nghề (Binh lính khoảng 55%, Quân sư khoảng 41%). Chiêu nghề `role_*` của Y sư hồi nhiều hơn, Mưu sĩ và Quân sư thêm sát thương, Xạ thủ tăng sát thương nhẹ, Phản kích của Binh lính giảm phản đòn; chiêu AI chiến dịch không đổi. Chênh nghề ở cấp 20 từ 13,9 xuống 8,6 điểm ([số liệu](../03-characters/danh-sach-nhan-vat.md#12-cân-chiêu-nghề-theo-nghề-19112026)).
- Tháp Thí Luyện cân lại 13 tầng tụt dưới ngưỡng đội mẫu, tăng `contentVersion`.

**Truy kích nghề không trùng tín hiệu với Cơ hội (Shan yêu cầu)**
- Sáu nghề có bị động truy kích kích cùng tín hiệu với bị động Cơ hội của chính nghề đó (Lý Khuê: Liên trảm và Thừa thắng cùng phá giáp). Đổi tín hiệu truy kích: **Liên trảm** (Tướng sĩ) → khống chế; **Chú kích** (Pháp sư) → phá giáp; **Cứu viện** (Y sư) → khống chế; **Thừa hư** (Mưu sĩ) → phá giáp; **Tiếp lệnh** (Quân sư) → khống chế, cấp năng lượng cho người khống chế. Xạ thủ và Sát thủ đổi chéo: Xạ thủ nhận **Chờ thời khống chế**, Sát thủ nhận **Chờ thời phá giáp**. Binh lính (Tiếp phòng, hồi máu) không trùng nên giữ.
- Mô phỏng 3v3 (`scripts/profession-balance.ts`, cấp 20, 2 seed, 6 160 trận): nghề cao nhất 58,3% → 57,3%, thấp nhất 44,8% → 45,1% ([số liệu](../03-characters/danh-sach-nhan-vat.md#11-đổi-tín-hiệu-truy-kích-nghề-19112026)). 1v1 không đổi vì truy kích nghề chỉ nhận tín hiệu từ đồng đội.
- Tháp Thí Luyện: 9 tầng tụt dưới ngưỡng thắng của đội mẫu (26, 38, 40, 62, 65, 73, 81, 91, 96) được giảm sức mạnh đối thủ 0,01–0,09 và tăng `contentVersion`.
- `scripts/export-skill-chase.ts` ghi lại dòng trạng thái khi sinh `skill-chase-v3.md`.

**Hợp Kích, chuỗi phản ứng, bảng công trạng 10 hạng, vật phẩm, lề khung (Shan yêu cầu)**
- Trang **Phối Hợp đổi tên Hợp Kích**; bỏ lọc "Tướng đã có/Mọi tướng" (luôn mọi tướng); Đinh Bộ Lĩnh không còn hàng chip hệ nghề trong ô mà khớp mọi bộ lọc của lưới, bấm ông khi đang lọc hệ/nghề nào thì ông mang hệ/nghề đó. Thêm khung **Chuỗi phản ứng**: dò theo luật bộ máy (bị động phát tiếp tín hiệu: truy kích gây mất máu, giảm Thủ là phá giáp, Câm lặng là khống chế; `activeOnly` chỉ nhận ở bước đầu; tối đa 4 bước), mỗi kỹ năng hiện chuỗi dài nhất (`comboChains`, `bestChains` trong `combos/links.ts`).
- Ô trang bị ở Tổng quan tướng (Doanh Trại) hiện cấp cường hóa "+N" ở góc như trong Kho đồ.
- Lưới chọn tướng ở Hợp Kích bỏ số "+N" ở góc thẻ; tướng có nhiều liên kết với đội vẫn xếp lên trước.
- Doanh Trại: Đinh Bộ Lĩnh khớp mọi bộ lọc hệ, nghề.
- Thẻ bị động bỏ nhãn "Nghề 1/2, Hệ 1/2"; nhãn loại đặt theo một quy tắc cho mọi bị động: Cơ hội, Truy kích, Giảm Thủ, Hồi máu, Cấp Khiên, Tiếp năng lượng, Rút năng lượng, Thiêu đốt, Câm lặng, Tăng Thủ.
- `RankBoard` luôn đủ 10 hạng (ô "Còn trống"), hơn 10 người thì cuộn trong khung 7 dòng; bỏ nút "Xem thêm". Trận Đồ bỏ bảng thưởng theo hạng (thưởng đã ở từng dòng).
- Vật phẩm có biểu tượng riêng, kệ Vật phẩm trong Kho đồ, quầy Vật phẩm ở Cửa Hàng thành lưới thẻ nhỏ ([Cường hóa](../04-equipment/cuong-hoa-todo.md#giao-diện-vật-phẩm)).
- Lề trong khung lớn nới ra để card không đè họa tiết góc ([đặc tả](../05-ui-ux/design-system/game-mode-ui-spec.md)).

**Rà soát văn phong toàn dự án (Shan yêu cầu)**
- Quét mọi chữ người chơi thấy trong `src/app`, `src/core`, `src/server` theo [Văn phong giao diện](../00-overview/thuat-ngu.md#văn-phong-giao-diện): kiểu dấu cũ đã nhất quán; sửa 18 trích dẫn Sử Lộ sang ngoặc kép cong, chỉ số "công/thủ" viết thường ở mô tả Phúc Thiên Mệnh và hướng dẫn Quần Hùng, "EXP" ở Bình Loạn, chữ "slot/active" trong luật tầng tháp.
- "Khách" thành **lữ khách** ở menu, hướng dẫn, trang chủ và tên mặc định trên bảng, Đấu người ("Lữ khách 1a2b").
- Câu báo lỗi ở Đấu người, thanh Ban thưởng theo mẫu chung ("Tin báo đứt quãng…", "Máy chủ đang bận. Xin…", "Có trục trặc chưa rõ. Xin thử lại."), bỏ "hãy thử lại" và xưng "bạn" trong lỗi.
- Test văn phong quét rộng thêm sáu luật để không lệch lại.

**Cường hóa, vật phẩm, kỹ năng, Phối Hợp, Công trạng (Shan yêu cầu)**
- **Cường hóa trang bị** +0..+5 bằng Đá Cường Hóa và vàng, mỗi cấp +4% chỉ số của món; **Đá Cường Hóa** và **sách kinh nghiệm** (+250 kinh nghiệm) bán ở Cửa Hàng › Vật phẩm; dùng sách ở thẻ Tổng quan của tướng. Luật và giá: [Cường hóa](../04-equipment/cuong-hoa-todo.md).
- Thẻ Kỹ năng ở Doanh Trại chỉ còn một danh sách: mỗi thẻ chiêu có sao cấp, dòng "Lên cấp…" và nút Nâng ngay trên thẻ.
- Phối Hợp: ba ô chọn tự do (đội 3vs3 có thể không có Đinh Bộ Lĩnh), nút Ngẫu nhiên, chọn hệ và nghề cho Đinh Bộ Lĩnh ngay trong ô của ông.
- Trận Đồ: bỏ dải "Thưởng cuối kỳ theo hạng"; thưởng hiện cùng hàng với hạng và điểm (`RewardChip`, trường `reward` của `RankBoard`).
- Viễn Chinh: tên sa bàn dùng một icon bản đồ chung thay cho icon hệ.

**Bộ kỹ năng, điểm kỹ năng, trang Phối Hợp (Shan yêu cầu)**
- Khung **Bộ 6 chủ động · 4 bị động** làm lại (`SkillDetails.tsx`): chủ động và bị động cùng một khuôn thẻ (biểu tượng, tên, nhãn ngắn, tác dụng). Thẻ chủ động ghi tín hiệu phối hợp chiêu phát (phá giáp, khống chế, xua tan, hồi máu, gây mất máu, khiên đỡ đòn) thay cho chuỗi "Có thể mở" liệt kê cả danh mục; thẻ bị động ghi vị trí (Nghề 1 · Cơ hội, Nghề 2 · Truy kích, Hệ 1, Hệ 2), tín hiệu kích hoạt và nhận từ ai (đồng đội, bản thân, phe mình). Màn chi tiết tướng mở sẵn khung này.
- **Nâng điểm kỹ năng** ở Doanh Trại ghi rõ tác dụng: mỗi chiêu hiện cấp kế tăng gì ("Lên cấp 3: Sát thương 231% → 252%…"), đầu thẻ Kỹ năng ghi luật (mỗi cấp +10% sát thương, hồi máu, hiệu ứng; cấp 5 giảm 10% năng lượng). Luật trong core không đổi.
- Trang **Phối Hợp** (`/game/combos`, phân cảnh `COMBOS`): ghép Đinh Bộ Lĩnh với hai đồng đội (tướng đã có hoặc mọi tướng), bảng số liên kết theo người phát → người nhận, liên kết gom theo cặp (chiêu nào mở bị động nào, tín hiệu gì), tự phối tách riêng. Lưới chọn tướng xếp theo số liên kết chéo tướng đó thêm vào đội (gợi ý đồng đội). Mở từ thẻ Quân vụ ở màn chính và nút cạnh Cửa Hàng ở Doanh Trại. Logic ở `src/app/game/combos/links.ts` (ước lượng tĩnh từ danh mục, không mô phỏng trận).

**Toàn màn hình, ảnh đại diện, Sử Lộ, sảnh Thao Luyện (Shan yêu cầu)**
- Nút toàn màn hình nổi ở góc dưới phải có ở **mọi màn**, kể cả Chiến Trường, Cửa Hàng, Doanh Trại, Công Trạng và tài khoản (`FULLSCREEN_SCENES` gồm mọi phân cảnh).
- **Đổi ảnh đại diện** ở trang Tài khoản: hộp thoại chân dung các tướng quân đã về trại, hoặc dùng chữ cái đầu. POST `/api/auth/avatar` `{ hero }`, server kiểm tra đã có tướng (`src/server/avatar.ts`). Ảnh chọn trong game (`/art/...`) không bị ảnh Google/GitHub ghi đè khi trình danh lại.
- **Tải ảnh đại diện từ máy** (cùng hộp thoại): JPG, PNG, WebP; trình duyệt cắt vuông giữa ảnh, thu về 256 × 256 WebP (không có WebP thì JPEG) rồi gửi `{ image }` dạng `data:` URL tới `/api/auth/avatar`; server chỉ nhận ba định dạng đó, kiểm tra byte đầu tệp, tối đa 120 000 ký tự, lưu thẳng vào cột ảnh đại diện (không cần kho tệp). Ảnh tải lên cũng không bị ảnh Google/GitHub ghi đè.
- **Sử Lộ giao tranh** chạy hoạt ảnh đổi ô, xóa, rơi cùng tốc độ với trận thường (`swapFrames`, `destroyFrames` trong `battle/animation.ts`); trước đây bàn nhảy thẳng sang kết quả nên trông như bị khựng.
- **Sảnh chuẩn bị xuất trận** (Thao Luyện, Giao Tranh) làm lại: banner tranh sân khấu theo hệ đang chọn kèm chọn chế độ; thẻ Thế trận hai phe; cột trái Chủ tướng (nguyên tố, nghề, kỹ năng), Trang bị mẫu, luật chi tiết; thẻ **Ra trận** (thủ lĩnh, độ khó, nút Vào trận) dính bên phải, lên đầu trên điện thoại. Thanh trận không còn ô độ khó trùng khi chưa vào trận.

## 18/11/2026

**Ban Thưởng, Công Trạng, Tài khoản, Doanh Trại, Cửa Hàng (Shan yêu cầu)**
- Trang **Ban Thưởng** (`/game/tier-rewards`) gom bảy dải thưởng bậc của các chế độ xếp hạng; nhận ở trang này hay trong chế độ đều một lần. Quần Hùng phải vào chế độ một lần trước mới nhận được. Dải bậc vẽ lại thành danh sách hàng, nút nhận ở bên phải ([mục 5.9](../02-game-modes/README.md#59-thưởng-theo-bậc-của-các-chế-độ-xếp-hạng-shan-18112026)).
- Đổi từ trên giao diện: bảng xếp hạng, BXH → **công trạng** (thẻ "Công trạng", "Công trạng tuần"); phần thưởng → **ban thưởng** (thẻ "Ban thưởng"); túi đồ → **kho đồ**; "người chơi khác" → "hào kiệt khác". Test văn phong chặn các từ cũ và "người chơi", "..." ([thuật ngữ](../00-overview/thuat-ngu.md)).
- Trang **Tài khoản** làm lại như các màn khác: thẻ đầu trang (ảnh, tên, ngày ghi danh, Vào chơi, Doanh Trại), dải tài sản (vàng, đá, tướng quân, cấp chủ tướng, trận thắng), thẻ Liên kết, Danh hiệu và mật lệnh, Địa chỉ thư, Lối tắt, Rời trại.
- Doanh Trại: lưới tướng quân chia trang 15; kho đồ cao hết màn, hiện cả ô trống, chia trang 96 ô ([Doanh Trại](../05-ui-ux/screens/doanh-trai.md)).
- **Cửa Hàng** làm lại: banner bến buôn kèm vàng, kho đồ, lương; cột quầy (Tướng, Trang bị, Vật phẩm) bên trái, hàng ngang trên điện thoại; quầy Trang bị có bảng Chọn hàng, thẻ bộ và thẻ món lớn ghi phẩm, chỉ số, số đang có.
- Sử Lộ vẽ sa bàn trên bản đồ địa danh của thời kỳ; Tầm Tướng Ký bấm ô trống ở Đài Hợp Nguyên mở hộp thoại chọn nguyên liệu.

## 17/11/2026

**Tháp Thiên Mệnh và màn trận: góp ý sau khi chơi thử (Shan yêu cầu)**
- Hành trình tầng bỏ dòng "Tầng 1–5 · Cấp 1–7" và nhãn "+3 đá" dưới nút; mốc đá thành dấu ◆ nhỏ ở góc nút tầng. Bấm một tầng (mặc định tầng sắp đánh) thì dòng dưới hành trình ghi độ khó, cấp đối thủ, trạng thái và mốc đá; dùng được cả trên điện thoại.
- Khóa đội hình có bộ lọc: tìm tên (không dấu), lọc hệ, nghề, chỉ đã chọn; tướng đã chọn hiện thành dải phía trên, bấm để bỏ.
- Ngôi sao khắc chế ★ ở mọi màn chuẩn bị trận đã biết đối thủ: Thiên Mệnh, Thí Luyện, Viễn Chinh, Trấn Ải, Nhật Lệnh, sảnh Giao Tranh (Bình Loạn đã có). Chi tiết: [giao diện trận §4](../05-ui-ux/screens/battle.md#4-trợ-giúp-song-tháp).
- Hết trận ở chế độ có màn riêng (tháp, Viễn Chinh, Trấn Ải, Nhật Lệnh, Quần Hùng, Bình Loạn) bỏ nút "Nâng kỹ năng & đánh tiếp".
- Trận online bỏ ô Độ khó ở thanh đầu trận (máy chủ đã chốt độ khó; ô cũ không có tác dụng). Thao Luyện offline giữ.
- Màn thắng Thiên Mệnh làm lại: tầng/tổng tầng, dải tiến độ, số lượt, đá mốc vừa nhận, máu ba tướng, một nút "Chọn thưởng tầng N". Kết quả trận Thiên Mệnh từ máy chủ thêm `floorCount`, `stones`, `turns`.

**Tháp Thiên Mệnh: cấp đối thủ và giao diện (Shan yêu cầu)**
- Cấp đối thủ đổi từ cấp cao nhất trong đội hình sang **cấp tăng đều theo tầng**: tầng 1 cấp 1, tầng 20 cấp 30; hệ số sức địch đổi thành 0,68 → 0,90 để đội cấp 30 qua đủ 20 tầng khoảng 85% số lượt (mục tiêu Shan đặt), theo [mô phỏng 12 chu kỳ](../reports/2026-11-17-destiny-cap-theo-tang-balance.md) ([luật §11.2](../02-game-modes/dual-tower/00-02-rules.md#112-tầng-nhóm-khó-và-sức-địch)). Lý do: thủ lĩnh cấp 4 mang theo một hai tướng cấp 30 thì gặp đối thủ cấp 30. Lượt leo đang mở chuyển sang cách mới từ trận kế tiếp. Màn chuẩn bị hiện cấp, hệ, nghề, máu của đối thủ; thẻ tướng hiện cấp.
- Hành trình tầng vẽ lại: ba ô tóm tắt (lượt leo này, kỷ lục, mốc đá kế), thanh tiến độ, bốn chặng độ khó với các nút tầng nối nhau.
- Đội hình và danh sách chọn tướng ra trận chia trang 6; hai tướng đã chọn tách thành hai ô riêng như Tháp Thí Luyện. Hệ và nghề Đinh Bộ Lĩnh chọn bằng chip có icon.
- Bảng xếp hạng chu kỳ chuyển thành thẻ **BXH tuần** nằm giữa Chơi và Hướng dẫn.
- Đội hình khóa giới hạn **Đinh Bộ Lĩnh và 8 tướng kèm** (trước đây chọn được mọi tướng). Màn khóa đội hình gợi ý sẵn 8 tướng cấp cao nhất. Lượt leo đã khóa đội hình lớn hơn vẫn chạy tiếp.

## 16/11/2026

**Tháp Thí Luyện: chọn đội và kết thúc trận (Shan yêu cầu)**
- Mô tả chế độ ở Chiến trường, trang chủ, Hướng dẫn và tài liệu sửa theo 100 tầng.
- Đinh Bộ Lĩnh chọn hệ và nghề tự do bằng hai hàng chip có icon thay cho hai ô chọn; trước đây luật tầng (ví dụ cần 1 Binh lính) ép thủ lĩnh vào nghề duy nhất hợp luật. Chấm ngọc đánh dấu lựa chọn làm đội hợp luật, hệ/nghề bị cấm gạch ngang; đội chưa hợp luật thì nút Vào tầng khóa và màn ghi luật chưa đạt, kèm nút đổi nhanh sang nghề/hệ hợp luật gần nhất. Đổi tướng kèm không còn đặt lại nghề/hệ đã chọn. Server vẫn kiểm tra lại đội.
- Hết trận Thí Luyện: lớp kết quả ghi tầng đã vượt, đá lần đầu và kỷ lục lượt (không còn dòng kinh nghiệm/vàng luôn bằng 0); nút "Chuẩn bị tầng N" đưa về màn chuẩn bị tầng kế, thua thì "Về Tháp Thí Luyện" mở lại tầng vừa đánh. Bỏ nút "Nâng kỹ năng & đánh tiếp" ở trận Thí Luyện.
- Chọn tướng kèm (Shan góp ý sau khi xem bản chạy): hai tướng đã chọn tách thành hai ô riêng phía trên, danh sách chỉ còn tướng chưa chọn; tướng bị luật cấm không ghi lý do dưới tên nữa (Luật tầng đã ghi, thẻ không vỡ dòng), chỉ mờ, không chọn được và xếp cuối.
- Mọi màn chế độ bọc trong một đại card như Bình Loạn (`<ModeScreen card>`, [đặc tả](../05-ui-ux/design-system/game-mode-ui-spec.md#17-đại-card-cho-mọi-màn-chế-độ-16112026)).

## 14/11/2026

**Sử Lộ (Mê cung lịch sử): thiết kế và bản chơi thử**
- Shan đề xuất chế độ đổ xúc xắc đi qua mê cung, trả lời câu sử thời Ngô, Đinh, Tiền Lê; ô giao tranh là match-3 một chiều (boss không đánh lại). Thiết kế ở [Sử Lộ](../02-game-modes/su-lo/gdd.md).
- Shan chốt: tên Hán Việt **Sử Lộ**, không giới hạn số lượt vì là giải đố học sử, ô giao tranh mọi người như nhau (không lấy chỉ số hồ sơ); trả lời sai thì tướng quay về ô bắt đầu lượt.
- Shan chốt thêm: trợ giúp có nhưng hạn chế; có bảng xếp hạng mê cung ngày; lập sổ nguồn riêng; boss mê cung III, IV do Claude chọn; Claude duyệt câu lần 1, Shan duyệt lần 2.
- Shan đồng ý triển khai. Bản chơi thử offline `/game/maze`: mê cung I (Ngô Quyền dựng nước) và II (Loạn sứ quân), ba bậc, 47 câu đã duyệt lần 1, boss trấn cổng đánh bằng match-3 một chiều; mê cung III, IV chờ nguồn. Thưởng hồ sơ và mê cung ngày làm sau.

## 12/11/2026

**Dọn code (Shan duyệt quy trình; không đổi hành vi)**
- Đo bằng knip (thêm devDependency, `knip.jsonc`) và TypeScript: xóa 1 file, 30 export và 5 type không ai dùng, gồm cả hằng luật cũ gây nhầm như bảng màu nghề lệch màu đang chạy. Helper chỉ test dùng chuyển từ `scripts/` vào `tests/helpers/`. Thêm `scripts/README.md` liệt kê mọi script.
- Gộp code lặp: quy tắc giờ Việt Nam về một chỗ (`src/core/vnTime.ts`, có test so với công thức cũ), hàm gọi API của giao diện (`src/app/game/api.ts`), hook `useProfile()` cho bốn màn, kiểu phản hồi API Thí Luyện dùng chung giữa server và giao diện.
- Tách file lớn: `DemoGame.tsx` 2 647 → 1 476 dòng (thêm `demoSetup.ts`, `battleLog.ts`, `BattleHud.tsx`, `FighterCard.tsx`, `BattleResult.tsx`, `CampaignResult.tsx`, `SkillBar.tsx`, `TeamColumn.tsx`, `BoardCells.tsx`, `BattleHeader.tsx`, `ProgressSection.tsx`, hook `useBattleKeyboard`; test dựng HTML ở `tests/game/battle-panels.test.ts`), `survival.ts` 2 012 → 1 042 (`serialize.ts`, `lineup.ts`), `server/battles.ts` 1 511 → 1 044 (`battleRewards.ts`).
- `stage/rigs.ts` (3 796 dòng) tách thành thư mục `stage/rigs/` theo yêu cầu của Shan: mỗi nhân vật một file `<dir>.ts` (tên theo thư mục tranh), kiểu ở `types.ts`, sổ `RIGS` ở `index.ts`; đường import `./rigs` giữ nguyên. Dữ liệu 77 rig sau khi tách giống hệt từng byte so với trước. Thêm tranh từ nay chỉ sửa file của nhân vật đó và một dòng trong `index.ts`.
- Chống tái phát: bật `noUnusedLocals`, `noUnusedParameters`; `pnpm check` và CI chạy thêm `pnpm knip` ([quy trình test](../07-architecture/quy-trinh-test.md)).

**Dọn tài liệu (Shan duyệt đề xuất)**
- Xóa 473 file (cộng 3 file gộp vào nguồn chính), khoảng 52 MB: prompt giao việc đã chạy xong, báo cáo và dữ liệu thô đợt cải tổ kỹ năng 22–23/10 (kèm 28 script audit một lần và một fixture không dùng), đề xuất cũ trong `future/` đã bị thay, audit/QA/nghiệm thu/kế hoạch của task đã xong (bỏ `archive/`, `audits/`), các bản SUPERSEDED, catalog Tầm Tướng Ký LT-01. `docs/` còn 129 file `.md`, 4,6 MB. Danh sách và lý do ở [MOVED.md](../MOVED.md#đã-xóa).
- Tầm Tướng Ký, Trận Đồ, Khai Lộ có thư mục riêng trong `02-game-modes/`; `future/` chỉ còn Quần Hùng PvP (chưa có code).
- Gộp: ghi chú nguồn Chương II, III vào sổ nguồn; mốc tuyển tướng vào Campaign design freeze (mục 12); kết quả mô phỏng Trận Đồ vào GDD Trận Đồ; nguồn vật biểu trưng Gói 1 vào tài liệu Gói 1.
- [Quy định tài liệu](../00-overview/quy-dinh-tai-lieu.md) đổi: hết hiệu lực thì xóa, không lưu trữ; prompt giao việc xóa khi xong; dữ liệu thô của báo cáo không commit. Nhãn trạng thái bắt buộc với mọi file; bỏ `SUPERSEDED`, `ARCHIVED`, thêm `REFERENCE`. `pnpm docs:check` kiểm cả hai.
- Viết lại [lộ trình](../09-roadmap/lo-trinh.md) theo chế độ hiện có; ghi tình trạng thật của [kế hoạch đồ họa](../06-art/ke-hoach-do-hoa.md).

**Quy trình test ba tầng (có code)**
- Shan duyệt quy trình test không cần AI: tầng 1 `pnpm check` trên máy; tầng 2 CI hai job song song (kiểm tra cũ + smoke test trình duyệt); tầng 3 checklist tay trước khi gộp vào `main`. Nguồn chính: [quy trình test](../07-architecture/quy-trinh-test.md).
- Thêm Playwright (`@playwright/test` 1.63.0), `playwright.config.ts` và `e2e/smoke.spec.ts`: mọi màn trong `scene.ts` trên máy tính và điện thoại, cùng các luồng Thao Luyện, Giao Tranh, Tháp Thiên Mệnh, Tháp Thí Luyện, chặn khách. CI chuyển sang Node 24 cho khớp `package.json` và Vercel.
- `scripts/ui-audit.mjs` dùng Playwright của dự án thay vì bản cài ngoài.

## 11/11/2026

**Tháp Thiên Mệnh: 20 tầng và 8 Phúc mới (có code)**
- Shan chọn ba phương án: sức địch **dốc vừa** (`0,72 + 0,02 × tầng`, tầng 20 là 1,12), đá mốc **giữ tổng 18 và chia lại** (tầng 5/10/15/20 cho 3/4/5/6 đá; đá cuối chu kỳ vẫn 0–5), và **8 Phúc mới chỉ dùng hook có sẵn** (Kho lương, Tiên phong, Đồng nghề, Tử chiến, Hậu quân, Địa lợi, Dưỡng sức, Quân lệnh), không sửa lõi trận đấu.
- Áp dụng từ chu kỳ thứ Hai **16/11/2026** (luật V2); run 10 tầng đang chạy giữ luật V1 tới khi kết thúc. Bốn nhóm khó mỗi nhóm 5 tầng (Dễ, Thường, Khó, Trùm), mỗi nhóm 8 luật và không lặp luật trong một chu kỳ. Vàng theo hạng không đổi. Nguồn chính: [luật Song Tháp §11](../02-game-modes/dual-tower/00-02-rules.md#11-destiny-v2--20-tầng-shan-chốt-11112026), [Phúc](../02-game-modes/dual-tower/04-06-destiny-boons.md), [đá](../02-game-modes/dual-tower/05-04-destiny-stones.md).
- Sửa lỗi: thắng tầng cuối trước đây vẫn mở phần thưởng rồi đưa run sang "chuẩn bị tầng 11" không có nội dung; nay thắng tầng cuối là hoàn thành run (cả V1).
- Giao diện hiện tên và mô tả Phúc bằng tiếng Việt (trước đây hiện mã), tiến độ `tầng x/20`.
- Mô phỏng 4 chu kỳ: AI đánh thay trung bình tới tầng 4–6 (roster 3), 8–11 (roster 5), 7–14 (roster 8), có run qua đủ 20 tầng; đá mỗi tuần thấp hơn V1 (báo cáo 11/11/2026, đã thay bằng [báo cáo 17/11/2026](../reports/2026-11-17-destiny-cap-theo-tang-balance.md)). Chưa đo riêng từng Phúc mới.

**Tháp Thiên Mệnh: làm lại giao diện và câu chữ (có code)**
- Shan yêu cầu ưu tiên giao diện và rà câu chữ, tránh từ như "run". Chữ hiện cho người chơi bỏ run, roster, active, build, HP, NL, stack, clear, tab; quy ước ghi ở [thuật ngữ](../00-overview/thuat-ngu.md#từ-không-dùng-trên-giao-diện). [Hướng dẫn người chơi](../02-game-modes/dual-tower/player-help.md) viết lại theo cùng bộ từ.
- Màn Tháp Thiên Mệnh: thêm khung "Hành trình" vẽ mọi tầng theo chặng độ khó, tầng đang đứng và mốc đá; đưa phần đang chơi lên trên, bảng xếp hạng và thưởng hạng xuống cuối; danh sách đội hình và thẻ chọn tướng có chân dung, hệ, nghề, thanh máu và lý do không chọn được; chọn hệ và nghề Đinh Bộ Lĩnh bằng hai hàng (trước là danh sách mọi tổ hợp, tới 56 nút); tự gợi ý cặp tướng hợp luật; thẻ phần thưởng ghi loại, độ hiếm và số lần đang có; Phúc đang có kèm mô tả; "Dừng lượt leo" phải xác nhận; dòng chu kỳ ghi ngày và thời gian còn lại.
- Server trả thêm `rulesVersion` và `milestones` trong `GET /api/destiny` để vẽ hành trình. Không đổi luật.

## 09/11/2026

**Ảnh phong thái: đủ tranh nền 7 hệ**
- Gắn sáu tranh nền còn lại do Shan gửi (Thủy, Mộc, Kim, Thổ, Lôi, Phong) vào trang chi tiết tướng, cùng chuẩn với tranh Hỏa: WebP 1600×800, `public/art/stage/he-<hệ>.webp` ([tranh nền](../06-art/prompts/nen-phong-thai.md)).

## 08/11/2026

**Ảnh phong thái: nền chung theo hệ (APPROVED, hệ Hỏa đã có code)**
- Shan chọn phương án B cho nền ảnh phong thái: **7 tranh nền theo hệ**, nhân vật là ảnh trong suốt đặt lên trên bằng mã, thay vì nền riêng từng người. Tranh nền hệ Hỏa đã gắn vào trang chi tiết tướng ([tranh nền](../06-art/prompts/nen-phong-thai.md)); sáu hệ còn lại chưa tạo. Thay `bust.webp` của Hà Vân bằng bản có họa tiết.

**Thiết kế lại nhân vật: phe, tên và ngoại hiệu (APPROVED, phần chữ đã có code)**
- Shan đồng ý hướng thiết kế lại nhân vật theo phong cách cổ trang bán hiện thực, không đổi chiêu thức: tách **vũ khí** khỏi **vật dụng đặc trưng**, mỗi nhân vật thường có **phe** (nghĩa quân Hoa Lư hoặc lính, hàng binh của một trong 12 sứ quân, dấu hiệu theo ký hiệu cờ trên bản đồ) và có thể có quan hệ với nhau mà không gò bó mở rộng ([thiết kế](../03-characters/thiet-ke-lai-nhan-vat.md), [37 hồ sơ](../03-characters/ho-so-37-tuong-thuong.md)).
- Shan đồng ý đổi ba tên cho khớp quan hệ ruột thịt (Châu Ngọc → Trần Ngọc, Bế Liên → Mã Liên, Đào Lam → Vi Lam, không đổi `id`).
- Shan duyệt (08/11/2026, lượt sau): quy tắc vật dụng ≠ vũ khí, bảng vũ khí 3.2, đồ trang bị giữ tên theo nghề, **tiểu sử ngắn gộp trong tab Chi tiết (không thêm tab)**, quan hệ, phe, 37 hồ sơ. **14 Xạ thủ và Sát thủ: giữ nguyên vũ khí, đặt họ tên mới, tên cũ thành ngoại hiệu.** Ngoại hiệu bản 1 bị nhận xét "chưa hay", đã viết lại bản 2 (rút từ câu nói của từng nhân vật). Sửa quan hệ R2: Lam Giang Phi Diệp là nam, nên cha và con trai.
- Shan đồng ý hết và cho **áp dụng vào mã** (08/11/2026): đổi tên 17 nhân vật ở `roster.ts` (không đổi `id`), thêm `src/core/roster/lore.ts` (13 phe, ngoại hiệu, tiểu sử, quan hệ cho 56 nhân vật) và mục Tiểu sử trong tab Chi tiết (`Biography.tsx`). Trạng thái các tài liệu `thiet-ke-lai-nhan-vat.md` và `ho-so-37-tuong-thuong.md` từ DRAFT sang APPROVED. Chưa làm: tranh theo phong cách mới.

## 06/11/2026

**Tầm Tướng Ký: nút ghép giữ chữ “Hợp Nguyên”, bỏ emoji gợi ý**
- Shan: đặt lại cặp đã thử vẫn hiện cảnh báo, nhưng nút giữ nguyên “Hợp Nguyên”, không đổi thành “Vẫn hợp nguyên” / “Vẫn ghép”. Sửa [cảnh báo cặp đã thử](../02-game-modes/tam-tuong-ky/can-bang-va-canh-bao.md#2-cảnh-báo-cặp-đã-thử). Icon gợi ý thay emoji bằng đèn dầu vẽ tay (`HintIcon`), theo quy tắc không dùng emoji.

**Tầm Tướng Ký: sửa giao diện theo góp ý (có code)**
- Làm 7.2–7.6 của [giao diện Tầm Tướng Ký](../05-ui-ux/screens/tam-tuong-ky.md#7-sửa-theo-góp-ý-06112026-đã-triển-khai) trong một PR: ba khung thẳng hàng (bỏ `sticky`), ô trước/ô sau cao cố định và bấm vào ô để bỏ, ô yếu tố cao cố định, Vạn Vật Lục và Tướng Lục phân trang, Tướng Lục chia nhóm theo quan hệ (Cờ lau Hoa Lư, Thập nhị sứ quân, Kỳ nhân, 8 nghề), hiệu ứng hợp nguyên và thẻ kết quả. Không đổi server, gói phát hành hay thành tựu.

**Đổi mã kỹ năng và bị động Xạ thủ/Sát thủ mở rộng**
- Shan cho đổi 28 mã dạng `rb0xx_…` (14 tuyệt chiêu ô 4, 14 bị động riêng của RB-062..075) sang tên chiêu/bị động, ví dụ `rb070_ultimate` → `docAnhTiemCham`, `rb070_passive` → `lamAnhTiepNhip`; ảnh trong `public/art/skills/`, `public/art/passives/` đổi tên theo. Không đổi chỉ số hay hiệu ứng. Dữ liệu lưu trước ngày đổi (trận đang chơi, đội phòng thủ và đối thủ Đấu trường, hồ sơ) được chuyển sang mã mới khi server đọc; bảng đổi ở `src/core/battle/legacy-ids.ts`.

**Bản 2 UI/UX: danh sách việc (DRAFT, chưa triển khai)**
- Shan đưa danh sách sau khi chơi: Khai Lộ thêm khung thẻ; Trận Đồ dùng banner riêng cho từng bậc ở Chơi thường, thẻ cao bằng nhau, thêm tab Bảng xếp hạng và tách thưởng hạng thành tab riêng (Shan chọn tách), Bộ sưu tập địa danh có thể vào Thành tựu; bảng xếp hạng làm cả hai: trong từng chế độ và trang thành tích theo mùa; Tháp Thiên Mệnh có chân dung như Tháp Thí Luyện. Xem lộ trình UI mục 9.
- Shan chốt thêm: tách bảng xếp hạng thành trang Công Trạng (thành tích theo mùa, thay "Xếp hạng" ở Trang chủ) và bảng mùa hiện tại trong từng chế độ, không liên kết sang nhau; tab thưởng Trận Đồ tên Ban thưởng; Nhật Lệnh, Bình Loạn không làm bảng xếp hạng; Claude đặt mốc bộ sưu tập 5/15/30 = 200/500/1000 vàng, bấm địa danh để xem lại tranh.
- Shan chốt: trang tên Công Trạng; thẻ bậc Trận Đồ ở cả tab Xếp hạng và Chơi thường dùng ảnh thumbnail cố định, bỏ ô che lộ dần.

## 05/11/2026

**Đồng bộ UI/UX toàn game: quy tắc chung (APPROVED)**
- Shan duyệt đề xuất sau kiểm kê 20 màn: nút chính sơn mài đỏ viền vàng (bỏ nút vàng/cam), đang chọn là giấy dó chữ mực, giấy dó chỉ cho nội dung đọc dài, Cửa Hàng thành trang thường, khách vẫn xem được banner/luật/thưởng của chế độ cần đăng nhập, bỏ emoji. Làm theo từng PR nhỏ. Xem [theme.md](../05-ui-ux/design-system/theme.md#quy-tắc-chung-đồng-bộ-ui-05112026) và lộ trình.

**Viễn Chinh: nhiệm vụ cho mọi sa bàn, hạ sức địch Cửa Biển**
- Shan cho thêm nhiệm vụ cho các sa bàn và hạ sức địch Cửa Biển. Nhiệm vụ không bắt buộc, ghép từ hộ tống và chặn viện binh: Ải Bắc giải cứu tù binh (Kho Ngựa Thồ → Bản Na), Thượng Du đưa dân lên Đèo Ngang, Ngã Ba Sông rút dân (Làng Ruộng Chiêm → Trại Bờ Đông hoặc Kho Thóc đã giữ), Kinh Thành chặn viện binh, Quần Đảo chặn thuyền viện ở Lũy Cầu Dài (mới). Thắng kèm xong nhiệm vụ thì vàng ×1,3. Shan cho giảm nhẹ: truy binh 2 địch ×1,0, 5 lượt; hạn Ải Bắc 13 → 14, Thượng Du 19 → 20, Ngã Ba Sông 10 → 12 ngày. Shan chốt sàn 30% thắng: Bậc III Ải Bắc, Thượng Du, Ngã Ba Sông địch ×0,97 / ×0,9 / ×0,95, ô khác giữ nguyên. Cửa Biển địch ×0,87: Bậc I 50 → 85%. Xem [GDD mục 4.3](../02-game-modes/expedition/01-vien-chinh-gdd.md#43-nhiệm-vụ-từng-sa-bàn-shan-yêu-cầu-05112026) và [mục 5.3](../02-game-modes/expedition/01-vien-chinh-gdd.md#53-nhiệm-vụ-và-sức-địch-cửa-biển-05112026-lần-8).

**Viễn Chinh: mô phỏng đi theo nhiệm vụ, cân lại số ngày**
- Shan cho dạy mô phỏng làm việc phụ (trinh sát, chặn viện binh, rút dân, giữ kho) và chạy dài để cân. Đổi hạn ngày: Ải Bắc 12 → 13, Thượng Du 17 → 19, Cửa Biển 12 → 17, Kinh Thành 10 → 11; trận giữ Đèo Ngang 6 lượt, không mạnh thêm. Năm sa bàn vào khoảng mục tiêu; Cửa Biển vẫn khó nhất (Bậc I 50%). Xem [GDD mục 5.2](../02-game-modes/expedition/01-vien-chinh-gdd.md#52-kết-quả-bản-chốt-05112026).

**Viễn Chinh: luật riêng cho năm sa bàn, Trinh sát chung**
- Sau bản review, Shan cho mỗi sa bàn ngoài Cửa Biển một hai khối luật nhẹ lấy từ Cửa Biển: Ải Bắc đường bị phá và phá cổng; Thượng Du viện binh, giữ Đèo Ngang để chặn; Ngã Ba Sông phản công Kho Thóc; Kinh Thành viện binh, giữ Lũy Cầu Tây để chặn; Quần Đảo phá cổng, trừ khi đổ bộ từ Làng Đảo Rùa. Lệnh Trinh sát có ở mọi sa bàn. Xem [GDD mục 4.2](../02-game-modes/expedition/01-vien-chinh-gdd.md#42-luật-riêng-từng-sa-bàn-shan-yêu-cầu-05112026).

**Viễn Chinh: siết ba trận có mục tiêu ở Cửa Biển**
- Sau bản review, Shan cho siết: giữ cầu 5 → 8 lượt; truy binh 2 → 3 địch, 4 → 6 lượt, sức mạnh ×0,9 → ×1,2; phản công Chợ 4 → 6 lượt, sức mạnh ×1,2 → ×1,4. Trước đây cả ba thắng 100% khi đủ máu và tốn ít máu hơn một lũy thường. Số đo ở [thiết kế Cửa Biển mục 5](../02-game-modes/expedition/03-cua-bien-thiet-ke.md#5-ba-loại-trận-riêng).

**Viễn Chinh: Giữ dân không còn mở bậc**
- Sau bản review, Shan cho sửa lối tắt: làm xong rút dân và cắt viện rồi rút quân thì trước đây vẫn tính qua bậc. Giờ kết thúc Giữ dân không mở bậc sau, không có món, vàng chỉ bằng mức thắng lại × 0,6. Xem [thiết kế Cửa Biển mục 4](../02-game-modes/expedition/03-cua-bien-thiet-ke.md#4-kết-thúc-và-thưởng).

**Khai Lộ: quân nguyên tố và chế độ Cấp tốc**
- Shan: thay quân vật phẩm bằng quân 7 nguyên tố có màu riêng cho dễ phân biệt; thêm chế độ tính giờ. Cấp tốc: mỗi màn 60 giây (+15 giây mỗi hệ mới), hết giờ là hết màn, giây dư khi dọn sạch thành điểm. Xem [GDD Khai Lộ](../02-game-modes/khai-lo/gdd.md#25-chế-độ).

**Khai Lộ: mini game giải đố mới (DRAFT, có bản chơi thử)**
- Shan muốn một mini game giải đố kiểu Block'D (xóa nhóm cùng màu) dùng ô ngọc của game, chốt tên **Khai Lộ**. Chạm một ô xóa cả khối cùng loại liền cạnh, ô rơi và cột dồn, không có ô mới; điểm n², quân lực, đạo cụ Lốc Phong và Sấm Sét. Xem [GDD Khai Lộ](../02-game-modes/khai-lo/gdd.md).

## 04/11/2026

**Tầm Tướng Ký: Shan duyệt cân bằng nguyên tố và cảnh báo**
- Duyệt 11 cặp ghép mới và lời cảnh báo cặp đã thử ([tài liệu 23](../02-game-modes/tam-tuong-ky/can-bang-va-canh-bao.md), **DRAFT → APPROVED**). Có hiệu lực khi merge vào `develop` và deploy.

**Tầm Tướng Ký: cân bằng nguyên tố, cảnh báo cặp đã thử (DRAFT, có code)**
- Shan: bước ghép đầu lệch về Mộc, Thủy, Thổ. Thêm 11 cặp ghép (Hỏa, Phong, Lôi, Kim) ra vật liệu bậc 1 sẵn có; 27/49 cặp gốc có công thức, mỗi hệ 7 cặp (Thổ 8). Không đổi số lần ghép của tướng nào. `PACK_1.contentVersion` 2 → 3.
- Shan: lần đầu ghép sai vẫn mất; lần sau đặt lại đúng cặp đó thì cảnh báo trước, không nói công thức sai. Server ghi `Profile.tamTuongKy.triedPairs` (tối đa 400). Xem [cân bằng và cảnh báo](../02-game-modes/tam-tuong-ky/can-bang-va-canh-bao.md).

**Tầm Tướng Ký: Gói 3 đã bật**
- PR #262 merge vào `develop`; Shan bật Gói 3 (một biến `TAM_TUONG_KY_ENABLED`). [Gói 3](../02-game-modes/tam-tuong-ky/goi-3.md) **APPROVED → IMPLEMENTED**; sổ đủ 77 tướng. Bật giữa tuần (thứ Tư) nên nếu Hạng đang bật thì danh sách đề cử tuần 2026-11-02 đổi từ lúc deploy; điểm đã ghi giữ nguyên.

**Viễn Chinh: code kịch bản Cửa Biển**
- Cửa Biển thành kịch bản cố định theo [thiết kế](../02-game-modes/expedition/03-cua-bien-thiet-ke.md): bố cục 11 ô mới, lệnh Trinh sát, đường bị phá, con nước, rút dân, thuyền viện, phản công Chợ, trận giữ cầu, hộ tống và phá cổng (công trình trong engine), bốn kết thúc. Mô phỏng ngắn 6 lượt Bậc I chỉ để soát chơi được (kế hoạch tham lam không làm việc phụ), không cân bằng.

**Viễn Chinh: chơi offline, bỏ bảng xếp hạng**
- Shan chọn Viễn Chinh (cả hướng nhiệm vụ sắp tới) chơi offline như Bình Loạn: khách chơi được, không bảng xếp hạng, vẫn giới hạn 3 lượt xuất quân mỗi ngày. Thay cho quyết định có bảng xếp hạng và cần đăng nhập sáng cùng ngày. Gỡ bảng `expedition`, tab trên trang Xếp hạng và chặn khách. Xem [GDD mục 3.7](../02-game-modes/expedition/01-vien-chinh-gdd.md#37-chơi-offline-không-bảng-xếp-hạng-shan-chốt-04112026).
- Đề xuất nhiệm vụ: Shan chốt mỗi lệnh đi một cạnh; bản đầu có nhiệm vụ không cần đánh và ba loại trận riêng (giữ cầu, phá cổng, hộ tống); chọn trúng đường bị phá thì mất ngày đó. Xem [đề xuất mục 11](../02-game-modes/expedition/02-map-va-nhiem-vu-proposal.md#11-shan-đã-chốt-04112026).
- Thêm [thiết kế chi tiết Cửa Biển](../02-game-modes/expedition/03-cua-bien-thiet-ke.md) (Shan duyệt cùng ngày: giữ phản công Chợ, không tài nguyên mới, không đặt nặng cách tính sao): Trinh sát, đường bị phá theo seed, con nước, rút dân, thuyền viện, ba trận riêng (giữ cầu, hộ tống, phá cổng có công trình), bốn kết thúc.

**Viễn Chinh: sáu sa bàn, sương mù, vượt nước, chòi canh, tranh nền riêng**
- Shan yêu cầu sa bàn đa dạng, sương mù chỉ hiện ô đi được, nền là tranh bản đồ có gắn vị trí. Thêm ba sa bàn Ngã Ba Sông (Thổ), Kinh Thành (Hỏa), Quần Đảo (Phong); đường vượt nước mất 2 ngày; ô chòi canh vén sương mù trong 2 bước. Thành đích luôn hiện vị trí nhưng không báo địch tới khi thấy. Xem [GDD Viễn Chinh mục 3.8–4.1](../02-game-modes/expedition/01-vien-chinh-gdd.md#38-sương-mù-shan-yêu-cầu-04112026).
- Tranh nền: Shan chốt mỗi sa bàn một tranh mới (không cắt bản đồ tổng); câu lệnh vẽ ở [Prompt tranh sa bàn](../06-art/prompts/vien-chinh-sa-ban.md). Chưa có tranh thì tạm hiện một vùng bản đồ tổng Bình Loạn.

**Tầm Tướng Ký: Shan duyệt Gói 3**
- Duyệt 8 tri thức sơ học, 56 công thức tuyệt chiêu, 56 lời dẫn và 9 thành tựu (3 500 vàng) của [Gói 3](../02-game-modes/tam-tuong-ky/goi-3.md) (**DRAFT → APPROVED**); `PACK_3` đặt `published`. Ra mắt cùng cờ `TAM_TUONG_KY_ENABLED` khi merge vào `develop` và deploy.

**Tầm Tướng Ký: Gói 3 — mọi tướng vào sổ (DRAFT, có code)**
- Shan: gộp các cờ Tầm Tướng Ký còn **một biến** `TAM_TUONG_KY_ENABLED`, mở chế độ Thường, Hạng tuần và mọi gói `published`. `TAM_TUONG_KY_RANKED_ENABLED`, `TAM_TUONG_KY_PACK2_ENABLED`, `TAM_TUONG_KY_PACK3_ENABLED` không còn tác dụng; `/api/health` liệt kê chúng ở `obsolete` nếu còn đặt. Gói 3 ra mắt khi đổi `PACK_3.status` sang `published`. Sửa P-28 ở [Design Freeze](../02-game-modes/tam-tuong-ky/design-freeze.md). Xem nghiệm thu LT-07.
- Shan: đưa mọi tướng vào Tầm Tướng Ký. [Gói 3](../02-game-modes/tam-tuong-ky/goi-3.md) thêm 56 tướng thường (8 nghề × 7 hệ), 7 lần ghép: vai trò sơ học + tuyệt chiêu riêng. Sổ ba gói 77 tướng, validator sạch. Xoay vòng Hạng thêm bước bảo đảm tuần nào cũng có tướng đặc biệt; đề cử Gói 1, Gói 1 + 2 không đổi. Thành tựu đề xuất 9 bộ (3 500 vàng), chờ duyệt.

**Tầm Tướng Ký: Gói 2 đã bật**
- PR #258 merge vào `develop`; Shan bật `TAM_TUONG_KY_PACK2_ENABLED`. [Gói 2](../02-game-modes/tam-tuong-ky/goi-2.md) **APPROVED → IMPLEMENTED**. Bật giữa tuần (thứ Tư) nên nếu chế độ Hạng đang bật thì danh sách đề cử tuần 2026-11-02 đổi từ lúc bật; điểm đã ghi giữ nguyên.

**Viễn Chinh: hai đạo quân trên sa bàn (APPROVED, có code sau cờ)**
- Shan chọn cơ chế "Hai đạo quân trên sa bàn" trong ba phương án (sai quân tự động, một đạo rẽ nhánh). Chia 6 tướng làm hai đạo; mỗi ngày một đạo tiến một ô, đạo kia nghỉ (+15% máu, cả người gục); giặc tăng viện 5%/ngày; giáp công khi đạo kia đứng kề (máu địch ×0,75); thua trận chỉ rút về; hết ngày là thua. Ba sa bàn Ải Bắc, Thượng Du, Cửa Biển × 3 bậc; thưởng trận như trận thường, thưởng lần đầu mỗi bậc 300/600/1 000 vàng + món Lam/Tím/Cam.
- Code: `src/core/expedition/`, `Profile.expedition`, `Match.expedition`, API `/api/expedition` (GET, `run`, `march`, `camp`, `abandon`), màn `/game/expedition`, mô phỏng `scripts/expedition-sim.ts`. Cờ `EXPEDITION_ENABLED` mặc định tắt. Xem [GDD Viễn Chinh](../02-game-modes/expedition/01-vien-chinh-gdd.md).
- Shan chốt mục 8 cùng ngày: thua trận chỉ rút về; giới hạn 3 lượt xuất quân mỗi ngày (giờ Việt Nam); có bảng xếp hạng Viễn Chinh (tổng sao, rồi tổng ngày ít nhất). Vì có bảng xếp hạng nên chế độ chỉ cho tài khoản đã đăng nhập, theo luật 01/11/2026.

**Tầm Tướng Ký: Shan duyệt Gói 2**
- Duyệt 9 công thức, 9 lời dẫn và 8 thành tựu (3 500 vàng) của [Gói 2](../02-game-modes/tam-tuong-ky/goi-2.md) (**DRAFT → APPROVED**); `PACK_2` đặt `published`. Thành tựu Gói 2 hiện ở trang Nhiệm vụ khi cờ `TAM_TUONG_KY_PACK2_ENABLED` bật. Còn chờ ngày bật cờ.

**Tầm Tướng Ký: Gói 2 (DRAFT, có code)**
- Shan chọn Gói 2 = 8 sứ quân còn lại + Đinh Bộ Lĩnh (bậc đặc biệt), gộp chung sổ với Gói 1. `PACK_2` + `mergePacks` → `PACK_1_2` (21 tướng, 95 công thức, validator sạch; sứ quân 12 lần ghép, Đinh Bộ Lĩnh 9). Cờ `TAM_TUONG_KY_PACK2_ENABLED`; Tướng Lục chia mục theo gói; Hạng xoay vòng qua 21 tướng; tắt Gói 2 không xóa khám phá. Thành tựu Gói 2 đề xuất (8 bộ, 3 500 vàng), chờ duyệt. Xem [Gói 2](../02-game-modes/tam-tuong-ky/goi-2.md).

**Tầm Tướng Ký: tab Xếp hạng, phiếu trên trang Nhiệm vụ**
- Trang Xếp hạng thêm tab Tầm Tướng Ký (bảng tuần, khi cờ Hạng bật), API `GET /api/tam-tuong-ky/board`. Trang Nhiệm vụ ghi rõ thưởng nào kèm phiếu và số phiếu hiện có, chỉ cho người đã vào chế độ khi cờ bật ([giao diện](../05-ui-ux/screens/tam-tuong-ky.md)).

**Tầm Tướng Ký: cờ đọc dễ dãi hơn, kiểm cờ ở `/api/health`**
- Shan báo bản deploy chưa thấy chế độ Hạng. Code trên `develop` đúng; nghi biến `TAM_TUONG_KY_RANKED_ENABLED` có giá trị khác đúng chữ `true` hoặc chưa deploy lại. Hai cờ Tầm Tướng Ký giờ chấp nhận `true` không phân biệt hoa thường, bỏ khoảng trắng/xuống dòng (cờ chế độ khác giữ nguyên). `/api/health` thêm `features` (trạng thái cờ, biến đặt sai, cờ Hạng bị bỏ qua vì thiếu cờ chế độ). Xem nghiệm thu LT-07.

**Tầm Tướng Ký: LT-07 nghiệm thu, sẵn sàng bật theo cờ**
- Gói 1 đặt `published` (Shan đã duyệt nội dung); phát hành chỉ còn do cờ `TAM_TUONG_KY_ENABLED` / `TAM_TUONG_KY_RANKED_ENABLED`. Trang Nhiệm vụ ẩn thành tựu `ttk.*` khi cờ tắt.
- Kiểm: toàn bộ test, typecheck, lint, docs, `next build`; chạy bản production với cờ tắt và bật (Home, màn, API, Nhiệm vụ, thưởng hạng, 6 màn khác, luồng Thường và Hạng, điện thoại). Thêm Tầm Tướng Ký vào [bảng chế độ](../02-game-modes/README.md#1-tổng-quan) và [ai chơi được chế độ nào](../02-game-modes/README.md#61-ai-chơi-được-chế-độ-nào-shan-01112026). Xem nghiệm thu LT-07.

**Tầm Tướng Ký: Shan duyệt L5-1…L5-7; LT-06 chế độ Hạng tuần (DRAFT, có code)**
- Duyệt: 15 lần ghép mỗi phiếu; bó nguyên tố **tự chọn** (7 đơn vị dùng cho hệ nào cũng được); **7 tướng đề cử** mỗi tuần; dấu “còn công thức chưa tìm”; gợi ý nhắm tướng; 69 công thức và 12 lời dẫn Gói 1; ô đề cử kèm điểm. Design Freeze P-8, P-9, P-11, P-17 sửa theo; [Gói 1](../02-game-modes/tam-tuong-ky/goi-1.md) **DRAFT → APPROVED**.
- Chế độ Hạng sau cờ `TAM_TUONG_KY_RANKED_ENABLED`: túi tự chọn, cấp nền 3 bó/tuần, kho tuần, đề cử xoay vòng chỉ hiện lời dẫn + điểm, điểm 300/200 một lần, bảng tuần `season_scores` chế độ `tamTuongKy`, cửa hàng 300 vàng (tối đa 2/tuần), thưởng hạng vàng như Trấn Ải. API `/api/tam-tuong-ky/ranked` (GET, `combine`, `buy`). Xem [Hạng tuần LT-06](../02-game-modes/tam-tuong-ky/hang-tuan.md).
- Thưởng hạng chế độ theo tuần (Đại trận, Thiên Mệnh, Trấn Ải, Quần Hùng, Tầm Tướng Ký) kèm bó 5/4/3/2/1 khi cờ Tầm Tướng Ký bật; vàng không đổi ([chế độ chơi mục 6](../02-game-modes/README.md#6-thưởng-vàng-theo-hạng-cuối-kỳ-claude-đặt-01112026-chờ-shan-duyệt)).

**Tầm Tướng Ký: công thức không dựa vào art, lời dẫn chế độ Hạng (Shan)**
- A-22: art nhân vật sẽ đổi nên công thức không dựa vào vũ khí, trang phục, phụ kiện. Gói 1 viết lại: công thức cuối = node vai trò (nghề × hệ theo roster; đặc biệt “Vạn tượng”) + dấu danh tính (tước hiệu, địa danh, mốc chiến dịch, tên chiêu, lore). Validator thêm `roleMismatch`, `missingAnchor`. Gói 1 còn 69 công thức, 57 yếu tố trung gian; số lần ghép giữ 12/9. Slice-1 thành tập con của Gói 1; catalog LT-01 **APPROVED → SUPERSEDED**.
- A-23: chế độ Hạng không hiện rõ tướng đề cử, chỉ một lời dẫn mô tả tướng (chữ; sau này ảnh, câu nói). Mỗi tướng Gói 1 có lời dẫn chữ của trò chơi; validator chặn lời dẫn chứa tên tướng (`clueSpoils`, `missingClue`). P-16 sửa theo.
- Mô phỏng chạy lại trên gói mới: kết luận giữ nguyên ([Gói 1 LT-05](../02-game-modes/tam-tuong-ky/goi-1.md#6-cần-shan-chọn)).

**Tầm Tướng Ký: LT-05 Gói 1 và mô phỏng (DRAFT, có code)**
- `PACK_1` (bản đầu, viết lại cùng ngày theo A-22): 12 tướng Shan duyệt, 82 công thức, 70 yếu tố trung gian; lịch sử đều 12 lần ghép, đặc biệt đều 9; không ngõ cụt; giữ mọi ID của slice-1. Thành tựu bộ theo P-21 (9 bộ, 3 200 vàng). Server chuyển sang chạy Gói 1 (vẫn `draft`, sau cờ).
- `scripts/tam-tuong-ky-sim.ts`: người mới đoán mò cần khoảng 92–136 ngày cho tướng đầu với gợi ý hiện tại; thêm dấu “còn công thức chưa tìm” và gợi ý nhắm tướng thì còn khoảng 9 ngày, đủ 12 tướng khoảng 72 ngày. Bó chia đều 7 hệ phí vì cả gói cần 51 Mộc, 3 Lôi. Đề xuất: 15 lần/phiếu, bó tự chọn, 7 tướng đề cử. Xem [Gói 1 LT-05](../02-game-modes/tam-tuong-ky/goi-1.md#6-cần-shan-chọn).

**Tầm Tướng Ký: LT-04 server chế độ Thường (DRAFT, có code)**
- Phiếu (3 khi bắt đầu, trần 10), lượt 15 lần ghép (hết hạn 24 giờ), gợi ý 2 lượt mỗi ngày, sổ khám phá lưu trong hồ sơ tài khoản (`Profile.tamTuongKy`, không thêm bảng). API `/api/tam-tuong-ky` (GET, `session`, `combine`, `hint`) sau cờ và đăng nhập; `requestId` chống trừ hai lần. Xem [server LT-04](../02-game-modes/tam-tuong-ky/server.md).
- Phiếu kèm thưởng: nhận nốt nhiệm vụ ngày +1, “Thắng 15 trận” +2, điểm danh ngày 7 +1 (chỉ người đã vào chế độ); vàng nhiệm vụ giữ nguyên.
- Thành tựu bộ tướng (vàng + huy hiệu) từ `Pack.achievementSets`; chỉ gói đã phát hành hiện ở trang Nhiệm vụ, gói thử chưa có.
- Màn chơi dùng server thay bản xem trước: phiếu ở góc, nút “Mở lượt mới · 1 phiếu”, mẹo người mới, khóa nút khi chờ.

## 03/11/2026

**Tầm Tướng Ký: LT-03 giao diện chế độ Thường (DRAFT, có code)**
- Phân cảnh `/game/tam-tuong-ky` sau cờ `TAM_TUONG_KY_ENABLED` (mặc định tắt); khách thấy màn nhắc đăng nhập. Vạn Vật Lục (tìm không dấu, lọc nhóm), Đài Hợp Nguyên (ô trước/ô sau, đổi chỗ, 15 lần ghép, 2 gợi ý), Tướng Lục bóng mờ; điện thoại có thanh Hợp Nguyên ở đáy. Bản xem trước chưa lưu, chưa tốn phiếu. Xem [giao diện Tầm Tướng Ký](../05-ui-ux/screens/tam-tuong-ky.md).

**Tầm Tướng Ký: LT-02 engine ghép (có code)**
- Shan duyệt công thức slice LT-01; catalog LT-01 **DRAFT → APPROVED**.
- `src/core/tam-tuong-ky/engine.ts`, `hints.ts`: ghép chế độ Thường (sổ khám phá) và Hạng (kho, tiêu cả khi ghép sai, tướng không vào kho), gợi ý mức 1–2 không lộ đủ công thức; 29 test. Xem [engine LT-02](../02-game-modes/tam-tuong-ky/engine.md). Chưa có server, UI hay dữ liệu lưu.

**Tầm Tướng Ký: LT-01 catalog slice (có code)**
- Shan chốt số lần ghép tối thiểu **cố định**: thường 7, đặc biệt 9, lịch sử 12 (thay khung 5–7 / 7–9 / 9–12 duyệt trước đó trong ngày). Validator đổi `tierOrder`/`tierRange` thành một lỗi `tierCombines`; slice chỉnh lại: Minh Nguyệt 9, Lê Hoàn 12, Nguyễn Bặc 12.
- `src/core/tam-tuong-ky/`: kiểu dữ liệu, đồ thị công thức có thứ tự, validator theo Design Freeze mục 7.2 và `SLICE_PACK` (draft) cho Nguyễn Bặc, Lê Hoàn, Minh Nguyệt; 27 test ở `tests/core/tam-tuong-ky/`. Báo cáo: catalog LT-01. Chưa có engine, UI, route hay dữ liệu lưu.

**Tầm Tướng Ký: bản chốt thiết kế LT-00 (DRAFT)**
- Thêm [14 — Tầm Tướng Ký Design Freeze](../02-game-modes/tam-tuong-ky/design-freeze.md): kiểm kê code (7 hệ, 8 nghề, `chauNgoc`/`toKim`/`viTrieu` và chân dung, thành tựu, mùa tuần, sổ thưởng hạng), luật, ví dụ chuẩn và 50 test Given/When/Then.
- Shan chốt 10 quyết định: tên Tầm Tướng Ký (bỏ “Liệt Truyện”); ghép có thứ tự, `A+A` được phép; hai chế độ Thường (phiếu) và Hạng tuần (kho nguyên tố bị tiêu, thưởng); độ khó lịch sử > đặc biệt > thường; gợi ý chỉ ở Thường, 2 lượt miễn phí, không lộ đủ công thức, không tự mở; ghép ra tướng chỉ mở thành tựu; bắt buộc đăng nhập; Tướng Lục hiện bóng mờ đủ pack; tạm dùng nghề/hệ/vật biểu trưng. Thay luật “không thứ tự”, “cho khách chơi offline”, “hint 3 mức” trong GDD 08. Còn 27 đề xuất và 7 câu mở chờ duyệt; chưa mở LT-01.
- Shan chốt đợt 2: 1 phiếu = 1 lượt 15–20 lần ghép; gợi ý 2 lượt miễn phí mỗi ngày (Claude đồng ý); thành tựu theo bộ tướng có vàng + huy hiệu, không cho tướng lẻ; ghép sai ở Hạng mất nguyên liệu, không hoàn; nguyên liệu Hạng từ thưởng hạng các chế độ, cân nhắc cửa hàng (**thay quyết định 01/11/2026 “thưởng hạng chỉ là vàng”** ở phần nguyên liệu, số vàng giữ nguyên); số tướng đề cử cố định, xoay vòng theo tuần, chốt sau cân bằng; gói đầu 10 tướng lịch sử + 2 đặc biệt.
- Shan chốt đợt 3: bán bó nguyên tố ở cửa hàng, giới hạn mỗi tuần; duyệt 12 tướng gói đầu; Đinh Bộ Lĩnh xây theo hướng nhân vật đặc biệt; **Minh Nguyệt** và **Trần Vũ Phong** (chốt họ Trần) thành nhân vật chính thức: [Minh Nguyệt](../03-characters/minh-nguyet.md) và [Trần Vũ Phong](../03-characters/vu-phong.md) đổi **DRAFT → APPROVED**. Code còn tên “Vũ Phong” và chưa mở hai nhân vật trong game (task riêng).
- Shan chốt cách mở nhân vật đặc biệt: chuỗi nhiệm vụ phụ, Minh Nguyệt sau Chương II, Trần Vũ Phong sau Chương IV, gia nhập cấp 1; không bán vàng, không quay, không lấy từ Tầm Tướng Ký ([Minh Nguyệt — mở khóa](../03-characters/minh-nguyet.md#mo-khoa-nhan-vat-dac-biet)). Nội dung 3 bước là đề xuất.
- Shan duyệt mục 3.2 của [Design Freeze](../02-game-modes/tam-tuong-ky/design-freeze.md#32-đề-xuất-đã-duyệt), sửa khung số lần ghép tối thiểu: thường 5–7, đặc biệt 7–9, lịch sử 9–12 (thứ tự chặt trong pack). Design Freeze **DRAFT → FROZEN**; bắt đầu LT-01.
- Sửa danh mục chế độ: code đã bật 8 nghề (`NEW_PROFESSIONS_ENABLED = true`), không còn là 6.

**Hồ sơ đổi thành Doanh Trại**
- Shan: màn Hồ sơ đổi tên hiển thị thành Doanh Trại, quản lý được 50–100 nhân vật; mục Tướng sĩ / Đội hình / Kho đồ, Cửa hàng là lối vào riêng; kỹ năng nằm trong chi tiết từng tướng. Đường dẫn `/game/profile` giữ nguyên, luật trang bị/ghép/đội hình không đổi ([Doanh Trại](../05-ui-ux/screens/doanh-trai.md)). Tiêu đề mục tiện ích ở màn chính đổi từ "Doanh trại" thành "Quân vụ" để không trùng.

**Nhạc: Đấu trường và Quần Hùng online**
- `music/arena` phát ở màn Đấu trường và trận Đấu trường; `music/pvp` chuẩn bị sẵn cho Quần Hùng online (chưa phát triển nên chưa phát ở đâu). Còn thiếu: Tháp Thí Luyện, Tháp Thiên Mệnh, kết cục, nhạc đang chơi và kết quả Trận Đồ, âm nền bản đồ.

**Nhạc: bản đồ chiến dịch, thoại, sinh tồn, trùm, trận thường**
- Năm bản nhạc Gemini làm vòng lặp 79–113 giây bằng `scripts/make-music-loop.py`; mỗi bản khoảng 1–1,8 MB (`public/audio` thêm khoảng 14 MB). Còn thiếu: nhạc Tháp Thí Luyện, Tháp Thiên Mệnh, Đấu trường, kết cục, nhạc đang chơi và kết quả Trận Đồ, âm nền bản đồ.

**Âm thanh trận đánh: `win`, `lose`, `ko`, `damage`, `skill` (dùng chung 7 hệ)**
- Cắt từ năm đoạn Gemini bằng `scripts/slice-sfx.py`; `win` chỉ giữ 1 biến thể (biến thể thứ hai tắt dần chậm). `battle.skill.<hệ>` chưa có tiếng riêng từng hệ nên cả 7 hệ dùng chung 3 biến thể. Còn thiếu: combo, tuyệt chiêu, hồi, khiên, tăng, giảm, cháy, đóng băng, độc, nhạc trận.

## 02/11/2026

**Âm thanh trận đánh: `hit` (dùng chung 8 nghề), `invalid`, `match3` (dùng lại cho 4 và 5 ô)**
- Cắt từ năm đoạn Gemini. `battle.hit.<nghề>` chưa có tiếng riêng từng nghề nên cả 8 nghề dùng chung 5 biến thể đòn; `match4`/`match5` dùng tiếng `match3` với tốc độ 1,08 và 1,16. Chờ tiếng riêng khi Shan tạo thêm.

**Âm thanh: `battle.swap`, `formation.tick`, `formation.rank`, nhạc màn chọn bậc**
- `formation.rank` phát khi nhận thưởng xếp hạng; `formation.tick` điểm từng giây trong 5 giây cuối của một kỳ khi đang ở màn chọn bậc (thu hẹp so với "dưới 1 giờ" trong bảng cue vì lặp dày gây phiền). Nhạc `formation_menu` (99 giây) làm vòng lặp bằng `scripts/make-music-loop.py` (cắt phần tắt dần, trộn đuôi vào đầu). Lớp căng thẳng Gemini tạo dài khác bản nền nên chưa dùng được, chờ bản nhạc đang chơi.

**Trận Đồ: đủ 30/30 ảnh bản đồ thật**
- Thêm Núi đá vôi và Rừng già; kho không còn ảnh giữ chỗ (kho không giới hạn số ảnh, thêm bản đồ mới theo mục 1.4 của tài liệu prompt hình ảnh).

**Trận Đồ: thêm 5 ảnh bản đồ thật (28/30)**
- Thành đất có hào nước, Chùa cổ trên đồi, Cửa biển, Vùng trung du, Bến thuyền sông. Còn 2 bản đồ: Rừng già, Núi đá vôi.

**Trận Đồ: thêm 5 ảnh bản đồ thật (23/30)**
- Làng ven sông, Đầm sen, Đồng lúa đồng bằng, Núi Tản Viên, Hoan Châu. Còn 7 bản đồ.

**Trận Đồ: thêm 5 ảnh bản đồ thật (18/30)**
- Ái Châu, Luy Lâu, Đại La, Bạch Đằng, Cổ Loa. Còn 12 bản đồ.

**Trận Đồ: thêm 5 ảnh bản đồ thật (13/30)**
- Đỗ Động Giang, Tây Phù Liệt, Tế Giang, Tiên Du, Siêu Loại. Còn 17 bản đồ.

**Âm thanh Trận Đồ: thêm `eraser`, `wild`, `match`, `flamedown`, `fusion`; nối `formation.match`**
- Cắt từ năm đoạn Gemini; `eraser`, `flamedown`, `fusion` chỉ giữ 2 biến thể vì tiếng thứ ba tắt chậm. `formation.match` giờ phát khi quân đặt khớp cả nghề lẫn hệ với một quân kề (được điểm cộng). Trận Đồ đã đủ hiệu ứng P1/P2 trừ `rank` và `tick`; còn thiếu nhạc nền.

**Âm thanh Trận Đồ: thêm `win`, `lose`, `flame2`, `flame3`**
- Cắt từ bốn đoạn Gemini bằng `scripts/slice-sfx.py` (win/lose dài 4 và 2,5 giây, mỗi cue 2 biến thể khác vị trí; `flame3` yếu nhất). Còn thiếu: `flamedown`, `wild`, `eraser`, `fusion` và nhạc.

**Âm thanh Trận Đồ: thêm `fogclear`, `line`, `discard`, `flame1`**
- Cắt từ bốn đoạn Gemini (mỗi đoạn khoảng 1 phút) bằng `scripts/slice-sfx.py`; `line` và `flame1` chỉ giữ 2 biến thể vì tiếng thứ ba có đuôi còn to. Còn thiếu: `flame2`, `flame3`, `flamedown`, `win`, `lose`, `wild`, `eraser`, `fusion` và nhạc.

**Âm thanh: hai cue đầu tiên của Trận Đồ**
- `formation.place` và `formation.reject` (mỗi cue 3 biến thể) cắt từ hai đoạn Gemini tạo bằng `scripts/slice-sfx.py`; ghi nguồn ở `public/audio/CREDITS.md`, chờ Shan xác nhận giấy phép thương mại và nghe thử.

**Âm thanh: nhạc theo phân cảnh (prompt A4)**
- `SceneAudio` áp nhạc và âm nền theo phân cảnh (bản đồ chiến dịch kèm âm nền, Tháp, Đấu trường, Sinh tồn); thoại và kết cục đổi nhạc rồi trả lại; trận đánh chọn nhạc theo loại (sinh tồn, Thiên Mệnh, Đấu trường, trùm, thường); cue `atlas.select`, `dialogue.next`, `survival.wave`, `survival.warn`, `daily.complete`, `arena.rank`. Engine thêm kênh âm nền (ambience). Chưa có tệp âm thanh.

**Âm thanh: nối trận đánh (prompt A3)**
- Trận thường, luyện tập, chiến dịch và sinh tồn (đều qua `DemoGame`): tiếng ghép ô khớp từng khung hoạt ảnh (đổi ô, 3/4/5 ô, combo tầng 1–4, đổi sai), cue theo nghề/hệ/tuyệt chiêu, sát thương, khiên, hồi, hiệu ứng (cháy, đóng băng, độc, tăng, giảm), gục, thắng/thua, ở đúng hai thời điểm của đạo diễn trận; nhạc trận, trùm, sinh tồn. Chưa có tệp âm thanh nên chưa có tiếng.

**Âm thanh: engine toàn game và nối Trận Đồ (prompt A1, A2)**
- Engine Web Audio (`src/app/game/audio/`): mở khóa sau cử chỉ đầu, 4 bus, tắt tiếng và âm lượng lưu ở máy, giới hạn 8 cue và 40 ms, biến thể và lệch tốc độ ±3%, crossfade nhạc, tạm dừng khi ẩn tab; nút âm thanh ở thanh trên. Trận Đồ phát cue theo sự kiện của engine, nhạc theo màn và lớp căng thẳng theo thanh Bỏ Lệnh. Manifest còn rỗng nên chưa có tiếng cho tới khi có tệp.

**Âm thanh cho mọi chế độ: tài liệu và prompt (chưa triển khai)**
- Thêm [kiến trúc, quy ước tệp và bảng cue](../05-ui-ux/campaign/audio-todo/02-architecture-and-assets.md) (Trận Đồ, trận đánh, Chiến dịch, Tháp, Sinh tồn, Thử thách, Đấu trường, Quần Hùng) và [prompt giao việc code (A1–A5) cùng prompt tạo hiệu ứng/nhạc](../05-ui-ux/campaign/audio-todo/04-prompts-trien-khai-theo-che-do.md). Backlog AUD vẫn DEFERRED, chưa có code hay tệp âm thanh.

**Biểu tượng nghề Xạ thủ mới**
- Biểu tượng cũ (ba mũi phi tiêu) lẫn với Sát thủ ở cỡ nhỏ; thay bằng cung tre và mũi tên do Shan tạo ([prompt và cách tích hợp](../06-art/prompts/icon-nghe-xa-thu.md)). Script cắt nền thêm tham số xoay và viền sáng.

**Trận Đồ: sửa chân dung quân kế tiếp hiện trễ 1–2 giây**
- Nguyên nhân: chân dung là ảnh WebP nạp trong SVG, chỉ tải khi quân xuất hiện lần đầu nên ô nền và huy hiệu hiện ngay còn gương mặt trễ. Giờ vào màn chơi là tải sẵn (và giải mã) chân dung của mọi quân có thể ra trong bộ luật đang chơi, các bậc khác tải lúc rảnh (`src/app/game/formation/preload.ts`).

**Trận Đồ: quân thường mới luôn liên quan tới quân trên bàn (Shan quyết định)**
- Chơi thử Đại trận thấy quân không dính gì với bàn (Sát thủ Thổ khi bàn không có Sát thủ hay Thổ). Luật: quân thường mới luôn chung nghề hoặc hệ với một quân thường bất kỳ trên bàn, **không cần còn ô trống kề bên** (vẫn có quân không đặt được để Bỏ Lệnh có tác dụng); chỉ khi có Quân Lệnh hoặc quân dung hợp còn ô trống kề bên thì không ràng buộc. Bỏ khái niệm xác suất liên quan đã thử. Bộ luật các bậc tăng version. Ván dễ hơn (Đại trận greedy 33% → 88%): số đo, chờ Shan chọn độ khó mục tiêu.

**Trận Đồ: 5 ảnh bản đồ thật**
- Hoa Lư, Bố Hải Khẩu, Đằng Châu, Bình Kiều, Đường Lâm thay ảnh giữ chỗ (1024², WebP). Còn 25 bản đồ.
- Thêm Hồi Hồ, Phong Châu, Tam Đái (8/30). Còn 22 bản đồ.

**Trận Đồ: tích hợp ô che và 4 icon chướng ngại do Shan tạo**
- Ô che `fog.webp` được duyệt, icon núi/rừng/đầm lầy/thành lũy "tạm được" thay SVG giữ chỗ. Thêm `scripts/cutout-formation-icon.py` để cắt ô caro vẽ sẵn thành nền trong suốt; ghi lưu ý nền phẳng cho lần tạo sau ở [prompt hình ảnh](../06-art/prompts/tran-do-hinh-anh.md).

## 31/10/2026

**Cân bằng sơ bộ Xạ thủ/Sát thủ**
- Mô phỏng AI đấu AI cấp 20: 14 nhân vật mới 50,9% trung bình, Đinh Bộ Lĩnh Xạ thủ/Sát thủ giữa các nghề cũ; không chỉnh số liệu nào. Thêm `scripts/profession-balance.ts`. Kết quả và lệch có từ trước ở [mục 10](../03-characters/danh-sach-nhan-vat.md#10-cân-bằng-xạ-thủ-và-sát-thủ-31102026).

**Đinh Bộ Lĩnh thêm Xạ thủ và Sát thủ — triển khai (Shan duyệt số liệu)**
- Nhân vật chính dùng được 8 nghề (56 tổ hợp), 14 tuyệt chiêu ô 4 mới, hồ sơ cũ `cungThu` khôi phục thành Xạ thủ; thiết kế đổi sang IMPLEMENTED. Shan đồng ý thiết kế lại hình: biến thể cung tre/dao găm có [đặc tả và prompt](../06-art/prompts/dinh-bo-linh-xa-thu-sat-thu.md) (DRAFT, chưa có ảnh/code rig).
- Nguồn [dinh-bo-linh-xa-thu-sat-thu.md](../03-characters/dinh-bo-linh-xa-thu-sat-thu.md): 56 tổ hợp, dùng lại chiêu nghề/chỉ số/bị động của đồng hành, đề xuất 14 tuyệt chiêu ô 4 mới (Vạn tiễn, Tuyệt mệnh × 7 hệ). Chưa sửa code; nhân vật chính vẫn sáu nghề.

**Xạ thủ và Sát thủ vào trận (Shan quyết định)**
- `NEW_PROFESSIONS_ENABLED=true`: 14 đồng hành RB-062..075 có trong roster, shop 1.500 vàng, dùng được trong đội và các mode; Đinh Bộ Lĩnh vẫn sáu nghề cũ. Icon vẽ tay xạ thủ/sát thủ thay SVG tạm. Các khoảng trống nghiệm thu còn lại ghi ở báo cáo PROF.

**Nhân vật tổng hợp — hướng thiết kế (Shan thống nhất)**
- Nhân vật đặc biệt mang hai nghề/hai hệ: phòng thủ và đòn đánh thường theo hệ chính, giá cao hơn nhiều, nhận bằng cách đặc biệt, dùng icon tổng hợp nghề/hệ.
- Tạo nguồn [nhan-vat-tong-hop.md](../03-characters/nhan-vat-tong-hop.md) (DRAFT) với đề xuất chính/phụ, ví dụ và tác động code; chưa sửa code, roster hay save. Icon `tongHop` cho nghề/hệ và hiển thị tổng hợp của Minh Nguyệt ở trang xem thử đã có.

**Hiển thị nhân vật dung hợp: bỏ chữ "Phòng thủ X"**
- Theo góp ý của Shan: đã có biểu tượng hệ phòng thủ nhỏ ở góc nên bỏ chữ "Phòng thủ Phong/Kim" trên thẻ; hệ phòng thủ vẫn có trong tooltip.

**Hiển thị nhân vật dung hợp: icon hệ phòng thủ nhỏ ở góc**
- Theo yêu cầu của Shan: biểu tượng hệ phòng thủ (Kim, Phong) hiện nhỏ ở góc dưới biểu tượng Vạn hệ trên thẻ trong trận; biểu tượng Vạn nghề giữ nguyên như cũ, không thêm biểu tượng phụ.

**Hiển thị nhân vật dung hợp: đổi tên và dùng icon riêng cho hệ**
- Theo góp ý của Shan: tên hiển thị "tổng hợp" đổi thành **Vạn nghề** và **Vạn hệ** (id kỹ thuật `tongHop` và tên file icon giữ nguyên); cả thẻ trong trận lẫn trang xem thử. Thẻ nhân vật dùng luôn icon Vạn hệ thay cho icon Kim/Phong, kèm chữ "Phòng thủ X" để người chơi vẫn biết khắc chế. Chưa đổi tên khái niệm "nhân vật tổng hợp" (hai nghề, hai hệ) trong docs thiết kế.

**Hiển thị nhân vật dung hợp trong trận**
- Thẻ nhân vật trong trận: biểu tượng nghề tổng hợp, biểu tượng hệ phòng thủ kèm dấu tổng hợp nhỏ (theo hướng "Hiển thị" của [nhân vật tổng hợp](../03-characters/nhan-vat-tong-hop.md#hiển-thị)), tooltip nêu hệ phòng thủ và bốn nội tại. Khung chi tiết hiện "Nội tại 1–4" với mô tả đầy đủ thay cho nhãn Nghề/Hệ; chiêu ghi "Chiêu dung hợp · đòn hệ X". Tướng thường không đổi. Kiểm bằng Playwright (dựng tạm trong Thao Luyện, đã gỡ) và test `tests/game/special-labels.test.ts`.

**Giao diện lốc xoáy: xem trước kết quả xoay**
- Kiểm trên trình duyệt thật: luồng chọn tâm xoay (chạm ô, chọn chiều/số nấc, chọn mục tiêu) đã có sẵn trong trận đấu và chạy đúng với ô1 (xoay 1 nấc, chọn mục tiêu) và ô6 (xoay tối đa 2 nấc, tự nhắm) của Vũ Phong. Nhận định "UI chưa làm" ở mục trước là sai.
- Bổ sung: mỗi nút xoay ghi số ô sẽ ghép ngay, rê chuột/focus để xem vòng 8 ô sau khi xoay và các ô ghép được; giữ viền vòng xoay và dòng "Đã chọn xoay …" ở bước chọn mục tiêu. Thêm hàm thuần `previewWhirl` (core/board) có test. Chưa thể chơi Vũ Phong trong trận vì chưa mở ở chế độ nào.

**Vũ Phong — cân bằng lần 1**
- Đo bằng script mới `scripts/special-balance.ts` (đấu 56 dựng Đinh Bộ Lĩnh, cấp 30, có khoảng tin cậy). Nguyên nhân lệch: bước xoay bàn cờ của ô1 giá quá rẻ (thêm một nước đi bàn cờ miễn phí, khoảng 20 điểm thắng) và P1 (khoảng 4 điểm).
- Chốt: ô1 giá 35→40 và 1.4→1.3× ATK, ô2 giá 35→40, P1 35%→30% ATK. Kết quả cấp 30: 1vs1 từ 64,7% xuống 53,0% [47,6–58,2]; 3vs3 từ 66,1% xuống 61,6% [55,1–67,7] (dựng mạnh nhất mẫu: 63,6%). Minh Nguyệt 1vs1 43,8%, 3vs3 50,9%, chưa chỉnh. Chưa phải cân bằng cuối: thiếu trang bị, F, đủ đối thủ.

**Minh Nguyệt và Vũ Phong — kỹ năng chạy được trong core**
- Theo yêu cầu "làm kỹ năng chạy được": sáu chủ động và bốn nội tại của cả hai đã có trong engine chiến đấu, kiểm bằng `tests/core/battle/special-characters.test.ts` (38 test). Thêm `SkillDef.damageElement` (hệ từng chiêu), cờ `FighterConfig.special` (bỏ nội tại nghề mặc định, chỉ số nền riêng, cho phép bốn truy kích khi không có bị động phối hợp), hiệu ứng truy kích `burn`/`silence`/`defUp`, tín hiệu `damageTaken`/`shieldBroken`/`weakened`/`finishing`, nội tại cuối lượt có quota lưu trong snapshot và bị động phối hợp `phongLenh`.
- Giới hạn "một lần mỗi lượt" thực thi theo hành động gốc; vài lựa chọn mục tiêu của chiêu đa mục tiêu là mục tiêu đầu tiên theo vị trí. Xem mục "Triển khai trong core" của [Minh Nguyệt](../03-characters/minh-nguyet.md) và [Vũ Phong](../03-characters/vu-phong.md).
- Mô phỏng thăm dò (100 trận mỗi ô, ±10 điểm): Minh Nguyệt 52%/44% (1vs1/3vs3), Vũ Phong 66%/73%, mốc Trần Cương 38%/49%. Vũ Phong nghiêng mạnh, đã cân bằng ở mục sau.
- Chưa mở ở chế độ nào: hai nhân vật nằm ở `SPECIAL_COMPANIONS`, chưa thuộc `ALL_COMPANIONS` (shop, Chiến dịch, Tháp, Sinh tồn). Trận Đồ vẫn dùng hai nhân vật như quân dung hợp, không đổi.

**Trận Đồ — bật Minh Nguyệt và Vũ Phong làm quân dung hợp**
- Theo yêu cầu "thêm vào các chế độ chơi", Shan chọn chỉ Trận Đồ ở lần này: `FUSION_CHARACTERS` có Minh Nguyệt và Vũ Phong ở Khó và Đại trận, `version` hai bậc 6→7. Đo lại 1.500 ván mỗi ô: tỉ lệ thắng gần như không đổi ở 1,5% (xem [GDD mục 11.1](../02-game-modes/tran-do/gdd.md#111-nhân-vật-dung-hợp-kiểu-minh-nguyệt)).
- Chưa đưa hai nhân vật vào các chế độ đấu (Thường, Chiến dịch, Tháp, Sinh tồn): chưa có runtime kỹ năng/nội tại, cách mở khóa chưa chốt.

**Vũ Phong — dựng hình động (rig)**
- Tách ảnh đứng thành sáu lớp (thân, đầu, trượng, nắm tay phải, bàn tay trái, đuôi khăn), xuất tranh tư thế ×0.3 và đăng ký `VU_PHONG` trong `rigs.ts` với nhịp `staff` và hiệu ứng `galeRout`; thêm vào trang xem thử và test. Chỉ có trên trang xem thử, chưa vào roster, shop hay trận.

**Vũ Phong — nhập ảnh phong thái (khung 6)**
- Người dùng gửi hai phương án khung 6; chọn phương án có nụ cười nửa miệng và nét nhướng mày làm `style.webp`. Đủ ảnh cho sáu khung; chưa dựng rig.

**Vũ Phong — nhập năm ảnh khung 1–5**
- Người dùng cung cấp năm ảnh trong suốt (Idle, đánh thường, ra chiêu, tuyệt chiêu, hạ gục) và chọn theo ảnh: sửa Character DNA và prompt ở [nguồn Vũ Phong](../03-characters/vu-phong.md) (búi cao, râu dê, thân săn chắc, hồ lô hai ngăn). Nhập ảnh vào `public/art/characters/vu-phong/` và đăng ký avatar `vuPhong`; chưa dựng rig, chưa vào roster.

**Vũ Phong — năm prompt khung còn lại**
- Thêm năm prompt (đánh thường, ra chiêu ô2, tuyệt chiêu ô4, hạ gục, cá tính) vào [nguồn Vũ Phong](../03-characters/vu-phong.md), cùng khối DNA với prompt Master; một trượng duy nhất ở mọi khung. DRAFT, chưa tạo ảnh, Master chưa duyệt.

**Vũ Phong — bộ kỹ năng và chiêu thức đề xuất (tám nghề/bảy hệ)**
- Người dùng chốt Vũ Phong là nhân vật đặc biệt như Minh Nguyệt, đủ tám nghề/bảy hệ qua 6 chủ động + 4 nội tại. Viết bộ kỹ năng vào [nguồn Vũ Phong](../03-characters/vu-phong.md); bản hai nghề/hai hệ nháp trước đó bị thay hoàn toàn.
- Đảo vai so với Minh Nguyệt để không trùng lối chơi: phòng thủ Phong; chủ động là Quân sư/Mưu sĩ/Y sư/Binh lính (hỗ trợ, điều khiển bàn cờ), nội tại là Tướng sĩ/Xạ thủ/Sát thủ/Pháp sư (phản ứng tấn công). Chỉ số 480/52/9.
- Tất cả số liệu và ID là DRAFT, chưa mô phỏng; cần per-skill `damageElement` và template `specialHybrid` trước khi triển khai. Chuyển ví dụ trong [nhân vật tổng hợp](../03-characters/nhan-vat-tong-hop.md) sang cùng khuôn với Minh Nguyệt.

**Vũ Phong — Vân Du Tử: dựng hình tượng nhân vật**
- Người dùng yêu cầu nhân vật Vũ Phong, danh xưng Vân Du Tử, nam khoảng 25–30 tuổi, có hình xăm. Tạo nguồn [Vũ Phong](../03-characters/vu-phong.md): tính cách lãng khách, Character DNA (chọn 28 tuổi), hệ hình xăm (mây xoắn tay phải, gió tay trái, giao long vai phải), trang phục, trượng trúc đề xuất và prompt Master.
- Chỉ là hình tượng DRAFT: chưa có nghề/hệ, chỉ số, ID runtime, ảnh hoặc code. Vũ khí và danh xưng là đề xuất cần duyệt.

## 30/10/2026

**Lôi Ảnh — đồng bộ Bạo Vũ Lê Hoa Châm dạng tròn (Shan chốt hình học)**
- Thay hộp chữ nhật W02 bằng hộp tròn dẹt `RB-074-W03`, đồng cũ/sắt sẫm, hai vòng đồng tâm và hoa lê; cập nhật mô tả vũ khí và cả sáu prompt tại nguồn hiện hành.
- Giữ nhân dạng, bảng màu, bao hông phải và toàn bộ chỉ số/kỹ năng; hộp cầm tay phải, khung hạ gục đặt cạnh tay phải, châm/sét tách VFX. Master W03 và năm khung còn lại cần duyệt ảnh; chưa thay asset/runtime.
 — Minh Nguyệt: nhân vật đặc biệt dung hợp tám nghề/bảy hệ

- Người dùng chốt tên Minh Nguyệt, giới tính nữ, khoảng 25 tuổi; lấy cảm hứng đường nét ảnh tham chiếu, trang phục giữ hướng thế kỷ X. Nhân vật hư cấu, không gán tiểu sử/danh tính người thật.
- Thống nhất nghề có thể hiện qua nội tại: Binh lính–Thổ phòng hộ, Y sư–Mộc hồi phục, Mưu sĩ–Lôi tước cơ, Quân sư–Phong phối hợp; bốn nghề còn lại qua chủ động. Thiết kế6+4 cố định, không cộng tám nội tại mặc định.
- Tạo nguồn [Minh Nguyệt](../03-characters/minh-nguyet.md) và [art/sáu prompt](../06-art/prompts/minh-nguyet.md). Tên Linh Đan ở trao đổi ban đầu đã bỏ; không tạo file hoặc ID runtime mang tên đó. Mã RB-SP-001, danh xưng, chỉ số500/50/10, chiêu và cách mở là DRAFT cần review/mô phỏng.
- Một kiếm MN-W01, một ngọc MN-A01, hệ phòng thủ Kim cố định; hệ damage theo chiêu là contract mở rộng cần code riêng. Không nhân bảy hit/buff trong tuyệt chiêu, không tự có slot đội thứ tư.
- Chưa tạo ảnh, công bố cân bằng hoặc thay code/roster/save; giữ nguyên nhân vật và prompt khác. Ảnh chân dung gốc không được đưa vào source công khai.

## 30/10/2026 — Hoàn thiện chiêu thức và bảng thông số Xạ thủ/Sát thủ

- Theo lựa chọn của người dùng: chỉ cập nhật docs/bảng thông số, chưa triển khai hoặc mở hai nghề trong trận. Viết lại [nguồn thiết kế](../06-art/prompts/v4-2/08-new-professions-14-skill-kits.md) để mỗi con số có một bảng nguồn, loadout nhân vật chỉ tham chiếu ID.
- Bổ sung chỉ số cấp1 Xạ thủ 475/55/9 và Sát thủ 450/58/8 (HP/ATK/DEF), tăng trưởng cùng runtime +3% mỗi cấp, ví dụ cấp10/20/30; không tạo độ hiếm/chỉ số riêng mạnh hơn cho từng hệ.
- Đủ 6 chiêu nghề, 14 tuyệt chiêu và bảng đối chiếu14 chiêu hệ, cost/hệ số cấp1/5 và công thức cấp2–4. Giữ hệ số chiêu hiện có của proposal, bổ sung recipient, nhiều hit/execute, phá ô một lần, xác suất/thời hạn và cost rõ ràng. Mọi cost là năng lượng, không phải Nộ.
- Hoàn thiện P1 alias tái dùng pursuit/resonance +20% theo mục tiêu, P2/P3/P4, thời hạn và guard. P1 là comboPassive trong bốn ô, không có bốn chase cộng thêm combo thành năm.
- Chốt proposal poison theo cuối lượt thường, không tick lượt thêm, cap hai nguồn, Khiên hấp thụ trước HP và cleanse. Hệ số poison tăng theo cấp chiêu là yêu cầu mới chưa có trong scaleSkill. Không giả làm burn hoặc coi đã hỗ trợ.
- Kiểm tra số học không thay thế mô phỏng; giữ DRAFT, chưa công bố cân bằng. Giữ nguyên toàn bộ prompt, vũ khí, tên/ID và code.

## 30/10/2026 — Tái thiết kế Sát thủ theo bảy loại vũ khí

- Người dùng chốt bỏ nỏ mini; bộ vũ khí gồm dao găm, song đao, lưỡi dao ẩn, Bạo Vũ Lê Hoa Châm, kim châm độc, móng vuốt và sáo âm công cho Phong. Phân bổ đề xuất: Kim dao găm, Mộc kim độc, Thủy lưỡi ẩn, Hỏa song đao, Thổ trảo, Lôi hộp phóng châm, Phong sáo.
- Giữ tên/ID RB-069–075, nhân dạng và bảng màu; dùng Weapon W02. Thay toàn bộ bảy hồ sơ Sát thủ W01, bộ kỹ năng và 42 prompt ngay trong [nguồn thiết kế](../06-art/prompts/v4-2/08-new-professions-14-skill-kits.md) / [nguồn prompt](../06-art/prompts/v4-2/09-14-heroes-character-and-frame-prompts-v4-3.md), không để bản cũ song song. Hai nghề cùng 6 chủ động + 4 bị động; P4 cá nhân thay chase hệ thứ hai.
- Âm công nội lực và các dụng cụ là diễn giải hư cấu mỹ thuật. Poison là contract đề xuất cần xác minh hook/tick/Khiên/giải debuff; không coi là status đã code. Phân bổ, hệ số, tên chiêu và bộ ảnh mới vẫn DRAFT cần review/mô phỏng.
- Giữ nguyên bảy hồ sơ và prompt Xạ thủ, kể cả Kim/Mộc đã làm, phi hoàng thạch và khung tung hứng Trấn Sơn Thạch. Không sửa code hoặc asset trong đợt này.

## 30/10/2026 — Trấn Sơn Thạch tung hứng phi hoàng thạch ở khung cá nhân

- Khung 6 đổi từ ngồi xem đá sang đứng thả lỏng, hơi nhếch cười, mắt nhìn một viên phi hoàng thạch vừa tung thấp phía trên tay phải mở ngang eo; tay trái chống hông. Đây là tung bắt vui, không phải đòn chiến đấu hoặc phép nâng đá.
- Chỉ một viên xuất hiện, tay phải trống dưới viên đang bay. Sửa ngoại lệ khung 6 trong ghi chú hình học để không mâu thuẫn với quy tắc cầm vật. Giữ năm khung còn lại, Weapon DNA, nhân dạng, phụ kiện và gameplay.

## 30/10/2026 — Đồng bộ phi hoàng thạch cho Trấn Sơn Thạch

- Thay mô tả đá cuội tròn/cỡ lòng bàn tay của RB-066 bằng phi hoàng thạch nhỏ, thuôn dẹt, hai đầu vát nhọn, sống giữa rõ, các mặt vát vàng đất mờ. Giữ Weapon ID `RB-066-W02` và đồng bộ cả sáu prompt cùng hồ sơ thiết kế.
- Cầm phần giữa bằng ngón cái và ngón trỏ/giữa tay phải; khung hạ gục buông vật cạnh bàn tay mở, tránh mâu thuẫn với mô tả chung. Thẻ đá bên hông là phụ kiện riêng. Không đổi pose, nhân dạng, trang phục, nền hoặc gameplay; không sửa nhân vật khác.

## 30/10/2026 — Nghề Xạ thủ thay Cung thủ; Sát thủ chờ trao đổi

- Chốt hướng Xạ thủ đa vũ khí, giữ RB ID. Kim/Mộc bảo toàn ảnh; Thủy phi tiêu, Hỏa phi luân, Thổ đá ném tay (không lao/ná), Lôi phi châm, Phong lụa chiến. Năm người thay W01 bằng W02; tên đề xuất bỏ ngữ nghĩa cung/nỏ không phù hợp.
- Viết lại nguồn [thiết kế](../06-art/prompts/v4-2/08-new-professions-14-skill-kits.md) và [prompt](../06-art/prompts/v4-2/09-14-heroes-character-and-frame-prompts-v4-3.md). Bộ thiết kế mới DRAFT để review; hướng vũ khí đã được người dùng chốt, chưa có mô phỏng/ảnh nghiệm thu hoặc thay đổi runtime.
- Theo yêu cầu rõ ràng của người dùng, xóa file prompt 04 cũ và QA Cung thủ V4.5, thay nội dung năm Cung thủ lỗi thời trong nguồn 08/09; không chép bản cũ sang archive. Git giữ lịch sử. Đây là ngoại lệ có chỉ đạo đối với quy định giữ tài liệu lịch sử; sửa liên kết và MOVED, gắn nhãn các audit liên quan để không dùng làm luật hiện hành.
- Sát thủ cần trao đổi lại trước khi chốt: giữ nguyên bảy hồ sơ/skill/prompt, không coi là thiết kế đã duyệt lại, không sửa hoặc triển khai trong đợt Xạ thủ.

## 26/10/2026 — Chọn đối thủ nhận kỹ năng

- Kỹ năng đơn mục tiêu cho chọn đối thủ (hoặc đồng đội) khi có từ hai lựa chọn: bấm thẻ, hoặc ←/→ rồi Enter (Shan yêu cầu).
  Kỹ năng phá vùng đơn mục tiêu chọn đối thủ trước rồi chọn tâm. Khiêu khích vẫn buộc nhắm kẻ khiêu khích.
- Đánh thường (ô kiếm) và kỹ năng diện rộng/lên bản thân/cả đội giữ nguyên. Không truyền `target` thì core chọn như cũ.

## 25/10/2026 — Campaign V2: gỡ chiến dịch cũ, Đánh trùm 6 trùm, nghiệm thu

- Gỡ hẳn chiến dịch 13 màn cũ (Shan yêu cầu); sứ quân chuyển sang danh mục dùng chung `warlords.ts`.
- Đánh trùm chỉ còn 6 sứ quân bị đánh dẹp, đều là tái đấu (Shan chốt; design-freeze 1.1).
- Cân bằng CAMP-09.02: M07 AI Dễ, đối thủ cấp 2; M21 phase mở đường cấp 6 (`docs/campaign-v2/balance-report.md`).
- Nghiệm thu CAMP-09.04: **GO có điều kiện** vào `develop`, chờ CI trên PR, smoke Neon preview và Shan duyệt số
  (`docs/campaign-v2/final-acceptance.md`).

## 25/10/2026 — Gỡ leo tháp cũ

- Shan yêu cầu xóa chế độ leo tháp cũ (`/tower`, lộ trình 5.1). Giữ Tháp Thí Luyện và Tháp Vận Mệnh.
- Bỏ theo: bảng xếp hạng "Leo tháp", nhiệm vụ tuần "Qua 10 tầng tháp", thành tựu "Leo tới tầng 10/25", `pnpm sim -- --tower`. Hồ sơ cũ mất trường `tower` khi lưu lại; dữ liệu Song Tháp (`dualTower`, đá) giữ nguyên.

## 24/10/2026 — Nghiệm thu Song Tháp

- Trial **GO có điều kiện**, Destiny **ADJUST/limited beta**, public release tổng thể **ADJUST** cho đến khi có feature flag độc lập, staging migration/restore drill, browser/device smoke và CI sau merge `develop`.
- Đá Cường Hóa V1.0 chỉ được tích trong tài khoản; không có `enhanceLevel`, tăng ATK/DEF/HP, API tiêu đá hoặc thay luật ghép. GEAR-01–08 tiếp tục là FUTURE TODO độc lập.

## 22/10/2026 — Chốt F và mở rộng truy kích trong hành động

- Tinh thần F thành mặc định: giảm5 từ lượt25, sàn hồi/Khiên20%, không giảm ATK/DEF.
- ĐBL có42 tuyệt chiêu theo6 nghề ×7 hệ, giữ tuyệt chiêu ô4 và điểm nâng cũ.
- Mỗi tướng có6 chủ động +4 bị động (2 nghề +2 hệ); truy kích tự nối có giới hạn12 phản ứng/sâu4.
- Danh mục và hợp đồng: [thiết kế22](../03-characters/ky-nang/README.md). Chưa test lại, mô phỏng hoặc cân bằng theo yêu cầu.

## 22/10/2026 — kỹ năng phiên bản 2 và phối hợp đồng đội

- Đổi tuyệt chiêu sang ô4/cấp10, nghề nâng cao sang ô5/cấp15; chuyển khóa đầu tư o4/o5 có marker, không mất điểm.
- Bổ sung sáu mẫu bị động phối hợp cho 61 nhân vật và builder NPC; mở điều kiện thực, người chơi tự chọn hành động tận dụng, giới hạn cơ hội và không tạo chuỗi tự động.
- UI/AI đọc cấu hình chung; giữ nguyên Tinh thần A, lương, chỉ số và preset trùm. Thiết kế.

## 22/10/2026 — thử nghiệm Tinh thần F

- Thêm F vào cấu hình thử nghiệm chung: giảm 5/lượt từ25, giữ hệ số ATK/DEF 100%, hồi/Khiên mới có sàn20% theo người nhận. Mặc định vẫn A.
- Bổ sung telemetry Khiên hữu ích, test tương tác và báo cáo đối chứng A/D/E/F; giữ nguyên kỹ năng, lương, tiến trình và preset.

## 22/10/2026 — kỹ năng theo vai trò nghề

- Nhân vật chơi được: 3 chiêu nghề, 2 chiêu hệ và 1 tuyệt chiêu riêng; mở theo ô 1/2/3/5/4/6 ở cấp 1/1/5/10/15/20.
- Giữ khóa nâng theo ô và tiến trình; hồ sơ nghề cổ hoàn điểm thực chi một lần. AI chiến dịch giữ preset cũ tường minh.
- Thiết kế và kiểm chứng: 20. Các mục ghi bộ 6 chiêu hệ dưới đây là lịch sử trước cải tổ.

> Mới nhất ở trên cùng. Mỗi mục ghi quyết định và lý do nếu có.

## 21/10/2026

**Vũ khí đồng bộ giữa dáng đứng, ra chiêu, tuyệt chiêu, bị hạ gục (Shan báo lệch)**
- 63 prompt toàn thân và 183 prompt tư thế thêm câu khóa vũ khí (Held item lock) tả đúng món của từng người; câu tư thế gọi món bằng tên riêng thay cho chữ chung (quạt lông cho người cầm quạt tre, quạt lá cọ, quạt sắt; cờ lệnh cho người cầm cờ đuôi nheo; gậy cho Hà Vân cầm quyền trượng; "weapon" cho búa, rìu, kiếm).
- Đinh Bộ Lĩnh, Nguyễn Bặc, Đinh Điền, Lưu Cơ, Trịnh Tú: Holding tả chi tiết món đã vẽ trong `sword.webp`. Tuyệt chiêu Lưu Cơ bỏ cuộn chiếu chỉ (đồ thêm), chỉ cầm quạt.
- Dáng đứng Pháp sư và Quân sư không còn cắm gậy/cán cờ xuống đất (mâu thuẫn với gậy ngắn, cán ngắn), cầm dựng bên người.

**Dáng đứng riêng trong prompt toàn thân (Shan hỏi về việc đứng giống nhau)**
- 56 prompt toàn thân thay dáng chữ A chung bằng dáng theo nghề và thái độ riêng từng người, vẫn giữ khe hở giữa tay và thân cho live2dlayer. Bảy nhân vật đã có hình giữ nguyên.

**Tướng thường có nét riêng trong prompt ảnh (Shan đồng ý)**
- 40 tướng thường (trừ Trần Cương, Đào Lam đã có hình) thêm tuổi, vóc dáng, tóc/râu, một dấu hiệu nhận diện riêng và kiểu đồ cầm tay riêng trong nghề, áp cho cả Prompt nhân vật và Prompt tư thế. Sứ quân Phạm Bạch Hổ (đao bản rộng chuôi lông trắng) và Đỗ Cảnh Thạc (búa chiến cán dài) đổi vũ khí để khác Đinh Bộ Lĩnh, Nguyễn Bặc và Trần Cương cùng cầm đao.

## 20/10/2026

**Bộ prompt đồ họa ngoài nhân vật (Shan yêu cầu)**
- Thêm [Prompt đồ họa game](../06-art/prompts/do-hoa.md): 140 prompt cho 42 trang bị (14 hình × 3 bộ, nguyên tố đổi màu bằng code qua chi tiết tô hồng), 21 ô bàn cờ (7 loại × 3 bản), 54 lớp nền trận (13 màn + 4 chế độ + nền chung, 3 lớp parallax), mẫu giao diện để Claude vẽ lại bằng SVG/CSS, tranh lớn, linh vật (chờ duyệt) và hạt hiệu ứng.
- So với bản Shan gửi: không thêm ô nguyên tố hay ngọc 3D động (bàn cờ giữ 7 loại ô và dáng ô); trang bị chỉ là biểu tượng, không vẽ lên người vì không dùng DragonBones; khung sơn mài viền trống đồng thay gỗ mun mây Lê–Trần; thanh chỉ số màu phẳng thay neon.

**Bộ prompt ảnh cho toàn bộ nhân vật (Shan yêu cầu)**
- Thêm Prompt nhân vật: 63 prompt toàn thân ráp sẵn (Đinh Bộ Lĩnh 3 thời kỳ, 6 tướng lịch sử, 12 sứ quân, 42 tướng thường), khớp nghề và hệ trong `roster.ts`.
- So với bản Shan gửi: bỏ chữ Spine; bỏ họa tiết rồng, phượng và giáp vai đầu rồng; vũ khí không kèm hiệu ứng để tách lớp sạch; tư thế ba phần tư quay phải, chừa khe giữa tay và thân; nền xanh lá (Mộc, Phong nền hồng tươi); Quân sư cầm thẻ tre và cờ lệnh. Giới tính tướng thường do Claude đặt, chưa có trong code.

**Hoạt ảnh nhân vật tự viết bằng code, không mua Spine (Shan chốt sau bản thử Đ0)**
- Bản thử pháp sư hệ Thủy (`/prototypes/water-mage.html`): ảnh Copilot, tách lớp bằng live2dlayer, 15 lớp WebP 282 KB, hoạt ảnh PixiJS uốn lưới và xoay khớp. Shan duyệt chuyển động; giữ cách này, tiết kiệm 379 USD Spine Professional.
- Quy trình làm một nhân vật: Copilot (toàn thân, nền trơn) → live2dlayer → sửa trong Photopea (tách bắp tay, đồ cầm tay) → Claude dựng động tác.

**Hệ Phong: lốc xoáy thay trượt hàng/cột (Shan chốt)**
- Lý do: trượt bắt người chơi tự hình dung cả hàng 12 ô (hoặc cột 8 ô) dịch đi, có ô tràn quay vòng, rất khó thấy combo; AI thì tính hết nên Phong mạnh với máy mà khó với người. Shan chọn Lốc xoáy trong 3 phương án (đổi ô tầm xa, lốc xoáy, trượt có game chọn hộ).
- Lốc xoáy: chạm 1 ô không sát mép làm tâm, 8 ô quanh xoay 1–2 nấc theo hoặc ngược chiều kim đồng hồ, ô tâm đứng yên; cascade và thu hoạch giảm như trượt cũ. Thuận Phong cho 1 lần xoay miễn phí 1 nấc; Phong Quyển Tàn Vân xoay tối đa 2 nấc. Kỹ năng có xoay kèm theo (Bão Táp Càn Khôn, tuyệt chiêu và chiêu riêng hệ Phong) game tự xoay, người chơi không thao tác thêm. Chi tiết: [Kỹ năng nhân vật chính](../03-characters/ky-nang/preset-ai-he-cu.md) mục 8.
- Mô phỏng: Phong 3vs3 52.8% → 55.7% ở cấp 10, trong khoảng nhiễu, chưa đổi số liệu.

**Kế hoạch đồ họa và hoạt ảnh (đề xuất, Shan yêu cầu, chưa triển khai code)**
- Thêm [Kế hoạch đồ họa](../06-art/ke-hoach-do-hoa.md): phong cách fantasy lịch sử Việt Nam cách điệu trên nền khắc gỗ + trống đồng, nhân vật hoạt ảnh kiểu rối cắt mảnh có xương (nhẹ hơn vẽ từng khung nhiều lần, dùng chung 6 bộ xương theo nghề), lớp sân khấu PixiJS chồng lên bàn cờ DOM, ngân sách dung lượng và hiệu năng, pipeline ảnh có mã băm, lộ trình Đ0–Đ9. Các lựa chọn công cụ và ngân sách chờ Shan chốt.
- Shan chốt hướng phong cách **lai hai tầng chi tiết**: tranh lớn chi tiết (landing, chân dung, cận cảnh tuyệt chiêu) theo hình mẫu 20/10, nhân vật trong trận vẽ gọn hơn để nhẹ và dễ đọc ở 160 px. Kéo theo: hoạt ảnh cần biến dạng lưới (Spine Pro hoặc Rive).

**Hệ thống nhân vật kèm: bộ 6 ô cho mọi người, 42 tướng thường, sứ quân ở cửa hàng (Shan yêu cầu)**
- Mọi nhân vật kèm dùng bộ 6 kỹ năng theo nguyên tố như Đinh Bộ Lĩnh, mở ô theo cấp và nâng theo ô; ô 5 là tuyệt chiêu (tướng thường) hoặc chiêu riêng (tướng lịch sử, sứ quân). Bỏ chiêu nghề và chiêu nhánh ở phe người chơi; hồ sơ cũ được hoàn điểm kỹ năng. Lý do: mô phỏng cho thấy tướng lịch sử mạnh hơn tướng thường rõ (54% so với 48%), sau khi đổi ba nhóm còn 49–51%.
- Thêm 25 tướng thường để phủ đủ 42 tổ hợp nghề × hệ, mỗi tổ hợp một người. 12 sứ quân mở bán 3 000 vàng sau khi qua màn của họ. Giảm Thiết Bích Đồng Thành, tăng hồi máu Cam Lộ Hồi Xuân và Hoa Lư Thảo Dược. Chi tiết: [Danh sách nhân vật](../03-characters/danh-sach-nhan-vat.md).

**Hai màn: landing và màn chơi theo phân cảnh (Shan yêu cầu)**
- Bỏ các trang riêng. `/` là landing có CTA, `/game` là màn chơi duy nhất: state `currentScene` (MENU, PLAYING, CAMPAIGN, …, LOGIN, ACCOUNT) quyết định phân cảnh, đổi phân cảnh không tải lại trang mà chỉ cập nhật URL (`/game/campaign`, …), nút Back vẫn chạy. Link cũ chuyển hướng về phân cảnh tương ứng. Chi tiết: [Kiến trúc](../07-architecture/kien-truc.md#41-hai-màn-landing-và-màn-chơi-shan-chốt-20102026).

**Đấu trường bóng ma (lộ trình 5.5, Claude đặt, chờ Shan duyệt)**
- Trang `/arena`: mỗi người để lại một đội phòng thủ (bản chụp đội 3vs3), người khác đánh với đội đó do AI Khó điều khiển. 3 đối thủ gần điểm nhất, thiếu người thì thêm bóng ma luyện tập. 10 trận mỗi ngày, điểm kiểu Elo bắt đầu 1000 (ngang điểm thắng +16, người phòng thủ −8), thắng thêm 50 vàng. Có tab Đấu trường ở bảng xếp hạng. Chi tiết: [Chế độ chơi](../02-game-modes/README.md#53-đấu-trường-bóng-ma-claude-đặt-20102026-chờ-shan-duyệt).

**Bảng xếp hạng (lộ trình 4.6, Claude đặt, chờ Shan duyệt)**
- Trang `/leaderboard` với 4 bảng: chiến dịch (số màn, rồi tổng lượt ít nhất), từng màn (ít lượt nhất), leo tháp (tầng cao nhất), sinh tồn (đợt nhiều nhất). Hồ sơ giờ lưu số lượt ít nhất mỗi màn. Server ghi điểm sau mỗi trận online. Chi tiết: [Chế độ chơi](../02-game-modes/README.md#22-bảng-xếp-hạng-claude-đặt-20102026-chuyển-sang-campaign-v2-ở-camp-0804).

**Nhiệm vụ, thành tựu, điểm danh (lộ trình 5.4, Claude đặt, chờ Shan duyệt)**
- Trang `/quests` có 3 phần:
  - Nhiệm vụ ngày (4 việc) và tuần (5 việc), đổi lúc 0 giờ giờ Việt Nam; tuần bắt đầu thứ Hai.
  - 12 thành tựu trọn đời.
  - Điểm danh chuỗi 7 ngày, 50 đến 300 vàng.
- Server cộng tiến độ khi trận online kết thúc; người chơi bấm Nhận để lấy vàng. Chi tiết: [Chế độ chơi](../02-game-modes/README.md#52-nhiệm-vụ-thành-tựu-điểm-danh-claude-đặt-20102026-chờ-shan-duyệt).

**Thử thách hằng ngày (lộ trình 5.2, Claude đặt, chờ Shan duyệt)**
- Trang `/daily`: mỗi ngày (0 giờ giờ Việt Nam) một đề chung, gồm đội cho sẵn cấp 10 không trang bị, một sứ quân trên sân nhà và AI Khó. Seed chỉ nằm trên server. Mỗi người đánh một lần. Xếp hạng: thắng trên thua, ít lượt hơn rồi nhiều máu hơn. Thưởng 150/50 vàng. Chi tiết: [Chế độ chơi](../02-game-modes/README.md#51-thử-thách-hằng-ngày-claude-đặt-20102026-chờ-shan-duyệt).

**Sinh tồn (lộ trình 5.3, Claude đặt, chờ Shan duyệt)**
- Trang `/survival`: một trận 3vs3 không dừng trên cùng bàn cờ, đối thủ theo đợt (2 rồi 3 đối thủ, cứ 5 đợt một sứ quân), luôn báo trước đợt kế. Nghỉ giữa đợt: +20% máu, +25 lương, giữ năng lượng; người gục tự đứng dậy sau 2 đợt hoặc trả 40 lương. Mô phỏng AI Thường vượt qua trung vị 11–12 đợt, mỗi đợt khoảng 10 lượt mỗi bên. Chi tiết: [Chế độ chơi](../02-game-modes/README.md#41-bản-đầu-claude-đặt-20102026-chờ-shan-duyệt-baseline-trước-v11).

**Leo tháp (lộ trình 5.1, Claude đặt, chờ Shan duyệt)**
- Trang `/tower`: chuỗi tầng 3vs3, máu và lương mang sang, thắng tầng chọn hồi máu, thêm lương hoặc một phúc cộng dồn; cứ 5 tầng một sứ quân làm trùm. Độ khó theo hệ số sức mạnh 0,45 + 0,03 mỗi tầng; mô phỏng AI Thường leo được trung vị 10 tầng ở mọi cấp. Chi tiết: [Chế độ chơi](../02-game-modes/README.md#3-tháp).

**Đánh trùm (lộ trình 4.5, Claude đặt, chờ Shan duyệt)**
- Qua màn có sứ quân thì đánh lại sứ quân đó ở 3 bậc (+4/+8/+12 cấp, AI khó hơn 1/2/3 nấc), trên sân nhà (bàn cờ theo nguyên tố, sứ quân đầy lương). Thưởng lần đầu mỗi bậc: vàng và 1 món Tinh/Bảo/Thần phẩm. Chi tiết: [Chế độ chơi](../02-game-modes/README.md#21-đánh-trùm-claude-đặt-20102026-chuyển-sang-campaign-v2-ở-camp-0804).

**Bản đồ cổ trang chiến dịch (Claude, chờ Shan duyệt)**
- Trang `/campaign` có bản đồ Giao Châu thế kỷ X kiểu khắc gỗ: 13 màn đặt theo vùng đất, sông, núi, bờ biển; đường hành quân đỏ son, màn đã qua cắm cờ lau, bấm màn để chọn. Mô tả ở [Chế độ chơi](../02-game-modes/README.md#2-chiến-dịch).

**Cân độ khó chiến dịch (lộ trình 4.4, Claude)**
- Lệnh `pnpm sim -- --stage <id|all>` đánh màn với đúng luật màn, Đinh Bộ Lĩnh xoay vòng 7 hệ; `--sweep 2..5` thử nhiều mức hơn cấp.
- Cấp gợi ý đặt riêng từng màn (4 → 24). Phong Châu nhẹ đi (chiêu riêng Kiều Công Hãn giảm, phó tướng đổi thành Binh lính Thổ, đối thủ cấp 9). Mọi màn thắng ≥50% ở cấp gợi ý với đội có tướng lịch sử. Bảng số liệu: [Chế độ chơi](../02-game-modes/README.md#2-chiến-dịch).

**Tên, tước hiệu và đất của 12 sứ quân (Shan chốt)**
- Theo danh sách Shan đưa: Lã Đường đổi thành Lữ Đường (Lữ Tá công); mỗi sứ quân có tước hiệu (Trần Minh Công, Phạm Phòng Át, …) và mỗi màn ghi vùng đất ngày nay. Ngô Nhật Khánh ghi thêm tên Ngô Nam Chỉ. Bảng ở [Chế độ chơi](../02-game-modes/README.md#2-chiến-dịch).

**Chiêu riêng và thoại sứ quân (lộ trình 4.3, Claude đặt, chờ Shan duyệt)**
- 12 sứ quân và 6 tướng lịch sử mỗi người có một chiêu riêng thay kỹ năng ô 5. Sứ quân luôn mang chiêu riêng, giá 60 (trùm 80); tướng phe người chơi mở ở cấp 20 như ô 5. Chi tiết: [Nhân vật & kỹ năng](../03-characters/danh-sach-nhan-vat.md#6-sứ-quân).
- Mỗi màn có thoại trước trận (bản đồ chiến dịch) và sau trận (thắng/thua, màn kết quả).

**Tướng lịch sử gia nhập qua chiến dịch (lộ trình 4.2, Shan yêu cầu, nghề/hệ Claude đặt, chờ Shan duyệt)**
- Nguyễn Bặc, Đinh Điền, Lưu Cơ, Trịnh Tú, Lê Hoàn, Đinh Liễn gia nhập đội khi qua 6 màn đầu lần đầu, ở cấp của màn. Mỗi người có bộ 6 kỹ năng theo nguyên tố như Đinh Bộ Lĩnh, nâng theo ô; không bán ở cửa hàng. Chi tiết: [Nhân vật & kỹ năng](../03-characters/danh-sach-nhan-vat.md#5-tướng-lịch-sử).
- Bản đồ chiến dịch báo tướng sẽ gia nhập ở từng màn, kết quả trận báo khi có tướng mới, bảng Đội hình có mục tướng lịch sử chưa gia nhập.

## 19/10/2026

**Chiến dịch chương 1 (Shan chọn Chiến dịch, nội dung Claude đặt, chờ Shan duyệt)**
- 13 màn dẹp 12 sứ quân ở trang `/campaign`; sứ quân có bộ kỹ năng như Đinh Bộ Lĩnh. Lương mang sang giữa các trận, doanh trại đổi vàng lấy lương, luật màn, thưởng vàng lần đầu qua màn. Chi tiết: [Chế độ chơi](../02-game-modes/README.md#2-chiến-dịch).
- Lộ trình chi tiết từ giai đoạn 4 ở [Lộ trình](../09-roadmap/lo-trinh.md).

**AI để dành năng lượng cho tuyệt chiêu (Claude, giai đoạn 3)**
- Khi so kỹ năng, AI cộng thêm 40 năng lượng vào giá cho lượt dùng (mỗi lượt chỉ 1 kỹ năng), nên giờ để dành và dùng kỹ năng 100. Khiên chấm theo lượng chặn được.
- Mô phỏng 7 hệ: tỉ lệ thắng không đổi ngoài nhiễu, trận ngắn hơn khoảng 1 lượt ở vài hệ. Chưa đổi số liệu tuyệt chiêu.

**Trang hồ sơ nhân vật `/profile` (Shan yêu cầu, bố cục học theo bảng nhân vật game khác, hình tự vẽ)**
- Thẻ Nhân vật: chân dung giữa 9 ô trang bị, thanh máu, kinh nghiệm, vàng, bảng chỉ số (phần cộng từ trang bị ghi màu xanh), thưởng bộ và cộng hưởng đang có; bên phải túi đồ dạng lưới 8×5 có lọc, 5 trang, chi tiết món, mặc/tháo/bán và khay ghép 3 món.
- Thẻ Kỹ năng và thẻ Đội hình & cửa hàng dùng lại bảng của `/play`. Có link Hồ sơ trên `/play` và `/account`; khách cũng xem được.

**Túi đồ và 9 ô trang bị lưu trên server (giai đoạn 3, Claude đặt, chờ Shan duyệt)**
- Hồ sơ có túi đồ (tối đa 200 món) và ô trang bị của từng nhân vật; mặc, tháo, ghép, bán đều là thao tác trên hồ sơ, `/play` lưu trên server, `/demo` lưu trên trình duyệt.
- Món rơi sau trận vào túi đồ thay vì chỉ hiển thị. Đồ mẫu chọn theo phẩm chỉ còn ở chế độ Luyện tập.
- Cửa hàng trang bị: tự chọn ô, hệ, bộ, nghề; Lục 400 vàng, Lam 1 200 vàng. Bán món: 5/15/50/150/500 vàng theo phẩm.

**Cửa hàng nhân vật kèm (giai đoạn 3, Claude đặt, chờ Shan duyệt)**
- 12 nhân vật kèm hư cấu, 2 người mỗi nghề, đủ 7 hệ, mỗi người một tuyệt chiêu riêng; giá 1 500 hoặc 3 000 vàng.
- Hồ sơ lưu nhân vật đã có và đội 3vs3 đã chọn; `/demo` (Tiến trình) và `/play` có bảng Đội hình và cửa hàng. Server chỉ cho ra trận nhân vật đã có.

**Tuyệt chiêu nấc 3 (giai đoạn 3, Claude đặt, chờ Shan duyệt)**
- 5 nhân vật kèm khởi đầu mỗi người một tuyệt chiêu riêng, 100 năng lượng, mang đậm nguyên tố của người đó: Hà Vân Hỏa Vũ Liệu Nguyên, Lê Thạch Trấn Sơn Hộ Quân, Mai Thanh Cam Lộ Hồi Xuân, Tô Kim Kim Ngân Ly Tán, Phùng Phong Phong Vân Biến Trận.
- Tự mở ở cấp 10, không tốn điểm (nhánh nấc 2 đã tốn điểm và chỉ mang 1, nên nấc 3 là phần thưởng của việc lên cấp); nâng cấp bằng điểm như chiêu khác. Chế độ Luyện tập mở sẵn.

**Trận online (giai đoạn 2, Shan chọn Neon + Drizzle)**
- Việc định kỳ mỗi ngày (Vercel Cron): chốt trận bỏ dở quá 24 giờ và cộng thưởng, xóa khách không chơi quá 30 ngày. Cần biến `CRON_SECRET`.
- Hồ sơ tiến trình lưu trên server: `/play` chơi theo hồ sơ (cấp, kỹ năng, chiêu nhánh) thay cho đội Luyện tập, thưởng cuối trận cộng trên server, nâng kỹ năng gửi qua `/api/profile`. `/demo` vẫn lưu ở trình duyệt.
- Server xử lý từng hành động: `src/core/match/` (chạy bù hết giờ kiểu tính lười, AI đánh ngay, xử thua 24 giờ, ẩn seed) và `src/server/` (kho Postgres/bộ nhớ, cookie khách ký HMAC), API `/api/battles`.
- Bảng `matches` (Drizzle), migration tự áp khi build nếu có `DATABASE_URL`.
- Trang `/play` chơi online qua API: đồng hồ 30 giây theo giờ server, hết giờ tự chạy bù, tải lại trang tiếp tục được trận dở. Đội hình tạm như Luyện tập 3vs3.
- Sắp lại đường dẫn (Shan yêu cầu): `/` trang chủ, `/demo` chơi thử, `/play` chơi online, `/login`, `/register`, `/account` tách thành trang riêng; mục neo trên trang chủ đổi sang tiếng Anh (`#how-to-play`, `#elements`, `#roster`, `#modes`, `#faq`).
- Đường dẫn đổi sang tiếng Anh (Shan yêu cầu): trang đăng nhập là `/login`, tham số `form`, `error`, `username`, `login=error`, `passwordChanged`; `/dang-nhap` cũ chuyển hướng vĩnh viễn sang `/login`.
- Đăng ký bằng tên đăng nhập + mật khẩu (Shan đồng ý, bản chưa có email): quên mật khẩu là mất tài khoản nên form khuyên liên kết thêm Google/GitHub; sai 5 lần khóa 15 phút. Nới quy tắc cũ "chỉ dùng OAuth để hạn chế nhiều tài khoản".
- Trang đăng nhập riêng (nay là `/login`) (Shan yêu cầu): chọn Google/GitHub hoặc chơi với tư cách khách; đã đăng nhập thì xem tài khoản, liên kết thêm, đăng xuất. Trang chủ có link "Đăng nhập" ở thanh trên.
- Đăng nhập Google và GitHub (Shan yêu cầu): danh tính gắn thẳng vào tài khoản khách đang dùng nên không mất trận, không cần gộp dữ liệu; đăng nhập ở máy khác thì vào lại đúng tài khoản. Tự viết luồng OAuth thay vì Auth.js (Auth.js v5 vẫn là bản beta, và mô hình "khách chính là tài khoản" không cần bảng phiên của thư viện).

**Tiến trình nhân vật (code, Shan yêu cầu làm tiếp lối chơi; số liệu Claude đặt, chờ duyệt)**
- `src/core/progress/`: kinh nghiệm và cấp (tối đa 30), 1 điểm kỹ năng mỗi cấp, nâng kỹ năng cấp 1–5 (+10% hệ số chính mỗi cấp, cấp 5 giảm 10% năng lượng), mở ô kỹ năng nhân vật chính theo cấp 1/1/5/10/20/15, mua chiêu nhánh nấc 2 từ cấp 5 và mang 1 chiêu mỗi trận, chỉ số +3% mỗi cấp, phần thưởng cuối trận (ô sách 5 kinh nghiệm, ô vàng 3 vàng).
- Kỹ năng nhân vật chính nâng theo ô, không theo kỹ năng, để đổi nguyên tố trước trận không mất điểm.
- `/demo` có chế độ Tiến trình (hồ sơ lưu trên trình duyệt, đối thủ cùng cấp) và chọn nghề nhân vật chính trước trận. `pnpm sim` có `--level`.

**Trang bị vào trận (Shan chốt, phần số liệu Shan giao Claude tự quyết)**
- Không có chỉ số phụ cho trang sức. Phí ghép thấp: 10/20/40/80 vàng. Bảng rơi đồ theo độ khó; thắng rơi 1 món, thua 30% rơi món tối đa Lục.
- Thưởng bộ chốt theo mô phỏng: Cờ Lau Máu +4% → +3%, Hoa Lư DEF +10% → +12% để ba bộ ngang nhau (đủ bộ khoảng +9 điểm tỉ lệ thắng). Bị động Kim không mạnh lên khi có trang bị.
- `pnpm sim` có `--gear-tier`, `--set`, `--foe-set`; `/demo` chọn được phẩm và bộ trước trận, hiện chiến lợi phẩm sau trận.

**Trang bị (code, Shan yêu cầu)**
- Code hệ thống trang bị trong `src/core/gear/`: 9 ô, 5 phẩm, hệ số nguyên tố, vũ khí giữ riêng theo nghề, thưởng bộ và cộng hưởng ở mốc 6 và 9 món, ghép 3 món nâng bậc. Chưa nối vào trận demo và sim.
- Chỉ số gốc món Trắng ATK +3, Máu +30, DEF +2; 3 bộ khởi đầu (Cờ Lau, Hoa Lư, Đồng Cổ) và cộng hưởng 7 nguyên tố chỉ cộng chỉ số. Tất cả là đề xuất điểm xuất phát, chờ chốt.

**Kỹ năng bàn cờ giá rẻ (cân bằng sau giai đoạn 1, Shan chọn)**
- Ô thu hoạch khi kỹ năng hoặc lần trượt miễn phí đổi bàn cờ (phá, biến, trượt và cascade sau đó) chỉ cho 50% sát thương kiếm và 50% năng lượng âm dương. Trước đó kỹ năng ô 1 giá rẻ thu hoạch như nước đi miễn phí, và chỉ được vá bằng tăng giá từng kỹ năng.
- Tăng lại ô 3 của Kim, Lôi, Mộc, Thủy; giảm Cuồng Phong Quét Trận; Thuận Phong bỏ 15 năng lượng tức thì. Mô phỏng 3vs3 900 trận mỗi hệ: các hệ thắng 54–69% (trước 50–75%). Chi tiết ở [Bộ kỹ năng nhân vật chính](../03-characters/ky-nang/preset-ai-he-cu.md#mô-phỏng-19102026).

**Hình ảnh**
- Thay emoji ở /demo bằng bộ hình SVG tự vẽ (Shan đồng ý): 7 ô cờ, ô đặc biệt bản yếu và bản mạnh, 7 biểu tượng nguyên tố, cờ lau thủ lĩnh, khung bàn cờ. Phong cách khắc gỗ dân gian và hoa văn trống đồng. Chân dung nhân vật và hình trang bị để sau, thuê họa sĩ hoặc dùng công cụ AI theo bản yêu cầu ở [Hình ảnh](../06-art/art-bible.md).

**Bộ kỹ năng nhân vật chính**
- Code xong bộ Kim, Thủy, Hỏa, Thổ, Lôi cùng kỹ năng bị động (Shan yêu cầu).
- Hỏa Phóng Hỏa Thiêu Doanh tăng giá 20 → 35, Lôi Trụ Giáng Thế 20 → 40: phá ô giá rẻ thu hoạch như một nước đi miễn phí.
- AI để dành năng lượng cho kỹ năng đáng hơn thay vì luôn dùng kỹ năng rẻ nhất.
- Trang /demo chọn được nguyên tố nhân vật chính trước trận.
- Hệ Phong: kỹ năng trượt hàng/cột (ô tràn quay vào đầu kia, cascade không cho lượt thêm). Phong Quyển Tàn Vân giá 20 → 40; bị động Thuận Phong cho 1 lần trượt miễn phí mỗi lần kích hoạt (Shan chốt; thiết kế gốc là mỗi lần ra tay, mô phỏng cho Phong thắng 80%).

**Tinh thần**
- Thêm chỉ số Tinh thần cho mỗi tướng (Shan yêu cầu): 100 khi vào trận, từ lượt 25 của phe mất 10 mỗi lượt. ATK và DEF còn 70%, hồi máu và Khiên về 0 khi Tinh thần cạn. Áp dụng cả 1vs1 và 3vs3, thay luật Mệt mỏi. Mô phỏng: không trận hòa, 3vs3 p90 46.5 lượt (trước 58).

**1vs1 và Nộ**
- Luật Mệt mỏi cho 1vs1 (Shan chọn): từ lượt 30 mỗi bên, hồi máu và Khiên giảm 10% mỗi lượt, về 0 sau 10 lượt. Mô phỏng: không còn trận hòa, trung vị 22 lượt mỗi bên.
- 1vs1: máu tối đa ×2 (trước đó trận 1vs1 chỉ kéo dài trung vị khoảng 4 lượt mỗi bên). Máu cao hơn nữa thì trận hòa tăng mạnh vì các cặp thiên về hồi máu, phòng thủ không hạ được nhau.
- Thủ lĩnh có nguyên tố chưa làm kỹ năng bị động thì không tích Nộ (trước đó vẫn báo kích hoạt nhưng không có tác dụng).

**Giảm bộ Mộc và cân lại nhịp trận (Shan chọn giảm bộ Mộc, theo mô phỏng)**
- Mô phỏng cho thấy chỉ giảm bộ Mộc thì trận hòa (chạm giới hạn lượt) tăng vọt, vì hồi máu và khiên mạnh hơn sát thương. Nên cân cả nhịp trận cùng lúc.
- Bộ Mộc: Sinh Sôi Bất Tận hồi 3%/lượt (từ 8%); Lục Diệp Phong 35 năng lượng, phá 5 ô (từ 20, 8 ô); sát thương bộ Mộc ×0.75 (Thanh Mộc Hộ Pháp 130%, Cuồng Vũ Thiên Diệp 65%, Cổ Thụ Trấn Thiên 225%); hồi máu bộ Mộc ×0.75.
- Hồi máu, Hồi phục và Khiên của chiêu nghề ×0.75: Linh dược 22%, Tế độ 15%, Dưỡng sinh 7%/lượt, Thủ thành 20%, Tường khiên 15%.
- Máu gốc mọi nghề giảm một nửa (Tướng sĩ 500, Pháp sư 450, Binh lính 600, còn lại 475).
- Kết quả 3vs3 (120 trận, AI Thường): phe có nhân vật chính thắng khoảng 70% (từ 87–97%), không còn trận hòa, trung vị 26 lượt mỗi phe (mục tiêu 20–30).
- 1vs1 giờ quá ngắn (trung vị khoảng 5 lượt mỗi phe); cần cân riêng như TODO ở Trận đấu mục 3.

## 18/10/2026

**Tăng chiêu nghề cho nhân vật kèm (Shan yêu cầu, sau lần chạy mô phỏng đầu)**
- Hệ số sát thương chiêu nghề ×1.4 (Trảm kích 210%, Phá trận 300%, Phép công 180%, Ngũ hành ấn 140%, Phép lan 100%).
- Hồi máu, khiên và hiệu ứng mạnh hơn: Linh dược 30%, Tế độ 20%, Dưỡng sinh 10%/lượt, Thủ thành 25%, Tường khiên 20%, Mua chuộc −40, Nghi binh −30%, Bày trận +30%.
- Chiêu nấc 2 giảm từ 60 xuống 45 năng lượng, vì AI gần như không bao giờ dùng tới khi còn 60.
- Vẫn là điểm xuất phát; phe có nhân vật chính hệ Mộc vẫn thắng gần hết trận 3vs3.

**Phản biện thiết kế (Shan chốt)**
- Hết 30 giây xử lý kiểu tính lười trong request kế tiếp, vì serverless không có tiến trình nền; không dùng dịch vụ hẹn giờ ngoài. Người chơi bỏ đi thì AI đánh tiếp tới hết trận.
- Đồng hồ không dừng khi mất mạng, vì server không phân biệt được rớt mạng với bỏ đi.
- Client chỉ chạy trước phần biết chắc (đổi ô, bộ ghép đầu, ô cũ rơi), để không bao giờ phải rút lại hình.
- AI chấm nước đi: Dễ/Thường bỏ qua ô mới, Khó cộng điểm kỳ vọng, Trùm/Ác mộng giả lập ô rơi; chạy bù luôn dùng cách nhẹ nhất.
- Không chặn cày vàng và sách; thua giữ 100%.
- Một lượt: trượt miễn phí → tối đa 1 kỹ năng → 1 nước đổi ô. Kỹ năng đặt lại đồng hồ 30 giây, trượt thì không.
- Lượt thêm không tính là lượt mới khi đếm thời hạn, nhưng được làm lại đủ ba bước.
- Thuận Phong theo luật chung: 3 lượt của phe, ai ra tay cũng được trượt.

**Tổ chức docs**
- Tách `docs/co-lau-design.md` thành các file theo chủ đề trong `docs/design/` và `docs/tech/`; gom TODO về [cau-hoi-mo.md](../09-roadmap/cau-hoi-mo.md).
- Thống nhất tên: Cờ Lau (Reed Banner), repo `ShanChen6/Reed-Banner`. Bỏ đề xuất tạo repo mới `co-lau`.
- Đổi "Ngũ hành" thành "Nguyên tố" vì giờ có 6 nguyên tố.

**Gameplay (Shan chốt)**
- Bàn cờ từ 8×8 thành **12 cột × 8 hàng**, bố cục ngang (theo ảnh tham khảo bố cục).
- **Cascade** vẫn tạo ô đặc biệt và **cho thêm lượt**; mỗi nước đi tối đa 1 lượt thêm.
- **Bỏ luật đi sai bị trừ máu.** Thay bằng đồng hồ **30 giây mỗi lượt**, hết giờ mất lượt.
- Thêm thể thức **1vs1** bên cạnh **3vs3**.
- **Nhân vật chính** là Đinh Bộ Lĩnh, có từ lúc tạo game, chọn 1 trong 6 nguyên tố và được đổi nguyên tố trước mỗi trận.
- Thêm nguyên tố **Lôi**: Kim, Mộc, Thủy, Hỏa, Thổ, Lôi.
- Nhân vật chính có **7 kỹ năng** (1 bị động, 6 chủ động) theo nguyên tố, gồm kỹ năng tác động trực tiếp lên đối thủ và lên bàn cờ. Đã có tên 6 kỹ năng chủ động hệ Mộc.
- Trang bị từ 3 ô thành **9 ô**: Vũ khí, Đính mão, Y phục, Hộ thủ, Bảo ngoa, Giới chỉ, Hạng liên, Hộ phù, Ngọc bội.

**Sau khi tham khảo trang Loạn 12 Sứ Quân bản mới (Shan chốt)**
- Lôi chỉ khắc Thủy, bị Thổ khắc.
- Thêm bảng tính cách nguyên tố để định hướng kỹ năng.
- Tương sinh có tác dụng trong trận: ×1.1 sát thương khi nguyên tố người đánh sinh ra nguyên tố mục tiêu.
- Trang bị có thưởng bộ và cộng hưởng nguyên tố khi mặc đủ 9 món.
- Đổi tên kỹ năng "Thiên Nhiên Đại Chú" (trùng tên chiêu của game đó) thành tên tạm "Cổ Thụ Trấn Thiên".
- Không xây cộng điểm tiềm năng, chí mạng, né và bang hội.

**Bộ kỹ năng nhân vật chính (bản nháp, chờ duyệt)**
- Viết chi tiết 42 kỹ năng (6 nguyên tố × 7) theo một khung chung: chi phí 20/30/40/60/100/50, mở khóa cấp 1/1/5/10/20/15, nâng cấp 1–5.
- Ở 1vs1, kỹ năng toàn bộ kẻ địch gây ×1.5 sát thương.

**Bản yếu của 6 ô đặc biệt (bản nháp, chờ duyệt)**
- Kiếm đồng, Bùa âm dương, Giỏ bánh, Tim bạc, Túi vàng, Thẻ tre; sức tác động khoảng một nửa bản mạnh. Kiếm đồng tính ×1.5 ô kiếm.

**Bỏ luật trụ vững (Shan chốt)**
- Nhân vật có thể bị hạ gục trong một lượt. Máu và sát thương nhân vật sẽ được cân lại cho phù hợp.

**Thêm nguyên tố Phong (Shan chốt)**
- Nguyên tố thứ 7: Phong khắc Thổ, bị Mộc khắc, sinh ra Hỏa. Tính cách linh hoạt, điều khiển bàn cờ với kỹ năng trượt hàng/cột.
- Thêm bộ 7 kỹ năng hệ Phong (bản nháp). Đổi tên kỹ năng 6 hệ Lôi thành "Lôi Đình Hiệu Lệnh" để khỏi lẫn với Phong.

**Ô Trống trận và thanh Nộ (Shan yêu cầu, chi tiết là bản nháp)**
- Thêm loại ô thứ 7: 🥁 Trống trận, có bản yếu (Trống da) và bản mạnh (Trống đồng). Chỉnh lại bảng tỉ lệ ô chuẩn.
- Mỗi phe có thanh Nộ gắn với thủ lĩnh; đầy 100 thì kỹ năng bị động tự kích hoạt 3 lượt. Viết lại 7 kỹ năng bị động theo cơ chế này.
- Bỏ cơ chế "Phẫn nộ" của năng lượng; mất máu giờ tích Nộ thay vì năng lượng.

**Nghề của nhân vật chính (Shan chốt)**
- Đinh Bộ Lĩnh không còn cố định Tướng sĩ: chọn 1 trong 6 nghề trước mỗi trận, như nguyên tố. Nghề chỉ đổi nội tại và vũ khí, không đổi kỹ năng.

**Kỹ năng chịu DEF (Shan chốt)**
- Sát thương kỹ năng giờ bị giảm theo DEF như đánh thường. Thêm hệ số Xuyên giáp; Kim là hệ có xuyên giáp. Hệ số kỹ năng sẽ được nâng lại khi mô phỏng.

**Trang bị: mốc thưởng, phẩm, ghép (Shan chốt; số liệu là bản nháp)**
- Thưởng bộ và cộng hưởng nguyên tố có hai mốc: 6 món và 9 món.
- Trang bị có phẩm theo màu (đề xuất 5 bậc Trắng, Lục, Lam, Tím, Cam).
- Ghép 3 món cùng bậc, cùng hệ (nguyên tố), cùng loại ô để lên bậc kế tiếp; không ghép khác hệ.

**Điều khiển (Shan yêu cầu)**
- Ngoài vuốt/kéo, thêm click chọn ô rồi click ô kề để đổi, và điều khiển hoàn toàn bằng bàn phím (mũi tên/WASD, Enter, Esc, Tab, 1–6).

**Đề xuất kèm theo (chờ chốt, đã ghi trong câu hỏi mở)**
- Dấu ấn của Lôi.
- Đồng hồ 30 giây được tắt ở Luyện tập và `/demo`.
- Luật 1vs1, luật phá ô bằng kỹ năng, chỉ số chính của 9 ô trang bị.

**Chốt các đề xuất (Shan đồng ý, trừ tên miền)**
- Duyệt ô Trống trận, thanh Nộ, 7 kỹ năng bị động, bản yếu của 7 ô đặc biệt và bộ 49 kỹ năng nhân vật chính kèm tên. Số liệu vẫn là điểm xuất phát, chờ mô phỏng.
- Đồng hồ 30 giây được tắt ở Luyện tập và `/demo`.
- Dấu ấn Lôi và Phong, luật phá ô bằng kỹ năng.
- Chỉ số chính của 9 ô trang bị; 5 phẩm Trắng → Cam; ghép luôn thành công.
- Thể thức từng chế độ chơi; thêm Thử thách hằng ngày, Thế cờ, Đấu trường bóng ma (làm sau cùng).
- Tên miền chưa chốt.

## 16/10/2026

- Bản chốt thiết kế đầu tiên sau buổi phản biện (`docs/co-lau-design.md`).

## 30/10/2026 — Giá 14 tướng Xạ thủ/Sát thủ

Shan chốt RB-062–075 giá 1.500 vàng mỗi người, dùng mức basic hiện có. Không cấp miễn phí cho hồ sơ cũ; giữ khóa phát hành đến nghiệm thu PROF-06. Nguồn thông số: [thiết kế hai nghề](../06-art/prompts/v4-2/08-new-professions-14-skill-kits.md).

## 31/10/2026 — Trận Đồ (Binh Pháp) bản chơi thử

Triển khai BP-01 đến BP-04 một phần theo yêu cầu của Shan: engine `src/core/binh-phap/`, scene `FORMATION` (`/game/formation`), mô phỏng `scripts/binh-phap-sim.ts`. Các câu hỏi BP-00 lấy giá trị đề xuất làm mặc định, **chưa được duyệt** ([GDD mục 11](../02-game-modes/tran-do/gdd.md#11-bản-triển-khai-đầu-tiên-chơi-thử-offline)). Offline, không thưởng, chưa có feature flag.

## 01/11/2026 — Trận Đồ: bàn chữ nhật, chướng ngại, điểm và thưởng theo bậc

Shan chốt: bàn không cần vuông (5×7, 7×9, 9×9…), có ô chướng ngại ngẫu nhiên không đặt được quân, xếp hạng cao được thưởng và thưởng chia theo bậc chơi; thanh Bỏ Lệnh và xác suất quân đặc biệt giữ đề xuất. Đã code bàn chữ nhật, chướng ngại, điểm mới và quân đặc biệt mới. Xếp hạng và thưởng mới có thiết kế ([GDD mục 12](../02-game-modes/tran-do/gdd.md#12-xếp-hạng-và-thưởng-đã-code-mặc-định-tắt)), chưa có code.

### 01/11/2026 (bổ sung) — Cỡ bàn các bậc Trận Đồ

Shan chốt: Hướng dẫn 3×3 (không xếp hạng, không thưởng), Thường 5×5, Khó 6×6, Đại trận cỡ ngẫu nhiên mỗi cạnh 7–10; số chướng ngại phải tính kỹ. Đã code, số chướng ngại do mô phỏng chọn (tỉ lệ theo diện tích, trần 72 ô chơi được). Đại trận dùng đủ 8 nghề, gồm Xạ thủ và Sát thủ. Id bậc "Nhập môn" đổi thành `huong-dan`, save cũ bị bỏ.

### 01/11/2026 (bổ sung) — Quân nhân vật đặc biệt nhiều nghề/hệ trong Trận Đồ

Shan đồng ý tổng quát hóa quân thành tập nghề, tập hệ giao nhau để chứa Minh Nguyệt và các nhân vật đặc biệt sắp thiết kế. Đã code hạ tầng; danh sách nhân vật để trống, chưa nhân vật nào được bật ([GDD mục 11.1](../02-game-modes/tran-do/gdd.md#111-nhân-vật-dung-hợp-kiểu-minh-nguyệt)).

### 01/11/2026 (sửa) — Chỉ giữ nhân vật dung hợp đủ 8 nghề, 7 hệ

Shan loại bỏ nhân vật 2 nghề + 2 hệ khỏi Trận Đồ vì làm giảm độ khó; chỉ giữ tối đa hai nhân vật mang đủ 8 nghề và 7 hệ như Minh Nguyệt, vẫn phải đặt sát một quân. Kiểu `multi` (tập nghề, tập hệ) được thay bằng kiểu `fusion` đơn giản. Danh sách vẫn rỗng ([GDD mục 11.1](../02-game-modes/tran-do/gdd.md#111-nhân-vật-dung-hợp-kiểu-minh-nguyệt)).

### 01/11/2026 (bổ sung) — Nhân vật dung hợp thứ hai và phạm vi bậc

Nhân vật dung hợp thứ hai của Trận Đồ là Trần Vũ Phong – Vân Du Tử (đang thiết kế). Cả hai nhân vật dung hợp chỉ xuất hiện ở bậc Khó và Đại trận, không ở Hướng dẫn và Thường ([GDD mục 11.1](../02-game-modes/tran-do/gdd.md#111-nhân-vật-dung-hợp-kiểu-minh-nguyệt)). Code khóa phạm vi bậc bằng `FUSION_ALLOWED_LEVELS`; danh sách vẫn rỗng cho tới khi duyệt.

### 01/11/2026 (bổ sung) — Trận Đồ xếp hạng và thưởng (server)

Theo yêu cầu của Shan, đã code phần server: kỳ (ngày cho Thường và Khó, tuần cho Đại trận), seed server phát, server giữ ván và áp từng lệnh, hạng, thưởng vàng theo bậc, nhận thưởng một lần, bảng `formation_entries`. Tắt mặc định sau `FORMATION_RANKED_ENABLED`. Thay đổi so với kế hoạch trước: server giữ ván thay vì kiểm lại nhật ký của client, để chặn luyện trước. Bảng thưởng là điểm xuất phát chờ Shan duyệt ([GDD mục 12](../02-game-modes/tran-do/gdd.md#12-xếp-hạng-và-thưởng-đã-code-mặc-định-tắt)).

### 01/11/2026 (sửa) — Thưởng xếp hạng Trận Đồ không đòi số người tối thiểu

Shan: bảng ít người vẫn phải có thưởng. Bỏ điều kiện "đủ người thắng" ở các bậc thưởng; một mình một bảng vẫn là hạng nhất. Đánh đổi: tài khoản phụ dễ nhận thưởng hơn ([GDD mục 12](../02-game-modes/tran-do/gdd.md#12-xếp-hạng-và-thưởng-đã-code-mặc-định-tắt)).

### 01/11/2026 (bổ sung) — Xếp hạng chỉ cho tài khoản đăng nhập; thưởng vàng theo hạng cho Nhật Lệnh và Thiên Mệnh

Shan chốt: (1) vào chế độ xếp hạng phải đăng nhập, khách không chơi; (2) trước mắt thưởng xếp hạng của mọi chế độ chỉ là vàng, loại thưởng khác bàn sau. Đã code: Trận Đồ xếp hạng chặn khách; thưởng vàng theo hạng cuối kỳ cho Nhật Lệnh (ngày) và Tháp Thiên Mệnh (chu kỳ 7 ngày) qua sổ chung `rank_reward_claims` (migration 0010), chỉ tài khoản đăng nhập nhận được. Bình Loạn, Từng trận, Trấn Ải, Quần Hùng chưa có thưởng theo hạng vì chưa có kỳ ([chế độ chơi mục 6](../02-game-modes/README.md#6-thưởng-vàng-theo-hạng-cuối-kỳ-claude-đặt-01112026-chờ-shan-duyệt)).

### 01/11/2026 (bổ sung) — Khách chỉ chơi thường; Bình Loạn không có BXH; hướng PvP Quần Hùng

Shan chốt: (1) khách chơi thường thoải mái, chế độ **online có bảng xếp hạng và thưởng** chặn hết khách: Nhật Lệnh, Trấn Ải, Quần Hùng, Tháp Thiên Mệnh (cùng Trận Đồ xếp hạng) trả `401 loginRequired` ở server, giao diện hiện màn nhắc đăng nhập; (2) Bình Loạn là offline theo tuyến lịch sử nên **không có bảng xếp hạng**, hai bảng Chiến dịch và Từng trận gỡ khỏi giao diện; (3) Quần Hùng hiện giữ nguyên là tìm đối thủ offline, sắp tới thêm chế độ online hai người chơi đấu trực tiếp, ghi vào [thiết kế DRAFT](../02-game-modes/future/quan-hung-pvp-truc-tiep.md) để phát triển sau.

### 01/11/2026 (bổ sung) — Khách không xem bảng xếp hạng; mùa tuần cho Trấn Ải và Quần Hùng

Shan chốt: (1) chặn luôn khách **xem** bảng xếp hạng và màn của các chế độ online có xếp hạng (không chỉ chặn chơi); (2) Trấn Ải và Quần Hùng có **mùa theo tuần**. Đã code: các API xem bảng, đề Nhật Lệnh, màn Thiên Mệnh trả `401` cho khách; Trận Đồ xếp hạng không trả bảng cho khách; trang Xếp hạng cần đăng nhập. Mùa tuần: bảng `season_scores` (migration 0011), điểm mùa ghi khi lượt Trấn Ải và trận Quần Hùng kết thúc, bảng mùa trong trang Xếp hạng (mặc định tuần này, có nút Mọi thời đại), thưởng vàng theo hạng cuối mùa qua sổ `rank_reward_claims` (Trấn Ải 500/300/180/80/30, Quần Hùng 600/400/240/100/40). Cách tính điểm mùa Quần Hùng là đề xuất chờ Shan duyệt ([chế độ chơi mục 6.3](../02-game-modes/README.md#63-mùa-theo-tuần-của-trấn-ải-và-quần-hùng)).

### 01/11/2026 (bổ sung) — Chốt cách tính điểm mùa Quần Hùng

Shan chọn cách tính đã đề xuất: điểm mùa Quần Hùng là tổng điểm đấu trường nhận được từ các trận mình đi đánh trong tuần (không tính phòng thủ, chỉ tổng dương mới có tên, Elo gốc không reset). Không cần đổi code; chỉ bỏ nhãn "đề xuất" ở docs.

### 01/11/2026 (bổ sung) — Duyệt bảng vàng Trấn Ải và Quần Hùng

Shan duyệt bảng vàng theo hạng mùa: Trấn Ải 500/300/180/80/30 và Quần Hùng 600/400/240/100/40 (hạng nhất, top 3, top 10, nửa trên, có tên). Không đổi code. Bảng của Trận Đồ, Nhật Lệnh và Tháp Thiên Mệnh vẫn chờ duyệt.

### 01/11/2026 (bổ sung) — Duyệt toàn bộ bảng vàng thưởng hạng

Shan duyệt bảng vàng theo hạng của cả năm chế độ: Trận Đồ (Thường 150/100/60/30/20, Khó 300/200/120/60/40, Đại trận 1000/600/350/150/80), Nhật Lệnh 100/70/50/30/10, Tháp Thiên Mệnh 800/500/300/150/60, Trấn Ải 500/300/180/80/30, Quần Hùng 600/400/240/100/40. Không đổi code. Trận Đồ xếp hạng vẫn tắt mặc định sau `FORMATION_RANKED_ENABLED`.

## 02/11/2026 — Sa bàn Trận Đồ là bản đồ

Shan: sa bàn dùng ảnh bản đồ riêng làm nền; đặt quân thì ô sáng lên lộ bản đồ; chướng ngại thiết kế lại cho hợp bản đồ; bỏ biểu tượng hệ dài trên quân. Đã code với ảnh giữ chỗ (sương che ô chưa khai thông, núi chướng ngại, quân tròn kèm một huy hiệu nghề). Ảnh bản đồ thật do Shan thiết kế; màn chế độ và màn chơi chi tiết là gợi ý chờ chọn ([giao diện Trận Đồ](../05-ui-ux/screens/tran-do.md)).

## 02/11/2026 — Trận Đồ: kho bản đồ, ô che, chướng ngại 4 biến thể, tùy chỉnh; sửa lỗ hổng dò seed

Shan chốt: kho ảnh bản đồ xoay theo kỳ (13 địa danh thật thời Loạn 12 sứ quân); ô chưa mở là ảnh che đặc kín (không để ảnh mờ của bản đồ); chướng ngại 4 biến thể (núi, rừng, đầm lầy, thành lũy) với nền ô riêng; quân đủ huy hiệu nghề và hệ nhỏ vừa đủ; hoàn thành thì hiện ảnh đầy đủ; thêm chế độ **tùy chỉnh** trong Chơi thường (cột, hàng, nghề, hệ, quân đặc biệt, chướng ngại); gợi ý giao diện triển khai trước. Đã code với ảnh giữ chỗ ([giao diện Trận Đồ](../05-ui-ux/screens/tran-do.md)).

**Sửa bảo mật:** tự rà soát phát hiện ván xếp hạng dò được seed (32 bit, bàn cờ hiển thị) nên biết trước dãy quân. Đã thêm **muối bí mật** cho ván xếp hạng ([GDD Binh Pháp mục 12](../02-game-modes/tran-do/gdd.md#12-xếp-hạng-và-thưởng-đã-code-mặc-định-tắt)). Ván xếp hạng đang dở tạo trước bản sửa vẫn chạy theo cách cũ (không muối) cho tới khi kết thúc.

### 02/11/2026 (bổ sung) — Kho bản đồ 30, màn chế độ và màn chơi chi tiết Trận Đồ

Shan: thêm càng nhiều địa danh càng tốt (kho không giới hạn), cần prompt tạo ảnh đầy đủ (bản đồ, ô che đặc kín, 4 icon chướng ngại), và triển khai giao diện màn chế độ và màn chơi chi tiết rồi sẽ test lần 1 và góp ý. Đã làm: kho 30 bản đồ (13 địa danh sứ quân và Hoa Lư, 7 địa danh Ngô – Đinh, 10 cảnh quan chung) kèm [bộ prompt đầy đủ](../06-art/prompts/tran-do-hinh-anh.md) và test kiểm mọi bản đồ có prompt; màn chế độ (tab, thẻ bản đồ mờ sương, đồng hồ kỳ, thang thưởng bậc thang, bộ sưu tập địa danh); màn chơi (lệnh bài, ba ngọn lửa Bỏ Lệnh, thanh dưới màn hình cho điện thoại, vệt sáng dọn hàng, nút gợi ý, hướng dẫn từng bước). API tổng quan xếp hạng thêm `endsAt` và `theme` ([giao diện Trận Đồ](../05-ui-ux/screens/tran-do.md)).

### 02/11/2026 (sửa) — Prompt ảnh Trận Đồ đổi sang phong cách nền Bình Loạn

Ảnh tạo từ bộ prompt đầu ("bản đồ thủy mặc trên giấy dó nhìn từ trên xuống") chưa đạt chất lượng. Shan đề nghị tham khảo prompt nền Bình Loạn. Đã viết lại toàn bộ 30 prompt bản đồ theo khối phong cách tranh vẽ tay 2D điện ảnh của nền chiến dịch, chỉ bỏ điều kiện hộp thoại và thêm điều kiện nền sa bàn (vuông 1:1 ưu tiên, góc nhìn hơi cao, chi tiết rải đều, tông trung bình). Ô che và 4 icon chướng ngại giữ nguyên ([prompt hình ảnh Trận Đồ](../06-art/prompts/tran-do-hinh-anh.md)).

