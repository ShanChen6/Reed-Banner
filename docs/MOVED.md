# Đường dẫn đã chuyển

> Cập nhật: 24/12/2026
> Trạng thái: **REFERENCE** — tra đường dẫn đã chuyển hoặc đã xóa.

Prompt, ghi chú hoặc commit cũ còn nhắc một đường dẫn không còn tồn tại thì tra ở đây:

- **Đã chuyển:** mở đường dẫn mới; lịch sử theo được bằng `git log --follow <đường dẫn mới>`.
- **Đã xóa:** tài liệu hết hiệu lực được xóa thay vì lưu trữ ([quy định](00-overview/quy-dinh-tai-lieu.md#5-thêm-chuyển-gộp-xóa-file)). Xem lại nội dung bằng `git log --all -- <đường dẫn>` rồi `git show <commit>^:<đường dẫn>`. Đó không phải luật hiện hành.

## 14/11/2026 — Sử Lộ có code

| Đường dẫn cũ | Đường dẫn mới |
|---|---|
| `docs/02-game-modes/future/su-lo.md` | [`docs/02-game-modes/su-lo/gdd.md`](02-game-modes/su-lo/gdd.md) |

## 12/11/2026 — chuyển tài liệu chế độ đã có code ra khỏi `future/`

| Đường dẫn cũ | Đường dẫn mới |
|---|---|
| `docs/02-game-modes/campaign/chapter-2-sources.md` | [`docs/02-game-modes/campaign/history-sources.md`](02-game-modes/campaign/history-sources.md#6-ghi-chú-nguồn-chương-ii-m05m08) |
| `docs/02-game-modes/campaign/chapter-3-sources.md` | [`docs/02-game-modes/campaign/history-sources.md`](02-game-modes/campaign/history-sources.md#7-ghi-chú-nguồn-chương-iii-m11m13) |
| `docs/02-game-modes/future/02-binh-phap-gdd.md` | [`docs/02-game-modes/tran-do/gdd.md`](02-game-modes/tran-do/gdd.md) |
| `docs/02-game-modes/future/24-khai-lo-gdd.md` | [`docs/02-game-modes/khai-lo/gdd.md`](02-game-modes/khai-lo/gdd.md) |
| `docs/02-game-modes/future/14-tam-tuong-ky-design-freeze.md` | [`docs/02-game-modes/tam-tuong-ky/design-freeze.md`](02-game-modes/tam-tuong-ky/design-freeze.md) |
| `docs/02-game-modes/future/16-tam-tuong-ky-lt02-engine.md` | [`docs/02-game-modes/tam-tuong-ky/engine.md`](02-game-modes/tam-tuong-ky/engine.md) |
| `docs/02-game-modes/future/17-tam-tuong-ky-lt04-server.md` | [`docs/02-game-modes/tam-tuong-ky/server.md`](02-game-modes/tam-tuong-ky/server.md) |
| `docs/02-game-modes/future/18-tam-tuong-ky-lt05-pack-1.md` | [`docs/02-game-modes/tam-tuong-ky/goi-1.md`](02-game-modes/tam-tuong-ky/goi-1.md) |
| `docs/02-game-modes/future/19-tam-tuong-ky-lt06-ranked.md` | [`docs/02-game-modes/tam-tuong-ky/hang-tuan.md`](02-game-modes/tam-tuong-ky/hang-tuan.md) |
| `docs/02-game-modes/future/21-tam-tuong-ky-pack-2.md` | [`docs/02-game-modes/tam-tuong-ky/goi-2.md`](02-game-modes/tam-tuong-ky/goi-2.md) |
| `docs/02-game-modes/future/22-tam-tuong-ky-pack-3.md` | [`docs/02-game-modes/tam-tuong-ky/goi-3.md`](02-game-modes/tam-tuong-ky/goi-3.md) |
| `docs/02-game-modes/future/23-tam-tuong-ky-can-bang-va-canh-bao.md` | [`docs/02-game-modes/tam-tuong-ky/can-bang-va-canh-bao.md`](02-game-modes/tam-tuong-ky/can-bang-va-canh-bao.md) |
| `docs/02-game-modes/future/13-quan-hung-pvp-truc-tiep.md` | [`docs/02-game-modes/future/quan-hung-pvp-truc-tiep.md`](02-game-modes/future/quan-hung-pvp-truc-tiep.md) |

## 27/10/2026 — DOC-02 chuyển tài liệu sang thư mục theo domain

| Đường dẫn cũ | Đường dẫn mới |
|---|---|
| `docs/art/nguyen-bac-boxes.json` | [`docs/06-art/nhan-vat/nguyen-bac-boxes.json`](06-art/nhan-vat/nguyen-bac-boxes.json) |
| `docs/art/nguyen-bac.md` | [`docs/06-art/nhan-vat/nguyen-bac.md`](06-art/nhan-vat/nguyen-bac.md) |
| `docs/campaign-v2/balance-report.md` | [`docs/02-game-modes/campaign/balance-report.md`](02-game-modes/campaign/balance-report.md) |
| `docs/campaign-v2/chapter-2-sources.md` | [`docs/02-game-modes/campaign/history-sources.md`](02-game-modes/campaign/history-sources.md#6-ghi-chú-nguồn-chương-ii-m05m08) |
| `docs/campaign-v2/chapter-3-sources.md` | [`docs/02-game-modes/campaign/history-sources.md`](02-game-modes/campaign/history-sources.md#7-ghi-chú-nguồn-chương-iii-m11m13) |
| `docs/campaign-v2/contracts.md` | [`docs/02-game-modes/campaign/contracts.md`](02-game-modes/campaign/contracts.md) |
| `docs/campaign-v2/design-freeze.md` | [`docs/02-game-modes/campaign/design-freeze.md`](02-game-modes/campaign/design-freeze.md) |
| `docs/campaign-v2/history-sources.md` | [`docs/02-game-modes/campaign/history-sources.md`](02-game-modes/campaign/history-sources.md) |
| `docs/campaign-v2/mission-matrix.md` | [`docs/02-game-modes/campaign/mission-matrix.md`](02-game-modes/campaign/mission-matrix.md) |
| `docs/campaign-v2/narrative-bible.md` | [`docs/02-game-modes/campaign/narrative-bible.md`](02-game-modes/campaign/narrative-bible.md) |
| `docs/campaign-v2/recruits.md` | [`docs/02-game-modes/campaign/design-freeze.md`](02-game-modes/campaign/design-freeze.md#12-mốc-tuyển-tướng-đồng-hành) |
| `docs/campaign-v2/reset-policy.md` | [`docs/02-game-modes/campaign/reset-policy.md`](02-game-modes/campaign/reset-policy.md) |
| `docs/campaign-v2/ui/09-chot-giao-dien-ban-do-toan-canh.md` | [`docs/05-ui-ux/campaign/09-chot-giao-dien-ban-do-toan-canh.md`](05-ui-ux/campaign/09-chot-giao-dien-ban-do-toan-canh.md) |
| `docs/campaign-v2/ui/audio-todo/README.md` | [`docs/05-ui-ux/campaign/audio-todo/README.md`](05-ui-ux/campaign/audio-todo/README.md) |
| `docs/campaign-v2/ui/README.md` | [`docs/05-ui-ux/campaign/README.md`](05-ui-ux/campaign/README.md) |
| `docs/campaign-v2/warlord-matrix.md` | [`docs/02-game-modes/campaign/warlord-matrix.md`](02-game-modes/campaign/warlord-matrix.md) |
| `docs/cau-hoi-mo.md` | [`docs/09-roadmap/cau-hoi-mo.md`](09-roadmap/cau-hoi-mo.md) |
| `docs/design/00-tong-quan.md` | [`docs/00-overview/tong-quan.md`](00-overview/tong-quan.md) |
| `docs/design/01-ban-co.md` | [`docs/01-gameplay/ban-co.md`](01-gameplay/ban-co.md) |
| `docs/design/02-tran-dau.md` | [`docs/01-gameplay/tran-dau.md`](01-gameplay/tran-dau.md) |
| `docs/design/03-tai-nguyen-cong-thuc.md` | [`docs/01-gameplay/tai-nguyen-cong-thuc.md`](01-gameplay/tai-nguyen-cong-thuc.md) |
| `docs/design/04-hieu-ung.md` | [`docs/01-gameplay/hieu-ung.md`](01-gameplay/hieu-ung.md) |
| `docs/design/05-nguyen-to.md` | [`docs/01-gameplay/nguyen-to.md`](01-gameplay/nguyen-to.md) |
| `docs/design/06-nhan-vat-ky-nang.md` | [`docs/03-characters/ky-nang/mo-hinh-nhan-vat.md`](03-characters/ky-nang/mo-hinh-nhan-vat.md) |
| `docs/design/07-trang-bi.md` | [`docs/04-equipment/trang-bi.md`](04-equipment/trang-bi.md) |
| `docs/design/08-tien-trinh-kinh-te.md` | [`docs/01-gameplay/tien-trinh-kinh-te.md`](01-gameplay/tien-trinh-kinh-te.md) |
| `docs/design/09-che-do-choi.md` | [`docs/02-game-modes/README.md`](02-game-modes/README.md) |
| `docs/design/10-ai.md` | [`docs/01-gameplay/ai.md`](01-gameplay/ai.md) |
| `docs/design/11-giao-dien.md` | [`docs/05-ui-ux/screens/battle.md`](05-ui-ux/screens/battle.md) |
| `docs/design/12-ky-nang-nhan-vat-chinh.md` | [`docs/03-characters/ky-nang/preset-ai-he-cu.md`](03-characters/ky-nang/preset-ai-he-cu.md) |
| `docs/design/13-hinh-anh.md` | [`docs/06-art/art-bible.md`](06-art/art-bible.md) |
| `docs/design/14-nhan-vat.md` | [`docs/03-characters/danh-sach-nhan-vat.md`](03-characters/danh-sach-nhan-vat.md) |
| `docs/design/15-ke-hoach-do-hoa.md` | [`docs/06-art/ke-hoach-do-hoa.md`](06-art/ke-hoach-do-hoa.md) |
| `docs/design/17-prompt-do-hoa.md` | [`docs/06-art/prompts/do-hoa.md`](06-art/prompts/do-hoa.md) |
| `docs/design/19-codex-do-hoa.md` | [`docs/06-art/prompts/codex-rig-nhan-vat.md`](06-art/prompts/codex-rig-nhan-vat.md) |
| `docs/design/22-ky-nang-chase.md` | [`docs/03-characters/ky-nang/README.md`](03-characters/ky-nang/README.md) |
| `docs/design/23-can-bang-f.md` | [`docs/03-characters/ky-nang/README.md`](03-characters/ky-nang/README.md) (gộp vào cuối file) |
| `docs/design/data/ky-nang-dong-hanh.md` | [`docs/03-characters/ky-nang/data/ky-nang-dong-hanh.md`](03-characters/ky-nang/data/ky-nang-dong-hanh.md) |
| `docs/design/data/skill-chase-v3.json` | [`docs/03-characters/ky-nang/data/skill-chase-v3.json`](03-characters/ky-nang/data/skill-chase-v3.json) |
| `docs/design/data/skill-chase-v3.md` | [`docs/03-characters/ky-nang/data/skill-chase-v3.md`](03-characters/ky-nang/data/skill-chase-v3.md) |
| `docs/design/equipment-enhancement-todo.md` | [`docs/04-equipment/cuong-hoa-todo.md`](04-equipment/cuong-hoa-todo.md) |
| `docs/design/v4-2/00-bao-cao.md` | [`docs/06-art/prompts/v4-2/00-bao-cao.md`](06-art/prompts/v4-2/00-bao-cao.md) |
| `docs/design/v4-2/01-chinh-lich-su-su-quan.md` | [`docs/06-art/prompts/v4-2/01-chinh-lich-su-su-quan.md`](06-art/prompts/v4-2/01-chinh-lich-su-su-quan.md) |
| `docs/design/v4-2/02-tuong-thuong-kim-moc-thuy.md` | [`docs/06-art/prompts/v4-2/02-tuong-thuong-kim-moc-thuy.md`](06-art/prompts/v4-2/02-tuong-thuong-kim-moc-thuy.md) |
| `docs/design/v4-2/03-tuong-thuong-hoa-tho-loi-phong.md` | [`docs/06-art/prompts/v4-2/03-tuong-thuong-hoa-tho-loi-phong.md`](06-art/prompts/v4-2/03-tuong-thuong-hoa-tho-loi-phong.md) |
| `docs/design/v4-2/04-cung-thu-sat-thu.md` | [`docs/06-art/prompts/v4-2/09-14-heroes-character-and-frame-prompts-v4-3.md`](06-art/prompts/v4-2/09-14-heroes-character-and-frame-prompts-v4-3.md) |
| `docs/design/v4-2/06-weapon-reference-sheets-v1.md` | [`docs/06-art/prompts/v4-2/06-weapon-reference-sheets-v1.md`](06-art/prompts/v4-2/06-weapon-reference-sheets-v1.md) |
| `docs/design/v4-2/07-medium-weapon-design-proposals.md` | [`docs/06-art/prompts/v4-2/07-medium-weapon-design-proposals.md`](06-art/prompts/v4-2/07-medium-weapon-design-proposals.md) |
| `docs/design/v4-2/08-new-professions-14-skill-kits.md` | [`docs/06-art/prompts/v4-2/08-new-professions-14-skill-kits.md`](06-art/prompts/v4-2/08-new-professions-14-skill-kits.md) |
| `docs/design/v4-2/09-14-heroes-character-and-frame-prompts-v4-3.md` | [`docs/06-art/prompts/v4-2/09-14-heroes-character-and-frame-prompts-v4-3.md`](06-art/prompts/v4-2/09-14-heroes-character-and-frame-prompts-v4-3.md) |
| `docs/design/v4-2/11-four-historical-heroes-skill-design.md` | [`docs/06-art/prompts/v4-2/11-four-historical-heroes-skill-design.md`](06-art/prompts/v4-2/11-four-historical-heroes-skill-design.md) |
| `docs/design/v4-2/12-four-historical-heroes-character-prompts.md` | [`docs/06-art/prompts/v4-2/12-four-historical-heroes-character-prompts.md`](06-art/prompts/v4-2/12-four-historical-heroes-character-prompts.md) |
| `docs/dual-tower/00-02-rules.md` | [`docs/02-game-modes/dual-tower/00-02-rules.md`](02-game-modes/dual-tower/00-02-rules.md) |
| `docs/dual-tower/03-01-daily-sweep-state.md` | [`docs/02-game-modes/dual-tower/03-01-daily-sweep-state.md`](02-game-modes/dual-tower/03-01-daily-sweep-state.md) |
| `docs/dual-tower/04-06-destiny-boons.md` | [`docs/02-game-modes/dual-tower/04-06-destiny-boons.md`](02-game-modes/dual-tower/04-06-destiny-boons.md) |
| `docs/dual-tower/05-03-destiny-leaderboard.md` | [`docs/02-game-modes/dual-tower/05-03-destiny-leaderboard.md`](02-game-modes/dual-tower/05-03-destiny-leaderboard.md) |
| `docs/dual-tower/05-04-destiny-stones.md` | [`docs/02-game-modes/dual-tower/05-04-destiny-stones.md`](02-game-modes/dual-tower/05-04-destiny-stones.md) |
| `docs/dual-tower/06-04-final-acceptance.md` | [`docs/02-game-modes/dual-tower/06-04-final-acceptance.md`](02-game-modes/dual-tower/06-04-final-acceptance.md) |
| `docs/dual-tower/06-05-feature-flags.md` | [`docs/02-game-modes/dual-tower/06-05-feature-flags.md`](02-game-modes/dual-tower/06-05-feature-flags.md) |
| `docs/dual-tower/06-06-neon-staging-runbook.md` | [`docs/02-game-modes/dual-tower/06-06-neon-staging-runbook.md`](02-game-modes/dual-tower/06-06-neon-staging-runbook.md) |
| `docs/dual-tower/player-help.md` | [`docs/02-game-modes/dual-tower/player-help.md`](02-game-modes/dual-tower/player-help.md) |
| `docs/game-modes/02-binh-phap-gdd.md` | [`docs/02-game-modes/tran-do/gdd.md`](02-game-modes/tran-do/gdd.md) |
| `docs/lo-trinh.md` | [`docs/09-roadmap/lo-trinh.md`](09-roadmap/lo-trinh.md) |
| `docs/nhat-ky-thay-doi.md` | [`docs/decisions/changelog.md`](decisions/changelog.md) |
| `docs/survival-v1.1/02-rules-state-machine.md` | [`docs/02-game-modes/survival/02-rules-state-machine.md`](02-game-modes/survival/02-rules-state-machine.md) |
| `docs/survival-v1.1/03-data-architecture.md` | [`docs/02-game-modes/survival/03-data-architecture.md`](02-game-modes/survival/03-data-architecture.md) |
| `docs/survival-v1.1/23-balance-report.md` | [`docs/02-game-modes/survival/23-balance-report.md`](02-game-modes/survival/23-balance-report.md) |
| `docs/tech/ha-tang.md` | [`docs/07-architecture/ha-tang.md`](07-architecture/ha-tang.md) |
| `docs/tech/kien-truc.md` | [`docs/07-architecture/kien-truc.md`](07-architecture/kien-truc.md) |
| `docs/theme.md` | [`docs/05-ui-ux/design-system/theme.md`](05-ui-ux/design-system/theme.md) |
| `docs/ui-design-system/game-mode-ui-spec.md` | [`docs/05-ui-ux/design-system/game-mode-ui-spec.md`](05-ui-ux/design-system/game-mode-ui-spec.md) |
| `docs/ui-design-system/README.md` | [`docs/05-ui-ux/design-system/README.md`](05-ui-ux/design-system/README.md) |
| `docs/README.md` mục Thuật ngữ | [`docs/00-overview/thuat-ngu.md`](00-overview/thuat-ngu.md) |

## Thay thiết kế Xạ thủ — 30/10/2026

Các bản dưới đây bị xóa theo yêu cầu người dùng; tra lịch sử Git khi cần. Không khôi phục prompt cũ vào nguồn sản xuất.

| Đường dẫn cũ | Đường dẫn mới |
|---|---|
| `docs/06-art/prompts/v4-2/04-cung-thu-sat-thu.md` | [`docs/06-art/prompts/v4-2/09-14-heroes-character-and-frame-prompts-v4-3.md`](06-art/prompts/v4-2/09-14-heroes-character-and-frame-prompts-v4-3.md) |
| `docs/06-art/prompts/v4-2/19-archer-gameplay-art-v4-5-qa.md` | [`docs/06-art/prompts/v4-2/08-new-professions-14-skill-kits.md`](06-art/prompts/v4-2/08-new-professions-14-skill-kits.md) |

## Đã xóa

| Đường dẫn | Lý do |
|---|---|
| `docs/02-game-modes/campaign/final-acceptance.md` | Xóa 24/12/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong (Campaign V2 đã phát hành) |
| `docs/campaign-v2/final-acceptance.md` | Xóa 24/12/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong (đã chuyển thành `docs/02-game-modes/campaign/final-acceptance.md` rồi xóa) |
| `docs/02-game-modes/tam-tuong-ky/nghiem-thu.md` | Xóa 24/12/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong (Tầm Tướng Ký đã merge vào `develop`) |
| `docs/02-game-modes/future/20-tam-tuong-ky-lt07-acceptance.md` | Xóa 24/12/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong (đã chuyển thành `docs/02-game-modes/tam-tuong-ky/nghiem-thu.md` rồi xóa) |
| `docs/05-ui-ux/implementation/roadmap.md` | Xóa 24/12/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong (lộ trình UI-00…09, đồng bộ UI-S1…S8 và Bản 2 V2-01…07 đều đã làm) |
| `docs/ui-design-system/implementation-roadmap.md` | Xóa 24/12/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong (đã chuyển thành `docs/05-ui-ux/implementation/roadmap.md` rồi xóa) |
| `docs/reports/professions-2026-10-30/README.md` | Xóa 24/12/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong (bằng chứng nghiệm thu Xạ thủ/Sát thủ; xóa cùng `scripts/profession-acceptance.ts`) |
| `docs/reports/ui-audit-2026-11-07/README.md` | Xóa 24/12/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong (kiểm kê trước đợt đồng bộ UI; công cụ `scripts/ui-audit.mjs` vẫn giữ) |
| `docs/reports/binh-loan-audit-2026-11-07/README.md` | Xóa 24/12/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong (đánh giá Bình Loạn 07/11, các màn đã làm lại sau đó) |
| `docs/06-art/ho-so-master-chat.md` | Xóa 24/12/2026: ngữ cảnh dán cho phiên chat cũ; kiến trúc rig ở [kế hoạch đồ họa](06-art/ke-hoach-do-hoa.md) và `src/app/game/stage/rigs/` |
| `docs/reports/2026-11-11-destiny-v2-balance.md` | Xóa 17/11/2026: đo khi địch theo cấp cao nhất của roster; thay bằng [báo cáo 17/11/2026](reports/2026-11-17-destiny-cap-theo-tang-balance.md) |
| `docs/02-game-modes/campaign/qa-chapter-1.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/campaign/regression-report.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/dual-tower/00-01-audit.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/dual-tower/00-03-migration-plan.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/dual-tower/02-06-trial-content-report.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/dual-tower/03-02-stone-economy.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/dual-tower/06-01-regression.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/dual-tower/06-02-trial-qa.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/dual-tower/06-03-balance.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/dual-tower/06-07-post-merge-verification.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/future/01-mode-portfolio.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/03-binh-phap-architecture.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/04-binh-phap-ui-art.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/05-binh-phap-balance-qa.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/06-towers-survival-future.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/07-implementation-roadmap.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/08-liet-truyen-gdd.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/09-liet-truyen-recipes.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/10-liet-truyen-architecture.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/11-liet-truyen-ui-art.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/12-liet-truyen-qa-roadmap.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/README.md` | Xóa 12/11/2026: đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/02-game-modes/future/prompts/BP-00.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/BP-01.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/BP-02.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/BP-03.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/BP-04.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/BP-05.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/LT-00.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/LT-01.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/LT-02.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/LT-03.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/LT-04.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/LT-05.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/future/prompts/TW-FUTURE.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/02-game-modes/survival/01-current-state-audit.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/survival/22-qa-report.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/survival/24-final-acceptance.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/03-characters/ky-nang/lich-su/20-cai-to-ky-nang.md` | Xóa 12/11/2026: bản cũ đã có bản thay |
| `docs/03-characters/ky-nang/lich-su/21-combo-dong-doi.md` | Xóa 12/11/2026: bản cũ đã có bản thay |
| `docs/05-ui-ux/campaign/01-hien-trang.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/02-giao-dien-nguoi-choi.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/03-contract-va-kien-truc.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/04-lo-trinh-tung-buoc.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/05-asset-prompts.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/06-nghiem-thu.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/08-atlas-sach-mo-asset-production.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/11-map-00-audit.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/polish-v2/QA-P10.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/polish-v2/README.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P00.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P01.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P02.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P03.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P04.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P05.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P06.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P07.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P08.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P09.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/polish-v2/prompts/P10.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-00-world-atlas-audit.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-01-atlas-six-chapters.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-01-world-atlas-shell.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-02-regional-map.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-02-world-strongholds.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-03-atlas-integration.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-03-world-atlas-flow.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-ART-00-world-map-production.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-ART-01-illustrated-map-assets.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-ART-02-integrate-book-atlas.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-ART-02-world-map-overlay.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/MAP-QA-01-world-atlas.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/UI-01-dialogue-player.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/prompts/UI-02-m06-diplomacy.md` | Xóa 12/11/2026: prompt giao việc đã chạy xong |
| `docs/05-ui-ux/campaign/task-board.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/06-art/prompts/nhan-vat.md` | Xóa 12/11/2026: bản cũ đã có bản thay |
| `docs/06-art/prompts/tu-the.md` | Xóa 12/11/2026: bản cũ đã có bản thay |
| `docs/06-art/prompts/v4-2/05-weapon-skill-conflict-audit.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/06-art/prompts/v4-2/10-v4-3-art-and-skill-qa-report.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/06-art/prompts/v4-2/13-personality-frame-usage-and-prompt-qa.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/06-art/prompts/v4-2/14-group-a-19-character-weapon-pose-audit.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/06-art/prompts/v4-2/15-group-c-24-character-pose-qa.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/06-art/prompts/v4-2/16-group-b-18-character-pose-qa.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/06-art/prompts/v4-2/17-group-d-e-prompt-and-skill-qa.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/06-art/prompts/v4-2/18-personality-frames-rb031-rb078-uniqueness-qa.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/archive/campaign-ui/07-don-dep-docs-cu.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/archive/plans/2026-10-22-can-bang-chase.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/archive/plans/2026-10-22-combo-handoff.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/archive/pr/2026-10-22-chase-pr.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/archive/pr/2026-10-22-checkpoint-pr.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/archive/pr/2026-10-24-nguyen-bac.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/audits/CAMP-00.01-campaign-audit.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/audits/DOC-01-docs-structure-audit.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/audits/DOC-01-manifest.md` | Xóa 12/11/2026: audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/reports/2026-10-22-ai-f/` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-balance-f/` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-baseline-f/` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-combo/` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-combo.md` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-ky-nang.md` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-skills-after.jsonl` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-skills-before.jsonl` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-skills-campaign-expanded-after.jsonl` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-skills-campaign-expanded-before.jsonl` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-skills-expanded-after.jsonl` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-skills-expanded-before.jsonl` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-spirit/` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-spirit-f/` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-tinh-than-F.md` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-22-tinh-than-ai.md` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/reports/2026-10-23-pve-ui-handoff/` | Xóa 12/11/2026: báo cáo mô phỏng đợt cải tổ kỹ năng 22–23/10; kết luận ở `docs/03-characters/ky-nang/README.md` |
| `docs/art/nguyen-bac-pr.md` | Xóa 12/11/2026 (đã chuyển thành `docs/archive/pr/2026-10-24-nguyen-bac.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/qa-chapter-1.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/campaign/qa-chapter-1.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/regression-report.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/campaign/regression-report.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/01-hien-trang.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/01-hien-trang.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/02-giao-dien-nguoi-choi.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/02-giao-dien-nguoi-choi.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/03-contract-va-kien-truc.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/03-contract-va-kien-truc.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/04-lo-trinh-tung-buoc.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/04-lo-trinh-tung-buoc.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/05-asset-prompts.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/05-asset-prompts.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/06-nghiem-thu.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/06-nghiem-thu.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/07-don-dep-docs-cu.md` | Xóa 12/11/2026 (đã chuyển thành `docs/archive/campaign-ui/07-don-dep-docs-cu.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/08-atlas-sach-mo-asset-production.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/08-atlas-sach-mo-asset-production.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/10-world-atlas-task-board.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/task-board.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/11-map-00-audit.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/11-map-00-audit.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P00.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P00.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P01.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P01.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P02.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P02.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P03.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P03.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P04.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P04.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P05.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P05.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P06.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P06.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P07.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P07.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P08.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P08.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P09.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P09.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/prompts/P10.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/prompts/P10.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/polish-v2/QA-P10.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/QA-P10.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/polish-v2/README.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/polish-v2/README.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/campaign-v2/ui/prompts/MAP-00-world-atlas-audit.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-00-world-atlas-audit.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-01-atlas-six-chapters.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-01-atlas-six-chapters.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-01-world-atlas-shell.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-01-world-atlas-shell.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-02-regional-map.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-02-regional-map.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-02-world-strongholds.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-02-world-strongholds.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-03-atlas-integration.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-03-atlas-integration.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-03-world-atlas-flow.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-03-world-atlas-flow.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-ART-00-world-map-production.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-ART-00-world-map-production.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-ART-01-illustrated-map-assets.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-ART-01-illustrated-map-assets.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-ART-02-integrate-book-atlas.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-ART-02-integrate-book-atlas.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-ART-02-world-map-overlay.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-ART-02-world-map-overlay.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/MAP-QA-01-world-atlas.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/MAP-QA-01-world-atlas.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/UI-01-dialogue-player.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/UI-01-dialogue-player.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/prompts/UI-02-m06-diplomacy.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/prompts/UI-02-m06-diplomacy.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/campaign-v2/ui/TASK-BOARD.md` | Xóa 12/11/2026 (đã chuyển thành `docs/05-ui-ux/campaign/task-board.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/design/16-prompt-nhan-vat.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/nhan-vat.md` rồi xóa): bản cũ đã có bản thay |
| `docs/design/18-prompt-tu-the.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/tu-the.md` rồi xóa): bản cũ đã có bản thay |
| `docs/design/20-cai-to-ky-nang.md` | Xóa 12/11/2026 (đã chuyển thành `docs/03-characters/ky-nang/lich-su/20-cai-to-ky-nang.md` rồi xóa): bản cũ đã có bản thay |
| `docs/design/21-combo-dong-doi.md` | Xóa 12/11/2026 (đã chuyển thành `docs/03-characters/ky-nang/lich-su/21-combo-dong-doi.md` rồi xóa): bản cũ đã có bản thay |
| `docs/design/v4-2/05-weapon-skill-conflict-audit.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/v4-2/05-weapon-skill-conflict-audit.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/design/v4-2/10-v4-3-art-and-skill-qa-report.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/v4-2/10-v4-3-art-and-skill-qa-report.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/design/v4-2/13-personality-frame-usage-and-prompt-qa.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/v4-2/13-personality-frame-usage-and-prompt-qa.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/design/v4-2/14-group-a-19-character-weapon-pose-audit.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/v4-2/14-group-a-19-character-weapon-pose-audit.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/design/v4-2/15-group-c-24-character-pose-qa.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/v4-2/15-group-c-24-character-pose-qa.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/design/v4-2/16-group-b-18-character-pose-qa.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/v4-2/16-group-b-18-character-pose-qa.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/design/v4-2/17-group-d-e-prompt-and-skill-qa.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/v4-2/17-group-d-e-prompt-and-skill-qa.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/design/v4-2/18-personality-frames-rb031-rb078-uniqueness-qa.md` | Xóa 12/11/2026 (đã chuyển thành `docs/06-art/prompts/v4-2/18-personality-frames-rb031-rb078-uniqueness-qa.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/dual-tower/00-01-audit.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/dual-tower/00-01-audit.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/dual-tower/00-03-migration-plan.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/dual-tower/00-03-migration-plan.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/dual-tower/02-06-trial-content-report.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/dual-tower/02-06-trial-content-report.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/dual-tower/03-02-stone-economy.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/dual-tower/03-02-stone-economy.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/dual-tower/06-01-regression.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/dual-tower/06-01-regression.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/dual-tower/06-02-trial-qa.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/dual-tower/06-02-trial-qa.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/dual-tower/06-03-balance.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/dual-tower/06-03-balance.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/dual-tower/06-07-post-merge-verification.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/dual-tower/06-07-post-merge-verification.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/game-modes/01-mode-portfolio.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/01-mode-portfolio.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/03-binh-phap-architecture.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/03-binh-phap-architecture.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/04-binh-phap-ui-art.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/04-binh-phap-ui-art.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/05-binh-phap-balance-qa.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/05-binh-phap-balance-qa.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/06-towers-survival-future.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/06-towers-survival-future.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/07-implementation-roadmap.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/07-implementation-roadmap.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/08-liet-truyen-gdd.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/08-liet-truyen-gdd.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/09-liet-truyen-recipes.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/09-liet-truyen-recipes.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/10-liet-truyen-architecture.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/10-liet-truyen-architecture.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/11-liet-truyen-ui-art.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/11-liet-truyen-ui-art.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/12-liet-truyen-qa-roadmap.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/12-liet-truyen-qa-roadmap.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/game-modes/prompts/BP-00.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/BP-00.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/BP-01.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/BP-01.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/BP-02.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/BP-02.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/BP-03.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/BP-03.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/BP-04.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/BP-04.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/BP-05.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/BP-05.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/LT-00.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/LT-00.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/LT-01.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/LT-01.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/LT-02.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/LT-02.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/LT-03.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/LT-03.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/LT-04.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/LT-04.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/LT-05.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/LT-05.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/prompts/TW-FUTURE.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/prompts/TW-FUTURE.md` rồi xóa): prompt giao việc đã chạy xong |
| `docs/game-modes/README.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/future/README.md` rồi xóa): đề xuất chế độ đã bị thay hoặc đã làm theo cách khác |
| `docs/plans/2026-10-22-can-bang-chase.md` | Xóa 12/11/2026 (đã chuyển thành `docs/archive/plans/2026-10-22-can-bang-chase.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/plans/2026-10-22-chase-pr.md` | Xóa 12/11/2026 (đã chuyển thành `docs/archive/pr/2026-10-22-chase-pr.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/plans/2026-10-22-checkpoint-pr.md` | Xóa 12/11/2026 (đã chuyển thành `docs/archive/pr/2026-10-22-checkpoint-pr.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/plans/2026-10-22-combo-handoff.md` | Xóa 12/11/2026 (đã chuyển thành `docs/archive/plans/2026-10-22-combo-handoff.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/survival-v1.1/01-current-state-audit.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/survival/01-current-state-audit.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/survival-v1.1/22-qa-report.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/survival/22-qa-report.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/survival-v1.1/24-final-acceptance.md` | Xóa 12/11/2026 (đã chuyển thành `docs/02-game-modes/survival/24-final-acceptance.md` rồi xóa): audit, QA, nghiệm thu hoặc kế hoạch của task đã xong |
| `docs/02-game-modes/future/15-tam-tuong-ky-lt01-catalog.md` | Xóa 12/11/2026: catalog slice LT-01 đã thay bằng Gói 1–3 và code `src/core/tam-tuong-ky/catalog.ts` |
