# Reed Banner — Game Mode UI/UX Design System v1

> Trạng thái: **APPROVED** — đặc tả giao diện các chế độ; phần đã làm theo dõi ở lộ trình UI.

> 27/10/2026 · **DESIGN SPEC / NOT IMPLEMENTED** · Áp dụng Home và các chế độ ngoài Campaign; Campaign là visual baseline, **không sửa**.
>
> Nguồn kiểm tra: `src/app/game/MenuScene.tsx`, `GameShell.tsx`, `trial/TrialView.tsx`, `destiny/DestinyScreen.tsx`, `survival/SurvivalScreen.tsx`, `daily/DailyScreen.tsx`, `arena/ArenaScreen.tsx`, `docs/02-game-modes/README.md`, `docs/02-game-modes/future/01-mode-portfolio.md`, `docs/02-game-modes/future/06-towers-survival-future.md`; ảnh chụp UI do chủ dự án cung cấp 27/10. Cơ chế thực tế luôn ưu tiên code/server contract hơn hình mockup.

## 1. Product decisions và ranh giới

- Không tự thiết kế lại Global Game Header; dùng `GameShell` và hệ scene/navigation sẵn có. Không lặp header trong màn. Từ 04/11/2026 (Shan duyệt) header có ba cột: trái là nút nhà **Chiến trường** (về màn chính); giữa là bảng tên màn, hai bên có mây; phải là vàng hiện có và avatar + tên (dưới 1280px, tức điện thoại và máy tính bảng, vàng chuyển vào đầu menu tài khoản; Shan 21/11 và 23/12/2026). Doanh Trại, Tài khoản, Cài đặt âm thanh và đăng nhập/đăng xuất nằm trong menu tài khoản. Tranh banner trải hết chiều dài thanh. Code ở `src/app/game/header/`.
- Giữ hình ảnh **gỗ tối / đồng cổ / giấy dó / vàng kim / đỏ son**, hoa văn Đông Sơn Việt Nam; không đưa mỹ thuật Á Đông chung chung (cung điện Trung Hoa, torii, giáp samurai) vào key art.
- Campaign hiện có Sử Ký, atlas ba cột và chi tiết nhiệm vụ: **reference về độ hoàn thiện và chất liệu**, không áp 3 cột máy móc lên mọi mode.
- `TRIAL`, `DESTINY` chỉ hiện click được khi server feature flag cho phép; không giả tạo trạng thái tiến độ hoặc phần thưởng ở client.
- Trial **100 tầng live** từ 14/11/2026 (10 chặng, lưới tầng theo chặng); Destiny **10 tầng/chu kỳ 7 ngày live** (20 tầng là đề xuất, không ghi là đã có).
- Survival hiển thị là **Trấn Ải** (đổi tên 27/10/2026, trước đây là Sinh tồn); concept hình doanh trại/cổng thành không hàm ý HP thành.
- Daily: một đề cố định/ngày, một lượt/người, đội cho sẵn, không trang bị. Arena: PvP **bất đồng bộ** chống đội phòng thủ snapshot do AI điều khiển, không matchmaking real-time.
- Tái đấu sứ quân (tên cũ Đánh trùm) là phần của Campaign, không thiết kế lại. Normal/Practice thuộc luồng trận chiến chung; chỉ cân chỉnh entry/navigation, không đổi luật.
- Liệt Truyện là **concept docs-only**, không thêm nút khả dụng khi chưa có route/engine. Từ 06/11/2026 Chiến trường hiện đủ 10 chế độ trong một lưới thẻ (Bình Loạn là thẻ nổi bật chiếm cả hàng; Trận Đồ và Khai Lộ ghi "Chơi thử offline"; Tầm Tướng Ký và Viễn Chinh, Thí Luyện và Thiên Mệnh khóa theo cờ tính năng). Mục "Sắp ra mắt · Đang dựng" vẫn giữ nhưng tự ẩn khi danh sách `UPCOMING` trong `MenuScene.tsx` trống; thêm phần tử vào đó khi có chế độ mới ([GDD Viễn Chinh](../../02-game-modes/expedition/01-vien-chinh-gdd.md)).
- **Footer trong game (07/11/2026):** `GameFooter` (`src/app/game/GameFooter.tsx`) chỉ hiện ở Chiến trường, Cửa Hàng, Nhiệm vụ, Công Trạng và Tài khoản (`FOOTER_SCENES`), không bao giờ ở màn đang chơi. Gồm nhận diện "Cờ Lau · Mini game thuộc ShanVerse", liên kết, lưu ý "tên và bối cảnh nhân vật lịch sử là lịch sử chung, tính cách, kỹ năng và lời thoại là hư cấu", và mã bản dựng (khi có). Liên kết nội bộ (Giới thiệu, Hỏi đáp) chuyển trang bình thường. **Mọi liên kết ngoài đang bị khóa** (Shan chốt 07/11/2026): Góp ý và báo lỗi, Cộng đồng, Điều khoản, Quyền riêng tư và các mạng xã hội vẫn hiện và bấm được nhưng bấm không chuyển trang và không hiện thông báo; mở khóa bằng `NEXT_PUBLIC_LINKS_UNLOCKED=true` lúc build, khi đó mục nào có địa chỉ https (`NEXT_PUBLIC_FEEDBACK_URL`, `NEXT_PUBLIC_COMMUNITY_URL`, `NEXT_PUBLIC_TERMS_URL`, `NEXT_PUBLIC_PRIVACY_URL`, `NEXT_PUBLIC_SOCIAL_<TÊN>`) thành liên kết thật mở ở thẻ mới (xem `.env.example`). Mạng xã hội liên hệ của chủ game có địa chỉ mặc định trong `footerLinks.ts` (Facebook, TikTok, LinkedIn, GitHub; Instagram, Discord, X chưa có nhưng vẫn hiện; YouTube, Zalo chỉ hiện khi có địa chỉ) và hiện ở dòng "Liên hệ" của footer. Nội dung Điều khoản và Quyền riêng tư cần người am hiểu pháp lý duyệt trước khi công bố.
- **Khối liên hệ (07/11/2026, Shan chọn phương án thư cuộn):** khối liên hệ (một component dùng chung `ContactBlock`) nằm ở **footer màn game** (`GameFooter`) và, từ 07/11/2026, cả ở **footer trang giới thiệu** (`/`, `src/app/page.tsx`); mỗi trang chỉ có một khối. Footer theo hướng **gọn** (Shan chốt 07/11/2026): hai cột cùng khổ với nội dung phía trên (`MODE_CONTENT_WIDTH`), trái là logo, liên kết lưới ba cột và lưu ý (căn theo đầu thư cuộn), phải là thư cuộn; trên điện thoại thư cuộn lên trước, liên kết và lưu ý xếp dưới. Cao khoảng 410px ở laptop (trước 598px) và 834px ở 360px (trước 1112px). Footer trang giới thiệu cùng bố cục hai cột (trái là logo, điều hướng lưới ba cột và lưu ý; phải là thư cuộn), thư cuộn lên trước trên điện thoại. Quỹ đạo giữa trang Chiến trường, giá cờ và lệnh bài đã gỡ. **Thư tín bốn phương** (`ContactBlock.tsx`, `ContactBlock.module.css`) dựng bằng CSS và SVG: đinh đồng và hai dây thừng son xoắn (nút thắt ở đinh, bóng đổ) luồn ra **sau** trục trên, hai cuộn giấy dó cũ quấn quanh trục gỗ (cùng xơ và tông với tờ thư nhưng đậm hơn, mờ, không bóng; núm đồng xỉn, thấy vòng cuốn ở đầu cuộn), tờ thư giấy dó có xơ dài, vết ố ở góc, rìa sém và **mép rách thật** (bộ lọc SVG hai tầng nhiễu, id riêng từng khối), hai nếp gấp dọc mờ, tua rua son rủ ở hai đầu trục dưới (đung đưa khi rê vào), ấn đỏ hai chữ "Cờ Lau" ở góc. Nền tảng đã có địa chỉ mỗi nền tảng một dòng thư (lời giới thiệu ngắn, vừa một hàng); nền tảng chưa có địa chỉ **gộp thành một dòng biểu tượng** \"Trạm thư sắp mở:\" ở cuối thư (bấm không chuyển trang) với lời giới thiệu giọng cổ trang (`SOCIAL_BLURB`, `CONTACT_TITLE`, `CONTACT_SUB`, `CONTACT_PENDING` trong `footerLinks.ts`); từ 560px hai cột chữ, dưới 560px một cột và chừa chỗ dưới cùng cho ấn. Chuyển động tắt khi bật giảm chuyển động; chữ và vùng chạm theo quy tắc chung (13px, 44px). Khi có tranh vẽ tay thì thay các lớp CSS bằng ảnh khung, xem [prompt thư cuộn](../../06-art/prompts/thu-cuon-lien-he.md).
- **Nút chính ở hero Chiến trường theo ngữ cảnh (07/11/2026):** `heroPlan` (`src/app/game/heroContext.ts`, hàm thuần có test) suy ra nút từ hồ sơ (tải một lần, kể cả khách) và việc có trận Giao Tranh online đang dở; hiện khung chờ cùng kích thước trong lúc tải để bố cục không nhảy. Thứ tự ưu tiên: (1) có trận dở → **Tiếp tục trận dở** (nút phụ là việc chiến dịch tiếp theo hoặc Vào trận mới); (2) chưa chơi chiến dịch → **Bắt đầu chiến dịch** + phụ Thao Luyện, gợi ý \"Bình Loạn, chương I: Hoa Lư dựng cờ. Chưa cần tài khoản.\"; (3) chiến dịch đang dở → **Tiếp tục Bình Loạn** + phụ Vào trận, gợi ý \"Chương N: tên chương · x/y nhiệm vụ\"; (4) chiến dịch xong → **Vào trận** (Giao Tranh) + phụ Quần Hùng; (5) không tải được hồ sơ → **Vào trận** như cũ, không đoán ngữ cảnh. Đổi luật ưu tiên chỉ cần sửa `heroPlan` và test `tests/game/hero-context.test.ts`.
- **Giọng văn thẻ chế độ (07/11/2026):** hào sảng, nhịp hai hoặc ba vế như dòng hero "Dẹp loạn mười hai sứ quân, dựng lại giang sơn Đại Việt"; mở đầu bằng động từ, nói được làm gì và được gì, số viết bằng chữ, tránh thuật ngữ nội bộ, gói trong hai dòng của thẻ. Nguồn duy nhất là `MODE_TEXT` trong `src/app/game/modeInfo.ts` (thẻ ở Chiến trường và banner/màn khóa của từng chế độ cùng đọc từ đó). Nhãn kicker theo bộ cố định: Cốt truyện, Leo tháp, Sinh tồn, Mỗi ngày, Đấu người, Binh pháp, Giải đố, Ghép tướng, Hành quân. Dòng trạng thái cũng theo giọng hào sảng nhưng giữ nguyên các từ chức năng (xếp hạng, tuần, ngày, không cần tài khoản, đăng nhập) để người mới hiểu ngay; không dùng "Đang mở" cho mọi thẻ. Chế độ cần đăng nhập ghi "Đăng nhập để ghi danh xếp hạng" và nút vẫn là "Đăng nhập"; chế độ khóa theo cờ ghi "Sắp khai mở". Nút ở góc thẻ là động từ riêng từng chế độ (Dẹp loạn, Leo tháp, Giữ ải, Nhận lệnh, Thách đấu, Bày trận, Giải đố, Ghép tướng, Hành quân). Nguồn: `MODES` trong `MenuScene.tsx`.

