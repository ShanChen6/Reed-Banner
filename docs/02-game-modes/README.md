# Chế độ chơi

> Nội dung chi tiết bên dưới mô tả **implementation baseline trước khi triển khai các đề xuất**, không có nghĩa mode mới đã tồn tại. Các giá trị Trial 20 / nhãn Sinh tồn ở bảng dưới là **trạng thái code hiện tại**, còn định hướng tương lai xem tài liệu mới. Tháp Thiên Mệnh đã lên 20 tầng từ chu kỳ 16/11/2026 (Shan chốt 11/11/2026).

> Cập nhật: 27/11/2026 (Phá Doanh dùng đội máy do sứ quân dẫn; 13/11: thêm Do Thám, bản chơi thử; 11/11: Tháp Thiên Mệnh 20 tầng và 8 Phúc mới; 01/11: khách và chế độ xếp hạng, Bình Loạn không có bảng, hướng PvP Quần Hùng; 31/10: thêm Trận Đồ bản chơi thử; 25/10: CAMP-08.04 gỡ chiến dịch 13 màn cũ, tách Đánh trùm/BXH/nhiệm vụ khỏi màn cũ)
> Trạng thái: **IMPLEMENTED** — tổng hợp mọi chế độ đang có trong code; chế độ sau cờ ghi rõ tên cờ.

## 1. Tổng quan

