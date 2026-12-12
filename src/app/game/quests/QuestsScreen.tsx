"use client";

import { Alert, buttonVariants } from "@/components/ui";
import { ModeBanner, ModeLoading, ModeScreen, OrnateFrame, SectionTitle } from "@/components/game-ui";

// Nhiệm vụ: nhiệm vụ tuần, thành tựu; điểm danh và nhiệm vụ ngày nằm ở Nhật Lệnh (ở đây chỉ còn thẻ dẫn sang). Tiến độ do server cộng khi trận kết thúc; bấm
// Nhận thì server kiểm tra lại rồi cộng vàng.

import { useState } from "react";
import {
  ACHIEVEMENTS,
  achievementProgress,
  TTK_TICKETS_WEEKLY_WIN15,
  DAILY_QUESTS,
  vnDay,
  WEEKLY_QUESTS,
} from "@/core";
import PlacesPanel from "./PlacesPanel";
import { QuestItem, claimable, questRow, type Row } from "./QuestItem";
import SpecialQuestsPanel from "./SpecialQuestsPanel";
import { useProfile } from "../profile/useProfile";
import { SceneLink } from "../SceneContext";
import { ColumnFill } from "../ColumnFill";

/** Thành tựu Tầm Tướng Ký (`ttk.*`) chỉ hiện khi chế độ đã bật, để không lộ chế độ chưa phát hành. */
export const isTamTuongKyAchievement = (id: string) => id.startsWith("ttk.");
/** Thành tựu Gói 2 chỉ hiện khi cờ Gói 2 bật. */
export const isTamTuongKyPack2Achievement = (id: string) => id.startsWith("ttk.pack-2.");
/** Thành tựu Gói 3 chỉ hiện khi cờ Gói 3 bật. */
export const isTamTuongKyPack3Achievement = (id: string) => id.startsWith("ttk.pack-3.");

export default function QuestsScreen({
  tamTuongKy = false,
  tamTuongKyPack2 = false,
  tamTuongKyPack3 = false,
}: {
  tamTuongKy?: boolean;
  tamTuongKyPack2?: boolean;
  tamTuongKyPack3?: boolean;
}) {
  const { profile, loadError, busy, message, act } = useProfile();
  // Giờ lúc mở trang, chỉ để hiển thị; server dùng giờ của server khi nhận thưởng.
  const [now] = useState(() => Date.now());

  if (!profile) {
    return (
      <Shell>
        <ModeLoading error={loadError ? "Chưa mở được hồ sơ. Xin tải lại trang." : null} label="Đang tải Nhiệm vụ…" />
      </Shell>
    );
  }

  // Phiếu Tầm Tướng Ký kèm thưởng (Design Freeze P-10): chỉ hiện khi chế độ bật và người chơi đã vào chế độ,
  // vì phiếu chỉ cộng cho người đã vào.
  const ttk = tamTuongKy ? profile.tamTuongKy : undefined;
  const dailyRows = DAILY_QUESTS.map((q) => questRow(profile, q, now));
  const dailyReady = dailyRows.filter(claimable).length;
  const dailyClaimed = dailyRows.filter((r) => r.claimed).length;
  const checkedToday = profile.quests.checkIn.last === vnDay(now);

  const sections: { title: string; note: string; rows: Row[]; grouped?: boolean }[] = [
    {
      title: "Nhiệm vụ tuần",
      note: "Làm lại lúc 0 giờ thứ Hai.",
      rows: WEEKLY_QUESTS.map((q) => ({ ...questRow(profile, q, now), ...(ttk && q.id === "w.win15" ? { tickets: TTK_TICKETS_WEEKLY_WIN15 } : {}) })),
    },
    {
      title: "Thành tựu",
      note: "Mỗi thành tựu nhận một lần. Nhóm có thể nhận thưởng tự mở.",
      grouped: true,
      rows: ACHIEVEMENTS.filter(
        (a) =>
          (tamTuongKy || !isTamTuongKyAchievement(a.id)) &&
          (tamTuongKyPack2 || !isTamTuongKyPack2Achievement(a.id)) &&
          (tamTuongKyPack3 || !isTamTuongKyPack3Achievement(a.id)),
      ).map((a) => ({
        id: a.id,
        title: a.title,
        gold: a.gold,
        target: a.target,
        ...achievementProgress(profile, a),
        action: { type: "claimAchievement", id: a.id },
      })),
    },
  ];

  const readyTotal = dailyReady + sections.reduce((n, sec) => n + sec.rows.filter(claimable).length, 0);

  return (
    <Shell>
      <ModeBanner
        fit
        title="Nhiệm vụ"
        kicker="Quân lệnh trong doanh"
        description="Nhiệm vụ tuần, thành tựu và nhiệm vụ phụ mở tướng quân đặc biệt. Tiến độ tự cộng khi trận kết thúc, bấm Nhận để lấy thưởng."
        stats={[
          { label: "Chờ nhận", value: readyTotal > 0 ? <span className="text-jade">{readyTotal}</span> : "0" },
          ...(ttk ? [{ label: "Phiếu Tầm Tướng Ký", value: ttk.tickets }] : []),
        ]}
      />
      {message && <Alert>{message}</Alert>}

      {/* Vừa một màn hình (12/12/2026, theo mẫu Cửa Hàng): từ 1280px phần dưới banner tự cuộn trong khung. */}
      <div data-slot="mode-fit-body" className="flex *:shrink-0 min-w-0 flex-col gap-4 sm:gap-5">
      <SpecialQuestsPanel profile={profile} />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Cột ngắn: khung lấp (mẹo, thơ) giãn tới đáy để ba cột bằng nhau (quy tắc card 20/11/2026). */}
        <div className="flex min-w-0 flex-col gap-4">
        <OrnateFrame className="flex flex-col gap-3">
          <SectionTitle description="Điểm danh và nhiệm vụ ngày đã chuyển sang Nhật Lệnh, làm và nhận thưởng ngay cạnh đề hôm nay.">
            Điểm danh – nhiệm vụ ngày
          </SectionTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-on-wood">
            <li>{checkedToday ? "Hôm nay đã điểm danh." : "Hôm nay chưa điểm danh."}</li>
            <li>
              {dailyReady > 0
                ? `${dailyReady} nhiệm vụ ngày đang chờ nhận thưởng.`
                : `Đã nhận ${dailyClaimed}/${DAILY_QUESTS.length} nhiệm vụ hôm nay.`}
            </li>
          </ul>
          <div className="flex flex-wrap gap-2">
            <SceneLink scene="DAILY" className={buttonVariants({ className: "min-h-11" })}>
              Sang Nhật Lệnh
            </SceneLink>
            <SceneLink scene="TIERS" className={buttonVariants({ variant: "outline", className: "min-h-11" })}>
              Ban Thưởng
            </SceneLink>
          </div>
        </OrnateFrame>
        <ColumnFill mode="quests" />
        </div>
        {sections.map((sec) => (
          <OrnateFrame key={sec.title} className="flex flex-col">
            <SectionTitle description={sec.note}>{sec.title}</SectionTitle>
            {sec.grouped ? (
              <div className="flex flex-col gap-2">
                {groupRows(sec.rows).map((g) => (
                  <QuestGroup key={g.id} title={g.title} rows={g.rows} busy={busy} onClaim={(r) => void act(r.action)} />
                ))}
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {sec.rows.map((r) => (
                  <QuestItem key={r.id} r={r} busy={busy} onClaim={(row) => void act(row.action)} />
                ))}
              </ul>
            )}
          </OrnateFrame>
        ))}
      </div>

      <PlacesPanel collected={profile.formation?.collection ?? []} />
      </div>
    </Shell>
  );
}