## 2. Khung thống nhất

### 2.1 Design tokens dự kiến, cần đối chiếu CSS hiện hành trước khi code

| Token đề xuất | Giá trị tham chiếu | Mục đích |
|---|---|---|
| `--game-ink` | `#1B1411` | nền game tối |
| `--game-wood` | `#35231B` | nền panel tối |
| `--game-bronze` | `#9F7139` | viền đồng |
| `--game-gold` | `#E4B967` | CTA, điểm nhấn |
| `--game-parchment` | `#EED5A4` | nền panel đọc dài |
| `--game-text-dark` | `#3B291B` | chữ trên giấy dó |
| `--game-cinnabar` | `#9A3228` | hành động quan trọng/đối thủ |
| `--game-success` | `#16765F` | đã hoàn thành |
| `--game-disabled` | `#73665A` | chưa mở/không hợp lệ |

Các mã màu trên là **proposal**, không tuyên bố đã khớp token source. Giữ nguyên biến production cho đến lúc migration có screenshot diff.

### 2.2 Typography và layout

- Sử dụng font hiện hành của game, lập mapping `display / title / heading / body / caption / numeric`; **không import font tùy tiện**.
- Kích cỡ gợi ý desktop: display 32–40, page title 26–30, section 18–22, body 14–16, caption 12–13 px; hạn chế chữ quan trọng dưới 14 px.
- Content max width desktop: 1440–1520px cho screen giàu hình; 1180–1320px cho screen thiên thông tin; gutter desktop 20–28px; 16px trên mobile.
- Khung cấp A: 1 khung lớn ornate/page; cấp B: panel gỗ/giấy có viền đồng; cấp C: item/card chỉ 1px. Không lồng 3 khung ornate.
- Mặt thông tin giấy dó cho đọc luật/phần thưởng; mặt gỗ tối cho chọn đội, tương tác và HUD; tránh text vàng trên nền vàng.
- Nền theo mode là artwork thấp tương phản nằm **sau** panel, không thay background bằng phông tối trơn hoặc ảnh tranh che nội dung.
- Tất cả button: primary đỏ son hoặc vàng kim theo semantic; secondary gỗ viền đồng; ghost; destructive; disabled; pending. Min target 44×44 px.

