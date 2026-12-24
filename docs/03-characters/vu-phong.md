# Trần Vũ Phong — Vân Du Tử

> Cập nhật: 03/11/2026
> Trạng thái: **APPROVED** — Shan chốt 03/11/2026: Trần Vũ Phong là nhân vật đặc biệt chính thức, họ Trần. Số liệu kỹ năng vẫn là điểm xuất phát chờ cân bằng. Tên trong game là “Trần Vũ Phong” (id `vuPhong`); đã mở bằng chuỗi nhiệm vụ phụ (04/11/2026, xem [Triển khai trong core](#triển-khai-trong-core-02112026)).
>
> Bản ghi trước (02/11/2026): **DRAFT** — có hình tượng, sáu ảnh khung và rig hình động (chỉ có trên trang xem thử) và bộ kỹ năng đề xuất: nhân vật đặc biệt dung hợp tám nghề/bảy hệ qua 6 chủ động + 4 nội tại, cùng khuôn với Minh Nguyệt nhưng đảo vai. Mọi số liệu là điểm xuất phát chưa mô phỏng; kỹ năng và nội tại đã chạy được trong core (chưa mở ở chế độ nào, xem [Triển khai trong core](#triển-khai-trong-core-02112026)); chưa Shan duyệt.

## Hồ sơ

| Mục | Đề xuất |
|---|---|
| Tên | **Trần Vũ Phong** (Shan chốt họ Trần 03/11/2026) |
| Tên đầy đủ | Trần Vũ Phong, như [GDD Binh Pháp](../02-game-modes/tran-do/gdd.md#111-nhân-vật-dung-hợp-kiểu-minh-nguyệt); tài liệu này có chỗ viết gọn Vũ Phong. Tên hiển thị trong roster đổi thành Trần Vũ Phong ở task code riêng |
| Danh xưng | Vân Du Tử — "kẻ rong chơi trên mây" |
| Phân loại | Nhân vật hư cấu, nam khoảng 25–30 tuổi (chọn 28 để dựng hình); không phải nhân vật lịch sử |
| Bối cảnh | Low fantasy lấy cảm hứng thế kỷ X thời Đinh – Cờ Lau, như [art bible](../06-art/art-bible.md) |
| Mã thiết kế | Chưa cấp. Không dùng chuỗi RB-001… và không tự chiếm `RB-SP-002`; chốt ID khi có task triển khai |
| Loại | Nhân vật hư cấu đặc biệt kiểu `specialHybrid` như [Minh Nguyệt](minh-nguyet.md): có nền tảng cả **tám nghề** và **bảy hệ**; không phải nghề thứ chín |
| Hệ phòng thủ | **Phong** cố định (Minh Nguyệt là Kim) |
| Vai trò | Điều khiển bàn cờ, hỗ trợ đội và đáp trả: chủ động nghiêng hỗ trợ/điều khiển, nội tại nghiêng tấn công |
| Kỹ năng | Loadout cố định 6 chủ động + 4 nội tại; xem [Kỹ năng và chiêu thức](#kỹ-năng-và-chiêu-thức) |

## Hình tượng và tính cách

Vũ Phong là kẻ lang thang không thuộc về một trại, một cờ hiệu nào. Anh đi theo gió và mây qua các bến sông, chân núi, chợ phiên; ai cần một người dẫn đường, một cánh tay giữ đò hay một lời nói gỡ rối thì anh giúp, rồi đi tiếp trước khi bị mời ở lại. Danh xưng *Vân Du Tử* do người đi đường đặt, nghe như đùa mà anh cũng nhận luôn.

- **Bề ngoài:** nhàn nhã, hay cười nửa miệng, nói ít, câu nào cũng chừa đường lui.
- **Bên trong:** quan sát rất kỹ, nhớ mặt và nhớ nợ người ta. Anh chỉ nghiêm lại khi có người yếu thế bị ép.
- **Điểm yếu:** sợ bị trói buộc nên chần chừ khi phải chọn một phe; hay giấu việc mình làm sau câu đùa.
- **Hình xăm** trên người là *cách anh ghi nhớ*: mỗi vùng là một chặng đường, một lời hứa hoặc một người đã gặp. Anh không giải thích với người lạ.

Thoại đề xuất: "Mây không hỏi núi có cho đi qua không." / "Gió đổi chiều thì ta đổi đường, chứ không đổi ý." / "Nợ cơm thì trả bằng cơm, nợ mạng thì trả bằng đường dài."

Tạo hình là nhân vật hư cấu mới, không gắn với danh tính người thật.

## Ngoại hình (Character DNA)

| Hạng mục | Đặc tả |
|---|---|
| Tuổi, vóc | Nam khoảng 28, cao khoảng 1m75, rắn chắc, vai rộng, thân săn thấy rõ cơ bụng; vẫn là dáng người đi bộ đường dài và dùng trượng, không đồ sộ như đô vật |
| Da | Rám nắng đều, tông ấm; vài vết sạm do nắng gió, không sẹo mặt |
| Mặt | Xương gò má rõ, hàm thon, ria mỏng và râu dê nhỏ dưới cằm; mắt hẹp hơi xếch, đồng tử nâu đen, đuôi mắt có nếp cười; mày thẳng, hơi nhướng một bên khi trêu người |
| Tóc | Đen, dài quá vai; phần trên gom thành **một búi cao** trên đỉnh đầu, buộc bằng một dải vải xám tro có đuôi dải bay; phần còn lại thả sau lưng, vài lọn rối rơi bên thái dương. Không đổi kiểu tóc theo trang phục hay hệ |
| Thần thái | Idle: thả lỏng, lệch hông, cười nửa miệng. Ra đòn: ánh mắt sắc lại, bớt cười. Hạ gục: mệt, vẫn cố giữ nụ cười nhạt |
| Tránh | Chibi, mắt anime quá lớn, tóc nhuộm, khuyên tai hiện đại, vương miện hoặc dấu hoàng tộc |

## Hình xăm

Người Việt cổ có tục xăm mình, thường là hình thủy quái, sóng và mây để tránh giao long. Hình xăm của Vũ Phong mượn tinh thần đó, vẽ mới theo hướng low fantasy, không chép nguyên một di vật hay hoa văn cụ thể và không tuyên bố phục dựng khảo cổ.

| Vùng | Họa tiết | Ý nghĩa với nhân vật |
|---|---|---|
| Cẳng tay phải và mu bàn tay | Dải mây xoắn nối nhau chạy dọc tay, kết thúc ở khớp ngón | Danh xưng *Vân Du*; điểm nhận diện chính, đọc được cả khi thu nhỏ |
| Cẳng tay trái | Ba đường gió cuộn theo chiều ngang, nét mảnh hơn tay phải | Hướng đi; phụ để tạo cân bằng bố cục |
| Vai và cánh tay trên phải | Con giao long uốn lượn từ lưng lên vai rồi xuống bắp tay; thân có vảy sóng, đầu quay ra phía trước vai | Lời hứa lớn nhất của anh, chưa ai biết là gì |
| Ngực và lưng | Sóng nước nhỏ rải rác như dấu chân, kèm vài chấm nhỏ nối thành chòm sao | Nhật ký các chặng đường; không thành mảng lớn |
| Cổ, mặt, bàn chân | Không xăm | Giữ gương mặt sạch để đọc biểu cảm và không đổi nhận diện khi mặc áo kín |

Quy ước vẽ:

- Mực chàm đen xanh `#1F2D3A`, nét tròn đầu, độ dày không đổi; không đổ bóng khối, không phát sáng, không đổi màu theo hệ.
- Hình xăm là hoa văn trang trí cố định trên da, đồng bộ hai bên giữa các khung hình; VFX gió/mây nếu có là lớp riêng, không vẽ nhòe vào hình xăm.
- Không xăm chữ, không biểu tượng tôn giáo hay chính trị hiện đại, không biểu tượng băng nhóm.

## Trang phục và bảng màu

Áo mở và gọn để lộ hình xăm nhưng vẫn đủ ấm cho người đi đường, hợp với bảng màu đất, chàm của game.

| Vị trí | Vật liệu/hình dáng | Màu |
|---|---|---|
| Áo | Áo vạt ngắn cộc tay (hoặc tay lỡ), cổ chéo mở rộng, vải thô bạc màu; vai phải để trần để lộ giao long | xám tro `#B8BEC2` |
| Quấn tay | Vải quấn cẳng tay trái đến cổ tay; cẳng tay phải để trống cho hình xăm | ngà `#E8DEC8` |
| Đai | Dây vải bản rộng quấn hai vòng, buộc nút lệch bên hông phải | chàm `#2B3A4A` |
| Quần/chân | Quần ống rộng xắn gấu, xà cạp vải, dép cỏ buộc dây; dáng đi bộ đường dài | nâu đất `#6B5A48`, ngà `#E8DEC8` |
| Khăn | Khăn mỏng quấn lỏng quanh cổ, một đầu thả sau lưng | ngà `#E8DEC8` |
| Phụ kiện | Một hồ lô nước hai ngăn buộc dây gai bên hông trái; một túi vải nhỏ buộc cạnh đai bên hông phải | nâu đất `#6B5A48`, đồng cũ `#A88A54` |

Phong cách: thế kỷ X low fantasy, chất liệu thô, chi tiết đồng tiết chế. Tránh áo năm thân Nguyễn, giáp Nhật, tóc/giáp Thanh và đạo cụ hiện đại.

## Vũ khí đề xuất

Một **trượng trúc đi đường** `VP-W01`: thân trúc già dài khoảng ngang vai, đốt rõ, hai đầu bịt đồng cũ đơn giản, một dải vải ngà quấn ở đoạn cầm tay. Không tua, không chuông, không lưỡi ẩn, không đổi hình theo hệ. Trượng là vật dụng của người đi đường trước khi là vũ khí; tạo hình mới chốt khi có thiết kế gameplay.

> TODO: Nếu gameplay sau này chọn vũ khí khác, đổi đúng mục này và prompt bên dưới, không tạo bản song song.

## Kỹ năng và chiêu thức

Vũ Phong dung hợp đủ **tám nghề** và **bảy hệ** qua **6 chủ động + 4 nội tại**, cùng khuôn cố định với [Minh Nguyệt](minh-nguyet.md#tám-nghề-và-bảy-hệ-được-thể-hiện-thế-nào). Không mang tám vũ khí, không bảy kháng hệ, không cộng đủ tám nội tại nghề mặc định. Mọi số liệu là điểm xuất phát chưa mô phỏng.

### Khác Minh Nguyệt thế nào

| | Minh Nguyệt | Vũ Phong |
|---|---|---|
| Hệ phòng thủ, đòn thường | Kim | Phong |
| Nghề ở **chủ động** | Tướng sĩ, Xạ thủ, Sát thủ, Pháp sư | Quân sư, Mưu sĩ, Y sư, Binh lính |
| Nghề ở **nội tại** | Binh lính, Y sư, Mưu sĩ, Quân sư | Tướng sĩ, Xạ thủ, Sát thủ, Pháp sư |
| Chỉ số cấp 1 ([chỉ số riêng](chi-so-nhan-vat.md)) | 535 / 50 / 11 | 480 / 52 / 9 |
| Lối chơi | Tự đánh, tự bảo vệ, tận dụng sơ hở | Mở nhịp cho đội, xoay bàn cờ, đáp trả bằng phản ứng |
| Cần đồng đội | P4 mới cần | P2 cần; các nội tại khác hoạt động khi solo |

### Phạm vi và quy tắc nền

| Mục | Đặc tả đề xuất |
|---|---|
| Hệ phòng thủ | **Phong** cố định (bị Mộc khắc, khắc Thổ). Thi triển chiêu hệ khác không đổi hệ phòng thủ |
| Đòn đánh thường | Hệ Phong, đánh bằng trượng theo luật chung; không bonus kiếm 30% của Tướng sĩ |
| Nội tại nghề mặc định | Không tự nhận; chỉ dùng bốn nội tại bên dưới (ngoại lệ loadout như [Minh Nguyệt](minh-nguyet.md#bốn-nội-tại-dung-hợp)) |
| Loadout | Cố định 6+4 ở bản đầu; không menu đổi chiêu, không đổi nghề/hệ giữa trận |
| Đội hình | Đồng hành tùy chọn, chiếm một slot; không thay nhân vật chính, không thêm slot đội |
| Hiệu ứng | Chỉ dùng [danh sách hiệu ứng](../01-gameplay/hieu-ung.md): không tàng hình, không né, không hạ gục tức thì |

Mọi cost là năng lượng, không phải Nộ. Một người dùng tối đa một chủ động/lượt theo luật chung.

### Bảng phủ tám nghề và bảy hệ

| Nghề | Kênh | Hệ | Dấu ấn gameplay |
|---|---|---|---|
| Quân sư | Chủ động ô1, ô4, ô6 | Phong | Xoay bàn cờ, Xua tan, tăng ATK đội |
| Mưu sĩ | Chủ động ô2 | Thủy | Đóng băng làm gián đoạn nhịp địch |
| Y sư | Chủ động ô3 | Mộc | Thanh tẩy và hồi HP cho đồng đội |
| Binh lính | Chủ động ô5 | Thổ | Khiên và DEF cho cả đội |
| Tướng sĩ | Nội tại P1 | Kim | Đáp trả kẻ làm mất HP |
| Xạ thủ | Nội tại P2 | Phong | Phóng theo khi đồng đội làm địch yếu |
| Sát thủ | Nội tại P3 | Hỏa | Thiêu đốt địch sắp gục |
| Pháp sư | Nội tại P4 | Lôi | Câm lặng khi Xua tan hữu hiệu |

Bảy hệ đủ trong cả bộ: Phong (ô1/4/6, P2), Thủy (ô2), Mộc (ô3), Thổ (ô5), Kim (P1), Hỏa (P3), Lôi (P4). Bảy hệ chỉ là nhãn và VFX tách lớp; không bảy buff đồng thời, không đổi màu trang phục.

### Chỉ số nền và tiến trình

Mỏng hơn mặt bằng để đổi lấy bộ chiêu đa dụng. Tăng trưởng cùng hệ hiện hành `round(base×(1+0.03×(L−1)))`, L1–30, trước gear và hệ số HP chế độ.

| Cấp nhân vật | HP | ATK | DEF |
|---|---:|---:|---:|
| 1 | 480 | 52 | 9 |
| 10 | 610 | 66 | 11 |
| 20 | 754 | 82 | 14 |
| 30 | 898 | 97 | 17 |

Mốc mở chủ động: ô1/ô2 cấp 1, ô3 cấp 5, ô4 cấp 10, ô5 cấp 15, ô6 cấp 20. Bốn nội tại có sẵn khi mở khóa. Cấp chiêu 1–5 tách cấp nhân vật: damage/hồi/Khiên/buff-debuff tăng 10% mỗi cấp trên 1, cost cấp 5 `floor(cost×0.9/5)×5`; thời lượng, xác suất, số nấc whirl, năng lượng và số ô giữ nguyên. Nội tại không tăng theo cấp chiêu.

### Sáu kỹ năng chủ động

| Ô / mở cấp | Tên / ID | Nghề / hệ đòn | Target | NL cấp 1 / 5 | Damage cấp 1 | Hiệu ứng | Cấp 5 |
|---|---|---|---|---|---|---|---|
| 1 / 1 | Phong Khởi Vân Động / `vp_phongKhoiVanDong` | Quân sư / Phong | enemy | 40 / 35 | 1.3× ATK | Một hit; sau damage xoay bàn cờ **1 nấc** quanh tâm do người chơi chọn, một lần/action | 1.82× ATK; vẫn 1 nấc |
| 2 / 1 | Mưa Giăng Ý Loạn / `vp_muaGiangYLoan` | Mưu sĩ / Thủy | enemy | 40 / 35 | 1.35× ATK | Một hit; 30% Đóng băng 1 lượt (luật Đóng băng chung) | 1.89× ATK; vẫn 30%, 1 lượt |
| 3 / 5 | Lục Diệp Dẫn Lộ / `vp_lucDiepDanLo` | Y sư / Mộc | ally (gồm self; solo là self) | 45 / 40 | — | Thanh tẩy mục tiêu, rồi hồi **8% HP tối đa người nhận**, nhân F | Hồi 11.2% |
| 4 / 10 | Vân Du Thiên Lý / `vp_vanDuThienLy` | Quân sư / Phong | allEnemies | 90 / 80 | 0.9× ATK | Một hit mỗi địch còn sống → Xua tan buff từng địch → xoay bàn cờ **tối đa 2 nấc, tự động**, một lần/action. Tuyệt chiêu ô4 | 1.26× ATK; vẫn 2 nấc |
| 5 / 15 | Địa Mạch Hộ Đội / `vp_diaMachHoDoi` | Binh lính / Thổ | team | 55 / 45 | — | Khiên **6% HP tối đa người nhận** và DEF +8% trong 2 lượt thường phe mình | Khiên 8.4%; DEF +11.2%; vẫn 2 lượt |
| 6 / 20 | Cuồng Phong Đổi Cục / `vp_cuongPhongDoiCuc` | Quân sư / Phong | self | 50 / 45 | — | Xoay bàn cờ **tối đa 2 nấc, người chơi chọn**, rồi ATK cả đội +10% trong 2 lượt thường phe mình | ATK +14%; vẫn 2 nấc, 2 lượt |

### Thứ tự và nguyên tố sát thương

- Mỗi hit tính **hệ gắn với chiêu**: ô1/ô4 Phong, ô2 Thủy, P1 Kim, P2 Phong. Từng hit chỉ một quan hệ nguyên tố. Ô3/5/6 không gây damage. Cần contract per-skill `damageElement` như [Minh Nguyệt](minh-nguyet.md#thứ-tự-và-nguyên-tố-sát-thương); chưa thể chỉ thêm SkillDef rồi báo chạy đúng. Thiêu đốt P3 là DoT, không tính khắc hệ riêng.
- **Ô1:** damage trước, xoay sau. Mục tiêu chết hoặc không có nước xoay hợp lệ thì bỏ bước xoay, không hoàn năng lượng.
- **Ô2:** tung xác suất Đóng băng sau khi hit trúng mục tiêu còn sống (kể cả bị Khiên hấp thụ); không áp lên mục tiêu đang miễn nhiễm Đóng băng.
- **Ô3:** thanh tẩy trước, hồi sau. Không có bất lợi để gỡ vẫn hồi. HP đầy thì chỉ thanh tẩy, không tiêu quota nào. Hồi nhân F người nhận một lần.
- **Ô4:** một hit mỗi địch, Xua tan từng địch sau hit (địch không buff thì bỏ qua); xoay bàn cờ một lần cho cả action, không mỗi địch.
- **Ô5:** Khiên và DEF+ là hai effect cùng action. Khiên cùng loại làm mới, không cộng với Khiên P-khác; nhân F người nhận một lần.
- **Ô6:** whirl chỉ xoay bàn cờ, không thêm lượt; cascade/extra turn theo luật bàn cờ. ATK+ làm mới theo luật cùng loại.
- Xoay bàn cờ dùng cơ chế whirl hiện có của hệ Phong ([nguyên tố](../01-gameplay/nguyen-to.md)); không thêm cơ chế xoay mới.
- Không có tài nguyên riêng, thanh nội lực thứ hai hay điểm đổi hệ.

### Bốn nội tại dung hợp

Ngoại lệ loadout có chủ đích như Minh Nguyệt: bốn phản ứng cố định, không nhét thành bốn chase ID mặc định rồi cộng combo, không kế thừa thêm bộ P1/P2 nghề và hai chase hệ ngoài bốn mục này.

| Ô | Nội tại / ID | Nghề + hệ | Điều kiện | Tác dụng | Giới hạn |
|---|---|---|---|---|---|
| P1 | Trượng Thiết Hồi Đáp / `vp_truongThietHoiDap` | Tướng sĩ + Kim | Vũ Phong mất HP thật vì chủ động của một địch | Truy kích 0.3× ATK, hệ Kim, vào đúng địch đó | Tối đa một lần/lượt thường địch; không kích vì DoT, phản đòn hay tự hủy; không kích nếu Khiên hấp thụ hết đòn; không vào địch đã chết |
| P2 | Phi Diệp Theo Gió / `vp_phiDiepTheoGio` | Xạ thủ + Phong | Đồng đội **khác** gây mất HP thật khiến địch còn sống có HP ≤50% HP tối đa | Truy kích 0.3× ATK, hệ Phong, vào đúng địch đó (VFX lá trúc bay theo gió, không vũ khí thứ hai) | Tối đa một lần/lượt thường phe mình; không từ chính mình, chase hay DoT; solo không có tín hiệu và không có proc bù |
| P3 | Hỏa Ẩn Vân Sau / `vp_hoaAnVanSau` | Sát thủ + Hỏa | Chủ động của chính Vũ Phong gây mất HP thật và để địch còn sống ở HP ≤30% HP tối đa | Thiêu đốt 2 lượt, mỗi lượt `round(0.3×ATK)` (snapshot ATK lúc áp) | Một lần/action gốc; AoE chọn đúng một địch đủ điều kiện có tỷ lệ HP thấp nhất, hòa vị trí trước; không giết thêm, không kích bởi chase |
| P4 | Lôi Vân Trấn Pháp / `vp_loiVanTranPhap` | Pháp sư + Lôi | Xua tan hữu hiệu của phe ta (Vũ Phong hoặc đồng đội) xóa ít nhất một buff khỏi địch | Câm lặng 1 lượt lên đúng địch bị xóa nhiều buff nhất, hòa vị trí trước | Một lần/action gốc, tối đa một lần/lượt thường phe mình; không kích nếu Xua tan không xóa gì |

#### Ranh giới chống lặp

1. **P1:** bộ đếm reset ở đầu lượt thường của phe địch, không reset theo hit hay extra turn. Cần biết HP trước/sau đòn. Nếu đòn đó hạ gục Vũ Phong thì không đáp trả.
2. **P2:** lấy tín hiệu từ action đồng đội gốc. Nếu địch đã dưới ngưỡng 50% từ trước nhưng hit này vẫn gây mất HP thật, vẫn hợp lệ; nếu hit bị Khiên chặn hoàn toàn thì không.
3. **P3:** Thiêu đốt cùng loại làm mới và lấy giá trị mạnh hơn, không cộng dồn. Thiêu đốt chạy theo luật hiện hành: đầu lượt phe bị ảnh hưởng, không chạy ở extra turn.
4. **P4:** không phát sinh từ Xua tan của địch lên đội ta. Câm lặng theo luật chung: không dùng chủ động, vẫn đổi ô.
5. Cả bốn nội tại không tự mở lại nhau; guard chung của chuỗi truy kích (tối đa 12 phản ứng, độ sâu 4) vẫn áp cho tương tác với đội. Nhân vật chết, Đóng băng hoặc Câm lặng thì P1–P4 dừng theo hợp đồng hành động hiện hành.
6. Không có quota theo trận; snapshot lưu bộ đếm theo lượt của P1–P4 để reload không reset. Mỗi trận mới (và beginWave Survival) reset.

### Cách chơi và điểm yếu

- **Mở nhịp:** ô2 làm địch đứng yên một lượt; ô1 xoay bàn cờ chuẩn bị combo cho đội. Dùng ô4 khi địch đang có buff để Xua tan và kích P4 Câm lặng. Ô6 trước lượt đội dồn sát thương.
- **Đội tốt:** đội có sát thương cao nhưng thiếu hỗ trợ (để P2 liên tục có tín hiệu), người cần gỡ bất lợi và hồi, đội có nhiều combo bàn cờ.
- **Đối thủ khó:** Mộc (×1.25 lên Vũ Phong), đội ít buff làm ô4/P4 mất tác dụng, đội đủ giáp khiến sát thương cá nhân thấp không đủ.
- **Điểm yếu:** HP/DEF thấp; ATK nền thấp; chiêu đắt (ô1 và ô2 giá 40, ô4 90 năng lượng, ô5 55); không xuyên Khiên hoặc DEF; không né, không tàng hình. Đa dụng không đồng nghĩa giỏi hơn chuyên gia từng việc.

### Kiểm tra số học

Ví dụ trung tính, không gear, Sĩ khí hoặc khắc hệ: ATK người đánh 100, DEF địch 20, công thức `round(ATK×hệ số×100/(100+DEF))`.

| Kiểm | Kết quả |
|---|---|
| Ô1 cấp 1 | round(130×100/120) = 108 HP; cost 40 |
| Ô1 cấp 5 | round(182×100/120) = 152 HP; cost 35; vẫn 1 nấc |
| Ô2 cấp 1 | round(135×100/120) = 113 HP; Đóng băng 30% |
| Ô4 cấp 1, mỗi địch | round(90×100/120) = 75 HP; cost 90 |
| Ô4 cấp 5, mỗi địch | round(126×100/120) = 105 HP; cost 80 |
| P1 đáp trả | round(30×100/120) = 25 HP |
| P2 phóng theo | round(30×100/120) = 25 HP |
| P3 Thiêu đốt, ATK 100 | 30 HP/lượt × 2 lượt = 60 HP trước giới hạn HP còn lại |
| Ô3 cấp 1, đồng minh HPmax 500, F 100% | hồi 40; cấp 5 hồi 56 |
| Ô3 cấp 1, HPmax 500, F 20% | hồi 8 (không nhân F lần hai) |
| Ô5 cấp 1, HPmax 500 | Khiên 30; cấp 5 Khiên 42 |

Đây chỉ là kiểm số học, không phải mô phỏng trận.

### Kế hoạch cân bằng

Trước rollout cần ma trận 1v1/3v3, cấp 1/10/20/30, chiêu 1/3/5, gear 0/đại diện, đối thủ đủ 7 hệ và 8 nghề, F 100%/20%, có/không đồng đội gây sát thương, có/không buff địch. So với Minh Nguyệt, Quân sư, Y sư và tướng Phong thường. Báo tỷ lệ thắng kèm CI95%, thời lượng/censored, nguồn sát thương/hồi/Khiên, số lần P1–P4 kích/tiêu và năng lượng thực cấp. Kiểm riêng whirl không đổi ô, Xua tan khi không có buff, địch miễn nhiễm Đóng băng, Khiên hết hạn, Thiêu đốt làm mới, tải snapshot và reset Survival.

### Tích hợp dự kiến

Không thêm "nghề Phong Du" vào `ALL_PROFESSIONS` và không dùng mô hình chính/phụ của [nhân vật tổng hợp](nhan-vat-tong-hop.md): Vũ Phong dùng khuôn `specialHybrid` cùng Minh Nguyệt (loadout cố định, per-skill `damageElement`, bốn nội tại hỗn hợp, chặn tự lắp nội tại nghề/hệ mặc định). Dữ liệu tối thiểu: identity `vuPhong`, template `specialHybrid`, defenseElement `phong`, sáu skill ID và bốn passive ID ở trên, bộ đếm P1–P4 trong snapshot. Đó là contract đề xuất, không phải API hiện có; server-authoritative cho damageElement, target, cost và trigger. Cách mở khóa theo hướng chung của [nhân vật tổng hợp](nhan-vat-tong-hop.md#cách-nhận), chưa chốt.

### Mở khóa

Shan chốt 03/11/2026: chuỗi nhiệm vụ phụ 3 bước, hiện sau khi qua hết **Chương IV** Chiến dịch, chủ đề rong ruổi tìm người; gia nhập ở **cấp 1**. Luật chung và các bước ở [Minh Nguyệt — mở khóa](minh-nguyet.md#mo-khoa-nhan-vat-dac-biet).

## Triển khai trong core (02/11/2026)

Kỹ năng đã chạy được trong engine chiến đấu (`src/core`), kiểm bằng `tests/core/battle/special-characters.test.ts`. **Đã mở trong game (04/11/2026, Shan chọn chuỗi nhiệm vụ phụ 3 bước):** nhân vật nằm ở `SPECIAL_COMPANIONS` ([roster.ts](../../src/core/roster/roster.ts)), thuộc `PLAYABLE_COMPANIONS` nhưng không thuộc `ALL_COMPANIONS`, nên không bán ở cửa hàng và không làm đối thủ ngẫu nhiên ở Tháp, Sinh tồn hay Trận Đồ. Chuỗi nhiệm vụ ở [specialQuests.ts](../../src/core/progress/specialQuests.ts), hồ sơ có `specialQuests`; server đếm bước 1 ở mọi trận có thưởng (trừ Nhật Lệnh), bước 2 ở `settleTrial`, trận cuối là `specialQuest` khi tạo trận (3vs3 Khó, nhân vật + hai người đi cùng, cùng cấp nhân vật chính). Thắng thì gia nhập cấp 1 đúng một lần, ra trận như mọi nhân vật kèm. Màn Nhiệm vụ có thẻ "Nhiệm vụ phụ: nhân vật đặc biệt". Bước 2 cần Tháp Thí Luyện bật (`TRIAL_ENABLED`). Kiểm bằng `tests/server/specialQuests.test.ts`.

| Hạng mục | Cách làm |
|---|---|
| Sáu chủ động | Dữ liệu trong [special-skills.ts](../../src/core/battle/special-skills.ts), đăng ký trong `SKILLS`; ô4 nằm trong `CHARACTER_SKILLS`. `characterSkills()` trả đúng bộ sáu chiêu theo ô cho id nhân vật này |
| Hệ từng chiêu | Trường mới `SkillDef.damageElement`; mỗi hit tính theo hệ của chiêu, hệ phòng thủ là `element` của nhân vật. AI tính theo cùng trường |
| Bỏ nội tại nghề | Cờ mới `FighterConfig.special`: bỏ lương Binh lính, năng lượng Pháp sư, hồi Y sư, bonus kiếm 30%, hút năng lượng Mưu sĩ, làm yếu Quân sư. `profession` chỉ để hiển thị |
| Chỉ số nền | `scaleStats` dùng chỉ số riêng của nhân vật đặc biệt, không theo bảng nghề |
| Nội tại | Hệ truy kích hiện có (`CHASE_PASSIVES`) mở rộng: hiệu ứng `burn`, `silence`, `defUp`; tín hiệu mới `damageTaken`, `shieldBroken`, `weakened`, `finishing`; nội tại cuối lượt (`turnEnd`) có quota lưu trong `Fighter.chaseCounters` (snapshot nên reload không reset) |
| Reset | Quota nội tại cuối lượt reset ở trận mới và `beginWave` |

### Cân bằng lần 1 (02/11/2026)

Đo bằng [special-balance.ts](../../scripts/special-balance.ts): Vũ Phong cấp 30 (và 10, 20), AI Thường, không trang bị, đấu **56 dựng Đinh Bộ Lĩnh** (8 nghề × 7 hệ, cùng cấp), cả hai người đi trước; 3vs3 mỗi phe có thêm Hà Vân và Mai Thanh. Mốc: win-rate của chính các dựng đó (trung bình 50%; ở 3vs3 cấp 30, mẫu 12 dựng nằm trong **40%–63,6%**).

| Bản | Điều chỉnh | 1vs1 cấp 30 | 3vs3 cấp 30 |
|---|---|---:|---:|
| Gốc | ô1 giá 35 / 1.4× ATK; ô2 giá 35; P1 35% | 64,7% [58,3–70,7] | 66,1% [56,9–74,2] |
| Cắt thử P1 | P1 = 0 | 60,1% | — |
| Cắt thử ô1 | bỏ bước xoay bàn cờ của ô1 | 42,0% | — |
| V1 | ô1 giá 50 / 1.3×; P1 30% | 42,0% | — |
| V2 | ô1 giá 40 / 1.3×; P1 30% | 53,9% [48,5–59,1] | — |
| **V3 (chốt)** | V2 + ô2 giá 40 | **53,0%** [47,6–58,2] (n=336) | **61,6%** [55,1–67,7] (n=224) |

- **Nguyên nhân lệch:** bước xoay bàn cờ gắn trên ô1 (một nước đi bàn cờ miễn phí cùng đòn đánh) làm khoảng 20 điểm thắng; P1 trả đòn khoảng 4 điểm. AI dùng ô1 tới 5,7 lần mỗi trận 1vs1.
- **Điều chỉnh chốt:** ô1 giá 40 (cấp 5: 35) và 1.3× ATK (cấp 5: 1.82×); ô2 giá 40 (cấp 5: 35); P1 từ 35% xuống 30% ATK. Mọi thứ khác giữ nguyên.
- **Cấp thấp (1vs1, bản V2):** cấp 10 và 20 đều 52,7% [46,2–59,1], không lệch theo cấp.
- 3vs3 vẫn ở nửa trên của dải vì buff, Khiên và hồi của Vũ Phong lợi cả đội; đó là vai trò của nhân vật, nhưng nên theo dõi.
- Còn thiếu để gọi là cân bằng xong: trang bị, F=20%, đủ 7 hệ đối thủ riêng từng cái, đồng đội khác, ô4 (AI gần như không dùng vì chưa đủ 90 năng lượng).

### Khác bản thiết kế khi triển khai

Giới hạn "một lần mỗi lượt" được thực thi là **một lần mỗi hành động gốc** theo luật chung của chuỗi truy kích:

- **P1:** trả đòn Kim vào đúng kẻ tấn công, một lần mỗi hành động của địch; không trả khi bị hạ gục hoặc Khiên đỡ hết.
- **P2:** chỉ đồng đội khác mở được; chiêu của chính Vũ Phong không tự kích. Truy kích dùng hệ Phong.
- **P3:** chiêu nhiều mục tiêu chọn **địch đủ điều kiện đầu tiên** theo vị trí, không chọn tỷ lệ HP thấp nhất. Thiêu đốt lấy `round(30% ATK)` tại lúc áp.
- **P4:** Câm lặng địch bị Xua tan **đầu tiên** theo vị trí, không chọn địch bị xóa nhiều buff nhất; không kích nếu Xua tan không xóa gì.
- **Không có bị động phối hợp:** là nhân vật đặc biệt đầu tiên mang bốn nội tại đều là truy kích, nên `FighterConfig.chasePassives` cho phép bốn id khi `special` và không có `comboPassive`.

## Prompt Master (khung Idle)

Mô tả: đứng thả lỏng, dồn trọng tâm chân trái, tay phải tựa trượng, tay trái buông cạnh đai, cười nửa miệng. Hình xăm tay phải và giao long vai phải thấy rõ.

```text
Create ONE full-body 2D game character, Vu Phong / Vũ Phong, titled Van Du Tu (Vân Du Tử, "the wandering cloud-traveler"), a fictional male wanderer in the Vietnamese 10th-century low-fantasy world of Reed Banner. IDENTITY DNA: A fictional Vietnamese man about 28 years old, athletic and toned, about 175 cm tall, with broad shoulders, visible abdominal definition and a long-distance walker's build, not bulky. Sun-tanned warm skin, high cheekbones, a slim jaw, a thin moustache and a small goatee under the chin, narrow slightly upturned dark-brown eyes with smile creases, straight brows, a relaxed half-smile with one brow slightly raised. Natural adult proportions, no chibi, no oversized anime eyes. Black hair past the shoulders, the upper part gathered into ONE high top-knot on the crown tied with ONE ash-grey cloth tie whose ends trail, the rest falling loose down the back with a few strands at the temples. No piercings, no crown. COSTUME AND COLOR DNA: short-hem open-collar crossed tunic in rough faded ash-grey cloth #B8BEC2, RIGHT shoulder and upper arm bare, ivory cloth wrap #E8DEC8 on the LEFT forearm only, wide indigo cloth sash #2B3A4A wrapped twice and knotted loosely at the RIGHT hip, loose earth-brown trousers #6B5A48 rolled at the hem, ivory leg wraps and simple straw sandals tied with cord, a thin ivory scarf loosely around the neck with one end trailing behind, ONE double-chamber water gourd hung on a rope cord at the LEFT hip and ONE small cloth pouch beside the sash, aged bronze #A88A54 only as tiny accents. Original low-fantasy interpretation for Vietnamese 10th-century Reed Banner, not a modern outfit, Qing robe, Nguyen five-panel ao-dai, Japanese armor or imperial crown. TATTOOS (decorative ink-blue-black #1F2D3A, uniform rounded line weight, flat, no glow, no shading, no text): RIGHT forearm and back of the hand covered by linked spiral cloud scrolls ending at the knuckles; LEFT forearm marked by three thin horizontal wind curls; a coiling dragon (giao long) with a wave-scale body winding from the back over the RIGHT shoulder and down the upper arm, head turned toward the front of the shoulder; a few small wave marks and dot constellations scattered on the chest. No tattoos on the face, neck or feet. WEAPON VP-W01: ONE plain travelling bamboo staff about shoulder height, aged bamboo with clear nodes, simple aged-bronze caps on both ends, an ivory cloth strip wrapped around the grip section, no tassel, bell, blade or mechanism. Held in the RIGHT hand, planted on the ground beside the RIGHT foot. POSE: relaxed idle, weight on the LEFT leg with the hip slightly shifted, RIGHT hand resting on the staff, LEFT hand hanging loose beside the sash, head tilted slightly, half-smile. RIGHT-forearm cloud tattoo and RIGHT-shoulder dragon clearly visible. Three-quarter view facing screen right, natural human hands and joints, dark-brown ink outlines and clean 2D cel shading consistent with the game's character illustrations. Entire full-body figure and staff fit inside the canvas with clear margin. Flat solid chroma green #00B140 background; no text, scenery, enemy, cast shadow, transparency pattern, extra limbs, duplicates, extra weapons, baked wind or cloud effects, modern accessories.
```

## Năm khung còn lại

Cùng khối DNA, trang phục, hình xăm và vũ khí với prompt Master; chỉ đổi dòng FRAME. Luôn gắn Master đã duyệt khi tạo; chưa duyệt Master thì dùng prompt Master ở trên để tạo bản gốc trước. Khung 3 minh họa ô2 Mưa Giăng Ý Loạn, **ngoại lệ có chủ đích** giống [Minh Nguyệt](../06-art/prompts/minh-nguyet.md) (ô3 chỉ mở ở cấp 5, ô1/ô2 mở ở cấp 1); khung 4 vẫn là ô4 tuyệt chiêu.

### Khung 2 — Đánh thường

Bước chân trái tới, quét trượng thấp ngang hông bằng tay phải; tay trái mở giữ thăng bằng. Không VFX gió.

```text
Create ONE full-body 2D game character, Vu Phong / Vũ Phong, titled Van Du Tu (Vân Du Tử, "the wandering cloud-traveler"), a fictional male wanderer in the Vietnamese 10th-century low-fantasy world of Reed Banner. IDENTITY DNA: A fictional Vietnamese man about 28 years old, athletic and toned, about 175 cm tall, with broad shoulders, visible abdominal definition and a long-distance walker's build, not bulky. Sun-tanned warm skin, high cheekbones, a slim jaw, a thin moustache and a small goatee under the chin, narrow slightly upturned dark-brown eyes with smile creases, straight brows, a relaxed half-smile with one brow slightly raised. Natural adult proportions, no chibi, no oversized anime eyes. Black hair past the shoulders, the upper part gathered into ONE high top-knot on the crown tied with ONE ash-grey cloth tie whose ends trail, the rest falling loose down the back with a few strands at the temples. No piercings, no crown. COSTUME AND COLOR DNA: short-hem open-collar crossed tunic in rough faded ash-grey cloth #B8BEC2, RIGHT shoulder and upper arm bare, ivory cloth wrap #E8DEC8 on the LEFT forearm only, wide indigo cloth sash #2B3A4A wrapped twice and knotted loosely at the RIGHT hip, loose earth-brown trousers #6B5A48 rolled at the hem, ivory leg wraps and simple straw sandals tied with cord, a thin ivory scarf loosely around the neck with one end trailing behind, ONE double-chamber water gourd hung on a rope cord at the LEFT hip and ONE small cloth pouch beside the sash, aged bronze #A88A54 only as tiny accents. Original low-fantasy interpretation for Vietnamese 10th-century Reed Banner, not a modern outfit, Qing robe, Nguyen five-panel ao-dai, Japanese armor or imperial crown. TATTOOS (decorative ink-blue-black #1F2D3A, uniform rounded line weight, flat, no glow, no shading, no text): RIGHT forearm and back of the hand covered by linked spiral cloud scrolls ending at the knuckles; LEFT forearm marked by three thin horizontal wind curls; a coiling dragon (giao long) with a wave-scale body winding from the back over the RIGHT shoulder and down the upper arm, head turned toward the front of the shoulder; a few small wave marks and dot constellations scattered on the chest. No tattoos on the face, neck or feet. WEAPON VP-W01: ONE plain travelling bamboo staff about shoulder height, aged bamboo with clear nodes, simple aged-bronze caps on both ends, an ivory cloth strip wrapped around the grip section, no tassel, bell, blade or mechanism. Held in the anatomical RIGHT hand in frames 1-4; in frame 5 it lies intact on the ground beside the open RIGHT hand; in frame 6 it rests horizontally across the back of the shoulders behind the neck with both forearms draped over it. Keep exactly the same staff geometry in every frame. Keep the same face, age, body proportions, hairstyle, original clothing panels, tattoo layout, gourd, pouch, staff dimensions and anatomical handedness as the approved Master reference. The tattoos are fixed ink on the skin and never glow or change colour. FRAME 2: Basic attack. LEFT foot steps a short distance forward, RIGHT foot planted, torso turning slightly; the RIGHT hand sweeps the ONE staff in a compact low horizontal arc at hip height, staff stays in the RIGHT hand and clear of the legs; LEFT hand open and extended for balance with the three wind-curl tattoos visible. Focused expression, half-smile gone, brow lowered. Short controlled motion, no jump, no flourish. RIGHT-forearm cloud tattoo and RIGHT-shoulder dragon visible. Three-quarter view facing screen right, natural human hands and joints, dark-brown ink outlines and clean 2D cel shading consistent with the game's character illustrations. Entire full-body figure and staff fit inside the canvas with clear margin. Flat solid chroma green #00B140 background; no text, scenery, enemy, cast shadow, transparency pattern, extra limbs, duplicates, extra weapons, baked wind, rain or cloud effects, glowing tattoos, modern accessories.
```

### Khung 3 — Ra chiêu

Minh họa Mưa Giăng Ý Loạn ô2: chùng gối bước ngang, tay trái mở trước ngực như dẫn dòng mưa, trượng chúc chéo thấp ở tay phải.

```text
Create ONE full-body 2D game character, Vu Phong / Vũ Phong, titled Van Du Tu (Vân Du Tử, "the wandering cloud-traveler"), a fictional male wanderer in the Vietnamese 10th-century low-fantasy world of Reed Banner. IDENTITY DNA: A fictional Vietnamese man about 28 years old, athletic and toned, about 175 cm tall, with broad shoulders, visible abdominal definition and a long-distance walker's build, not bulky. Sun-tanned warm skin, high cheekbones, a slim jaw, a thin moustache and a small goatee under the chin, narrow slightly upturned dark-brown eyes with smile creases, straight brows, a relaxed half-smile with one brow slightly raised. Natural adult proportions, no chibi, no oversized anime eyes. Black hair past the shoulders, the upper part gathered into ONE high top-knot on the crown tied with ONE ash-grey cloth tie whose ends trail, the rest falling loose down the back with a few strands at the temples. No piercings, no crown. COSTUME AND COLOR DNA: short-hem open-collar crossed tunic in rough faded ash-grey cloth #B8BEC2, RIGHT shoulder and upper arm bare, ivory cloth wrap #E8DEC8 on the LEFT forearm only, wide indigo cloth sash #2B3A4A wrapped twice and knotted loosely at the RIGHT hip, loose earth-brown trousers #6B5A48 rolled at the hem, ivory leg wraps and simple straw sandals tied with cord, a thin ivory scarf loosely around the neck with one end trailing behind, ONE double-chamber water gourd hung on a rope cord at the LEFT hip and ONE small cloth pouch beside the sash, aged bronze #A88A54 only as tiny accents. Original low-fantasy interpretation for Vietnamese 10th-century Reed Banner, not a modern outfit, Qing robe, Nguyen five-panel ao-dai, Japanese armor or imperial crown. TATTOOS (decorative ink-blue-black #1F2D3A, uniform rounded line weight, flat, no glow, no shading, no text): RIGHT forearm and back of the hand covered by linked spiral cloud scrolls ending at the knuckles; LEFT forearm marked by three thin horizontal wind curls; a coiling dragon (giao long) with a wave-scale body winding from the back over the RIGHT shoulder and down the upper arm, head turned toward the front of the shoulder; a few small wave marks and dot constellations scattered on the chest. No tattoos on the face, neck or feet. WEAPON VP-W01: ONE plain travelling bamboo staff about shoulder height, aged bamboo with clear nodes, simple aged-bronze caps on both ends, an ivory cloth strip wrapped around the grip section, no tassel, bell, blade or mechanism. Held in the anatomical RIGHT hand in frames 1-4; in frame 5 it lies intact on the ground beside the open RIGHT hand; in frame 6 it rests horizontally across the back of the shoulders behind the neck with both forearms draped over it. Keep exactly the same staff geometry in every frame. Keep the same face, age, body proportions, hairstyle, original clothing panels, tattoo layout, gourd, pouch, staff dimensions and anatomical handedness as the approved Master reference. The tattoos are fixed ink on the skin and never glow or change colour. FRAME 3: Illustrates slot 2 Mua Giang Y Loan [vp_muaGiangYLoan]. Low lateral step with knees flexed and weight sunk, LEFT palm opens forward at lower chest as if guiding a distant line of rain that will be added later in a separate game layer, RIGHT hand holds the ONE staff diagonally downward with its lower end near the ground outside the RIGHT foot. Sharp narrowed eyes, calm mouth. Clear low wide silhouette. Do not draw rain, water, clouds or magic circles. Three-quarter view facing screen right, natural human hands and joints, dark-brown ink outlines and clean 2D cel shading consistent with the game's character illustrations. Entire full-body figure and staff fit inside the canvas with clear margin. Flat solid chroma green #00B140 background; no text, scenery, enemy, cast shadow, transparency pattern, extra limbs, duplicates, extra weapons, baked wind, rain or cloud effects, glowing tattoos, modern accessories.
```

### Khung 4 — Tuyệt chiêu

Minh họa Vân Du Thiên Lý ô4: đứng cao, xoay thân, trượng dựng chéo trên đầu bằng tay phải, tay trái dang ngang; khăn cổ bay. VFX tách riêng.

```text
Create ONE full-body 2D game character, Vu Phong / Vũ Phong, titled Van Du Tu (Vân Du Tử, "the wandering cloud-traveler"), a fictional male wanderer in the Vietnamese 10th-century low-fantasy world of Reed Banner. IDENTITY DNA: A fictional Vietnamese man about 28 years old, athletic and toned, about 175 cm tall, with broad shoulders, visible abdominal definition and a long-distance walker's build, not bulky. Sun-tanned warm skin, high cheekbones, a slim jaw, a thin moustache and a small goatee under the chin, narrow slightly upturned dark-brown eyes with smile creases, straight brows, a relaxed half-smile with one brow slightly raised. Natural adult proportions, no chibi, no oversized anime eyes. Black hair past the shoulders, the upper part gathered into ONE high top-knot on the crown tied with ONE ash-grey cloth tie whose ends trail, the rest falling loose down the back with a few strands at the temples. No piercings, no crown. COSTUME AND COLOR DNA: short-hem open-collar crossed tunic in rough faded ash-grey cloth #B8BEC2, RIGHT shoulder and upper arm bare, ivory cloth wrap #E8DEC8 on the LEFT forearm only, wide indigo cloth sash #2B3A4A wrapped twice and knotted loosely at the RIGHT hip, loose earth-brown trousers #6B5A48 rolled at the hem, ivory leg wraps and simple straw sandals tied with cord, a thin ivory scarf loosely around the neck with one end trailing behind, ONE double-chamber water gourd hung on a rope cord at the LEFT hip and ONE small cloth pouch beside the sash, aged bronze #A88A54 only as tiny accents. Original low-fantasy interpretation for Vietnamese 10th-century Reed Banner, not a modern outfit, Qing robe, Nguyen five-panel ao-dai, Japanese armor or imperial crown. TATTOOS (decorative ink-blue-black #1F2D3A, uniform rounded line weight, flat, no glow, no shading, no text): RIGHT forearm and back of the hand covered by linked spiral cloud scrolls ending at the knuckles; LEFT forearm marked by three thin horizontal wind curls; a coiling dragon (giao long) with a wave-scale body winding from the back over the RIGHT shoulder and down the upper arm, head turned toward the front of the shoulder; a few small wave marks and dot constellations scattered on the chest. No tattoos on the face, neck or feet. WEAPON VP-W01: ONE plain travelling bamboo staff about shoulder height, aged bamboo with clear nodes, simple aged-bronze caps on both ends, an ivory cloth strip wrapped around the grip section, no tassel, bell, blade or mechanism. Held in the anatomical RIGHT hand in frames 1-4; in frame 5 it lies intact on the ground beside the open RIGHT hand; in frame 6 it rests horizontally across the back of the shoulders behind the neck with both forearms draped over it. Keep exactly the same staff geometry in every frame. Keep the same face, age, body proportions, hairstyle, original clothing panels, tattoo layout, gourd, pouch, staff dimensions and anatomical handedness as the approved Master reference. The tattoos are fixed ink on the skin and never glow or change colour. FRAME 4: Illustrates personal ultimate slot 4 Van Du Thien Ly [vp_vanDuThienLy]. Tall grounded stance with a wide planted base and a decisive torso turn, RIGHT hand raises the ONE staff diagonally upright above and outside the RIGHT shoulder, LEFT arm sweeps wide outward at shoulder height with open palm, neck scarf and loose hair streaming to one side as if in wind (cloth and hair only). Resolute eyes, composed mouth. Expanded high silhouette clearly different from the low skill frame. Both forearm tattoos and the RIGHT-shoulder dragon clearly visible. Do not add wind swirls, cloud rings, multiple staffs or aura; all effects belong in a separate game layer. Three-quarter view facing screen right, natural human hands and joints, dark-brown ink outlines and clean 2D cel shading consistent with the game's character illustrations. Entire full-body figure and staff fit inside the canvas with clear margin. Flat solid chroma green #00B140 background; no text, scenery, enemy, cast shadow, transparency pattern, extra limbs, duplicates, extra weapons, baked wind, rain or cloud effects, glowing tattoos, modern accessories.
```

### Khung 5 — Hạ gục

Ngồi sụp lệch hông trái, tay trái chống đất, đầu cúi, tóc rủ; trượng nguyên vẹn nằm cạnh bàn tay phải mở. Vẫn còn nét cười nhạt.

```text
Create ONE full-body 2D game character, Vu Phong / Vũ Phong, titled Van Du Tu (Vân Du Tử, "the wandering cloud-traveler"), a fictional male wanderer in the Vietnamese 10th-century low-fantasy world of Reed Banner. IDENTITY DNA: A fictional Vietnamese man about 28 years old, athletic and toned, about 175 cm tall, with broad shoulders, visible abdominal definition and a long-distance walker's build, not bulky. Sun-tanned warm skin, high cheekbones, a slim jaw, a thin moustache and a small goatee under the chin, narrow slightly upturned dark-brown eyes with smile creases, straight brows, a relaxed half-smile with one brow slightly raised. Natural adult proportions, no chibi, no oversized anime eyes. Black hair past the shoulders, the upper part gathered into ONE high top-knot on the crown tied with ONE ash-grey cloth tie whose ends trail, the rest falling loose down the back with a few strands at the temples. No piercings, no crown. COSTUME AND COLOR DNA: short-hem open-collar crossed tunic in rough faded ash-grey cloth #B8BEC2, RIGHT shoulder and upper arm bare, ivory cloth wrap #E8DEC8 on the LEFT forearm only, wide indigo cloth sash #2B3A4A wrapped twice and knotted loosely at the RIGHT hip, loose earth-brown trousers #6B5A48 rolled at the hem, ivory leg wraps and simple straw sandals tied with cord, a thin ivory scarf loosely around the neck with one end trailing behind, ONE double-chamber water gourd hung on a rope cord at the LEFT hip and ONE small cloth pouch beside the sash, aged bronze #A88A54 only as tiny accents. Original low-fantasy interpretation for Vietnamese 10th-century Reed Banner, not a modern outfit, Qing robe, Nguyen five-panel ao-dai, Japanese armor or imperial crown. TATTOOS (decorative ink-blue-black #1F2D3A, uniform rounded line weight, flat, no glow, no shading, no text): RIGHT forearm and back of the hand covered by linked spiral cloud scrolls ending at the knuckles; LEFT forearm marked by three thin horizontal wind curls; a coiling dragon (giao long) with a wave-scale body winding from the back over the RIGHT shoulder and down the upper arm, head turned toward the front of the shoulder; a few small wave marks and dot constellations scattered on the chest. No tattoos on the face, neck or feet. WEAPON VP-W01: ONE plain travelling bamboo staff about shoulder height, aged bamboo with clear nodes, simple aged-bronze caps on both ends, an ivory cloth strip wrapped around the grip section, no tassel, bell, blade or mechanism. Held in the anatomical RIGHT hand in frames 1-4; in frame 5 it lies intact on the ground beside the open RIGHT hand; in frame 6 it rests horizontally across the back of the shoulders behind the neck with both forearms draped over it. Keep exactly the same staff geometry in every frame. Keep the same face, age, body proportions, hairstyle, original clothing panels, tattoo layout, gourd, pouch, staff dimensions and anatomical handedness as the approved Master reference. The tattoos are fixed ink on the skin and never glow or change colour. FRAME 5: Defeated and exhausted, seated collapsed onto the LEFT hip with uneven bent legs, LEFT palm supporting the body on the ground, head bowed with loose hair falling across the face edges, shoulders slack, a faint tired half-smile still visible. RIGHT hand visibly open beside the SAME intact single staff lying on the ground outside the RIGHT thigh. Water gourd and pouch stay attached. No heroic kneel, no active technique, no broken staff. Three-quarter view facing screen right, natural human hands and joints, dark-brown ink outlines and clean 2D cel shading consistent with the game's character illustrations. Entire full-body figure and staff fit inside the canvas with clear margin. Flat solid chroma green #00B140 background; no text, scenery, enemy, cast shadow, transparency pattern, extra limbs, duplicates, extra weapons, baked wind, rain or cloud effects, glowing tattoos, modern accessories.
```

### Khung 6 — Phong cách cá nhân

Đứng nghỉ, nghiêng đầu cười tinh nghịch; trượng gác ngang sau vai, hai cẳng tay vắt lên trượng để lộ cả hai bên hình xăm.

```text
Create ONE full-body 2D game character, Vu Phong / Vũ Phong, titled Van Du Tu (Vân Du Tử, "the wandering cloud-traveler"), a fictional male wanderer in the Vietnamese 10th-century low-fantasy world of Reed Banner. IDENTITY DNA: A fictional Vietnamese man about 28 years old, athletic and toned, about 175 cm tall, with broad shoulders, visible abdominal definition and a long-distance walker's build, not bulky. Sun-tanned warm skin, high cheekbones, a slim jaw, a thin moustache and a small goatee under the chin, narrow slightly upturned dark-brown eyes with smile creases, straight brows, a relaxed half-smile with one brow slightly raised. Natural adult proportions, no chibi, no oversized anime eyes. Black hair past the shoulders, the upper part gathered into ONE high top-knot on the crown tied with ONE ash-grey cloth tie whose ends trail, the rest falling loose down the back with a few strands at the temples. No piercings, no crown. COSTUME AND COLOR DNA: short-hem open-collar crossed tunic in rough faded ash-grey cloth #B8BEC2, RIGHT shoulder and upper arm bare, ivory cloth wrap #E8DEC8 on the LEFT forearm only, wide indigo cloth sash #2B3A4A wrapped twice and knotted loosely at the RIGHT hip, loose earth-brown trousers #6B5A48 rolled at the hem, ivory leg wraps and simple straw sandals tied with cord, a thin ivory scarf loosely around the neck with one end trailing behind, ONE double-chamber water gourd hung on a rope cord at the LEFT hip and ONE small cloth pouch beside the sash, aged bronze #A88A54 only as tiny accents. Original low-fantasy interpretation for Vietnamese 10th-century Reed Banner, not a modern outfit, Qing robe, Nguyen five-panel ao-dai, Japanese armor or imperial crown. TATTOOS (decorative ink-blue-black #1F2D3A, uniform rounded line weight, flat, no glow, no shading, no text): RIGHT forearm and back of the hand covered by linked spiral cloud scrolls ending at the knuckles; LEFT forearm marked by three thin horizontal wind curls; a coiling dragon (giao long) with a wave-scale body winding from the back over the RIGHT shoulder and down the upper arm, head turned toward the front of the shoulder; a few small wave marks and dot constellations scattered on the chest. No tattoos on the face, neck or feet. WEAPON VP-W01: ONE plain travelling bamboo staff about shoulder height, aged bamboo with clear nodes, simple aged-bronze caps on both ends, an ivory cloth strip wrapped around the grip section, no tassel, bell, blade or mechanism. Held in the anatomical RIGHT hand in frames 1-4; in frame 5 it lies intact on the ground beside the open RIGHT hand; in frame 6 it rests horizontally across the back of the shoulders behind the neck with both forearms draped over it. Keep exactly the same staff geometry in every frame. Keep the same face, age, body proportions, hairstyle, original clothing panels, tattoo layout, gourd, pouch, staff dimensions and anatomical handedness as the approved Master reference. The tattoos are fixed ink on the skin and never glow or change colour. FRAME 6: Personal playful vignette. Relaxed standing with weight on one leg and the other foot crossed lightly in front, the ONE staff resting horizontally across the back of the shoulders behind the neck with BOTH forearms draped over it so the RIGHT-forearm cloud tattoo and LEFT-forearm wind curls are both visible, head tilted, a cheeky half-grin with one brow raised. Not an attack and not a ceremonial sign. Staff, gourd and pouch remain the same single set of items. Three-quarter view facing screen right, natural human hands and joints, dark-brown ink outlines and clean 2D cel shading consistent with the game's character illustrations. Entire full-body figure and staff fit inside the canvas with clear margin. Flat solid chroma green #00B140 background; no text, scenery, enemy, cast shadow, transparency pattern, extra limbs, duplicates, extra weapons, baked wind, rain or cloud effects, glowing tattoos, modern accessories.
```

## Ảnh đã nhập

Ngày 02/11/2026 người dùng cung cấp sáu ảnh nền trong suốt cho khung 1–6 (khung 6 có hai phương án, chọn một) và chọn **theo ảnh**: Character DNA ở trên đã sửa cho khớp (búi cao, râu dê, thân săn chắc, hồ lô hai ngăn). Ảnh gốc được cắt sát nhân vật và lưu WebP có alpha tại `public/art/characters/vu-phong/`, đặt tên theo quy ước của Minh Nguyệt (tranh tư thế ×0.3, ảnh đứng và phong thái ¼):

| File | Khung | Ghi chú |
|---|---|---|
| `standing.webp` | 1 — Master/Idle | Đứng tựa trượng tay phải, cười nửa miệng |
| `pose-attack.webp` | 2 — Đánh thường | Quét trượng ngang thấp, tay trái mở |
| `pose-cast.webp` | 3 — Ra chiêu (ô2) | Chùng gối bước ngang, trượng chúc chéo xuống |
| `pose-ultimate.webp` | 4 — Tuyệt chiêu (ô4) | Trượng dựng chéo trên đầu, tay trái dang ngang |
| `pose-down.webp` | 5 — Hạ gục | Ngồi sụp, tay trái chống đất, trượng nằm cạnh tay phải |
| `style.webp` | 6 — Phong thái (cá tính) | Đứng bắt chéo chân, trượng gác sau vai, hai cẳng tay vắt lên, cười nửa miệng nhướng mày; lộ cả mây xoắn tay phải và gió tay trái |
| `portrait.webp` | Avatar 192×192 | Cắt từ khung 1; đã đăng ký `vuPhong` trong [portrait-data.ts](../../src/app/game/art/portrait-data.ts) |

### Rig hình động

Ảnh đứng (1024×1536) được tách bằng code thành sáu lớp WebP ở ½ kích thước, đăng ký là `VU_PHONG` trong [rigs/vu-phong.ts](../../src/app/game/stage/rigs/vu-phong.ts) và hiện trên trang xem thử `/demo/characters?id=vuPhong`:

| Lớp | Nội dung |
|---|---|
| `body` | Thân, tóc sau lưng, hồ lô, túi, chân; đã vá chỗ khuất sau khăn |
| `head` | Đầu, búi tóc và dải buộc tóc |
| `sword` | Trượng trúc nguyên cây (đoạn nằm trong nắm tay được che bởi `arm`) |
| `arm` | Nắm tay phải cầm trượng; trượng và nắm tay xoay quanh cổ tay |
| `armR` | Bàn tay trái buông |
| `scarf` | Đuôi khăn bay theo gió (lớp vải, vẽ trên thân) |

Nhịp vũ khí `staff` (nâng trượng nhẹ như pháp trượng, không vung kiểu kiếm); hiệu ứng tuyệt chiêu dùng lại `galeRout` (lốc cuốn quanh từng đối thủ, khiên nứt) vì ô4 Vân Du Thiên Lý Xua tan buff địch, màu `0x2e9e90`. Tổng ngân sách ảnh trong trận khoảng 218 KB (trần 350 KB). Test: `tests/game/rigs.test.ts`.

Vũ Phong chưa vào roster nên không có trong trận, shop hay Practice. Trang xem thử ghi "Nghề tổng hợp · Hệ tổng hợp".

Điểm lệch cần thống nhất khi dựng rig, chưa chỉnh ảnh:
- Dây hồ lô: khung 1, 4 và 6 buộc ở đai; khung 2 và 3 có thêm dây chéo qua ngực.
- Hình xăm cẳng tay phải: khung 1 và 4 là mây xoắn tròn, khung 2 và 3 gần với sóng/mây kép; giữ một kiểu duy nhất khi chốt.

## Nghiệm thu

- [ ] Đọc được là nam khoảng 25–30 tuổi, không chibi; thần thái nhàn nhã, tinh nhanh.
- [ ] Hình xăm đúng vùng: mây xoắn tay phải, gió tay trái, giao long vai phải; cổ, mặt, chân sạch.
- [ ] Hình xăm phẳng, một màu mực, không phát sáng; không đổi theo hệ.
- [ ] Một trượng, một bầu nước, một túi; không vũ khí thừa.
- [ ] Một trượng duy nhất ở mọi khung (đã đạt ở sáu ảnh đã nhập; ở khung 6 trượng gác sau vai): tay phải khung 1–4, nằm cạnh tay phải khung 5, gác sau vai khung 6.
- [ ] Ba silhouette đánh thường/ra chiêu/tuyệt chiêu đọc được khi thu nhỏ; khung 3 ô2 và khung 4 ô4 khớp tên chiêu.
- [ ] Hạ gục không thành quỳ anh hùng; khung cá tính thấy cả hai bên hình xăm.
- [ ] Hình xăm đúng vùng ở mọi khung; không VFX gió, mưa, mây vẽ vào ảnh nhân vật.
- [ ] Silhouette phân biệt được với Đinh Bộ Lĩnh và các nhân vật nam khác ở 128px: tóc dài búi lỏng, vai phải trần, trượng cao.

> TODO: Review hình tượng và bộ kỹ năng (nghề/hệ, chỉ số, sáu chiêu, bốn nội tại) trước khi viết ID hoặc code; mô phỏng cân bằng (cách mở khóa đã chốt 03/11/2026, xem [Mở khóa](#mở-khóa)). Theo dõi tại [câu hỏi mở](../09-roadmap/cau-hoi-mo.md).