/** Nhóm thành tựu theo chủ đề để danh sách dài gập được (trang Nhiệm vụ trên điện thoại từng cao ~6600px). */
const ACHIEVEMENT_GROUPS: readonly { id: string; title: string; match: (id: string) => boolean }[] = [
  { id: "battle", title: "Chiến trận", match: (id) => /^a\.(win|survival)/.test(id) },
  { id: "campaign", title: "Bình Loạn", match: (id) => id === "a.chapter1" || id === "a.campaign" },
  { id: "habit", title: "Chuyên cần", match: (id) => id === "a.daily7" || id === "a.streak7" },
  { id: "level", title: "Cấp độ", match: (id) => id.startsWith("a.level") },
  { id: "places", title: "Địa danh", match: (id) => id.startsWith("a.places") },
  { id: "ttk", title: "Tầm Tướng Ký", match: isTamTuongKyAchievement },
];

/** Chia thành tựu vào nhóm (giữ thứ tự khai báo); mỗi nhóm đưa món nhận được lên đầu, món đã nhận xuống cuối. */
function groupRows(rows: readonly Row[]): { id: string; title: string; rows: Row[] }[] {
  const groups = [...ACHIEVEMENT_GROUPS, { id: "other", title: "Khác", match: () => true }].map((g) => ({ id: g.id, title: g.title, rows: [] as Row[] }));
  for (const r of rows) {
    const i = [...ACHIEVEMENT_GROUPS].findIndex((g) => g.match(r.id));
    groups[i === -1 ? groups.length - 1 : i]!.rows.push(r);
  }
  const rank = (r: Row) => (claimable(r) ? 0 : r.claimed ? 2 : 1);
  return groups.filter((g) => g.rows.length > 0).map((g) => ({ ...g, rows: [...g.rows].sort((x, y) => rank(x) - rank(y)) }));
}

/** Nhóm gập được: mở sẵn khi có thưởng chờ nhận; tiêu đề cho biết đã nhận bao nhiêu và còn bao nhiêu nhận được. */
function QuestGroup({ title, rows, busy, onClaim }: { title: string; rows: Row[]; busy: boolean; onClaim: (r: Row) => void }) {
  const ready = rows.filter(claimable).length;
  const got = rows.filter((r) => r.claimed).length;
  const [open, setOpen] = useState(ready > 0);
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="ui-frame-inset group">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 py-2 font-semibold text-title-on-wood">
        <span aria-hidden className="text-frame-gold transition group-open:rotate-90">›</span>
        <span className="min-w-0 flex-1 truncate">{title}</span>
        {ready > 0 && <span className="rounded-full bg-jade/15 px-2 text-caption font-bold text-jade">{ready} nhận được</span>}
        <span className="text-caption tabular-nums text-on-wood-soft">{got}/{rows.length}</span>
      </summary>
      <ul className="flex flex-col gap-2 p-2 pt-0">
        {rows.map((r) => (
          <QuestItem key={r.id} r={r} busy={busy} onClaim={onClaim} />
        ))}
      </ul>
    </details>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <ModeScreen card fit="scroll" label="Nhiệm vụ">{children}</ModeScreen>;
}