### 2.3 Responsive

| Viewport | Hành vi |
|---|---|
| >=1440 | content rộng; panels cạnh nhau; header giữ nguyên |
| 1024–1439 | rút gọn side panel, ưu tiên vùng hành động |
| 768–1023 | chuyển vùng phụ thành tab/accordion, sticky action bar |
| <768 | một cột, title ngắn, grid tầng co giãn, CTA cuối trang có safe area; danh sách tướng scroll thay vì bóp card |

Không đặt kích thước battle board bằng CSS cố định gây tràn. Scroll riêng ở panel dài phải có affordance, không lồng nhiều vùng scroll khó dùng.

## 3. Inventory & information architecture

| Scene / route | Mục tiêu hành động | Trọng tâm riêng | Ưu tiên |
|---|---|---|---|
| MENU `/game` | chọn mode hoặc tiếp tục trận | cổng vào game, mode cards | P0 |
| TRIAL `/game/trial` | xem tầng/luật, chọn đội hợp lệ, đánh/quét | lộ trình tầng và luật puzzle | P0 |
| DESTINY `/game/destiny` | lập roster rồi giữ tài nguyên xuyên tầng | chu kỳ, trạng thái run, lựa chọn Phúc | P0 |
| SURVIVAL `/game/survival` | chuẩn bị 3 active, tối đa 2 dự bị | đợt liên tiếp và nghỉ thay quân | P1 |
| DAILY `/game/daily` | xem đề, đánh một lần và điểm | đối chiếu đội cố định và BXH | P1 |
| ARENA `/game/arena` | xem rating, snapshot phòng thủ, chọn đối thủ | đối thủ/rank/lượt còn lại | P1 |
| NORMAL/PRACTICE | trận/preview | bộ chọn chế độ trận hiện hữu | P2 |
| Campaign | ngoài phạm vi | baseline tham chiếu | NO-CHANGE |

## 4. Đặc tả màn Home — 'Cổng Đại Việt'

**Khắc phục:** ảnh hiện tại logo giữa, CTA Vào trận và 6 thẻ văn bản chiếm rất ít không gian; thiếu hierarchy và visual thumbnail riêng.

### Desktop wireframe
```text
[GLOBAL HEADER — GIỮ NGUYÊN]
╔══════════════════════════════════════════════════════════════════╗
║ HERO: tranh Hoa Lư + logo Cờ Lau   │  Tiếp tục trận dở (nếu có) ║
║ tagline ngắn                   │  [VÀO TRẬN] / [TRẬN THƯỜNG]  ║
╠══════════════════════════════════════════════════════════════════╣
║ CHẾ ĐỘ CHƠI                                                    ║
║ [Chiến dịch artwork/tiến độ]   [Song Tháp: Trial + Destiny]     ║
║ [Sinh tồn] [Thử thách ngày] [Đấu trường]                        ║
╠══════════════════════════════════════════════════════════════════╣
║ TIỆN ÍCH: Hồ sơ/trang bị · Nhiệm vụ · Xếp hạng · Offline        ║
╚══════════════════════════════════════════════════════════════════╝
```
- Mode cards có thumbnail phong cách mini atlas hoặc tranh lụa, tên, **một câu luật**, **một chỉ số có thật nếu API trả**, trạng thái available/locked, action nhất quán.
- Card Campaign trội thị giác nhưng không tạo màn Campaign mới. Trial và Destiny cùng nhóm 'Song Tháp' **nhưng có thẻ riêng** (feature flags riêng).
- `Vào trận` chỉ đến normal battle setup như hiện tại; `Tiếp tục trận dở` chỉ hiện khi có khả năng resume và phải xử lý lưu local stale; không hiển thị 'tiếp tục' cho mọi mode.
- Không tạo số đá, tiền thưởng hay progress giả từ mockup. Mode chưa release không xuất hiện như nút chơi.

## 5. Tháp Thí Luyện — 'Thư viện thử thách'

**Chế độ:** 3v3, 100 tầng live, Đinh Bộ Lĩnh bắt buộc; chọn 2 tướng kèm, hai tướng kèm đã chọn ở hai ô riêng phía trên, danh sách bên dưới chỉ còn tướng chưa chọn (tướng bị cấm mờ, xếp cuối, không ghi lý do dưới tên vì Luật tầng đã ghi); đổi nghề/hệ thủ lĩnh tự do bằng hai hàng chip có icon (từ 1280px nằm trong hộp "Đổi hệ, nghề"; chấm ngọc = chọn vào thì đội hợp luật, hệ/nghề bị cấm gạch ngang); đội chưa hợp luật thì khóa nút Vào tầng và liệt kê luật chưa đạt, kèm nút đổi nhanh sang nghề/hệ hợp luật gần nhất. Full HP/lương mới mỗi lần. Hết trận về thẳng màn chuẩn bị tầng kế (thắng) hoặc tầng vừa đánh (thua), không qua màn nâng kỹ năng. Thưởng first-clear và quét ngày do server chốt.

**Bố cục máy tính từ 1280px (Shan chốt 28/11/2026, vừa một màn hình):** dòng tiêu đề gọn có chip Đã qua, Đá Cường Hóa; thẻ "Chinh phạt" và "Hướng dẫn" có icon (màn hẹp chỉ còn icon). Ba cột cao bằng nhau: Tháp (Shan chọn thân tháp xếp chồng: các tầng xếp liền từ dưới lên trên nền tranh tháp Shan gửi `/art/trial/tower.webp`, không chia chặng, không cổng tháp, không hàng đếm đá; là một cột cuộn đủ mọi tầng, đổi tầng thì tự cuộn để tầng đó gần đáy và còn thấy vài tầng đã qua (Shan 29/11), phím mũi tên lên xuống đổi tầng; tầng đang chọn là tấm lớn có chân dung đối thủ (thưởng lần đầu chỉ ở cột giữa), tầng đã qua đóng dấu, tầng chưa mở khóa) | Tầng đang chọn (Shan 28/11: khối Quân trấn tầng giãn hết chỗ trống với chân dung lớn, hệ và nghề đối thủ; dưới là Luật tầng và Điều kiện thắng cạnh nhau, rồi Ban thưởng (Shan gọi Phần thưởng, giao diện dùng chữ "ban thưởng"): chỉ còn thưởng lần đầu (Shan 29/11: bậc quét xem ở hộp Quét tháp): ô đá kèm số, nhãn Chưa qua/Đã nhận, kỷ lục bên cạnh, chưa qua tầng thì mờ, qua rồi thì sáng, đã nhận thì dấu ngọc và nhãn "Đã nhận", không nhận lại (đá lần đầu máy chủ cộng một lần khi thắng); đáy là nút Khiêu chiến và nút Quét tháp ngang nhau, Quét tháp mở bảng các bậc quét: bậc đã mở, bậc đang giữ có nút Nhận, bậc sau khóa kèm tầng cần qua; không ghi lịch sử nhận hay giờ lượt sau). Tiêu đề tầng không kèm dòng giới thiệu vì trùng Luật tầng (Shan 29/11) | Đội hình (tướng kèm chia trang theo chỗ, nút lọc chỉ có icon (tên ở `title`, số bộ lọc đang bật thành chấm) và nút "Đổi hệ, nghề" mở hộp). Bậc tầng chỉ có số và icon trạng thái (khóa, mở, đã qua, ải trùm, đang đánh), tầng chưa mở không chọn được. Hệ, nghề của tướng và đối thủ hiện bằng icon, tên ở `title`. Laptop thấp: khúc tháp ngắn hơn, ẩn chữ phụ, Quân trấn tầng chỉ còn chân dung nhỏ và tên.

