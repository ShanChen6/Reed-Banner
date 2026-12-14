# Theme Cờ Lau

> Trạng thái: **IMPLEMENTED**

Tham khảo cách tổ chức của [ShanVerse](https://github.com/ShanChen6/shanverse): bảng màu → token ngữ nghĩa → typography/base → component với variants. Reed Banner dùng **một theme Cờ Lau duy nhất**. Không thêm theme provider, bộ chọn dark/light hay font của ShanVerse.

## Cấu trúc

`src/app/globals.css` import các lớp theo thứ tự:

| File | Trách nhiệm |
| --- | --- |
| `src/styles/color.css` | Bảng màu gốc: mực, gỗ, đồng, vàng, sơn mài, giấy dó |
| `src/styles/theme.css` | Token theo vai trò: background, surface, primary, foreground, border, ring, trạng thái; bo góc và shadow |
| `src/styles/typography.css` | Một font family, cỡ chữ responsive, chiều cao dòng và tracking |
| `src/styles/base.css` | Quy tắc nền, chữ, focus, selection dùng toàn ứng dụng |
| `src/styles/components.css` | Hành vi control, trang trí nút sơn mài, nền màn chơi |
| `src/components/ui/` | Component nhỏ, mỗi loại một file; `index.ts` export API chung |
| `src/components/game-ui/` | Khung game dùng chung: khung 3 mức, góc hoa văn, khung màn và banner chế độ |
| `src/lib/cn.ts` | Ghép class bằng clsx và tailwind-merge; class của nơi gọi được ưu tiên |

Nguồn tham khảo: [semantic tokens](https://github.com/ShanChen6/shanverse/blob/main/src/styles/theme.css), [card composition](https://github.com/ShanChen6/shanverse/blob/main/src/components/ui/card.tsx), [button variants](https://github.com/ShanChen6/shanverse/blob/main/src/components/ui/button.tsx), [cn](https://github.com/ShanChen6/shanverse/blob/main/src/lib/cn.ts).

## Font và token

Dùng **Noto Serif** cho toàn bộ giao diện, phù hợp phong cách sử ký của Cờ Lau. Font variable lưu tại `src/app/fonts/NotoSerif.ttf`, tải qua `next/font/local` một lần ở root layout, hỗ trợ đầy đủ ký tự tiếng Việt và kèm giấy phép OFL. Tiêu đề/nội dung phân biệt bằng cỡ chữ và độ đậm. Các alias `font-sans`, `font-serif`, `font-heading`, `font-mono` đều trỏ tới cùng `--font-game`, giữ tương thích với giao diện cũ; không tải thêm family nào.

- Tiêu đề section: `text-heading`; tiêu đề lớn: `text-display`; chú thích: `text-caption`.
- Nội dung và tiêu đề dùng khoảng cách chữ tự nhiên. Nhãn viết hoa dùng tracking 0.02–0.06em. Tránh tracking tùy ý trên tiêu đề tiếng Việt.
- Nền: `bg-background`, `bg-surface`, `bg-surface-elevated`, `bg-surface-hover`, `bg-surface-selected`.
- Chữ: `text-foreground`, `text-foreground-secondary`, `text-muted`.
- Thao tác: `bg-primary text-primary-foreground`, `bg-secondary text-secondary-foreground`, `border-border`, `outline-ring`.
- Trạng thái: success, warning, danger, info có token chữ và nền riêng.
- Bo góc và bóng: `rounded-control`, `rounded-card`, `shadow-card`, `shadow-card-inset`.
- Chỉ ba mức bo góc (Shan chốt 28/11/2026): **12px** (`rounded-xl`, `rounded-card`) cho khung lớn đứng riêng (khung màn, card có góc hoa văn, hộp thoại); **8px** (`rounded-lg`, `rounded-control`) cho mọi card, ô lõm, nút, nhãn nằm bên trong khung; **tròn hẳn** (`rounded-full`) cho chip, huy hiệu, ảnh đại diện. Không dùng `rounded`, `rounded-sm`, `rounded-md`, `rounded-2xl`.

Chỉnh nhận diện chung tại `theme.css`; không khai báo mã màu tại component UI. Màu hệ nguyên tố, độ hiếm, bản đồ và hiệu ứng trận đấu vẫn là bảng màu chuyên biệt. Các biến cũ `--bg`, `--panel`, `--fg`, `--gold`, `--frame`, `--cell` là alias cho phần giao diện cũ. Tùy chọn hiển thị riêng có sẵn của màn chiến đấu được giữ nguyên; hệ thống này không thêm cơ chế đổi theme.

## Quy tắc chung (đồng bộ UI 05/11/2026)

Shan duyệt 05/11/2026 sau đợt kiểm kê 20 màn. Chuẩn lấy từ Chiến trường (Home V2) và Doanh Trại. Màn mới và màn được chuyển đổi dùng đúng các quy tắc này; màn cũ chuyển dần theo [lộ trình](../implementation/roadmap.md#4-đồng-bộ-ui-toàn-game-05112026).

| Phần | Quy tắc | Dùng |
| --- | --- | --- |
| Bề mặt | Gỗ tối là mặc định (chữ sáng). Giấy dó chỉ cho nội dung đọc dài (Bình Loạn, sử ký, luật chi tiết, thoại) và trạng thái đang chọn | `--wood*`, `--paper*`, `--ink*`; lớp Tailwind `bg-wood-panel`, `text-on-wood`, `text-ink` |
| Thư cuộn | Khối liên hệ footer và form tài khoản (đăng nhập, đăng ký, tài khoản, quên/đặt lại mật khẩu) là thư cuộn treo: dây son, trục gỗ đầu đồng, giấy dó mép rách, tua rua, ấn "Cờ Lau" (08/11/2026). Component đặt trên giấy bọc trong `.ui-on-paper` để đổi token sang chữ mực | `ParchmentScroll`, `ScrollSeal`, `.ui-on-paper` |
| Khung | 3 lớp (Shan chốt phương án B, 20/11/2026, thay phương án A cùng ngày): **khung ngoài** (khung màn `ModeScreen card`, banner `hero`, màn đứng riêng) có góc hoa văn và vạch vàng trong; **card lớn** là mọi khung `.ui-frame` đứng ngang hàng trong khung màn, cũng có vạch vàng trong và bốn góc hoa văn (CSS tự vẽ ở `::before`, không cần `level="raised"`); **ô lõm** bên trong card (danh sách, ô số liệu, bộ lọc) nền sẫm, không bóng, không góc. Khung lồng trong khung khác tự phẳng; ghi chú, thông báo một dòng thêm `.ui-frame--plain` để phẳng. Màn thông tin (Nhiệm vụ, Công Trạng, Ban Thưởng, 21/11/2026) cũng dùng `ModeScreen card` kèm `ModeBanner` để card lớn có góc như màn chế độ; khối "Thưởng hạng chờ nhận" là card lớn, mỗi kỳ chờ nhận là một ô lõm | `OrnateFrame level`, `FrameInset`, `FilterBar`, `.ui-frame--plain` |
| Bộ lọc | Tìm tên, lọc hệ, nghề… bọc trong một ô lõm `FilterBar`, đặt trên danh sách nó lọc | `FilterBar` |
| Hai cột | Hai cột cạnh nhau phải bằng đáy: cột ngắn đặt `ColumnFill` cuối cột (tranh/thơ lấp chỗ trống; chỗ trống dưới 5rem thì khung trên giãn tới đáy). Không `self-start` cho khung trong cột | `ColumnFill` |
| Nút chính | Sơn mài đỏ viền vàng; mỗi màn tối đa một | `Button` (mặc định `primary`) |
| Nút phụ | Gỗ sẫm viền đồng; nút chữ màu vàng cho thao tác nhỏ | `Button variant="secondary" \| "ghost"` |
| Áp dụng ở sảnh trận | Sảnh Giao Tranh/Thao Luyện (bố cục 19/11/2026: banner theo hệ, thẻ Thế trận, cột Chủ tướng và thẻ Ra trận dính bên phải): khung và hàng chọn là gỗ tối; chip đang chọn và khối luật chi tiết (Bộ 6 chủ động, bị động) là giấy dó chữ mực. Màu 7 hệ chỉ ở icon hệ, không viền phát sáng quanh ô chọn | `SetupLobby`, `SkillDetails paper` |
| Bề rộng và lề | Mọi màn chế độ cùng một cột nội dung thích ứng (`MODE_CONTENT_WIDTH`): 1280px dưới 1536px, 1440px từ 1536px (`2xl`), 1680px từ 1800px (`3xl`); màn nào cũng cùng lề ở mọi cỡ màn hình, lề 16px điện thoại / 24px máy tính, nền `.ui-mode-screen`. Không tự đặt `max-w-[…px]`, `px-*` hay nền `#hex`/`demo-bg` ở màn mới; prop `wide` của `ModeScreen` đã bỏ tác dụng (06/11/2026). Bàn cờ trong trận không nở theo (tối đa 46rem, 56rem ở `3xl`) để vừa chiều cao màn hình | `ModeScreen`, `.ui-mode-screen` |
| Cột cao bằng nhau | Màn chia cột trên máy tính (Nhật Lệnh, Quần Hùng, Tháp Thiên Mệnh, Trấn Ải, Tháp Thí Luyện, Khai Lộ từ 1280px, Trận Đồ khi đang chơi; Hợp Kích xếp một cột từ 21/11/2026: chọn tướng trên, liên kết dưới): cột không `self-start`, cột ngắn kết thúc bằng `ColumnFill` giãn hết chỗ trống để hai cột cao bằng nhau (Shan chọn 20/11/2026). Chế độ có tranh lấp cột (`public/art/column-fill/<chế độ>.webp`, khai `art` trong `src/app/game/columnFill.ts`) hiện tranh kèm thơ; chưa có tranh thì hiện mẹo chơi và thơ phiên âm. Chỗ trống dưới 11rem bỏ thơ, dưới 5rem ẩn thẻ. Điện thoại xếp một cột nên không hiện | `ColumnFill` |
| Màu viết tay | Cấm `bg-amber-*`, `text-rose-*`, `bg-[#hex]`… trong `src/app/game` và `src/components` (test `tests/game/ui-tokens.test.ts` chặn). Dùng token: lỗi `danger`/`danger-surface`, thành công `success`, thông tin `info`, cảnh báo `warning`, nền chữ `on-wood`/`title-on-wood`, nút vàng `bg-primary text-primary-foreground`. Chỉ số trong trận có token riêng `stat-hp` (máu), `stat-energy` (năng lượng), `stat-spirit` (tinh thần), `stat-rage` (nộ), `stat-shield` (khiên). Ngoại lệ: nút Google/GitHub theo thương hiệu, màu dữ liệu trên bản đồ/SVG (`WorldMap`, `ExpeditionScreen`) | `theme.css` |
| Mốc màn hình | Nhỏ nhất **360px** (chốt 07/11/2026); kiểm tra ở 360, 390, 768, 1024, 1280, 1536, 1800+. Không tràn ngang ở mọi mốc | Kiểm kê: [báo cáo](../../reports/ui-audit-2026-11-07/README.md) |
| Vùng chạm | Tối thiểu 44×44px trên màn cảm ứng bằng `pointer-coarse:min-h-11` (máy tính giữ gọn, `Button sm` 32px). Dùng `Button`, `ChoiceChip`, `Input` thay vì tự đặt `min-h-*`; liên kết chữ trong câu thêm `ui-link` (mở vùng chạm bằng `::after`); `summary` thêm `pointer-coarse:py-3.5` | `button.tsx`, `choice.tsx`, `input.tsx`, `.ui-link` |
| Cỡ chữ (chốt 07/11/2026) | (1) Chữ đọc và điều khiển ≥ 13px (`text-caption`); nội dung 15–16px. (2) Số liệu trong trận không đủ chỗ ở 360px thì **bớt nhãn hoặc xếp lại**, không giảm cỡ chữ dưới 13px. (3) Ngoại lệ duy nhất: chữ phủ lên biểu tượng (số phím, chi phí NL, cấp trên chân dung, huy hiệu) tối thiểu 11px và không được là nguồn thông tin duy nhất (phải có ở tooltip hoặc `aria-label`). (4) Không thêm mới `text-[9|10|11px]` ngoài ngoại lệ (3) | `text-caption`, `text-kicker` |
| Lựa chọn | Tab, chip, độ khó, ô chọn: chưa chọn gỗ viền đồng, đang chọn giấy dó chữ mực | `Tabs`, `ChoiceChip`, `choiceVariants()` |
| Màu có nghĩa | Vàng = tiền, phần thưởng; đỏ = hành động, máu; ngọc lục `--jade` = xong, đủ điều kiện; tro `--ash` = khóa. Màu 7 hệ chỉ dùng cho hệ | Không dùng xanh lá, tím, cam tùy màn |
| Chữ | Noto Serif; `text-heading` / `text-title` (20px) / nội dung 15–16px / `text-caption` (13px, nhỏ nhất); nhãn viết hoa `text-kicker` | Không dùng chữ 10–12px |
| Khoảng cách | Thang 4/8/12/16/24/32px; lề 16px điện thoại, 24px máy tính; bề rộng nội dung thích ứng 1280 → 1440 → 1680px (xem dòng "Bề rộng và lề") | `ModeScreen` |
| Biểu tượng | Icon vẽ tay cho nội dung game; icon tiện ích (mũi tên, chuyển trang) theo hình Lucide, lấy từ bộ chung `@/components/ui` (`ArrowLeftIcon`, `ArrowRightIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `FlagIcon` cho Đầu hàng, `XIcon` cho nút đóng và nút bỏ mục; icon thẻ `MapIcon`, `ScrollTextIcon`, `BookOpenIcon`, `SwordsIcon`, `CircleHelpIcon`; trạng thái `LockIcon`, `LockOpenIcon`, `CheckIcon`, `CrownIcon`; lọc `SlidersIcon`), không vẽ lại trong màn, không dùng ký tự `←`/`→`; không emoji | `src/components/ui/icons.tsx`, `src/app/game/art/` |
| Vừa một màn hình (Shan chốt 28/11/2026, mẫu ở Bình Loạn) | Từ 1280px màn chế độ cao đúng phần cửa sổ dưới header: `ModeScreen className="ui-mode-fit"` rồi khung màn đặt `xl:h-[var(--mode-fit-h)]`. Mọi thẻ (tab) của màn cùng chiều cao. Nội dung dài thì **chia trang** bằng `FitPages` (tự chia theo chiều cao, nút trang trước/sau và "Trang x/y" ở đáy khung), không cuộn trang; chỉ cuộn trong khung khi chưa chia được (ví dụ thoại nhiệm vụ), vùng cuộn chừa lề đáy (`xl:pb-6`) để card cuối không sát mép. Hướng dẫn dùng `ModeGuidePanel paged`. Báo thưởng dùng hộp giữa màn (`ResultModal`), không chèn khối trên đầu khung. Màn trận (mọi chế độ) cũng vừa khung: thêm `ui-mode-fit` khi đang đánh, bàn cờ co theo chỗ còn lại, cột thẻ tướng dài thì cuộn riêng trong cột. Đang đánh trên máy tính, máy tính bảng thì ẩn thanh đầu trận: Đầu hàng (và Đổi đội hình, Độ khó của Thao Luyện) thành nút chỉ icon bên phải thanh giờ; kỹ năng ở cột trái chỉ hiện icon, tên ở `title`. Màn có đại card: `ModeScreen card fit`, banner tranh thành dòng tiêu đề gọn (`ModeBanner compact`, chỉ số thành chip), `ModeGuideTabs fit` cho thẻ trải ngang và Hướng dẫn chia trang; thẻ chơi có tên riêng theo chế độ (`playLabel`, ví dụ "Chinh phạt") và icon (`playIcon`), màn hẹp chỉ còn icon. Các cột cao bằng nhau; lựa chọn phụ (hệ nghề thủ lĩnh, lọc tướng) mở bằng `FrameDialog`. Máy tính thấp (`SHORT_FIT_QUERY`, cao ≤860px) gọn thêm: ẩn chữ phụ, thu nhỏ chân dung và khúc danh sách. Cửa sổ thấp hơn 768px (có thanh dấu trang, taskbar) thì khung giữ tối thiểu 668px và trang cuộn phần còn lại, không cắt nội dung (Shan 29/11/2026). Dưới 1280px trang cuộn như cũ. Đã áp: Bình Loạn, Tháp Thí Luyện, Tháp Thiên Mệnh (29/11/2026: cột thân tháp, cột tầng hiện tại hoặc Khóa đội hình, cột đội hình hoặc chọn tướng; thẻ Công trạng tuần hai cột; máy tính thấp đưa danh sách tướng dự bị vào hộp "Chọn tướng ra trận"). Các chế độ còn lại (30/11/2026, theo lộ trình responsive Shan gửi): `ModeScreen card fit="scroll"` + `ModeBanner fit` (tự thành dòng gọn từ 1280px và khi cửa sổ cao ≤500px, chỉ bằng CSS) + `ModeGuideTabs fit`: thẻ đứng yên, phần dưới thẻ (`data-slot="mode-fit-body"`) chiếm chỗ còn lại của khung và tự cuộn khi dài; khung loại này giữ tối thiểu 480px thay 668px. Phần đó là container `mode-fit`: bàn cờ co theo `100cqh` (DuelLayout, Vây Thành Kỳ), bàn đo bằng JS dùng `fitAreaHeight` (Khai Lộ). Đã áp: Trấn Ải, Nhật Lệnh, Quần Hùng, Trận Đồ (sảnh), Tầm Tướng Ký, Viễn Chinh, Khai Lộ, Do Thám, Sử Lộ, Tam Quân Kỳ, Vây Thành Kỳ, Hành Thương Ký, Điền Trang Ký. Màn phụ (Shan chốt 12/12/2026 đưa cả 6 màn vào khung): Cửa Hàng đã áp làm mẫu (cột quầy đứng yên, nội dung quầy tự cuộn trong khung, bỏ footer); Nhiệm vụ, Ban Thưởng, Hợp Kích, Công Trạng cùng cách (bọc phần dưới banner trong `mode-fit-body`, con trực tiếp `shrink-0` để khung con không bị ép thấp, bỏ footer); Doanh Trại cũng vào khung (khung `xl:h-[var(--mode-fit-h)]`, thanh thẻ `StickyTabBar`, nội dung thẻ là `mode-fit-body`, thẻ Tướng quân hai cột cao bằng phần còn lại). Danh sách dài (Shan đồng ý 12/12/2026): từ 1280px chia trang, dưới 1280px cuộn trang (trừ danh sách rất dài như Xếp hạng); cuộn trong khung chỉ là lưới an toàn, nội dung đọc liền (nhật ký) vẫn cuộn. Số mục mỗi trang tự tính theo chỗ trống bằng `useFitPageSize` (lưới tướng `HeroGrid fit`, nút trang luôn ở đáy khung); đã áp ở Hợp Kích (hai cột chọn tướng | liên kết từ 1280px) , Kho đồ ở Doanh Trại (cột chi tiết cuộn riêng) và quầy Tướng ở Cửa Hàng | `ui-mode-fit`, `FitPages`, `DESKTOP_FIT_QUERY`, `FrameDialog` |
| Đổi thẻ không giật (Shan chốt 12/12/2026) | Dưới 1280px hàng thẻ của màn (Chơi/Hướng dẫn và thẻ riêng của chế độ) dính ngay dưới header khi cuộn (`StickyTabBar`, `.ui-tabbar-sticky`, đỉnh theo `--game-header-h`: 56px, 64px từ 768px, 0 khi cửa sổ cao ≤500px vì header không dính). Phần nội dung dưới thẻ cao tối thiểu bằng phần cửa sổ còn lại (`.ui-tab-body`) nên qua thẻ ngắn trang không co; đổi thẻ lúc thanh đang dính thì cuộn về đầu thẻ mới, thanh đứng yên. Ô số liệu của banner có sẵn từ đầu (xương khi đang tải) để banner không cao thêm khi tải xong. Kiểm bằng `e2e/layout-stability.spec.ts` ở 390×844, 844×390, 1024×768, 1366×768: CLS khi tải ≤0,05, đổi từng thẻ hàng thẻ không nhích quá 2px, từ 1280px màn vừa khung không cuộn trang (không so ảnh). Đã áp mọi màn có thẻ, kể cả Doanh Trại và Bình Loạn (hàng thẻ Sử ký tách khỏi header thành `StickyTabBar` riêng; đổi màn bằng thẻ thì không kéo trang về đầu card). Màn còn cuộn từ 1280px ghi ở `NOT_FIT_YET` trong test | `StickyTabBar` |
| Sân khấu cố định (Shan chốt 12/12/2026, mẫu ở màn trận) | Màn trận (mọi chế độ đánh, `DemoGame`) dựng ở khung thiết kế 1600×832 (cửa sổ 1600×900 trừ header) rồi co giãn đều theo phần cửa sổ dưới header, dư thì viền tối hai bên hoặc trên dưới, như web game vẽ trên canvas: mọi máy, toàn màn hay không, cùng một bố cục. Hệ số dưới 0,7 (cửa sổ nhỏ hơn khoảng 1120×650), màn dọc hoặc đang nhúng iframe thì dùng bố cục responsive như cũ. Bên trong `.ui-stage` biến thể `xl`, `2xl` luôn bật, `3xl`, `max-xl`, `max-2xl` luôn tắt (`@custom-variant` trong globals.css) nên bố cục không chạy theo cửa sổ; luật CSS theo cửa sổ của màn trận chép thêm một bản cho `.ui-stage`. Không viết `[@media(max-height:…)]` mới trong màn trận. Sảnh chế độ vẫn responsive | `FixedStage`, `useFixedStage` |
| Tương tác | Vòng focus vàng 2px, vùng chạm tối thiểu 44px, hover sáng nhẹ, bấm lún 1px. Nút, thẻ, ô chọn trong màn chế độ có `touch-action: manipulation`, không bôi đen chữ, không nháy nền khi chạm (máy tính bảng, điện thoại) | `.ui-mode-screen`, `.ui-button` |
| Cửa sổ cực thấp (cao ≤500px: điện thoại xoay ngang, bàn phím ảo) | Header gọn 48px và không dính đỉnh, cuộn là nhường chỗ cho phần chơi; banner tranh của màn `fit="scroll"` thành dòng tiêu đề gọn | `GameHeader`, `ModeBanner fit` |

Khung màn chế độ: `ModeScreen` bọc cả màn, `ModeBanner` là banner tranh (nhãn nhỏ, một câu mô tả, số liệu; tên chế độ mặc định chỉ cho trình đọc màn hình vì header đã hiện), `SectionTitle` cho tiêu đề khối, `.ui-action-bar` cho nút chính dính đáy trên điện thoại. Trang `/demo/ui` hiển thị mọi thành phần.

Không tự khai màu nút, tab, khung trong component màn; không thêm `bg-amber-*`, `bg-stone-*`, `#hex` mới. Các token riêng từng màn (`--atlas-*` Bình Loạn, `--bk-*` Doanh Trại, `--hdr-*` header) và các bí danh cũ (`--bg`, `--panel`, `--fg`, `--gold`, `--frame`, `--cell`) đã gộp hết vào token chung (07/11/2026); màn mới không được khai token riêng, chỉ thêm vào `theme.css` khi cần màu mới. CSS không viết mã `#hex` (test `ui-tokens` chặn): màu có độ trong suốt viết `color-mix(in srgb, var(--token) 40%, transparent)`; màu hiệu ứng/minh họa chưa có vai nằm ở nhóm `--tone-*`, `--black`, `--white` trong `theme.css`. **Ngoại lệ có chủ đích: mã màu của tranh vẽ bằng mã (`src/app/game/art/*.tsx` và các SVG minh họa như biểu tượng xu ở header, ornament, quân cờ Trận Đồ, bản đồ viễn chinh, thành và cờ trên bản đồ Bình Loạn) giữ nguyên hex, không gộp vào token** để màu tranh không bị lệch (Shan chốt 07/11/2026); chỉ màu giao diện (chữ, nền, viền, bóng đổ) dùng token.

## Nền card (Shan duyệt 29/11/2026)

Mỗi vai trò một nền; test `tests/game/ui-tokens.test.ts` chặn mức khác.

| Vai trò | Nền |
| --- | --- |
| Khung màn chế độ | `.ui-mode-card` (Sử ký Bình Loạn dùng `.atlas-frame-wood` cùng công thức) |
| Card trong màn | `.ui-frame` / `<OrnateFrame>`; nổi riêng: `level="raised"` |
| Hộp thoại `<dialog>`, bảng nổi không phải `.ui-frame` | `.ui-surface-wood` (cùng nền `.ui-frame`, không có `position: relative`) |
| Ô con trong card | `.ui-frame-inset` / `<FrameInset>`, hoặc `bg-wood-inset` + `border-frame-line-soft` |
| Đang chọn, nổi bật | `bg-frame-gold/15` + viền vàng; thẻ tướng: `.ui-hero-card[data-selected]` |
| Thành công, đã qua | `bg-jade/15` (`bg-jade/60` chỉ cho phần đã đầy của thanh) |
| Rãnh thanh, chip, phủ nhẹ | `bg-black/40` |
| Huy hiệu trên ảnh, phủ đậm, nền sau hộp thoại | `bg-black/70` |
| Thanh dính đáy (dock) | `bg-wood-lo/95` |
| Đọc dài, thư từ | `.ui-frame--paper` |
| Hộp kết quả | `.ui-result-modal` |

## Điện thoại (chốt 21/11/2026)

Shan duyệt sau đợt chụp 31 màn ở 390×844, 360×740 và 844×390 (ảnh ở thư mục dự án `demo/mobile-audit/`). Điện thoại là dưới 640px (`sm`); **màn ngang khi chơi** là chiều cao dưới 500px kèm hướng ngang (`@media (orientation: landscape) and (max-height: 499px)`, biến thể Tailwind `landscape-short:`). Phong cách giữ nguyên (card lớn góc hoa văn, ô con phẳng); chỉ đổi bố cục và độ dày khung. Máy tính không đổi. Các dòng ghi "lộ trình" chưa có code, làm theo thứ tự ở cột cuối.

| Quy tắc | Nội dung | Lộ trình |
| --- | --- | --- |
| Một lớp khung có góc | Trên điện thoại khung màn `ModeScreen card` bỏ viền ngoài và đệm, chỉ còn lề trang 12px; card lớn giữ góc hoa văn, đệm 14px; ô lõm đệm 10px. Nội dung rộng từ 340px trên màn 390px | Đã làm (`.ui-mode-card` trong `components.css`, `OrnateFrame` đệm `p-3.5 sm:p-5`) |
| Nút chính trong tầm ngón cái | Nút hành động của màn (Xuất quân, Vào trận, Mở lượt mới, Hợp Nguyên) nằm trong `.ui-action-bar` dính đáy, kèm một dòng tóm tắt lựa chọn. Một màn tối đa một thanh dính đáy | PR nền tảng, áp ở từng màn |
| Chơi trước, đọc sau | Shan chọn 5B: trên điện thoại bỏ tab Hướng dẫn, thay bằng nút "?" trên thanh tab mở `BottomSheet` hướng dẫn; lần đầu vào chế độ tự mở bảng này một lần (nhớ bằng localStorage). Phần "Bàn phím: …" trong Hướng dẫn ẩn khi `pointer: coarse`. Máy tính giữ tab Hướng dẫn | Đã làm ở `ModeGuideTabs`, Trận Đồ và Bình Loạn (`GuideSheetButton` cạnh bốn thẻ Sử ký, chữ thẻ thường thay vì in hoa trên điện thoại) |
| Tab một hàng | Thanh tab chế độ luôn một hàng, thiếu chỗ thì cuộn ngang; không lồng hai hàng tab, tab con đổi thành nút chuyển nhỏ trong card | Một hàng đã làm (`Tabs`); tab con chưa làm |
| Sảnh ba mức theo chiều cao | Shan chốt 12/12/2026: từ 1280px, cửa sổ cao từ 900px là bản đầy đủ; 700–899px bản gọn (biến thể Tailwind `fit-short:` trong `globals.css`, hook `SHORT_FIT_QUERY`): ảnh nhỏ, bỏ dòng phụ, ô co theo chỗ còn lại bằng container query (mẫu: Quân trấn tầng Tháp Thí Luyện, `.ui-foes`); dưới 700px khung giữ tối thiểu và cả trang cuộn. Không ô nào được cắt chữ ngầm (`overflow: hidden`); ô tự cuộn có mép mờ báo còn nội dung (`.ui-scroll-fade`, tự áp cho `mode-fit-body`). e2e `layout-stability` kiểm ở 1366×768 và 1920×900 (`expectNoClippedText`) | Đã làm (mẫu Tháp Thí Luyện; các màn khác dùng chung ngưỡng) |
| Cột mục | Màn phụ nhiều mục (Cửa Hàng, Nhiệm vụ từ 12/12/2026): cột trái 15rem liệt kê mục có icon, tên và một dòng ghi chú, bên phải một khung hiện mục đang chọn (`role="tablist"`, mũi tên đổi mục). Từ 1280px vừa khung, mục dài tự cuộn trong khung; dưới 1024px cột mục thành hàng ngang dính đỉnh, điện thoại chỉ icon (mục đang chọn chỉ sáng lên). Mục có thưởng chờ nhận hiện số màu ngọc. Cửa Hàng (Shan 15/12/2026): quầy Trang bị và Vật phẩm là lưới ô như Kho đồ (`ShopGrid`, `ShopCell` trong `src/app/game/shop/ShopGrid.tsx`), hiện hết hàng, lọc bằng ô thả xuống, bấm ô mở `FrameDialog` có chi tiết và nút Mua; quầy Tướng lọc "Tất cả" trước rồi tới từng nhóm, tướng đã có vẫn hiện, mờ, ghi "Đã sở hữu" và không bấm được | Đã làm |
| Hàng điều khiển cùng chiều cao | Shan 12/12/2026: ô tìm, chip và nút đứng chung một hàng thì cao bằng nhau; hàng dùng `items-stretch` (không `items-center`) để mọi phần tử giãn theo phần tử cao nhất | Đã làm (Tháp Thiên Mệnh; các hàng khác đã bằng nhau) |
| Thẻ chọn tướng, lưới đội hình | Shan chọn 12/12/2026: thẻ tướng đang chọn giữ nền gỗ tối, viền vàng sáng + dấu tích góc phải, không đổi sang giấy dó. Từ 13/12/2026 (Shan) mọi chỗ chọn tướng dùng một thẻ chữ nhật theo mẫu Doanh Trại (`HeroPickCard`, `src/app/game/art/HeroPickCard.tsx`, lớp `.ui-pick-card`, lưới `.ui-pick-grid` tự chia cột): tranh bán thân vuông (màn 700–899px là 5:4), dải "Cấp n", tên dưới; icon hệ và icon nghề ở góc trái trên; góc phải là nhãn riêng của màn hoặc dấu tích khi chọn; không bọc chân dung tròn trong thẻ nền. Đã áp: Doanh Trại, hai Tháp, Trấn Ải, Quần Hùng, Thư Hùng, Viễn Chinh, Hợp Kích, Cửa Hàng (chọn đội). Đội hình đang chọn là lưới 3×3 (`.ui-lineup`): ô đầu thủ lĩnh viền vàng, ô tướng bấm để bỏ (dấu X), ô trống viền đứt; lưới giãn lấp cột, nút khóa rộng hết cột ở đáy. Luật tĩnh không viết trong cột, chỉ ở Hướng dẫn | Đã làm (Tháp Thiên Mệnh) |
| Chuẩn bị theo bước (điện thoại) | Shan chọn 12/12/2026: dưới 640px màn chuẩn bị chia bước, mỗi bước một màn, không xếp chồng mọi khung thành trang dài. Thứ tự theo luật chế độ (khóa đội trước thì bước 1 chọn đội, bước 2 xem tháp/tầng). Bước sau thu đội đã chọn thành dải chân dung kèm nút "Sửa đội"; nút chính của bước nằm trong `.ui-action-bar` dính đáy với một dòng tóm tắt. Bộ lọc hệ, nghề vào hộp như máy tính. Dùng chung `usePrepSteps`, `PrepStepBar`, `PrepNextButton`, `PrepTeamStrip` (`src/components/game-ui/PrepSteps.tsx`) | Đã làm: Tháp Thiên Mệnh (đội → tháp), Tháp Thí Luyện (tầng → đội), Trấn Ải (đội → lượt mới), Viễn Chinh (sa bàn → chia quân), Quần Hùng Phá Doanh (đội → đối thủ); 15/12/2026 Shan chọn thêm thanh bước có số ở đỉnh (`PrepStepTrail`, bước đã qua bấm để quay lại) và nút quay lại cạnh nút Tiếp (`PrepBackButton`): Sử Lộ (mê cung → độ khó → tướng), Điền Trang Ký Đoạt bảo (nhà → sứ quân), Vây Thành Kỳ Luyện kỳ và Thư hùng (đối thủ, nguyên tố → ván cờ). Nhật Lệnh dùng ba thẻ con (Đề hôm nay, Điểm danh, Nhiệm vụ) |
| Công trạng hai cột | Shan chọn 12/12/2026: thẻ Công trạng từ 1280px chia hai cột (`BoardColumns` trong `leaderboard/boards.tsx`): trái thang bậc, phải thưởng hạng và bảng; khung cuối mỗi cột giãn chạm đáy khung màn (`.ui-board-cols`), bảng trống thì dòng trống nằm giữa khung. Dưới 1280px xếp chồng theo nội dung | Đã làm: Tháp Thiên Mệnh, Trấn Ải, Nhật Lệnh |
| Tên thẻ chơi theo việc | Thẻ chơi của chế độ mang tên động từ đúng việc người chơi làm, kèm icon: hai Tháp "Chinh phạt" (kiếm), Trấn Ải "Trấn thủ" (khiên, Shan chọn 12/12/2026), Nhật Lệnh "Lĩnh lệnh" (cuộn chiếu, 13/12/2026); thẻ Công trạng icon cúp, Hướng dẫn icon dấu hỏi | Đã làm ở hai Tháp, Trấn Ải, Nhật Lệnh |
| Thẻ trong màn chỉ icon | Shan chọn 12/12/2026: dưới 768px thẻ trong màn (quầy Cửa Hàng, thẻ Sử ký Bình Loạn, Chơi/Hướng dẫn, thẻ Doanh Trại, mục Nhiệm vụ) chỉ hiện icon, kể cả thẻ đang chọn: thẻ đang chọn chỉ đổi nền sáng, như app Facebook (Shan đổi cùng ngày). Chữ bọc trong `.ui-icon-label` (`components.css`), vẫn nằm trong DOM nên trình đọc màn hình và test theo tên vẫn thấy; nút có `title`. Thanh tab dưới giữ icon + chữ | Đã làm |
| Danh sách dài thu gọn | Card lặp (sa bàn, đối thủ, bậc thưởng) có dạng gọn một dòng 56–72px, ảnh nhỏ bên trái; bấm thì mở rộng. Chỉ mục đang chọn hiện ảnh lớn | Đã làm một phần: Ban Thưởng (`TierLadder collapsible`: chỉ bậc đang đứng, bậc chờ nhận và bậc kế, nút "Xem cả 6 bậc"), Viễn Chinh (sa bàn thành dải vuốt ngang, nút Xuất quân dính đáy bằng `.ui-action-bar`), Quần Hùng (thẻ đối thủ chỉ hàng chân dung). Chưa làm: Nhiệm vụ, chọn tướng Sử Lộ |
| Chọn từ danh sách lớn | Chọn tướng, nguyên liệu, đạo cụ mở `BottomSheet` cao 85% màn, lưới ảnh 4 cột, bộ lọc dính trên đầu; chọn xong đóng lại, kết quả hiện ngay cạnh ô vừa chọn | Đã làm ở Hợp Kích (bấm ô tướng mở bảng chọn, phần liên kết nằm ngay dưới ba ô) và Do Thám (chuẩn bị ván). Chưa làm: nguyên liệu Tầm Tướng Ký |
| Bàn cờ lấp ngang | Mọi bàn (trận, Khai Lộ, Do Thám, Sử Lộ, Trận Đồ) rộng bằng màn trừ lề 8px, khung bàn viền mỏng. Shan chọn 1A: bàn trận giữ 12×8 (ô 29px ở 390px, 27px ở 360px; khung ngoài màn trận phẳng bằng `.ui-frame--phone-flat`). Shan chọn 4A: bàn giải đố luôn vừa ngang, bàn dài hơn rộng (30×16) tự xoay khi màn dọc, ô dưới 24px thì cho chụm hai ngón để phóng to | Đã làm. Do Thám trên điện thoại bỏ mức ô tối thiểu 26px, bàn Khó 30×16 đổi hàng thành cột khi màn dọc (ô kề giữ nguyên nên số vẫn đúng; nhãn ô, mũi tên, Sấm báo hàng/cột theo bàn đang hiện), ô dưới 24px thì có nút +/− và chụm hai ngón (tối đa 250%). Khai Lộ, Sử Lộ, Trận Đồ vốn đã vừa ngang |
| Màn chơi vừa một màn hình | Màn trận và màn giải đố dùng `100dvh`, không cuộn trang khi đang chơi; ở 390×844 bàn cờ và hàng kỹ năng nằm trọn trong màn | Màn trận dọc đã làm (thẻ tướng một hàng chân dung + tên, kỹ năng biểu tượng trái tên phải, chữ trạng thái trùng thanh giờ chỉ còn cho trình đọc màn hình); màn giải đố chưa vừa một màn: Do Thám đưa phần chọn bậc và đạo cụ vào bảng trượt (nút "Nhập môn, 2 đạo cụ" trên hàng thao tác) nên sa bàn lên từ y≈970 còn y≈510 ở 390×844, vẫn cần cuộn qua banner |
| Màn trận ngang | Shan chọn 2A: bố cục riêng khi xoay ngang (biến thể Tailwind `landscape-short:`, lớp `.battle-live` trong `components.css`): ẩn header chung và sân khấu tướng (cả lúc hiện kết quả); thanh giờ, Đầu hàng, Đổi đội hình, độ khó chung một hàng trên cùng; bàn cờ giữa cao vừa màn (ô 29px ở 844×390); phe ta cột trái, đối thủ cột phải (thẻ mỏng: máu, NL, Nộ); 6 kỹ năng một dải dưới bàn cờ (biểu tượng trên, tên dưới) | Đã làm |
| Điều hướng | Shan chọn 3C: thanh tab dưới 5 mục (Chiến trường, Nhiệm vụ, Doanh trại, Cửa hàng, Thêm) và Chiến trường lưới 2 cột card nhỏ, chỉ Bình Loạn giữ card lớn. Thanh tab dưới ẩn trong màn trận và màn giải đố. Giao diện theo mẫu Shan gửi 15/12/2026: nền là tranh khung gỗ hoa văn Shan gửi (`public/art/ui/nav/bar.webp`), icon vẽ tay (`public/art/ui/nav/<tên>.webp`, bản sáng `<tên>-on.webp`), năm mục rộng bằng nhau, chữ nhãn 11px để icon nổi (ngoại lệ cỡ chữ Shan chọn), vạch mờ ngăn mục; thanh tự ẩn khi cuộn xuống, hiện lại ngay khi cuộn lên, luôn hiện ở đầu và cuối trang; mục đang mở nền sáng vàng, chữ vàng, icon bản sáng, hoa văn thoi ở mép dưới (`.ui-tab-bar` trong `components.css`) | Đã làm: `MobileTabBar` (chỉ hiện ở các màn trong `TAB_BAR_SCENES`), mục Thêm mở BottomSheet "Quân vụ" |
| Nút nổi tối đa một | Nút toàn màn hình vào header trên điện thoại; không nút nổi nào đè thanh dính đáy | Đã làm (mục trong `HeaderAccountMenu`) |
| Footer gọn | Thư cuộn và bảng liên kết chỉ ở Chiến trường; màn khác chỉ một dòng liên kết nhỏ | Đã làm (`GameFooter compact`) |
| Trang giới thiệu vuốt ngang | Shan chọn 15/12/2026: trang chủ và Cẩm nang dưới 640px không xếp chồng lưới thẻ thành trang dài; mỗi khối (chế độ chơi theo nhóm, sứ quân, nghề, hệ, ba bước một lượt, luật, nghề) là một hàng vuốt ngang có nam châm, thẻ sau ló mép phải. Hỏi đáp hiện bốn câu đầu, nút "Xem thêm câu hỏi" mở hết; mọi mục vẫn có trong HTML | Đã làm: lớp `swipe-row` (`src/styles/swipe.css`, cỡ thẻ đổi bằng `--swipe-item`), `ShowMore` (`src/app/home/ShowMore.tsx`); trang chủ dài 12.600px còn 6.400px ở 390px |
| Kiểm bằng test | `expectNoHorizontalOverflow` so với bề rộng máy (điện thoại tự nới `innerWidth` khi nội dung tràn nên so với `innerWidth` không bắt được); e2e `mobile`: ở 390×844 bàn cờ và hàng kỹ năng nằm trọn trong màn; ở 844×390 bàn cờ nằm trọn trong màn; nút chính mỗi chế độ trong màn đầu | Mỗi PR thêm phần kiểm của mình |

## Component dùng chung

```tsx
import {
  Button, Card, CardHeader, CardTitle,
  CardBody, CardFooter, FormField, Input,
} from "@/components/ui";

<Card padding="none" variant="elevated">
  <CardHeader>
    <CardTitle>Thông tin tài khoản</CardTitle>
  </CardHeader>
  <CardBody>
    <FormField label="Tên hiển thị">
      <Input name="name" required />
    </FormField>
  </CardBody>
  <CardFooter>
    <Button type="submit">Lưu</Button>
    <Button variant="outline">Hủy</Button>
  </CardFooter>
</Card>
```

| Component | API chính |
| --- | --- |
| `Card` | `as`: section/article/div; `variant`: default/elevated/inset; `padding`: default/none |
| `CardHeader`, `CardBody`, `CardFooter` | Composition với padding và đường ngăn thống nhất |
| `CardTitle` | Tiêu đề h2 theo token |
| `Button` | `variant`: primary (sơn mài)/secondary (gỗ viền đồng)/outline/ghost/danger/link, `ornate` là tên cũ của primary; `size`: sm/md/lg/icon; `fullWidth` |
| `Tabs`, `ChoiceChip`, `choiceVariants()` | Lựa chọn: `role=tab` + `aria-selected`, chip `aria-pressed`; mũi tên/Home/End chuyển tab |
| `OrnateFrame`, `FrameInset`, `FilterBar`, `FrameCorners` | `@/components/game-ui`; `level`: panel/raised/hero (trong khung màn, panel tự có góc như raised), `paper` |
| `ModeScreen`, `ModeBanner`, `SectionTitle` | `@/components/game-ui`; khung màn chế độ |
| `FitPages` | `@/components/game-ui`; chia khối nội dung thành trang vừa khung cao cố định (28/11/2026). `units`: mỗi khối là phần tử DOM (hoặc component chuyển `data-fit-unit` xuống thẻ gốc), `group` + `groupWrap` để khối cùng mục chung một khung (sang trang thì tiêu đề thêm "(tiếp)"), `footer` luôn hiện (nút chính), `enabled` (thường là `useMediaQuery(DESKTOP_FIT_QUERY)`), `tone` wood/paper. Khung cha phải cho chiều cao (`flex-1 min-h-0`). Đổi nội dung cần về trang đầu thì đặt `key` |
| `ResultModal` | `@/components/game-ui`; hộp kết quả cuối ván (Shan 21/11/2026): thắng, thua, hết màn hiện giữa màn bằng `<dialog>` (nổi trên cả vùng chơi phóng to), không chèn khối dưới bàn làm đẩy bố cục. `tone` win/lose/neutral (màu dòng nhỏ trên tiêu đề), `kicker`, `title`, `actions` (nút chính đặt `autoFocus`), `size` sm/md (md khi có ảnh). Có `onDismiss` thì Esc, bấm nền và nút "Xem lại bàn" đóng hộp để xem bàn; không có thì bắt chọn hành động (ví dụ "Sang màn"). Đang dùng ở Do Thám, Khai Lộ, Trận Đồ |
| `Skeleton`, `SkeletonText`, `ModeSkeleton`, `ModeLoading` | `@/components/game-ui`; khung xương khi tải (20/11/2026): không dùng dòng chữ "Đang tải…". Màn chế độ dùng `ModeSkeleton` (14/12/2026 theo giao diện vừa khung: banner gọn, hàng thẻ chia đều, phần chơi chia cột theo `layout` three/split/wide/side/map; `chrome={false}` khi màn đã có banner và thẻ; màn có thẻ Hướng dẫn truyền `guide={guideFirst(scene)}` (Shan 15/12/2026): lần đầu vào chế độ trong phiên màn mở ở Hướng dẫn nên khung xương vẽ khung Hướng dẫn thay cột chơi, điện thoại vẫn vẽ cột chơi; Doanh Trại có khung xương riêng `BarracksSkeleton` trong `ProfileScreen.tsx` giống khung thật); màn có footer dùng `ModeLoading` (cao ít nhất một màn hình để footer không nhảy, nhận `error`); bảng xếp hạng dùng `BoardLoading`. Luôn kèm nhãn cho trình đọc màn hình; giảm chuyển động thì đứng yên (`.ui-skeleton`) |
| `buttonVariants()` | Dùng cùng style với Link, SceneLink, a |
| `Input`, `Select` | Thuộc tính native, ref, sự kiện, validation, disabled và aria-invalid. `Select` là ô chọn duy nhất của game (20/11/2026): gỗ lõm viền đồng, mũi tên vàng; `uiSize="sm"` cho hàng lọc, `active` khi đang lọc khác mặc định (viền vàng). Chrome/Edge (`appearance: base-select`) vẽ cả bảng xổ xuống cùng kiểu gỗ, mục đang chọn là giấy dó chữ mực; trình duyệt khác giữ bảng của hệ điều hành. Không viết `<select>` thô |
| `FormField` | Label bao quanh control, hint tùy chọn |
| `Alert` | error/warning/success/info; role alert cho lỗi, status cho thông báo |
| `Badge` | default/muted/success/warning/danger |
| `Divider` | Đường ngăn có chữ ở giữa |
| `Pagination`, `usePagedItems`, `PageControls` | Import riêng từ `@/components/ui/Pagination`. `Pagination` cho API cursor (busy, nhãn, className); `usePagedItems(items, pageSize)` + `PageControls` cắt trang danh sách có sẵn ở client, hiện "Trang x/y", ẩn khi chỉ một trang. Trải `{...paged.listProps}` lên phần tử bọc danh sách để trang ít mục (trang cuối) giữ chiều cao trang đầy, nút phân trang và khối bên dưới không nhảy |

`Button` mặc định `type="button"`; nút gửi form phải đặt `type="submit"`. Dùng link thật khi điều hướng; không bọc link bên trong button. `Pagination` nhận hasPrevious/hasNext/onPrevious/onNext; logic cursor và truy vấn nằm ở màn gọi. Danh sách dài (thẻ bán, túi đồ, lưới tướng) cắt trang bằng `usePagedItems` thay vì bắt người chơi cuộn; đặt `key` theo bộ lọc để về trang đầu khi đổi lọc.

Component không có hook dùng được ở cả server và client. Pagination có client boundary riêng, không đưa toàn bộ UI vào client bundle. ClassName được merge theo nhóm utility: ví dụ `CardBody className="p-6"` thay p-4 mặc định, `Button className="text-sm"` thay cỡ chữ mặc định nhưng giữ màu chữ. Các utility typography riêng của Cờ Lau được khai báo trong cấu hình merge để không bị nhầm với màu chữ.

## Áp dụng

Các màn tài khoản, hồ sơ, chiến dịch, cửa hàng/trang bị, nhiệm vụ, thử thách ngày, sinh tồn, đấu trường, tháp và bảng xếp hạng đã dùng UI chung. AuthCard và bảng xếp hạng dùng card composition. Các màn có nền radial dùng `ui-screen` hoặc `ui-screen ui-screen--cool` để thống nhất bố cục và màu nền.

Khi thêm màn mới, ưu tiên token và component này trước khi tạo style riêng. Chỉ tách component theo nghiệp vụ khi có dữ liệu/hành vi riêng; không đưa logic game vào primitive UI.