| Chế độ | Mô tả | Thể thức | Giai đoạn |
|---|---|---|---|
| **Thao Luyện** (tên cũ Luyện tập / Chơi thử) | Offline, không thưởng, không lưu (gồm trang `/demo`); có thể tắt đồng hồ 30 giây | 1vs1 hoặc 3vs3 | 1 |
| **Giao Tranh** (tên cũ Thường, Normal) | Trận sinh ngẫu nhiên đấu Tianwu; chọn độ khó; lương reset mỗi trận | Người chơi chọn 1vs1 hoặc 3vs3 | 2–3 |
| **Bình Loạn** (tên cũ Chiến dịch, Campaign V2) | 6 chương, 24 nhiệm vụ (sự kiện, ngoại giao, trận); lương mang sang; địa hình theo nhiệm vụ | Mỗi nhiệm vụ có trận quy định | 4 |
| **Tái đấu sứ quân** (tên cũ Đánh trùm) | Tái đấu 6 sứ quân bị đánh dẹp ở mức khó cao hơn, mở theo mốc Bình Loạn, có luật "sân nhà" và phần thưởng riêng | Mỗi sứ quân quy định | 4 |
| **Tháp Thí Luyện (Trial)** | 100 tầng cố định (10 chặng), luật đội hình/bàn cờ và thưởng đá lần đầu | 3vs3 | Song Tháp V1.0 |
| **Tháp Thiên Mệnh (Destiny, tên cũ Tháp Vận Mệnh)** | Run 20 tầng theo chu kỳ tuần (10 tầng trước chu kỳ 16/11/2026), roster khóa và tài nguyên xuyên tầng | 3vs3 | Song Tháp V1.0; 20 tầng từ 11/11/2026 |
| **Trấn Ải** (tên cũ Sinh tồn) | Một trận không kết thúc, đối thủ theo đợt, báo trước đợt kế tiếp | 3vs3 | Sau giai đoạn 4 |
| **Trận Đồ** | Game xếp quân theo nghề/hệ, không đánh nhau; chơi thử offline (không thưởng) và xếp hạng có thưởng trên server (tắt mặc định, `FORMATION_RANKED_ENABLED`). Luật ở [GDD Binh Pháp](tran-do/gdd.md#11-bản-triển-khai-đầu-tiên-chơi-thử-offline) | Một người, 4 bậc 3×3–8×8 | Sau Song Tháp |
| **Tầm Tướng Ký** | Ghép yếu tố có thứ tự từ 7 hệ để tìm chân dung tướng, không đánh nhau. Chế độ Thường tốn phiếu; Hạng tuần tiêu nguyên liệu, có bảng và thưởng. Bắt buộc đăng nhập; tắt mặc định, một biến `TAM_TUONG_KY_ENABLED` mở cả chế độ, Hạng và các gói đã duyệt. Luật ở [Design Freeze](tam-tuong-ky/design-freeze.md) | Một người, 3 gói: 77 tướng (mọi tướng) | Sau Trận Đồ |
| **Viễn Chinh** | Chia 6 tướng làm hai đạo, mỗi ngày một đạo tiến một ô trên sa bàn, đạo kia nghỉ hồi sức; giặc tăng viện theo ngày, hai đạo giáp công thành đích. Thưởng trận như trận thường, thưởng lớn lần đầu mỗi bậc; 3 lượt xuất quân mỗi ngày. Chơi offline, khách chơi được, không bảng xếp hạng; tắt mặc định (`EXPEDITION_ENABLED`). Luật ở [GDD Viễn Chinh](expedition/01-vien-chinh-gdd.md) | Hai đạo 3vs3, 6 sa bàn × 3 bậc | Sau Tầm Tướng Ký |
| **Do Thám** | Giải đố dò bẫy trên sa bàn, cờ lau đánh dấu; 3 bậc (9×9, 16×16, 30×16), bàn suy luận được, đạo cụ nguyên tố. Bản chơi thử offline, khách chơi được, chưa thưởng và chưa xếp hạng. Luật ở [GDD](do-tham/gdd.md) | Một người, 3 bậc | Sau Khai Lộ |
| **Sử Lộ** (Mê cung lịch sử) | Đổ xúc xắc dẫn tướng qua mê cung, mỗi ô dừng chân là một câu hỏi sử (Ngô Quyền, loạn sứ quân; nhà Đinh, Tiền Lê chờ nguồn), sai về ô bắt đầu lượt, không giới hạn lượt; boss trấn cổng đánh bằng match-3 một chiều, mọi người như nhau. Bản chơi thử offline, khách chơi được, chưa thưởng và chưa xếp hạng. Luật ở [GDD](su-lo/gdd.md) | Một người, 3 bậc | Sau Do Thám |
| **Tam Quân Kỳ** | Cờ tư lệnh trên sa bàn tập trận: luật cờ tư lệnh (Cờ Lau là nơi duy nhất giữ luật này), quân mang tên cổ trang (Voi chiến, Thiên mã, Chiến thuyền...). Đấu một trong 12 sứ quân (máy, ba độ khó), hai người cùng máy hoặc đấu người online ([mục 5.10](#510-phòng-và-tìm-trận-shan-23122026)); thắng sứ quân có vàng (server trọng tài). Thẻ ở mục Giải đố của Chiến trường (23/11/2026). Luật ở [GDD](tam-quan-ky/gdd.md) | Hai phe, 3 bậc | Sau Sử Lộ |
| **Vây Thành Kỳ** | Cờ vây bảy nguyên tố: nguyên luật cờ vây của Shanverse, mỗi bên chọn một hệ, quân và nền đất đổi theo hệ. Đấu sứ quân (máy, ba độ khó), hai người cùng máy hoặc đấu người online ([mục 5.10](#510-phòng-và-tìm-trận-shan-23122026)); đấu sứ quân có thưởng chạy trên server, cùng mức vàng Tam Quân Kỳ. Thẻ ở mục Giải đố của Chiến trường (23/11/2026). Luật ở [GDD](vay-thanh-ky/gdd.md) | Hai phe, 3 bậc | Sau Tam Quân Kỳ |
| **Hành Thương Ký** | Buôn bán theo mùa tuần giữa 13 bến chợ trên bản đồ Bình Loạn (thêm Cửa Đại Ác): kho chung cho mọi người, giá đổi mỗi 2 giờ, 5 lộ phiếu mỗi ngày, gặp nạn đánh ghép ô rất dễ, giao thương giữa đường khi hai đoàn gặp nhau. Kim tiền riêng, hết mùa xếp hạng theo lãi, thưởng vàng và Đá Cường Hóa. Bắt buộc đăng nhập; tắt mặc định (`TRADE_ENABLED`). Thẻ ở mục Giải đố. Luật ở [GDD](hanh-thuong-ky/gdd.md) | Một người, mùa tuần | Sau Vây Thành Kỳ |
| **Điền Trang Ký** | Kiểu cờ tỷ phú trên đất mười hai sứ quân: bàn 40 ô, mua đất, nhà năm bậc (hệ chỉ đổi kiểu nhà), nộp tô hoặc mua lại, bán đất nửa giá cho triều đình, chơi tới khi còn một người. Đấu sứ quân có thưởng theo hạng, cùng máy, phòng mã 2–4 người. Thẻ ở mục Giải đố (27/11/2026). Luật ở [GDD](dien-trang-ky/gdd.md) | 2–4 người | Sau Hành Thương Ký |

<a id="2-chiến-dịch"></a>

## 2. Bình Loạn

- **Campaign V2** là cốt truyện duy nhất của Bình Loạn: 6 chương, 24 nhiệm vụ M01–M24, từ thuở nhỏ ở Hoa Lư tới Đại lễ đăng quang năm 968. Phạm vi, đồ thị mở khóa, thưởng và quy tắc nguồn sử ở `docs/02-game-modes/campaign/` (`design-freeze.md`, `mission-matrix.md`, `history-sources.md`). Code ở `src/core/campaign/` (`storyNodes.ts`, `encounters.ts`, `scenarios.ts`, `rewards.ts`), chơi ở `/game/campaign`.
- Người chơi đóng vai **Đinh Bộ Lĩnh**. **Tianwu** không xuất hiện như một nhân vật trong truyện; chỉ đóng vai AI điều khiển các nhân vật đối thủ.
- **Loại nhiệm vụ:** sự kiện, chuẩn bị và ngoại giao hoàn thành qua `completeCampaignEvent` (không phải trận, không tính lượt); trận, phòng thủ, công thành và trùm hoàn thành khi server chốt trận đạt mục tiêu.
- **Lương mang sang trận sau:** kẹp trong **20 đến 100**, bắt đầu 60, doanh trại đổi 3 vàng lấy 1 lương (mua ở màn chuẩn bị trận). Lương chốt theo phần chênh của chính trận đó (CAMP-08.03). Sự kiện và ngoại giao không trừ, không nạp lương.
- Thưởng: như trận thường (kinh nghiệm, vàng, đồ rơi), thêm vàng lần đầu hoàn thành nhiệm vụ và mốc chương; tướng lịch sử mở theo mốc chương. Bình Loạn không phát Đá Cường Hóa.
  - Vàng lần đầu cả 24 nhiệm vụ là 3 975 (50–300 mỗi nhiệm vụ, `storyNodes.ts`), cộng 6 × 250 vàng chương
    (`CAMPAIGN_CHAPTER_FIRST_CLEAR_GOLD`) và thành tựu "Chương I" và "Hoàn thành Bình Loạn" (500 mỗi cái). Tổng là
    6 475 vàng một lần.
  - Thưởng nhiệm vụ chỉ có trường `firstClearGold`: không có đá, không có trang bị cố định.
  - Mọi thưởng lần đầu ghi biên nhận `node:<M..>` / `chapter:<n>` do server chốt, nên đánh lại hay gửi lại chỉ nhận
    thưởng trận thường.
- **Sử liệu:** mỗi đoạn lời kể mang nhãn `recorded` / `reconstructed` / `disputed` / `fictional` và mã nguồn theo
  `docs/02-game-modes/campaign/history-sources.md`. Tình tiết game sáng tác ghi rõ là hư cấu. Hậu truyện 970 (Thái Bình) và 971
  chỉ là ghi chú nguồn, không có cảnh chơi.
- **Độ khó** (CAMP-09.02, `docs/02-game-modes/campaign/balance-report.md`): đo bằng
  `pnpm exec tsx scripts/campaign-balance.ts --runs 200`. Mô phỏng chốt đúng mục tiêu server (phòng thủ đủ lượt,
  ngưỡng máu trùm, công thành nhiều phase). Với đội tướng lịch sử ở cấp gợi ý, không đồ, AI Thường đánh thay:
  - M03/M04 khoảng 100%; M07 66%;
  - trùm Chương IV–V 54–74%;
  - M20 30% trong một lượt (khoảng 4.7 trận);
  - M21 18% (khoảng 5.5 trận), vì server giữ phase đã qua.
- Kiểm thử E2E M01 → M24 và hồi quy các chế độ: `docs/02-game-modes/campaign/regression-report.md`. Nghiệm thu phát hành:
  `docs/02-game-modes/campaign/final-acceptance.md`.

<a id="21-đánh-trùm-claude-đặt-20102026-chuyển-sang-campaign-v2-ở-camp-0804"></a>

### 2.1 Tái đấu sứ quân (tên cũ Đánh trùm; Claude đặt 20/10/2026, chuyển sang Campaign V2 ở CAMP-08.04)

- Chế độ lặp lại riêng, không phải nhiệm vụ Bình Loạn và không chặn kết thúc Bình Loạn. **Chỉ 6 sứ quân bị đánh dẹp trong cốt truyện là trùm** (nhóm `military` của sổ thế cục `factions.ts`; Shan chốt 25/10/2026, design-freeze bổ sung 1.1), mỗi trận là **tái đấu**. Mỗi người mở sau nhiệm vụ mốc (`unlockedContent` của nhiệm vụ): Kiều Công Hãn M15, Kiều Thuận M16, Lý Khuê M17, Nguyễn Thủ Tiệp M18, Nguyễn Siêu M20, Đỗ Cảnh Thạc M21. Server chỉ mở khi nhiệm vụ đó đã có trong `campaign.completed`.
- Trần Lãm (đồng minh), Phạm Bạch Hổ, Ngô Xương Xí, Ngô Nhật Khánh (quy phục), Nguyễn Khoan và Lữ Đường (tan rã/chưa chắc) không có trận Tái đấu sứ quân; mốc của họ (M08, M11–M14, M19) chỉ mở bán ở cửa hàng. Tất cả trùm đều đánh 3vs3.
- **3 bậc**, mở lần lượt: Bậc I mở khi qua mốc, bậc sau mở khi thắng bậc trước. Bậc lưu ở `campaign.raids[idSứQuân]`, giữ qua mọi lần đặt lại tiến độ Bình Loạn. Code ở `src/core/campaign/raids.ts`, giao diện là khu "Đánh trùm" dưới chiến dịch (`src/app/game/campaign/RaidPanel.tsx`); sứ quân chưa mở không lộ tên.
- Payload tạo trận: `{ raidBoss: <id sứ quân>, raid: 1|2|3 }`. Thiếu một trong hai, id lạ, id màn cũ hay trộn với chế độ khác đều bị từ chối.
- Đối thủ là sứ quân và tùy tướng của danh mục ở cấp gốc **+4 / +8 / +12** (tối đa 30), AI khó hơn mức gốc **1 / 2 / 3 nấc** (Dễ → Thường → Khó → Trùm → Ác mộng). Thủ lĩnh máu ×1,5 (cả 6 trùm đều đánh 3vs3).
- **Sân nhà:** bàn cờ nghiêng về loại ô hợp với nguyên tố sứ quân (`HOME_TERRAIN`) và sứ quân vào trận đầy lương (100). Người chơi vào trận với lương thường, không dùng và không đổi lương chiến dịch.
- **Thưởng lần đầu thắng mỗi bậc:** 300 / 600 / 1000 vàng và 1 món trang bị Tinh / Bảo / Thần phẩm theo nguyên tố sứ quân (vũ khí theo nghề sứ quân). Thắng lại chỉ nhận thưởng trận thường. Đánh trùm không đổi tiến độ, lương hay thế cục chiến dịch.
- Cấp gợi ý = cấp gợi ý gốc của sứ quân + 4 / 8 / 12.
- Mô phỏng: `pnpm sim -- --raid 1|2|3 [--boss <id> | all] [--team heroes|default] [--sweep 0..6]`. Đội "heroes" là 2 tướng lịch sử mở muộn nhất tính tới nhiệm vụ mốc của sứ quân. Số liệu 20/10/2026 (đo theo màn cũ, AI Thường đánh thay người chơi ở cấp gợi ý): thắng trung bình 46% Bậc I, 46% Bậc II, 39% Bậc III; chưa đo lại vì luật trận không đổi.

### 2.2 Bảng xếp hạng (Claude đặt 20/10/2026, chuyển sang Campaign V2 ở CAMP-08.04)

- Trang bảng xếp hạng có các bảng: **Trấn Ải**, **Quần Hùng**, **Tháp Thiên Mệnh**. Trấn Ải và Quần Hùng mặc định hiện **bảng mùa tuần này**, có nút chuyển sang **Mọi thời đại** (bảng cộng dồn cũ); xem [mục 6.3](#63-mùa-theo-tuần-của-trấn-ải-và-quần-hùng). Mỗi bảng hiện 50 người đứng đầu và hạng của người đang xem. Thử thách hằng ngày giữ bảng riêng, Trận Đồ xếp hạng nằm trong màn Trận Đồ.
- **Bình Loạn không có bảng xếp hạng** (Shan, 01/11/2026): Bình Loạn là chế độ không cần mạng theo tuyến lịch sử. Hai bảng **Chiến dịch** và **Từng trận** dưới đây đã bị gỡ khỏi giao diện; server và dữ liệu cũ (`campaign`, `mission:<M..>`) vẫn còn, chưa xóa.
- **Chiến dịch (đã gỡ khỏi giao diện):** hoàn thành nhiều nhiệm vụ V2 hơn đứng trên (sự kiện và ngoại giao cũng tính là hoàn thành); bằng số nhiệm vụ thì tổng số lượt ít nhất của các **nhiệm vụ có trận** ít hơn đứng trên. Sự kiện không có lượt nên không cộng gì; nhiệm vụ có trận đã xong mà chưa có số lượt tính 200 lượt.
- **Từng trận (đã gỡ khỏi giao diện)** (`mission:<M..>`): hoàn thành nhiệm vụ có trận đó với ít lượt nhất (đếm lượt của cả hai phe), lấy từ `campaign.bestBattleTurns`. Chỉ nhiệm vụ trận, phòng thủ, công thành, trùm có bảng; không tính đánh trùm.
- **Trấn Ải:** số đợt nhiều nhất đã vượt.
- Bằng điểm thì người đạt điểm đó trước đứng trên. Khách hiện là "Khách" kèm 4 ký tự cuối mã.
- Server ghi điểm vào bảng `leaderboard_scores` sau mỗi lần cộng thưởng trận online; người chơi có thành tích từ trước được ghi khi mở trang. Code ở `src/core/progress/leaderboard.ts` và `src/server/leaderboard.ts`.

## 3. Tháp

### 3.1 Song Tháp V1.0

Song Tháp gồm hai chế độ hiện hành: Tháp Thí Luyện và Tháp Thiên Mệnh (tên cũ trong tài liệu: Tháp Vận Mệnh).

- **Trial — Tháp Thí Luyện:** 100 tầng cố định; mỗi lần thử reset HP/lương; chọn ba active từ tướng đã sở hữu.
  Đinh Bộ Lĩnh bắt buộc ở slot thủ lĩnh, được đổi nghề/hệ miễn phí trước tầng và phải hợp luật. Tầng đã qua được
  đánh lại nhưng đá first-clear chỉ nhận một lần. Quét dùng tiến độ phía server, nhận 1/2/3/4 đá mỗi ngày theo
  mốc tầng 1–5/6–10/11–15/16–20, đổi ngày lúc 00:00 Việt Nam và không tích lượt bỏ lỡ.
- **Destiny — Tháp Thiên Mệnh:** **20 tầng** mỗi chu kỳ từ chu kỳ 16/11/2026 (trước đó 10 tầng), chia bốn nhóm
  khó 5 tầng (Dễ, Thường, Khó, Trùm); thắng tầng cuối là hoàn thành run. Số liệu ở
  [luật Song Tháp §11](dual-tower/00-02-rules.md#11-destiny-v2--20-tầng-shan-chốt-11112026), 15 Phúc ở
  [T04.06](dual-tower/04-06-destiny-boons.md). Chu kỳ 7 ngày từ thứ Hai 00:00 Việt Nam; luật được snapshot và không đổi trong
  chu kỳ. Run khóa roster từ toàn bộ tướng đã sở hữu, tối đa 8 tướng kèm ngoài Đinh Bộ Lĩnh (17/11/2026), giữ HP, energy và lương qua
  tầng; dự bị không tự hồi. Sau tầng chọn hồi phục, Phúc hoặc tài nguyên theo offer; không có đá trong reward
  giữa tầng. Đá tài khoản chỉ đến từ mốc và settlement cuối chu kỳ.
- Cả hai mode giữ battle 3vs3 và không cho đổi tướng trong combat. Không phát vàng, EXP hay trang bị riêng từ
  Trial; mọi số đá và receipt do server xác nhận trước khi UI hiển thị đã nhận.
- Đá Cường Hóa là số nguyên không âm ở tài khoản và **chưa có công dụng production**. Thiết kế cường hóa nằm ở
  [FUTURE TODO](../04-equipment/cuong-hoa-todo.md), không phải tính năng V1.0.

Hướng dẫn người chơi và bảng thưởng: [Song Tháp cho người chơi](dual-tower/player-help.md). Bằng chứng QA,
balance và release: [T06.04](dual-tower/06-04-final-acceptance.md).

<a id="4-sinh-tồn"></a>

## 4. Trấn Ải

- Cùng một bàn cờ trong suốt lượt chơi. Đối thủ kéo đến theo **đợt**, mạnh dần.
- **Đợt ≠ lượt.** Một đợt là một nhóm đối thủ kéo vào sân; đợt kết thúc khi toàn bộ đối thủ của đợt bị hạ gục. Mục tiêu tạm thời: 2–3 đối thủ mỗi đợt, khoảng 6–10 lượt mỗi bên (2–3 phút).
- **Báo trước** đợt kế tiếp, ví dụ "3 lượt nữa: 2 Tướng sĩ hệ Hỏa", để người chơi chuẩn bị phòng thủ.
- **Đội hình, đổi tướng, hồi phục, lương, hồi sinh, đổi nghề/hệ Đinh Bộ Lĩnh, thất bại và thứ tự xử lý giữa hai đợt:** nguồn chính là [Survival V1.1 — Rules & State Machine](survival/02-rules-state-machine.md). Tóm tắt (số không đổi):
  - Roster khóa lúc bắt đầu: Đinh Bộ Lĩnh (luôn active slot 0, thủ lĩnh) + 2 active + tối đa 2 reserve; trận luôn có đúng 3 active. Chỉ đổi tướng ở BREAK sau khi thắng.
  - Sau mỗi đợt thắng: active còn sống +20% max HP, reserve còn sống +10%; lương +25 (tối đa 100).
  - Hồi sinh: tự động sau 2 đợt hoặc trả 40 lương ở BREAK, 30% máu và 0 năng lượng; mỗi BREAK tối đa 1 người, tự động được ưu tiên.
  - Cả ba active gục thì lượt chơi kết thúc ngay, kể cả khi còn reserve.
- **Lưu tiến độ (17/11/2026):** lúc nghỉ giữa đợt có thể tạm nghỉ và quay lại sau, ở thiết bị nào cũng được; tiến độ giữ tới hết mùa tuần. Đang đánh dở một đợt mà bỏ quá 24 giờ thì lượt chơi kết thúc ở đợt cuối cùng đã hoàn thành, và điểm vẫn được ghi; chưa vượt đợt nào thì tính như đầu hàng. Mỗi người một lượt chơi mở. Chi tiết ở [Rules & State Machine](survival/02-rules-state-machine.md).
- Điểm = số đợt đã vượt qua. Vượt từ 3 đợt mới thưởng như thắng trận: [tiến trình và kinh tế](../01-gameplay/tien-trinh-kinh-te.md).
- **Bậc và thưởng bậc (Shan 18/11/2026, mốc Claude đề xuất, chờ duyệt):** bậc theo kỷ lục số đợt vượt trong một lượt chơi (`profile.survival.best`), cùng tên bậc, vàng và phẩm món với Quần Hùng (`SURVIVAL_TIERS`, `src/core/arena/arena.ts`). Lần đầu đạt mỗi bậc nhận vàng và một món hệ Đinh Bộ Lĩnh, mỗi bậc một lần (`profile.survivalTiers`), nhận rồi nút khóa; ở thẻ Công trạng màn Trấn Ải. API POST `/api/survival/tier` `{ tier }` (chỉ tài khoản đăng nhập), server đọc kỷ lục trong hồ sơ.

  | Bậc | Đồng | Bạc | Vàng | Bạch Kim | Kim Cương | Huyền Thoại |
  |---|---|---|---|---|---|---|
  | Kỷ lục từ (đợt) | 1 | 5 | 10 | 15 | 20 | 25 |
  | Thưởng | 50 vàng + Lục | 150 + Lam | 300 + Lam | 500 + Tím | 800 + Tím | 1 200 + Cam |

  Mốc theo [báo cáo cân bằng](survival/23-balance-report.md): đội không trang bị qua 10 đợt 60–100%, qua 15 đợt 10–60%, qua 20 đợt 0–10%; Huyền Thoại 25 đợt là mốc cho đội có trang bị và xoay dự bị tốt.

### 4.1 Bản đầu (Claude đặt 20/10/2026, chờ Shan duyệt; baseline trước V1.1)

Trang `/survival`, code ở `src/core/survival/`. Cả lượt chơi là **một trận** trên server (`Match.survival`), nghỉ giữa đợt làm ngay trong trận.

- **Đội:** ở baseline trước V1.1 là đội 3vs3 đã chọn ở trang Hồ sơ. V1.1 thay bằng roster snapshot 3 active + tối đa 2 reserve mô tả ở mục 4; người chơi luôn đi trước ở mỗi đợt.
- **Đối thủ mỗi đợt:**
  - Đợt 1–2 có 2 đối thủ, từ đợt 3 có 3. Đối thủ thay **toàn bộ** phe AI (không lấp chỗ từng người).
  - Cứ 5 đợt có một đợt trùm: một sứ quân dẫn 2 tùy tướng, sứ quân máu ×1,5.
  - Baseline ban đầu lấy đối thủ từ 14 nhân vật kèm. Implementation hiện tại sinh theo seed riêng từ pool 42 nhân vật kèm (5 khởi đầu + 37 cửa hàng); seed chỉ nằm trên server.
  - Cấp: bằng cấp nhân vật chính lúc bắt đầu, cứ 4 đợt thêm 1 cấp (tối đa 30).
  - Sức mạnh (nhân vào công): 0,45 ở đợt 1, mỗi đợt thêm 0,05. Máu nhân thêm 0,6 để mỗi đợt ngắn.
  - Độ khó AI: đợt 1–2 Dễ, 3–6 Thường, 7–12 Khó, 13–20 Trùm, từ 21 Ác mộng.
- **Đợt mới vào sân:** bàn cờ giữ nguyên. Phe người chơi giữ năng lượng và Nộ, xóa mọi hiệu ứng, tinh thần và đếm lượt bắt đầu lại.
- **Báo trước:** trong lúc đánh luôn hiện đợt kế tiếp (số đối thủ, cấp, tên và hệ). Chưa làm kiểu đếm ngược "3 lượt nữa".
- **Hồi sinh:**
  - "Sau 2 đợt" tính cả đợt bị gục: gục ở đợt 3 thì nghỉ đợt 4, vào lại đợt 5.
  - Mỗi lần nghỉ tối đa 1 người đứng dậy. Đã có người tự đứng dậy thì không trả lương được nữa.
  - Lương để trả tính sau khi đã cộng +25.
- **Dừng:**
  - Lúc nghỉ giữa đợt có nút dừng để ghi điểm.
  - Bỏ dở quá 24 giờ thì lượt chơi dừng ở đợt cuối đã vượt qua, không tính là thua. Từ 17/11/2026 luật này chỉ áp cho đợt đang đánh dở; lúc nghỉ thì giữ tới hết tuần (xem mục 4).
- **Thưởng khi kết thúc:**
  - 10 vàng mỗi đợt vượt qua.
  - Vàng và sách nhặt trên bàn cờ cả lượt chơi.
  - Món rơi theo độ khó của đợt cuối.
  - Vượt qua ít nhất 1 đợt thì tính là thắng (kinh nghiệm, món rơi).
- **Kỷ lục:** hồ sơ lưu `survival.best`.

Mô phỏng baseline lịch sử: `pnpm sim -- --survival --battles 50`. AI Thường đánh thay người chơi, đội khởi đầu, trả lương hồi sinh khi còn ít nhất 30 lương sau khi trả. Các số dưới đây được lưu từ bản cũ; xem [báo cáo simulation V1.1](survival/23-balance-report.md) để biết baseline mới có seed và giới hạn so sánh.

| Cấp | Trung bình | Trung vị | p90 | Qua đợt 10 | Qua đợt 15 | Lượt mỗi đợt (2 phe) |
|---|---|---|---|---|---|---|
| 5 | 11,1 | 11 | 15 | 62% | 12% | 19,3 |
| 10 | 11,3 | 12 | 15 | 66% | 12% | 19,2 |
| 20 | 10,7 | 11 | 14 | 62% | 2% | 19,7 |
| 30 | 12,4 | 12 | 17 | 86% | 18% | 20,0 |

Mỗi đợt khoảng 10 lượt mỗi bên, đúng mức trên của mục tiêu 6–10.

## 5. Chế độ bổ sung

- 🗓️ **Thử thách hằng ngày:** một seed chung cho mọi người chơi mỗi ngày, mỗi người chơi một lần, xếp hạng theo số lượt hoặc máu còn lại. Seed vẫn chỉ nằm trên server.
- 🧩 **Thế cờ:** bàn cờ dựng sẵn, ô rơi cố định, hạ gục đối thủ trong đúng K nước.
- ⚔️ **Quần Hùng** (tên cũ Đấu trường bóng ma): PvP không đồng bộ, đánh với đội hình của người chơi khác do AI điều khiển. Bản đầu ở mục 5.3.
- **Cơ chế giữ chân:** nhiệm vụ ngày/tuần, thành tựu, bộ sưu tập nhân vật.

<a id="51-thử-thách-hằng-ngày-claude-đặt-20102026-chờ-shan-duyệt"></a>

### 5.1 Nhật Lệnh (tên cũ Thử thách hằng ngày; Claude đặt 20/10/2026, chờ Shan duyệt)

Trang `/daily`, code ở `src/core/daily/` (đề và điểm), `src/server/daily.ts` (seed, lượt, bảng xếp hạng), bảng `daily_entries`.

- **Ngày:** đổi lúc 0 giờ giờ Việt Nam (UTC+7).
- **Seed:** HMAC của khóa bí mật server (`SESSION_SECRET`) với ngày, nên không đoán trước được đề ngày mai. Bàn cờ, ô rơi và AI dùng cùng seed: ai đi cùng nước thì gặp cùng ô rơi.
- **Đề như nhau với mọi người:**
  - Đội cho sẵn: Đinh Bộ Lĩnh với nguyên tố và nghề theo đề, cùng 2 nhân vật kèm.
  - Đối thủ: một sứ quân (danh mục 12 sứ quân `warlords.ts`) dẫn 2 tùy tướng, đánh trên sân nhà của sứ quân.
  - Mọi nhân vật cấp 10, không trang bị.
  - AI mức Khó, người chơi đi trước. Hồ sơ người chơi không ảnh hưởng gì tới đề.
- **Một lượt mỗi ngày:** server ghi chỗ trong `daily_entries` trước khi tạo trận (khóa chính ngày + người chơi). Tải lại trang vẫn tiếp tục được trận đang dở.
- **Điểm và xếp hạng:**
  - Thắng luôn đứng trên thua.
  - Cùng thắng thì ít lượt hơn đứng trên, rồi tới còn nhiều máu hơn.
  - Thua thì xếp theo sát thương đã gây.
  - Cùng điểm thì ai xong trước đứng trên.
  - Bảng hiện 20 người đầu, kèm hạng của mình. Khách hiện "Khách" kèm 4 ký tự cuối của id.
- **Thưởng:** 150 vàng khi thắng, 50 vàng khi thua. Không có kinh nghiệm hay món rơi, vì đội là đội của đề.
- Mô phỏng 60 đề: AI Thường thắng AI Khó 65%, trung bình 39 lượt (hai phe).
- **Nhiệm vụ ngày ngay trong Nhật Lệnh (17/11/2026):** thẻ Chơi có khung Nhiệm vụ ngày ở cột phải (Bảng hôm nay và thưởng hạng ngày nằm ở thẻ Công trạng cạnh Chơi và Hướng dẫn, 18/11/2026) (tiến độ, nút nhận vàng, số chờ nhận) và lối sang màn Nhiệm vụ cho nhiệm vụ tuần, thành tựu. Điểm danh cũng chuyển sang đây (Shan 17/11/2026). Từ 13/12/2026 thẻ Chơi ba cột vừa khung: Đề hôm nay (ba tướng ta, ba tướng địch, nút Đánh) | lịch điểm danh cả tháng (ô đã điểm danh có dấu tích, dải mốc 7/14/21/28 ngày) | Nhiệm vụ ngày; luật đề và cách xếp hạng chỉ ở Hướng dẫn. Công trạng hai cột chạm đáy: bậc và thưởng hạng | Bảng hôm nay. Màn Nhiệm vụ chỉ còn thẻ dẫn sang Nhật Lệnh (đã điểm danh chưa, số nhiệm vụ chờ nhận, nút Sang Nhật Lệnh). Khách chưa đăng nhập vẫn được cộng tiến độ nhưng phải ghi danh mới mở được Nhật Lệnh để nhận. Danh sách và luật ở mục 5.2; code `src/app/game/quests/DailyQuestsPanel.tsx`, `quests/CheckInPanel.tsx`, dòng nhiệm vụ dùng chung `quests/QuestItem.tsx`.

### 5.2 Nhiệm vụ, thành tựu, điểm danh (Claude đặt 20/10/2026, chờ Shan duyệt)

Trang `/quests`, code ở `src/core/progress/quests.ts` và `achievements.ts`, lưu trong hồ sơ (`quests`). Điểm danh và nhiệm vụ ngày hiển thị và nhận ở màn Nhật Lệnh (mục 5.1); trang `/quests` chỉ còn thẻ dẫn sang.

- **Thời điểm đổi:** ngày đổi lúc 0 giờ giờ Việt Nam, tuần bắt đầu thứ Hai.
- **Cách đếm:** server cộng tiến độ khi trận online kết thúc (cùng lúc cộng thưởng). Trận ở /demo không tính.
- **Nhận thưởng:** người chơi bấm Nhận; server kiểm tra lại rồi mới cộng vàng.

| Nhiệm vụ ngày | Mục tiêu | Vàng |
|---|---|---|
| Đánh trận | 3 | 60 |
| Thắng trận | 2 | 80 |
| Nhặt ô vàng trên bàn cờ | 30 | 60 |
| Nhận Nhật Lệnh | 1 | 50 |
| Đánh xong một ván Tam Quân Kỳ hoặc Vây Thành Kỳ (23/11/2026) | 1 | 40 |

- **Nhiệm vụ đánh cờ:** chỉ tính ván do server làm trọng tài (đấu sứ quân có thưởng, đấu người online), mỗi bên đi ít nhất 5 nước (`BOARD_GAME_MIN_MOVES`, đầu hàng ngay không tính). Ván cờ không cộng vào "Đánh trận", "Thắng trận" hay thành tựu. Không nằm trong điều kiện "nhận đủ nhiệm vụ ngày" để được phiếu Tầm Tướng Ký. Code `src/server/boardQuests.ts`. Mức vàng do Claude đặt, chờ Shan duyệt.

| Nhiệm vụ tuần | Mục tiêu | Vàng |
|---|---|---|
| Thắng trận | 15 | 400 |
| Thắng trận Bình Loạn hoặc Tái đấu sứ quân (chỉ trận thắng của nhiệm vụ có trận, kể cả qua một phase công thành; hoàn thành sự kiện/ngoại giao không tính) | 5 | 300 |
| Qua tầng tháp | 10 | 300 |
| Trấn Ải vượt đợt | 20 | 300 |
| Nhận Nhật Lệnh (số hôm) | 5 | 300 |

- **Thắng trận Trấn Ải:** tính là thắng khi vượt qua ít nhất 1 đợt.
- **Thành tựu (nhận một lần):**
  - Thắng trận: 1 trận (50 vàng), 50 trận (300), 200 trận (1000).
  - Qua hết chương 1 Bình Loạn: 500 (đếm 4 nhiệm vụ của Chương I V2, CAMP-08.04).
  - Tháp tầng 10 / 25: 300 / 800.
  - Trấn Ải 10 / 20 đợt: 300 / 800.
  - Nhật Lệnh 7 hôm: 300.
  - Điểm danh 7 ngày liền: 300.
  - Đinh Bộ Lĩnh cấp 10 / 30: 200 / 1000.
- **Điểm danh:**
  - Lịch theo tháng (Shan chốt 13/12/2026, thay chuỗi 7 ngày): mỗi ngày một lần, ô ngày đó trên lịch được tích.
  - Mỗi ngày 80 vàng. Đủ 7 / 14 / 21 / 28 ngày trong tháng thêm 200 / 300 / 400 / 600 vàng (và 1 phiếu Tầm Tướng Ký mỗi mốc).
  - Bỏ ngày không mất gì; sang tháng mới đếm lại từ 0. Số ngày liền vẫn đếm cho thành tựu "Điểm danh đủ 7 ngày liền".
  - Code `CHECKIN_DAY_GOLD`, `CHECKIN_MILESTONES` trong `src/core/progress/quests.ts`.

<a id="53-đấu-trường-bóng-ma-claude-đặt-20102026-chờ-shan-duyệt"></a>

### 5.3 Quần Hùng (tên cũ Đấu trường bóng ma; Claude đặt 20/10/2026, chờ Shan duyệt)

Trang `/arena`, code ở `src/core/arena/` (đội phòng thủ, bóng ma máy tạo, điểm), `src/server/arena.ts` (kho, bày đối thủ), bảng `arena_players`.

- **Đội phòng thủ:** bản chụp đội 3vs3 đang chọn ở hồ sơ (chỉ số, kỹ năng, trang bị lúc chụp). Tự chụp khi mở Quần Hùng lần đầu; nâng cấp hay đổi đội xong thì bấm "Cập nhật theo đội hiện tại". Nhân vật chính của đội phòng thủ mang tên chủ đội.
- **Đánh:** mỗi lần bày 3 đối thủ từ 24 người chơi thật có điểm gần mình nhất, chỉ lấy người có lực chiến (đã kẹp trang bị) trong khoảng ±25% lực chiến đội mình, chọn ngẫu nhiên (18/11/2026). Không ai trong khoảng thì lấy một người gần nhất; còn thiếu thì thêm đội máy (cùng cấp, không trang bị, 1000 điểm). Từ 27/11/2026 (Shan chốt) đội máy là **đội do một sứ quân dẫn**, thêm hai nhân vật máy khác (sứ quân, tướng lịch sử, Minh Nguyệt, Vũ Phong), tên đội là tên người dẫn, thẻ ghi "máy" kèm tính cách và nét riêng của người dẫn; trận Phá Doanh cho mọi nhân vật phòng thủ chơi theo [tính cách](../01-gameplay/ai.md#tính-cách-máy) riêng (`characterBotDefense`; đội "bóng ma luyện tập" kiểu cũ chỉ còn cho các thẻ đã bày trước đó). Thẻ đối thủ ghi so lực chiến: Mạnh hơn nhiều / Mạnh hơn / Ngang sức / Yếu hơn / Yếu hơn nhiều. Bấm "Đổi đối thủ" thì bày lại, miễn phí. Người đánh dùng đội 3vs3 đang chọn; đội phòng thủ do AI mức Khó điều khiển. Ai đi trước bốc ngẫu nhiên.
- **Đột phá (24/12/2026):** chỉ số của [đột phá](../01-gameplay/tien-trinh-kinh-te.md#12-đột-phá-sau-cấp-30-24122026) không tính ở Phá Doanh.
- **Trần trang bị (Shan 18/11/2026):** trong Quần Hùng, phần trang bị cộng thêm không quá 30% công và máu gốc theo cấp, thủ không quá 100% (`ARENA_GEAR_CAP`), áp cho cả người đánh lẫn đội phòng thủ; bản chụp đội phòng thủ cũ cũng bị kẹp khi vào trận. Lý do: đồ Thần phẩm cộng phẳng nên đội cấp 5 mặc đủ đồ thắng đội cấp 30 không đồ khoảng 90% (mô phỏng 60 trận AI Thường đánh AI Khó); có trần thì còn khoảng 13%, còn cùng cấp thì đồ tốt vẫn hơn rõ (cấp 20 đồ Lục phẩm đánh đồ Thần phẩm khoảng 50%).
- **Lượt:** không giới hạn (Shan chốt 23/12/2026), trận nào cũng tính điểm hạng, kinh nghiệm và món rơi. Vàng (vàng trận thường và 50 vàng khi thắng) chỉ có ở 10 trận đầu mỗi ngày (`ARENA_GOLD_FIGHTS_PER_DAY`), đổi lúc 0 giờ giờ Việt Nam; máy chủ ghi `noGold` vào trận lúc tạo. Đánh xong thì đối thủ đã bày bị xóa, mở lại trang có đối thủ mới.
- **Điểm (kiểu Elo):** bắt đầu 1000. Người đánh đổi 32 × (kết quả − kỳ vọng), người phòng thủ đổi ngược dấu một nửa (16 ×). Ngang điểm thì thắng +16, thua −16, người phòng thủ −8/+8. Điểm không xuống dưới 0. Bóng ma máy tạo luôn 1000 điểm, nên càng lên cao đánh bóng ma càng ít điểm.
- **Thưởng:** thưởng trận thường (kinh nghiệm, vàng nhặt, món rơi theo độ khó Khó) và thêm 50 vàng khi thắng, trong số trận có vàng của ngày.
- **Bảng xếp hạng:** bảng Quần Hùng ở Công Trạng (`/leaderboard`), theo điểm; lên bảng khi có đội phòng thủ. Ở màn Quần Hùng (Shan 21/11/2026), hai cách đấu là hai thẻ ngang hàng Công trạng và Hướng dẫn, không còn thẻ Chơi: **Phá Doanh** (tên cũ Đấu bóng ma, đánh đội phòng thủ do máy điều khiển) và **Thư Hùng** (tên cũ Đấu người, đấu trực tiếp, chỉ hiện khi cờ bật). Tên hiển thị đặt một chỗ ở `ARENA_MODE_NAME` (`src/core/arena/arena.ts`). Thẻ Công trạng gồm ba ô kết quả (đánh, bị đánh, thắng được; chuyển từ thẻ Phá Doanh sang, Shan 24/12/2026), thưởng hạng và bảng mùa của Phá Doanh, kèm Thư Hùng khi cờ bật.
- **Mùa và thưởng:** có mùa theo tuần và thưởng vàng theo hạng, xem [mục 6.3](#63-mùa-theo-tuần-của-trấn-ải-và-quần-hùng).
- **Bậc hạng và thưởng bậc (Shan 18/11/2026, số liệu Claude đề xuất, chờ duyệt):** bậc theo điểm hạng hiện tại (`ARENA_TIERS`, `src/core/arena/arena.ts`). Lần đầu đạt mỗi bậc nhận vàng **một lần trọn đời** ở thẻ Công trạng (POST `/api/arena` `{ action: "claimTier", tier }`, server đọc điểm hạng trong kho đấu trường, ghi id bậc vào `profile.arenaTiers` cùng lần cộng vàng). Không reset theo mùa vì điểm hạng không reset; tụt bậc không mất thưởng đã nhận; bậc thấp hơn bậc đang đứng vẫn nhận được.

  | Bậc | Đồng | Bạc | Vàng | Bạch Kim | Kim Cương | Huyền Thoại |
  |---|---|---|---|---|---|---|
  | Điểm hạng từ | 0 | 1 050 | 1 150 | 1 300 | 1 500 | 1 750 |
  | Vàng lần đầu | 50 | 150 | 300 | 500 | 800 | 1 200 |
  | Trang bị lần đầu (Shan 18/11/2026) | Lục | Lam | Lam | Tím | Tím | Cam |

  Tổng 3 000 vàng, khoảng 5 tuần hạng nhất mùa (600 vàng). Món trang bị mang hệ của Đinh Bộ Lĩnh lúc nhận, ô và bộ ngẫu nhiên theo hạt giống người chơi và bậc (ghi lại sau xung đột vẫn ra đúng món), vũ khí theo nghề Đinh Bộ Lĩnh; túi đầy thì bán ngay như món rơi sau trận (`arenaTierGear`, `claimArenaTier`). Món Cam chỉ rơi 2–13% ở trận Khó trở lên, nên bậc Huyền Thoại là mốc đáng giá. **Một lần duy nhất (Shan 18/11/2026):** đạt mốc thì bấm Nhận thưởng để nhận cả vàng và món trong một lần; nhận rồi nút khóa ("Đã nhận"), bậc chưa đạt thì nút khóa ghi số điểm còn thiếu. Không có nhận bù: bậc đã nhận vàng trước khi có thưởng trang bị không nhận thêm món. Ngang điểm thắng +16 nên Đồng lên Bạc khoảng 4 trận thắng.
- **Chưa làm:** nhật ký bị đánh (chỉ có số trận giữ được và bị mất), chặn đánh lại cùng một người.
- **Hướng sắp tới:** chế độ online hai người chơi đấu trực tiếp, xem [mục 6.2](#62-quần-hùng-online-hai-người-chơi-phát-triển-sau). Quần Hùng bất đồng bộ hiện tại giữ nguyên.

### 5.4 Viễn Chinh (Shan chọn cơ chế 04/11/2026)

Hai đạo quân (Đinh Bộ Lĩnh + 2 tướng, và 3 tướng) hành quân trên một trong sáu sa bàn (Ải Bắc, Thượng Du, Cửa Biển, Ngã Ba Sông, Kinh Thành, Quần Đảo) tới thành đích, dưới sương mù (chỉ thấy ô đi được; chòi canh nhìn xa) và có đường vượt nước mất 2 ngày. Mỗi ngày một việc: một đạo tiến sang ô kề (gặp địch thì đánh) và đạo kia nghỉ hồi 15% máu, hoặc cả hai đóng quân. Giặc mạnh thêm 5% mỗi ngày; đạo kia đứng kề ô bị đánh thì giáp công (máu địch ×0,75). Thua trận chỉ rút về và gục cả đạo; hết ngày mà chưa chiếm thành là thua. Mỗi ngày 3 lượt xuất quân; chơi offline, không bảng xếp hạng, khách chơi được. Nguồn chính: [GDD Viễn Chinh](expedition/01-vien-chinh-gdd.md).

## 5.9 Thưởng theo bậc của các chế độ xếp hạng (Shan 18/11/2026)

Mỗi chế độ **có xếp hạng** có một dải sáu bậc Đồng, Bạc, Vàng, Bạch Kim, Kim Cương, Huyền Thoại. Lần đầu đạt mốc một bậc thì bấm Nhận thưởng để nhận vàng và một món trang bị (hệ Đinh Bộ Lĩnh, ô và bộ ngẫu nhiên theo hạt giống người chơi và bậc; túi đầy thì bán ngay), **mỗi bậc một lần**, nhận rồi nút khóa. Thước đo đều do server ghi vào hồ sơ, không nhận số từ client. Chỉ chế độ tính hạng (Shan: không làm cho Bình Loạn, hai tháp không xếp hạng, Viễn Chinh, các chế độ giải đố).

| Bậc | Đồng | Bạc | Vàng | Bạch Kim | Kim Cương | Huyền Thoại |
|---|---|---|---|---|---|---|
| Thưởng | 50 vàng + Lục | 150 + Lam | 300 + Lam | 500 + Tím | 800 + Tím | 1 200 + Cam |

| Chế độ | Thước đo | Mốc (Đồng → Huyền Thoại) | Code |
|---|---|---|---|
| Quần Hùng Phá Doanh | điểm hạng | 0 · 1 050 · 1 150 · 1 300 · 1 500 · 1 750 | `ARENA_TIERS`, mục 5.3 |
| Quần Hùng Thư Hùng (Đấu người) | điểm hạng cao hơn của 1vs1, 3vs3 | như Quần Hùng | `claimPvpTier`, [PvP](future/quan-hung-pvp-truc-tiep.md) |
| Trấn Ải | kỷ lục số đợt | 1 · 5 · 10 · 15 · 20 · 25 | `SURVIVAL_TIERS`, mục 4 |
| Trận Đồ | số ván xếp hạng đã thắng | 1 · 5 · 15 · 30 · 60 · 100 | `FORMATION_TIERS`, [GDD mục 12](tran-do/gdd.md#12-xếp-hạng-và-thưởng-đã-code-mặc-định-tắt) |
| Nhật Lệnh | số ngày đã đánh (`quests.totals.daily`) | 1 · 7 · 20 · 50 · 100 · 200 | `MODE_TIERS.daily` |
| Tháp Thiên Mệnh | tầng cao nhất từng vượt mọi chu kỳ (`cycleBest`, `history`) | 1 · 4 · 8 · 12 · 16 · 20 | `MODE_TIERS.destiny` |
| Tầm Tướng Ký | số tướng đã khám phá (76, kể cả khởi đầu) | 10 · 20 · 35 · 50 · 65 · 76 | `MODE_TIERS.tamTuongKy` |

Ba chế độ cuối dùng khung chung: `MODE_TIERS`, `claimModeTier` (`src/core/arena/arena.ts`), lưu `profile.modeTiers[mode]`, API POST `/api/tiers` `{ mode, tier }` (chỉ tài khoản đăng nhập), giao diện `ModeTierPanel.tsx` ở thẻ Công trạng (Nhật Lệnh), Công trạng tuần (Thiên Mệnh), Ban thưởng (Tầm Tướng Ký). Mốc là đề xuất của Claude, chờ Shan duyệt. Một người đạt hết mọi dải nhận tối đa 7 × 3 000 vàng và 7 món Cam.

**Thẻ Ban thưởng của Công Trạng** (`/game/leaderboard?tab=rewards`; Shan chọn "Gộp, một màn hai thẻ" 23/12/2026, thay trang riêng `/game/tier-rewards`, đường dẫn cũ tự chuyển sang): gom cả bảy dải vào một thẻ; chỉ tài khoản đăng nhập. Mỗi dải hiện thước đo hiện tại, số bậc chờ nhận và nút vào chế độ; dải của chế độ đang tắt theo cờ (Đấu người, Trận Đồ xếp hạng, Tháp Thiên Mệnh, Tầm Tướng Ký) không hiện. Quần Hùng: phải vào chế độ một lần trước (có bản ghi đấu trường) mới nhận được, kể cả bậc Đồng; trước đó dải hiện khóa (`locked`) với lời nhắc vào chế độ (Shan 18/11/2026). GET `/api/tiers` trả `{ ladders }`; POST `/api/tiers` `{ mode, tier }` nhận mọi dải (`arena`, `pvp`, `survival`, `formation`, `daily`, `destiny`, `tamTuongKy`) bằng đúng hàm nhận của chế độ đó, nên nhận ở đây hay trong chế độ đều là một lần. Code: `src/server/tierHub.ts`, `src/app/game/leaderboard/TiersPanel.tsx`.

## 5.10 Phòng và Tìm trận (Shan 23/12/2026)

Luật chung cho Tam Quân Kỳ, Vây Thành Kỳ, Điền Trang Ký (Thương hội) và phòng 3vs3 của Quần Hùng. Mã: `src/core/rooms.ts`, giao diện `src/app/game/rooms/`, cột `access` (migration 0022).

| Cách vào | Ai vào được | Không có ai thì |
|---|---|---|
| Phòng công khai | Ai cũng thấy trong danh sách phòng đang chờ; Tìm trận cũng ghép vào | Chờ tới khi hủy hoặc hết 30 phút, không tự thêm máy |
| Phòng khóa | Chỉ người có mã 6 ký tự, không hiện trong danh sách | Như phòng công khai |
| Tìm trận | Người cũng đang tìm, hoặc phòng công khai cùng luật | Quá 60 giây (`QUICK_BOT_AFTER_MS`) thì sứ quân máy vào đấu thay |

- Phòng 3vs3 không có Tìm trận vì Quần Hùng đã có hàng chờ riêng (mục 5.3).
- Người đi trước, quân và thứ tự ghế luôn bốc ngẫu nhiên khi đủ người, không ưu tiên người mở phòng.
- Thắng người ở ván do Tìm trận mở (Tam Quân Kỳ, Vây Thành Kỳ): 40 vàng, chung hạn 3 ván mỗi ngày với Đoạt bảo, mỗi bên đi ít nhất 5 nước. Sứ quân vào thay thì tính như Đoạt bảo độ khó Thường. Phòng tự mở là giao hữu, để hai tài khoản không dàn xếp lấy vàng.
- Chủ phòng vắng quá 90 giây (`ROOM_LIVE_MS`) thì phòng thôi hiện trong danh sách.

## 6. Thưởng vàng theo hạng cuối kỳ (Claude đặt 01/11/2026, chờ Shan duyệt)

Shan (01/11/2026): trước mắt thưởng xếp hạng của **mọi chế độ chỉ là vàng**; các loại thưởng khác (danh hiệu, trang bị, mở tướng) bàn sau khi các chế độ ổn định. Mỗi người nhận đúng một bậc theo hạng cuối kỳ; **bảng ít người vẫn có thưởng** (một mình một bảng là hạng nhất). Nhận sau khi kỳ khép lại, đúng một lần mỗi kỳ, và **chỉ tài khoản đã đăng nhập** nhận được (khách xem bảng, không nhận).

| Chế độ | Kỳ | Hạng nhất | Top 3 | Top 10 | Nửa trên | Có tên trên bảng | Cơ chế |
|---|---|---|---|---|---|---|---|
| **Trận Đồ** Thường / Khó / Đại trận | ngày / ngày / tuần | 150 / 300 / 1 000 | 100 / 200 / 600 | 60 / 120 / 350 | 30 / 60 / 150 | 20 / 40 / 80 (thắng ván) | Sổ riêng trong `formation_entries`, chi tiết ở [GDD Binh Pháp mục 12](tran-do/gdd.md#12-xếp-hạng-và-thưởng-đã-code-mặc-định-tắt); tắt mặc định |
| **Nhật Lệnh** | ngày | 100 | 70 | 50 | 30 | 10 | Sổ chung `rank_reward_claims`; cộng thêm 150/50 vàng cố định mỗi ván |
| **Tháp Thiên Mệnh** | chu kỳ 7 ngày | 800 | 500 | 300 | 150 | 60 | Sổ chung `rank_reward_claims`; cộng thêm đá cuối chu kỳ; chỉ khi cờ `DESTINY_ENABLED` bật |
| **Trấn Ải** | mùa tuần | 500 | 300 | 180 | 80 | 30 | Sổ chung `rank_reward_claims`, điểm mùa ở `season_scores` ([mục 6.3](#63-mùa-theo-tuần-của-trấn-ải-và-quần-hùng)) |
| **Quần Hùng** | mùa tuần | 600 | 400 | 240 | 100 | 40 | Như Trấn Ải |
| **Quần Hùng · Đấu người** (PvP) | mùa tuần | 600 | 400 | 240 | 100 | 40 | Như Quần Hùng; điểm mùa = tổng điểm hạng Đấu người nhận được trong tuần (chỉ người có tổng dương lên bảng); chỉ khi bật cờ `PVP_ENABLED`. Đề xuất, chờ Shan duyệt ([PvP](future/quan-hung-pvp-truc-tiep.md)) |
| **Tầm Tướng Ký** Hạng tuần | tuần | 500 | 300 | 180 | 80 | 30 | Sổ chung `rank_reward_claims`, điểm tuần ở `season_scores` chế độ `tamTuongKy`; chỉ khi cờ `TAM_TUONG_KY_ENABLED` bật ([LT-06](tam-tuong-ky/hang-tuan.md)) |

**Trạng thái duyệt:** Shan đã duyệt toàn bộ bảng vàng ở trên (Trận Đồ, Nhật Lệnh, Tháp Thiên Mệnh, Trấn Ải, Quần Hùng) ngày 01/11/2026. Muốn đổi số phải qua quyết định mới.

**Bó nguyên tố Tầm Tướng Ký (04/11/2026):** thưởng hạng chế độ theo tuần (Trận Đồ Đại trận, Tháp Thiên Mệnh, Trấn Ải, Quần Hùng, Tầm Tướng Ký) kèm bó 5 / 4 / 3 / 2 / 1 theo bậc cho người đã vào Tầm Tướng Ký, chỉ khi cờ `TAM_TUONG_KY_ENABLED` bật. Số vàng ở bảng trên không đổi. Xem [LT-06](tam-tuong-ky/hang-tuan.md#2-bó-trong-thưởng-hạng-các-chế-độ).

Bậc: hạng 1; hạng 2–3; hạng 4–10; từ hạng 11 tới hết nửa trên (làm tròn lên); còn lại. Code: `src/core/progress/rankRewards.ts` (bậc và bảng vàng), `src/server/rankRewards.ts` (nguồn theo chế độ, sổ nhận, nhận thưởng), `/api/rank-rewards` (danh sách chờ nhận) và `/api/rank-rewards/claim`. Chỉ nhận được các kỳ đã khép trong 7 kỳ gần nhất.

**Không có thưởng theo hạng:** **Bình Loạn**, **Từng trận** và **Viễn Chinh** không có bảng xếp hạng (offline theo tuyến lịch sử). Mọi chế độ vẫn thưởng vàng khi chơi như cũ.

### 6.1 Ai chơi được chế độ nào (Shan, 01/11/2026)

Khách chơi thường thoải mái; chế độ **online có bảng xếp hạng và thưởng** chỉ cho **tài khoản đã đăng nhập**, server từ chối khách bằng `401 loginRequired` (không chỉ giao diện).

| Khách chơi được | Chỉ tài khoản đăng nhập |
|---|---|
| Luyện tập / Chơi thử, Giao Tranh (trận thường), Bình Loạn, Tái đấu sứ quân, Tháp Thí Luyện, **Trận Đồ chơi thường**, **Viễn Chinh** (offline, không bảng xếp hạng; Shan 04/11/2026) | **Nhật Lệnh**, **Trấn Ải** (Sinh tồn), **Quần Hùng** (Đấu trường), **Tháp Thiên Mệnh**, **Trận Đồ xếp hạng**, trang **Bảng xếp hạng**, **Tầm Tướng Ký** (cả chế độ Thường, vì mỗi lượt tốn phiếu; Shan 03/11/2026) |

**Khách cũng không xem** bảng xếp hạng, đề Nhật Lệnh, màn Thiên Mệnh và màn Quần Hùng/Trấn Ải: các API `GET` tương ứng trả `401`, Trận Đồ xếp hạng chỉ báo "cần đăng nhập" không kèm bảng, và giao diện hiện màn nhắc đăng nhập ở cả trang Xếp hạng (Shan, 01/11/2026). Trận xếp hạng đang dở của một khách cũ (đăng xuất giữa chừng) không xem và không đi tiếp được (`getBattle` và `actBattle` trả `loginRequired`); riêng "dừng run" Thiên Mệnh vẫn cho phép để kết thúc run có sẵn. Code: `Deps.isSignedIn` ở `src/server/battles.ts`, helper `isSignedInAccount` và `loginRequiredResponse` ở `src/server/http.ts`, màn nhắc `src/app/game/LoginGate.tsx`. Tháp Thí Luyện không có bảng xếp hạng nên vẫn mở cho khách.

### 6.2 Quần Hùng online hai người chơi (phát triển sau)

Quần Hùng hiện là tìm đối thủ offline (mục 5.3). Shan muốn thêm chế độ **online người với người, 1vs1 (Đinh Bộ Lĩnh) và 3vs3 (mỗi người một tướng)**; xem [thiết kế DRAFT](future/quan-hung-pvp-truc-tiep.md). Chưa có code.

### 6.3 Mùa theo tuần của Trấn Ải và Quần Hùng

Shan (01/11/2026): Trấn Ải và Quần Hùng có **mùa theo tuần**, đổi vào thứ Hai 0 giờ giờ Việt Nam (cùng khóa với Đại trận và chu kỳ Thiên Mệnh). Điểm mùa bắt đầu lại từ 0 mỗi tuần; hạng cuối mùa nhận vàng ([mục 6](#6-thưởng-vàng-theo-hạng-cuối-kỳ-claude-đặt-01112026-chờ-shan-duyệt)). Bảng mọi thời đại cũ vẫn còn để xem.

- **Trấn Ải:** điểm mùa = số đợt cao nhất đã vượt trong **một lượt chơi** của tuần (lượt kém hơn không hạ điểm).
- **Quần Hùng:** điểm mùa = tổng điểm Quần Hùng nhận được từ các trận **mình đi đánh** trong tuần (thắng cộng, thua trừ); không tính phòng thủ, để người chỉ treo đội phòng thủ không leo hạng. Chỉ người có tổng **dương** mới có tên trên bảng. **Điểm Elo gốc không bị reset**; mùa chỉ đo mức tiến bộ trong tuần. *Shan chốt cách tính này ngày 01/11/2026. Phương án đã cân nhắc và không chọn: xếp theo Elo cuối tuần có reset mềm (cần chụp bảng cuối mùa).*
- Ghi điểm mùa lúc trận kết thúc, cùng lúc cộng thưởng; lỗi ghi mùa chỉ ghi log, không làm hỏng thưởng cuối trận. Code: `src/server/seasons.ts`, `src/server/db/seasons.ts`, bảng `season_scores` (migration 0011), API `GET /api/leaderboard?board=survival|arena&season=current|<thứ Hai>`.
- Số người có tên trên bảng (điểm dương) là số người để tính nửa trên. Không đòi số người tối thiểu, như các chế độ khác.