```text
[HEADER]
[BANNER tháp đá / tiêu đề / Đá Cường Hóa server / mốc quét]
╔════ DANH SÁCH TẦNG ════╦════════════ HỒ SƠ TẦNG ══════════════╗
║ 1✓ 2● 3🔒 ...          ║  Tầng 2 • Im Tiếng Pháp Sư         ║
║ nhóm tầng 1–10 / 11–20 ║  mục tiêu · cấm nghề · giới hạn    ║
║ đã qua / mở / khóa     ║  2 đồng đội hợp lệ · leader build ║
║ jump đến tầng hiện tại ║  đối thủ · first-clear · [THỬ]    ║
╚═════════════════════════╩══════════════════════════════════════╝
[THANH QUÉT NGÀY: mốc đã mở | đá được nhận | đã quét? | lịch sử]
```
- Thay 20 ô nhỏ tối đơn điệu bằng 'milestone tiles' theo nhóm 5/10 tầng; mô hình vẫn do `overview.floors` cấp, không hardcode count UI khi về sau mở rộng.
- Phần luật là key visual của màn; cấm nghề/hệ được hiển thị icon + text, không chỉ màu. Invalid fighter ghi **lý do** tại card.
- Đưa sweep thành strip/tile phụ có thời gian reset theo VN, không chiếm ngay vị trí đầu màn; disabled nếu server chưa cho phép; không tự cộng đá.
- Screen states: loading, feature disabled, no owned companions, floor locked, cleared, current, in-progress resume, sweep eligible, already claimed, network/error.
- Keyboard grid giữ semantics/arrow navigation của `TrialView`.

## 6. Tháp Vận Mệnh — 'Hành trình theo chu kỳ'

**Chế độ:** roster có thể gồm tất cả tướng sở hữu, khóa khi bắt đầu run; 3 active vào trận; HP/lương/năng lượng mang qua tầng; cycle 7 ngày; Phúc hoặc phục hồi nhận qua lựa chọn reward. Hiện 10 tầng.

```text
[HEADER]
[BANNER trăng/đỉnh tháp: chu kỳ / thời gian reset / tầng x/10]
[PROGRESS JOURNEY: 1—2—3—...—10  và chặng thưởng]
╔════ ROSTER + TRẠNG THÁI ═╦═════ THỬ THÁCH HIỆN TẠI ═════════╗
║ portrait HP / energy      ║ luật tầng + kẻ địch + mục tiêu ║
║ active 3 / toàn roster    ║ năng lượng/lương mang sang      ║
║ lock / downed / alive     ║ Phúc đang có, nút vào trận      ║
╚═══════════════════════════╩══════════════════════════════════╝
[REWARD OFFER: 3 lựa chọn rõ ràng khi run.phase = reward]
```
- Layout **theo state machine**: PREPARE_ROSTER → FLOOR_PREP → BATTLE/RESUME → REWARD_CHOICE → NEXT/COMPLETE; chỉ render action hợp lệ trong phase.
- 'Khóa roster' có confirm modal liệt kê hậu quả, vì đây là quyết định khó đảo ngược trong chu kỳ.
- Reward cards dùng icon nhóm (cứu viện, quân y, Phúc) kèm hiệu ứng cụ thể lấy catalog; không đồng nhất 'Đá Cường Hóa' với reward sau mỗi tầng.
- Nếu hết cycle hoặc run không còn hợp lệ: trạng thái kết thúc cùng hướng dẫn, không hiển thị đánh khi server không cho.
- Không gọi mode endless hay nâng lên 20 trước khi server trả cấu hình/version tương ứng.

## 7. Sinh tồn — 'Doanh trại giữ trận'

**Chế độ:** liên tiếp các wave trên cùng bàn cờ; 3 active gồm Đinh Bộ Lĩnh + 2 đồng đội; tới 2 dự bị; chỉ swap tại BREAK, có recovery, lương, hồi sinh; kỷ lục là wave đã vượt.

```text
[HEADER]
[BANNER thành lũy Hoa Lư / kỷ lục wave / chú giải 'đợt != lượt']
╔════════ ĐỘI RA TRẬN ═══════╦══════ DOANH TRẠI ═════════════╗
║ [Đinh Bộ Lĩnh • khóa slot] ║ [Dự bị 1] [Dự bị 2]         ║
║ [Active 2] [Active 3]      ║ ghi chú hồi, thay ở BREAK      ║
║ ràng buộc roster            ║ preview đợt đầu (ước tính)    ║
╚═════════════════════════════╩═══════════════════════════════╝
[QUY TẮC GỌN: +25 lương BREAK | hồi / hồi sinh | trùm mỗi 5 đợt]
[CTA BẮT ĐẦU / TIẾP TỤC]
```
- Break state trong trận cần thiết kế như **doanh trại giữa đợt**, gồm HP từng tướng, phần hồi server đã cấp, đội dự bị và rotate, build Đinh Bộ Lĩnh, chi phí hồi sinh 40 lương nếu hợp lệ, nút Đợt tiếp.
- Không bao giờ cho swap giữa wave; không có HP thành. Ảnh 'thủ thành' chỉ mang tính hình tượng.
- Nêu giới hạn một lần hồi sinh trong mỗi break, auto revive ưu tiên, dự bị không tự vào active; giải thích lý do disable nút.
- Kỷ lục/wave reward từ server, không vẽ số tự cộng.
- **Bản đang chạy (17/11/2026):**
  - Thẻ Chơi / Bảng xếp hạng / Hướng dẫn dưới banner; bảng mùa và thưởng hạng nằm ở thẻ Công trạng.
  - Có lượt chơi đang dở (`profile.survival.run`) thì thẻ Chơi chỉ hiện khung tiến độ: đã vượt mấy đợt, máu ba tướng ra trận, dự bị, đợt kế; nút Tiếp tục và Dừng và ghi điểm (xác nhận hai bước). Không có lượt dở mới hiện màn chọn đội.
  - Chọn đội: bốn ô (Phó tướng 1–2, Dự bị 1–2) và lưới tướng đã có, xếp theo cấp, lọc theo hệ, cắt trang 12. Bấm tướng thì vào ô đang chọn hoặc ô trống đầu tiên; bấm lại thì rút ra; có Tự chọn đội mạnh và Bỏ chọn hết. Bản chọn nhớ trong trình duyệt (`coLau.survival.slots`). Logic thuần ở `survival/roster-selection.ts`.
  - Màn nghỉ là **màn chuẩn bị**, không còn khung nổi trên bàn cờ (17/11/2026, như Tháp Thiên Mệnh): hạ hết đợt thì trận hiện thẻ gọn `SurvivalWaveResult` (đợt vừa thắng, máu ba tướng, đợt kế, nút Chuẩn bị đợt kế) rồi về màn Trấn Ải. Ở đó `SurvivalBreakScreen` dựng thành trang: khung đầu (đợt, lương), cột trái thẻ tướng (bấm để ra trận/dự bị, máu và năng lượng cùng một dòng) và cấu hình Đinh Bộ Lĩnh bằng chip nghề/hệ; cột phải dính khi cuộn gồm nút Xác nhận vào đợt, Hoàn tác, Dừng Trấn Ải (xác nhận), đối thủ đợt kế, hồi sinh. Điện thoại có nút Xác nhận dính đáy màn. Đang đánh dở một đợt thì màn Trấn Ải chỉ hiện máu ba tướng và nút Vào lại.

