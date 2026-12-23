"use client";

import { Alert, buttonVariants, MapIcon, ScrollTextIcon, TrophyIcon, UsersIcon } from "@/components/ui";
import { FrameInset, ModeBanner, ModeScreen, OrnateFrame, SectionTitle, StickyTabBar } from "@/components/game-ui";
import { cn } from "@/lib/cn";

// Nhiệm vụ: nhiệm vụ tuần, thành tựu; điểm danh và nhiệm vụ ngày nằm ở Nhật Lệnh (ở đây chỉ còn thẻ dẫn sang). Tiến độ do server cộng khi trận kết thúc; bấm
// Nhận thì server kiểm tra lại rồi cộng vàng.

import { useState, type ComponentType, type KeyboardEvent } from "react";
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
import { SceneSkeleton } from "../SceneSkeleton";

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
  const [tab, setTab] = useState<Tab>("weekly");
  // Giờ lúc mở trang, chỉ để hiển thị; server dùng giờ của server khi nhận thưởng.
  const [now] = useState(() => Date.now());

  if (!profile) {
    return (
      <Shell>
        {loadError ? <p role="alert" className="py-24 text-center text-on-wood-soft">Chưa mở được hồ sơ. Xin tải lại trang.</p> : <SceneSkeleton scene="QUESTS" label="Đang tải Nhiệm vụ…" />}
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
  const [weekly, achievements] = sections as [(typeof sections)[0], (typeof sections)[0]];
  const tabs: readonly { value: Tab; label: string; note: string; icon: ComponentType<{ className?: string }>; ready: number }[] = [
    { value: "weekly", label: "Ngày và tuần", note: "Nhật Lệnh, nhiệm vụ tuần", icon: ScrollTextIcon, ready: dailyReady + weekly.rows.filter(claimable).length },
    { value: "achievements", label: "Thành tựu", note: "Nhận một lần mỗi mốc", icon: TrophyIcon, ready: achievements.rows.filter(claimable).length },
    { value: "special", label: "Tướng đặc biệt", note: "Nhiệm vụ phụ ba bước", icon: UsersIcon, ready: 0 },
    { value: "places", label: "Địa danh", note: "Bộ sưu tập Trận Đồ", icon: MapIcon, ready: 0 },
  ];
  // Mũi tên đổi mục như một nhóm thẻ (lên/xuống trên máy tính, trái/phải trên điện thoại).
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const at = tabs.findIndex((t) => t.value === tab);
    const next = tabs[(at + step + tabs.length) % tabs.length]!.value;
    setTab(next);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-quest-tab="${next}"]`)?.focus();
  };
  const current = tabs.find((t) => t.value === tab)!;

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

      {/* Cột mục như Cửa Hàng (Shan chọn 12/12/2026): cột trái chọn mục, bên phải hiện mục đang chọn; từ 1280px vừa khung,
          mục dài tự cuộn trong khung; dưới 1280px hàng mục dính đỉnh, điện thoại chỉ icon. */}
      <div className="grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)] xl:min-h-0 xl:flex-1 xl:grid-rows-[minmax(0,1fr)]">
        <StickyTabBar active={tab} className="lg:self-start xl:min-h-0 xl:self-stretch">
          <OrnateFrame as="div" className="p-3.5 xl:h-full">
            <div role="tablist" aria-label="Mục nhiệm vụ" aria-orientation="vertical" onKeyDown={onKey} className="flex gap-2 lg:flex-col">
              {tabs.map((t) => {
                const on = t.value === tab;
                return (
                  <button
                    key={t.value}
                    type="button"
                    role="tab"
                    data-quest-tab={t.value}
                    aria-selected={on}
                    aria-controls="quests-panel"
                    tabIndex={on ? 0 : -1}
                    title={t.label}
                    onClick={() => setTab(t.value)}
                    className={cn(
                      "relative flex min-h-14 min-w-0 flex-1 items-center lg:flex-none gap-2 rounded-lg border px-2 py-2 text-left transition-colors max-md:flex-col max-md:justify-center max-md:gap-1 max-md:text-center max-md:aria-selected:flex-[2.3] sm:gap-3 sm:px-3 md:max-lg:flex-col md:max-lg:justify-center md:max-lg:gap-1 md:max-lg:px-1 md:max-lg:text-center",
                      on ? "border-frame-gold bg-frame-gold/15" : "border-frame-line-soft bg-wood-inset hover:border-frame-gold/60",
                    )}
                  >
                    <t.icon className={cn("size-6 shrink-0", on ? "text-title-on-wood" : "text-frame-gold")} />
                    <span className="ui-icon-label min-w-0 flex-1">
                      <span className={cn("block font-serif font-bold whitespace-nowrap max-sm:text-sm", on ? "text-title-on-wood" : "text-on-wood")}>{t.label}</span>
                      <span className="block truncate text-caption text-on-wood-soft max-lg:hidden">{t.note}</span>
                    </span>
                    {t.ready > 0 && (
                      <span aria-label={`${t.ready} chờ nhận`} className="rounded-full bg-jade/15 px-2 text-caption font-bold text-jade max-lg:absolute max-lg:top-1 max-lg:right-1">
                        {t.ready}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </OrnateFrame>
        </StickyTabBar>
        <OrnateFrame as="div" className="flex min-w-0 flex-col xl:min-h-0">
          <div
            id="quests-panel"
            role="tabpanel"
            aria-label={current.label}
            data-slot="mode-fit-body"
            className="ui-tab-body ui-scroll-fade ui-scroll-col flex min-w-0 flex-col gap-3 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:overscroll-contain"
          >
            {tab === "weekly" && (
              <>
                <FrameInset className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-serif font-bold text-title-on-wood">Điểm danh – nhiệm vụ ngày ở Nhật Lệnh</p>
                    <p className="text-sm text-on-wood">
                      {checkedToday ? "Hôm nay đã điểm danh." : "Hôm nay chưa điểm danh."}{" "}
                      {dailyReady > 0
                        ? `${dailyReady} nhiệm vụ ngày đang chờ nhận thưởng.`
                        : `Đã nhận ${dailyClaimed}/${DAILY_QUESTS.length} nhiệm vụ hôm nay.`}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <SceneLink scene="DAILY" className={buttonVariants({ className: "min-h-11" })}>
                      Sang Nhật Lệnh
                    </SceneLink>
                    <SceneLink scene="LEADERBOARD" params={{ tab: "rewards" }} className={buttonVariants({ variant: "outline", className: "min-h-11" })}>
                      Ban Thưởng
                    </SceneLink>
                  </div>
                </FrameInset>
                <SectionTitle description={weekly.note}>{weekly.title}</SectionTitle>
                <ul className="grid grid-cols-1 gap-2 lg:grid-cols-2">
                  {weekly.rows.map((r) => (
                    <QuestItem key={r.id} r={r} busy={busy} onClaim={(row) => void act(row.action)} />
                  ))}
                </ul>
              </>
            )}
            {tab === "achievements" && (
              <>
                <SectionTitle description={achievements.note}>{achievements.title}</SectionTitle>
                <div className="flex flex-col gap-2">
                  {groupRows(achievements.rows).map((g) => (
                    <QuestGroup key={g.id} title={g.title} rows={g.rows} busy={busy} onClaim={(r) => void act(r.action)} />
                  ))}
                </div>
              </>
            )}
            {tab === "special" && <SpecialQuestsPanel bare profile={profile} />}
            {tab === "places" && <PlacesPanel bare collected={profile.formation?.collection ?? []} />}
          </div>
        </OrnateFrame>
      </div>
    </Shell>
  );
}

type Tab = "weekly" | "achievements" | "special" | "places";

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