## 8. Thử thách ngày — 'Chiếu thư hôm nay'

**Chế độ:** đề được sinh chung, đội cố định, không trang bị, mỗi người một lần/ngày, xếp hạng theo kết quả/thời gian lượt và HP còn lại.

```text
[BANNER giấy chiếu: ngày Việt Nam, thời điểm đổi đề, trạng thái lượt]
╔════════════ CHIẾU THỬ THÁCH ══════════╦══ BẢNG THÀNH TÍCH ═══╗
║ mô tả map/luật/độ khó (không đổi)       ║ Hạng của tôi          ║
║ PHE TA: 3 portrait  VS  PHE ĐỊCH: 3   ║ Top x, kết quả        ║
║ tiêu chí xếp hạng / thưởng               ║ empty state hôm nay   ║
║ [ĐÁNH MỘT LẦN] hoặc [TIẾP TỤC]/[ĐÃ XONG]║                      ║
╚═════════════════════════════════════════╩══════════════════════╝
```
- CTA đổi theo trạng thái server, đã dùng lượt không phát lại; hiển thị 'thắng/ thua/ số lượt/ % HP/ hạng' khi đã có kết quả.
- Không dùng bộ chọn tướng hoặc trang bị vì đội fixed. Empty ranking phải có minh họa nhỏ, không để panel trống lớn.

## 9. Đấu trường — 'Đài tỷ võ bóng ma'

**Chế độ:** đối thủ là **snapshot đội của người khác, do AI điều khiển**, điểm lên/xuống; snapshot thủ nhà riêng và 3 offers.

```text
[BANNER võ đài: Rating · Hạng · Lượt còn / ngày · W/L]
╔════════ ĐỘI PHÒNG THỦ ════╦════════ CHỌN ĐỐI THỦ ═════════════╗
║ đội snapshot 3 portrait   ║ card 1       card 2       card 3 ║
║ lực chiến + timestamp*    ║ rating/power + 3 portrait        ║
║ [CẬP NHẬT ĐỘI PHÒNG THỦ]  ║ [ĐÁNH] từng offer                ║
╚═══════════════════════════╩═══════════════════════════════════╝
[XẾP HẠNG / LỊCH SỬ nếu API có dữ liệu]
```
* Chỉ hiển thị timestamp nếu thực sự có trong API. Không bịa tỷ lệ thắng hay sức mạnh thực tế.
- Warning 'đổi đội ở Hồ sơ **không** tự cập nhật snapshot' cạnh nút cập nhật.
- Refresh opponent phải phân biệt refresh với đấu; disabled pending; nếu đối thủ không còn hợp lệ phải cập nhật offers từ server.
- Tránh chữ 'real-time PvP', 'người chơi đang online', hoặc đối thủ đang điều khiển thật.

## 10. Shared component contracts (proposal)

| Component | Data/props tối thiểu | Dùng ở |
|---|---|---|
| `GameModePage` | title, subtitle, theme, status, children | all |
| `ModeHeroBanner` | artwork, title, kicker, metadata | Home + modes |
| `OrnateFrame` | prominence A/B/C, surface dark/parchment | all |
| `ModeCard` | scene, art, description, featureEnabled, status | Home |
| `ProgressTrack` | total/from server, current, completed | Trial/Destiny |
| `FighterMiniCard` | portrait, class, element, HP, state, whyDisabled | Trial/Destiny/Survival/Daily/Arena |
| `RuleBadge` | icon + text + tone, accessible label | Trial/Destiny/Daily |
| `GameAction` | intent, loading, disabledReason | all |
| `GameEmptyState` | context, text, optional recovery action | all |

Component chỉ **trình bày dữ liệu server**, không nhập business rules hay gọi mutate ngầm. Dùng `Portrait`, `ElementIcon`, `ProfessionIcon`, `Card`, `Button`, `SceneLink` đã có. Đừng tạo phiên bản thứ hai của `GameShell`.

## 11. Art direction & assets

- Home: Hoa Lư panoramic art 16:9, logo nguyên bản, các scene thumbnail 4:3; ưu tiên ảnh sẵn có và tạo mới khi inventory xác nhận thiếu.
- Trial: tháp đá, trời ban ngày / giấy dó minh họa luật; icon 3 trạng thái tầng; tuyệt đối không text bake vào art.
- Destiny: tháp dưới trăng, sao/đường hành trình, biểu tượng Phúc, tông đồng tím/xanh **phụ** chỉ 10–15% diện tích, giữ nền gỗ vàng.
- Survival: cửa thành, doanh trại, gác canh, cờ son; tránh depiction về HP thành vì gameplay không có.
- Daily: sắc phong/chiếu thư, dấu triện; mỗi ngày giữ cấu trúc, không bắt buộc art mới.
- Arena: sân tỷ võ gỗ, trống đồng, cờ thi đấu, badge rank; không ảnh đấu sĩ Tây Âu.
- Asset đề nghị: hero 2560×720 (có center safe area), thumbnail 800×600, decorative overlay SVG/PNG tách nền, WebP/AVIF cho scene; chú trọng tổng payload/LCP và ảnh mobile.

## 12. Acceptance & QA

- Visual baseline: screenshot Campaign ở desktop là chuẩn về họa tiết, viền, font, CTA; mode screens giữ cùng family nhưng không dùng chung cấu trúc 3 cột.
- Không regression scene links, back/breadcrumb, account header, server action, pending state, keyboard/focus.
- Có skeleton theo layout, lỗi API với retry, không có dữ liệu, hết lượt, đã nhận thưởng, bị khóa, run đang diễn ra và resume.
- Text UI đúng ngôn ngữ Việt; contrast >=4.5:1 nội dung thường và >=3:1 thành phần lớn; không dùng màu duy nhất để phân biệt locked/cleared.
- Screenshot test ở 1920×1080, 1440×900, 1024×768, 390×844; không horizontal overflow; tab/focus visible và hỗ trợ reduced-motion.
- Verify từ API các quyết định ảnh hưởng reward, roster, thời gian, cooldown; UI không tính thưởng, ngày reset hoặc hợp thức hóa lineup độc lập server.

## 13. Non-goals

Không đụng Campaign, battle engine, mode balance, rewards, routing contracts, DB, feature flag defaults; không bật mode mới, không thêm microtransaction, không đổi Sinh tồn thành mode có máu thành. Tài liệu này là spec để review và implement riêng sau.

## 14. Home V2 — Visual direction đã chọn (27/10/2026)

> **APPROVED DESIGN DIRECTION — DOCS ONLY.** Bổ sung và làm rõ mục 4, không thay thế các ràng buộc gameplay/server. Đây là wireframe tham chiếu, **chưa phải UI đã triển khai** hay bộ asset được duyệt.

### 14.1 Quyết định so sánh phương án

- Home hiện tại (logo giữa + `Vào Trận` + 6 thẻ chữ) chưa có sức hút thị giác; vẫn giữ các đường điều hướng hợp lệ của nó.
- Phương án wireframe mới (hero trái, hình Hoa Lư phải, lưới sáu ô giấy dó) cải thiện hierarchy nhưng **chưa đạt chất lượng mỹ thuật tương đương Campaign**: hình quá nhỏ, mode card còn giống dashboard/admin UI.
- **Chọn Home V2**: giữ cấu trúc rõ của phương án mới, biến hero thành cảnh Đại Việt giàu cảm xúc, card mode dựa trên artwork, giảm văn bản, đề cao lựa chọn chơi. **Không chọn** một màn dashboard dày KPI hoặc một bản sao layout ba cột của Campaign.
- “Đại bản doanh / Cổng Đại Việt” là tên gọi concept nội bộ, **không bắt buộc đổi tên sản phẩm hoặc UI text đang dùng**.

### 14.2 Desktop composition (thứ tự nội dung)

```text
[GLOBAL GAME HEADER — REUSE, NO REDESIGN]
┌──────────────────────────────────────────────────────────────────┐
│ FULL-WIDTH ENVIRONMENT HERO: Hoa Lư thế kỷ X                    │
│ Logo gốc Cờ Lau + tagline ngắn + [VÀO TRẬN]                   │
│ Secondary: [CHIẾN DỊCH] khi không trùng affordance mode card    │
│ Optional RESUME only with genuine resumable battle state        │
├──────────────────────────────────────────────────────────────────┤
│ CHẾ ĐỘ CHƠI — CHỌN CHIẾN TRƯỜNG                                 │
│ [CHIẾN DỊCH] [THÁP THÍ LUYỆN] [THÁP VẬN MỆNH]                    │
│ [SINH TỒN]   [THỬ THÁCH NGÀY] [ĐẤU TRƯỜNG BÓNG MA]              │
│ 6 illustration-led mode cards, each with concise progress/state │
├──────────────────────────────────────────────────────────────────┤
│ Hồ sơ & Trang bị · Nhiệm vụ · Xếp hạng · Tài khoản (if live)    │
└──────────────────────────────────────────────────────────────────┘
```

- Hero là **một vùng ảnh pano chính**, không đặt ảnh thành trì trong thẻ nhỏ tách rời. Dùng overlay chuyển sắc để logo/tagline/CTA đọc rõ và dùng lại logo game chính thức, không thay hình tự tạo.
- `VÀO TRẬN` giữ đúng hành vi điều hướng trận thường hiện có; nút `CHIẾN DỊCH` (nếu có) mở scene Campaign đang tồn tại; không đổi semantics của action để chạy tới trận gần nhất. `Tiếp tục` chỉ hiện khi backend/runtime thực sự hỗ trợ resume.
- Sáu card có tên mode, **một câu mô tả**, thumbnail riêng, tối đa một chỉ số tiến trình/trạng thái có nguồn dữ liệu thật, và affordance click/locked/disabled/pending rõ. Campaign có thể nhấn mạnh nhẹ bằng prominence/diện tích nhưng phải giữ khả năng quét đều cả sáu.
- Nhóm Trial/Destiny có thể mang nhãn phụ `Song Tháp`, song vẫn là **hai card độc lập** với feature flags độc lập. Không tự thêm card Liệt Truyện, Binh Pháp/Trận Đồ, Viễn Chinh vào sáu card live (Trận Đồ chơi thử nằm ở hàng "Đang dựng", bấm được); mode tương lai cần approval và route/feature flag riêng.
- Thanh tiện ích phía dưới chỉ chứa liên kết thực sự khả dụng, tránh lặp lại Hồ sơ hoặc Trận thường nếu đã dễ truy cập ở Header; ưu tiên `Hồ sơ & Trang bị`, `Nhiệm vụ`, `Xếp hạng`, `Tài khoản` theo routing đã kiểm tra.

### 14.3 Art direction cho sáu card

| Mode | Tranh chủ đề | Ý nghĩa gameplay cần nhận ra | Không được ngụ ý sai |
|---|---|---|---|
| Chiến dịch | atlas/thành Hoa Lư, vùng đất Đại Việt | tuyến sử, chiếm cứ, tiến trình chương | không thiết kế lại atlas |
| Tháp Thí Luyện | tháp cổ ban ngày, núi mây, các mốc tầng | thử luật/puzzle và leo tầng | không hardcode hết ở tầng 20 vĩnh viễn |
| Tháp Vận Mệnh | tháp dưới trăng, chi tiết vận mệnh, sắc tím phụ | chu kỳ, khóa roster, tài nguyên xuyên tầng | không tô thành endless hoặc chế độ 20 tầng live |
| Sinh tồn | cổng trại, lũy đất, cờ son, đội phòng thủ | chống các đợt quân tấn công | không vẽ thanh HP thành hoặc đổi gameplay sang thủ thành |
| Thử thách ngày | chiếu thư, dấu triện, thao trường | đề giống nhau, đội cố định, thành tích/ngày | không cho sửa đội hoặc trang bị |
| Đấu trường bóng ma | võ đài, trống đồng, cờ và huy hiệu hạng | cạnh tranh rating với snapshot phòng thủ | không mô tả real-time PvP |

- Mỗi thumbnail dùng **cùng một art bible**, texture đồng cổ, giấy dó, gỗ sẫm và họa tiết Đông Sơn; ảnh **chủ đề khác nhau**, không dùng sáu màu nền trơn hoặc icon generic thay cho cảnh.
- Tranh nên dựa trên kiến trúc bản địa thế kỷ X, không dùng kiến trúc Trung Hoa/Nhật Bản hay hiệp sĩ châu Âu. Artwork mẫu và ảnh tìm kiếm chỉ là **visual reference**, không phải asset đã được duyệt hoặc tự động cấp quyền sử dụng.
- Ưu tiên tái sử dụng asset trong repo; artwork thiếu phải được kiểm kê và duyệt riêng. Không bake chữ/CTA vào ảnh. Dùng gradient overlay ở hero, alt/fallback cho thumbnail và variants mobile.

### 14.4 Quy tắc trình bày và responsive

- Giữ ornamental frame cấp A cho hero/game container, cấp B cho khối mode, cấp C cho item. Không lồng nhiều viền chạm khắc dày trong một card.
- Desktop: pano hero + grid 3×2; tablet grid 2 cột; mobile một cột, tối ưu crop và chiều cao ảnh, CTA rõ. Không để logo đè vào điểm nhấn của ảnh hoặc scroll màn hình quá dài chỉ vì hình minh họa.
- Đảm bảo ảnh không che trạng thái / mô tả; text trên lớp phủ đạt contrast, hover/focus/active/locked rõ bằng cả chữ hoặc biểu tượng.
- Không dùng dashboard KPI dày trên Home: chỉ hiển thị số liệu gắn trực tiếp với quyết định chọn mode. Khi không có dữ liệu/ảnh: fallback có ý nghĩa, không hiển thị progress giả.
- Hiệu ứng ambient (mây, lửa, ánh sáng) chỉ là optional polish, hỗ trợ reduced motion và không cản LCP/interactivity.

### 14.5 Acceptance cho Home V2

- [ ] Hero Hoa Lư chiếm vùng kể chuyện chính, dùng artwork/brand asset đã kiểm kê và duyệt.
- [ ] Sáu mode có thumbnail riêng, nhận diện được khi không đọc mô tả; trạng thái live/locked và navigation đúng nguồn dữ liệu.
- [ ] CTA không đổi chức năng `Vào Trận`; chỉ có resume khi thật sự hỗ trợ.
- [ ] Header và Campaign không có thay đổi hình thức/hành vi.
- [ ] Ở desktop/tablet/mobile: không overflow, crop ảnh đúng trọng tâm, text/CTA có độ tương phản và focus rõ.
- [ ] Screenshot QA đối chiếu độ hoàn thiện (hoa văn, hệ viền, font, vật liệu, tone) với Campaign, không sao chép bố cục atlas.
- [ ] Không thêm route/API/logic/reward hoặc artwork chưa duyệt.

## 15. Thẻ Hướng dẫn của từng chế độ (13/11/2026)

Shan yêu cầu mỗi chế độ chơi có một thẻ Hướng dẫn. Đã làm cho mười một chế độ ở thẻ Chiến Trường: Bình Loạn, Tháp Thí Luyện, Tháp Thiên Mệnh, Trấn Ải, Nhật Lệnh, Quần Hùng, Trận Đồ, Khai Lộ, Do Thám, Tầm Tướng Ký, Viễn Chinh. Giao Tranh và Thao Luyện chưa có.

- **Nội dung** nằm ở `src/app/game/modeGuides.ts`, mỗi chế độ có Mục tiêu, Cách chơi, Luật cần nhớ, Phần thưởng, Mẹo nhỏ. Số liệu lấy từ hằng số trong `src/core` khi có (số tầng Thí Luyện, vàng Nhật Lệnh, lượt Quần Hùng, vàng mỗi đợt Trấn Ải, cỡ bàn Khai Lộ), còn lại lấy từ luật ở `docs/02-game-modes/`. Đổi luật thì sửa cả hai nơi.
- **Thành phần** `src/app/game/ModeGuide.tsx`: `ModeGuideTabs` thêm hai thẻ Chơi và Hướng dẫn dưới banner, thẻ Chơi giữ nguyên nội dung màn; `ModeGuidePanel` là khối nội dung. Chuyển thẻ không gọi API.
- **Vào chế độ gặp Hướng dẫn trước (19/11/2026, Shan yêu cầu):** vào một chế độ từ Chiến Trường thì mở thẻ Hướng dẫn, cuối khối có nút **Vào chơi** sang thẻ Chơi (Bình Loạn sang Bản đồ, Trận Đồ sang Chơi thường). Đã qua Hướng dẫn thì quay lại màn sau trận vẫn ở thẻ Chơi; về Chiến Trường hoặc tải lại trang thì lần vào sau lại gặp Hướng dẫn (`guideFirst`, `markGuideSeen`, `resetModeGuides` trong `ModeGuide.tsx`). E2e bấm "Vào chơi" bằng `playMode` ở `e2e/helpers.ts`.
- **Thẻ Bảng xếp hạng (17/11/2026):** `extraTabs` của `ModeGuideTabs` chèn thẻ riêng giữa Chơi và Hướng dẫn. Trấn Ải dùng cho thẻ Công trạng (thưởng hạng chờ nhận rồi bảng mùa tuần), giống thẻ Công trạng tuần của Tháp Thiên Mệnh; thẻ Chơi không còn bảng ở đầu màn. Quần Hùng (bóng ma và Đấu người) và Nhật Lệnh (thưởng hạng ngày và Bảng hôm nay) cũng vậy (18/11/2026).
- **Kiểu bảng xếp hạng (18/11/2026, theo mẫu Đấu Trường Ngày Shan gửi):** `src/app/game/leaderboard/RankBoard.tsx`. Ba hạng đầu đứng trên bục (hạng 1 giữa, cao nhất, có vương miện; viền ảnh vàng, bạc, đồng), từ hạng 4 là dòng có số hạng nghiêng, ảnh đại diện (chữ cái đầu tên trên nền màu theo tên, vì chưa có ảnh người chơi), tên và điểm trong viên tròn; thanh "Bạn" (hạng, điểm, huy hiệu bậc nếu có) dính đáy khung khi cuộn. Dùng cho bảng mùa Trấn Ải, Quần Hùng, Đấu người, bảng chu kỳ Thiên Mệnh, bảng tuần Tầm Tướng Ký và Bảng hôm nay của Nhật Lệnh. Quần Hùng thêm dải bậc hạng theo điểm hạng (Đồng 0, Bạc 1050, Vàng 1150, Bạch Kim 1300, Kim Cương 1500, Huyền Thoại 1750; `ARENA_TIERS`; mỗi ô có vàng thưởng lần đầu đạt bậc, nút Nhận khi đủ điểm, dấu tích khi đã nhận, xem [Quần Hùng](../../02-game-modes/README.md#53-quần-hùng-tên-cũ-đấu-trường-bóng-ma-claude-đặt-20102026-chờ-shan-duyệt)) với khiên màu, tiến độ tới bậc kế, và ô Bậc trên banner.
- **Lọc tướng bằng biểu tượng (18/11/2026):** lưới tướng dùng chung (`arena/HeroGrid.tsx`, Viễn Chinh, Đấu người) lọc hệ và nghề bằng nút chỉ có biểu tượng (tên ở `title` và `aria-label`); thẻ tướng hiện biểu tượng hệ và nghề thay cho chữ. Từ 23/12/2026 (Shan) hai hàng nút gọn thành hai ô thả nghề và hệ cạnh ô tìm; riêng Viễn Chinh trên máy tính có thêm lọc đạo quân nên giữ hộp Lọc tướng. Hộp Đổi phó tướng cao cố định theo cửa sổ, số tướng mỗi trang theo chỗ trống.
- **Màn đã có thẻ riêng:** Bình Loạn thêm thẻ Hướng dẫn vào thanh Bản đồ, Nhiệm vụ, Sử ký, Tái đấu (`AtlasShell.tsx`); Trận Đồ thêm vào hàng thẻ Chơi thường, Xếp hạng, Chiến tích (18/11/2026 gộp Bảng xếp hạng, Ban thưởng và bộ sưu tập địa danh, xem [màn Trận Đồ](../screens/tran-do.md)). Khối Luật chơi cũ ở cuối màn Trận Đồ và ô Luật chơi của Khai Lộ đã bỏ vì trùng với Hướng dẫn (nội dung đã gộp vào guide); luật ngắn trong ván Trận Đồ cũng đã bỏ (Shan 20/11/2026), cùng các dòng gợi ý tĩnh trong màn chơi của trận đấu, Khai Lộ, Do Thám, Sử Lộ và Tầm Tướng Ký: gợi ý đưa hết vào Hướng dẫn. Bộ sưu tập địa danh nằm trong thẻ Chiến tích.
- **Văn phong** theo [Văn phong giao diện](../../00-overview/thuat-ngu.md#văn-phong-giao-diện): gọi bạn, câu ngắn có dấu chấm, tên chế độ hoa mọi chữ, tài nguyên viết thường. `tests/game/mode-guides.test.ts` kiểm tra đủ mười một chế độ, câu kết thúc bằng dấu chấm, không dùng "người chơi" và từ tiếng Anh; `tests/game/ui-wording.test.ts` quét cả nội dung này.
- **Màn khóa:** khách chưa đăng nhập chỉ thấy màn nhắc đăng nhập (`LoginGate`) của Tháp Thiên Mệnh, Trấn Ải, Nhật Lệnh, Quần Hùng, Tầm Tướng Ký, nên chưa thấy thẻ Hướng dẫn; mô tả ngắn ở màn khóa vẫn là `MODE_INFO`.

## 16. Ba mục nhóm chế độ ở Chiến trường (14/11/2026)

Shan yêu cầu chia chế độ của màn Chiến trường (`MenuScene.tsx`) thành ba nhóm **xếp dọc trong cùng một trang**, cuộn từ trên xuống: **Chiến đấu**, rồi **Giải đố**, cuối cùng **Sắp ra mắt** (Shan bỏ kiểu thẻ chỉ hiện một nhóm). Hàng nút ba nhóm là thanh dẫn bám ngay dưới header: bấm thì cuộn tới mục, cuộn thì nút của mục đang đọc sáng lên.

- **Chiến đấu** (trận ghép ô, dẫn đội tướng đánh nhau): Bình Loạn (thẻ to), Tháp Thí Luyện, Tháp Thiên Mệnh, Trấn Ải, Nhật Lệnh, Quần Hùng, Viễn Chinh.
- **Giải đố** (một người, không đọ sức đội hình): Trận Đồ (xếp quân, không đánh nhau), Khai Lộ, Do Thám, Sử Lộ (có trận ghép ô một chiều với quân giặc trấn cổng nhưng trục chính là đáp câu sử và mọi người như nhau), Tầm Tướng Ký (ghép yếu tố, không đánh nhau), Tam Quân Kỳ và Vây Thành Kỳ (đánh cờ, nhãn "Đánh cờ"; rời Sắp ra mắt ngày 23/11/2026).
- **Sắp ra mắt**: chỉ chế độ mới đang thiết kế, chưa phát hành (`UPCOMING`, theo hàng "Chế độ mới" của [lộ trình](../../09-roadmap/lo-trinh.md)); hiện chưa có thẻ nào (Shan bỏ Long Hổ Hội 28/11/2026). Chế độ đã phát hành nhưng tắt cờ ở một môi trường (ví dụ máy dev) vẫn nằm ở nhóm của nó với thẻ khóa, không chuyển sang mục này (Shan 14/11). Không còn chế độ nào thì hiện dòng báo trống.
- Mỗi chế độ khai báo `group` trong `MODES`; thêm chế độ mới phải chọn nhóm. Thanh dẫn là `nav` với liên kết neo `#home-battle`, `#home-puzzle`, `#home-soon` (kiểu `.ui-choice`, nút đang đọc mang `aria-current`), có số chế độ trên mỗi nút; mỗi mục có tiêu đề và một câu dẫn. Người dùng tắt chuyển động thì nhảy thẳng, không cuộn mượt.

## 17. Đại card cho mọi màn chế độ (16/11/2026)

Shan yêu cầu màn chính của mọi chế độ bọc trong một khung lớn như Sử ký Bình Loạn.

- **Lề trong (19/11/2026):** khung lớn có họa tiết góc 24px nên lề trong là 16px trên điện thoại, 28px từ 640px (`p-4 sm:p-7`); khung Doanh Trại và màn trận (`OrnateFrame` raised, góc 20px) dùng `p-4 sm:p-6`, để card bên trong không đè lên họa tiết góc.
- **Thành phần:** `ModeCard` trong `src/components/game-ui/ModeScreen.tsx`, lớp `.ui-mode-card` ở `src/styles/components.css` (cùng viền, vạch trong, nền gỗ và góc hoa văn với `.atlas-frame-wood` của Bình Loạn). Màn dùng `<ModeScreen card>` là banner, tab Chơi/Hướng dẫn và nội dung nằm trong một card.
- **Đang dùng:** Tháp Thí Luyện, Tháp Thiên Mệnh, Trấn Ải, Nhật Lệnh, Quần Hùng, Viễn Chinh, Trận Đồ, Khai Lộ, Do Thám, Sử Lộ, Tầm Tướng Ký (bọc `ModeCard` trực tiếp vì màn tự dựng `main`). Bình Loạn giữ khung Sử ký riêng; màn chuẩn bị Thao Luyện/Giao Tranh đã là một khung lớn trong `DemoGame.tsx`.
- Màn không phải chế độ chơi (Nhiệm vụ, Cửa Hàng, Công Trạng, màn khóa đăng nhập) không dùng card.
- Chế độ mới: dùng `<ModeScreen card>`.
