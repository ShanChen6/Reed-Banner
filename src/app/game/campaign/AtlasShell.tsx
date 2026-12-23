"use client";

// Khung Sử ký (Campaign V2 MAP-01): cột trái sáu chương, bản đồ ở giữa, cột phải thông tin chương đang chọn.
// Chỉ là trình bày: chọn chương chỉ đổi chương đang xem, không mở hay hoàn thành nhiệm vụ nào. Tiến độ lấy từ
// hồ sơ server qua chapterStatus.

import { BookOpenIcon, buttonVariants, CircleHelpIcon, MapIcon, ScrollTextIcon, SwordsIcon, XIcon } from "@/components/ui";
import type { ComponentType, ReactNode } from "react";
import { FitPages, StickyTabBar, type FitUnit } from "@/components/game-ui";
import { ANY_PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { GuideSheetButton } from "../ModeGuide";
import Image from "next/image";
import {
  CAMPAIGN_CHAPTERS,
  CAMPAIGN_CHAPTER_FIRST_CLEAR_GOLD,
  companionById,
  isCombatStoryNode,
  WARLORD_RECORDS,
  factionResolutionOf,
  chapterCompleted,
  chapterStatus,
  chapterUnlocked,
  storyNodeById,
  type CampaignMissionId,
  type CampaignProgressV2,
  type ChapterContent,
  type ChapterMissionStatus,
} from "@/core";
import { AtlasCorners } from "./AtlasFrame";
import { BasisBadge } from "./StoryBeats";
import { backdropUrl, missionBackdrop } from "./dialogue";
import { METHOD_TEXT } from "./RouteSummary";
import {
  FactionFlag,
  STATE_COLOR,
  STATE_TEXT,
  missionStatusMap,
} from "./WorldMap";
import {
  chapterThumbUrl,
  strongholdLeader,
  strongholdState,
  type WorldStronghold,
} from "./worldAtlas";

export const ROMAN = ["", "I", "II", "III", "IV", "V", "VI"] as const;

const STATUS_TEXT: Record<ChapterMissionStatus, string> = {
  completed: "Đã hoàn thành",
  inProgress: "Đang xuất quân",
  open: "Đang mở",
  locked: "Chưa mở",
  comingSoon: "Sắp có",
};

export function ChapterRail({
  campaign,
  current,
  onPick,
}: {
  campaign: CampaignProgressV2;
  current: ChapterContent;
  onPick: (c: ChapterContent) => void;
}) {
  return (
    <nav
      aria-label="Sử ký sáu chương"
      className="atlas-rail atlas-frame atlas-frame-paper flex flex-col p-2 xl:h-full xl:overflow-hidden"
    >
      <AtlasCorners />
      <h2 className="mb-2 hidden px-1 text-center text-sm font-bold tracking-widest text-ink uppercase xl:block">
        Chương Bình Loạn
      </h2>
      <div
        role="tablist"
        aria-label="Chương Bình Loạn"
        aria-orientation="vertical"
        className="flex snap-x gap-2 overflow-x-auto pb-1 xl:flex-col xl:overflow-visible xl:pb-0"
      >
        {CAMPAIGN_CHAPTERS.map((c) => {
          const open = chapterUnlocked(campaign, c.chapter);
          const done = chapterCompleted(campaign, c.chapter);
          const finished = chapterStatus(campaign, c).filter(
            (m) => m.status === "completed",
          ).length;
          const active = c === current;
          return (
            <button
              key={c.chapter}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Chương ${ROMAN[c.chapter]}: ${c.title}, ${c.region.name}, ${
                !open ? "chưa mở" : `${finished}/${c.missions.length} nhiệm vụ`
              }`}
              disabled={!open}
              onClick={() => onPick(c)}
              className={`atlas-chapter relative flex h-[4.5rem] w-60 shrink-0 snap-start items-center gap-2 rounded-lg border py-1.5 pr-2.5 pl-2 text-left xl:w-full ${
                active ? "atlas-chapter-active" : ""
              } disabled:cursor-not-allowed`}
            >
              <AtlasCorners size="size-3" />
              <span className="w-6 shrink-0 text-center text-lg font-black">
                {ROMAN[c.chapter]}
              </span>
              {/* Hình nhỏ giữ đúng tỉ lệ 16:9 của ảnh gốc; ảnh lỗi thì ô vẫn đọc được nhờ màu nền. Góc dưới là tiến độ. */}
              <span
                aria-hidden
                className={`atlas-chapter-thumb relative aspect-video w-16 shrink-0 overflow-hidden rounded-lg border bg-cover bg-center ${
                  open ? "" : "grayscale"
                }`}
                style={{
                  backgroundImage: `url(${chapterThumbUrl(c.chapter)})`,
                }}
              >
                <span className="atlas-chapter-progress absolute right-0 bottom-0 rounded-tl-lg px-1 text-[11px] leading-4 font-bold">
                  {!open ? (
                    <LockGlyph />
                  ) : done ? (
                    `✓ ${finished}/${c.missions.length}`
                  ) : (
                    `${finished}/${c.missions.length}`
                  )}
                </span>
              </span>
              <span aria-hidden className="min-w-0 flex-1">
                <span className="line-clamp-2 block text-sm leading-tight font-bold">
                  {c.title}
                </span>
                <span className="mt-0.5 block truncate text-caption opacity-80">
                  {c.region.name}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {/* Tranh trang trí cuối cột (Shan vẽ), chỉ hiện khi cột đứng dọc. */}
      <figure className="atlas-rail-art mt-auto hidden pt-3 xl:block">
        <Image
          src="/art/campaign/rail-ink.webp"
          alt=""
          width={640}
          height={213}
          className="atlas-rail-art w-full"
        />
        <figcaption className="atlas-poem mt-1 px-1 text-center text-sm leading-snug italic">
          Non sông này vốn một dải,
          <br />
          chí anh hùng đời đời còn đó.
        </figcaption>
      </figure>
    </nav>
  );
}

/** Ổ khóa nhỏ cho chương chưa mở, vẽ bằng SVG thay emoji để cùng màu chữ. */
function LockGlyph() {
  return (
    <svg
      viewBox="0 0 12 12"
      className="inline size-2.5 align-[-1px]"
      fill="currentColor"
    >
      <path d="M3.5 5V3.75a2.5 2.5 0 0 1 5 0V5h.5a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1.25 0h2.5V3.75a1.25 1.25 0 0 0-2.5 0z" />
    </svg>
  );
}

function MissionList({
  label,
  missions,
  current,
  onPick,
}: {
  label: string;
  missions: readonly {
    readonly id: CampaignMissionId;
    readonly status: ChapterMissionStatus;
  }[];
  current: CampaignMissionId;
  onPick: (id: CampaignMissionId) => void;
}) {
  return (
    <ol className="flex flex-col gap-1.5" aria-label={label}>
      {missions.map(({ id, status: s }) => {
        const n = storyNodeById(id)!;
        const usable = s !== "locked" && s !== "comingSoon";
        return (
          <li key={id}>
            <button
              type="button"
              disabled={!usable}
              aria-current={current === id}
              onClick={() => onPick(id)}
              className={`atlas-mission flex min-h-11 w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-sm ${
                current === id ? "atlas-mission-active" : ""
              } disabled:cursor-not-allowed`}
            >
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-bold ${
                  s === "completed"
                    ? "bg-jade text-on-lacquer"
                    : usable
                      ? "bg-lacquer text-on-lacquer"
                      : "border border-frame-line-soft bg-paper-card text-ink-soft"
                }`}
              >
                {s === "completed"
                  ? "✓"
                  : usable
                    ? id.slice(1)
                    : s === "comingSoon"
                      ? "…"
                      : id.slice(1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{n.title}</span>
                <span className="block truncate text-caption opacity-75">
                  {STATUS_TEXT[s]}, Chương {ROMAN[n.chapter]},{" "}
                  {n.rewards.firstClearGold} vàng lần đầu
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function ChapterPanel({
  campaign,
  chapter,
  current,
  onPick,
  fit = false,
  actions,
}: {
  campaign: CampaignProgressV2;
  chapter: ChapterContent;
  /** Nút luôn ở đáy bảng (máy tính rộng): mở Hội quân, tuyến chương, hồi kết của chương. */
  actions?: ReactNode;
  /** Nhiệm vụ đang xem ở khung chi tiết. */
  current: CampaignMissionId;
  onPick: (id: CampaignMissionId) => void;
  /** Khung cố định chiều cao (máy tính rộng): dài thì chia trang. */
  fit?: boolean;
}) {
  const statuses = chapterStatus(campaign, chapter);
  const finished = statuses.filter((m) => m.status === "completed").length;
  const roman = ROMAN[chapter.chapter];
  const units: FitUnit[] = [
    {
      key: "head",
      node: (
        <header>
          <p className="text-caption font-semibold tracking-widest uppercase opacity-75">
            Chương {roman}, {finished}/{chapter.missions.length} nhiệm vụ
          </p>
          <h2 className="text-2xl font-black">
            {chapter.title}
          </h2>
          <p className="mt-1 text-[15px] leading-relaxed">{chapter.question}</p>
        </header>
      ),
    },
    ...(chapterCompleted(campaign, chapter.chapter)
      ? [
          {
            key: "done",
            node: (
              <p className="rounded-lg border border-jade/40 bg-jade/15 p-2 text-sm leading-relaxed">
                <span className="font-bold">Hoàn thành Chương {roman}.</span>{" "}
                {chapter.completeLine}
              </p>
            ),
          },
        ]
      : []),
    {
      key: "missions",
      node: (
        <div>
          <h3 className="atlas-panel-heading">Nhiệm vụ chương</h3>
          <MissionList
            label={`Nhiệm vụ Chương ${roman}`}
            missions={statuses}
            current={current}
            onPick={onPick}
          />
        </div>
      ),
    },
    {
      key: "region",
      node: <p className="text-sm leading-relaxed opacity-85">{chapter.region.note}</p>,
    },
    {
      key: "legend",
      node: (
        <div className="text-sm leading-relaxed">
          <BasisBadge basis="legend" />
          <p className="mt-1">{chapter.legendVsRecord.legend}</p>
        </div>
      ),
    },
    {
      key: "record",
      node: (
        <div className="text-sm leading-relaxed">
          <BasisBadge basis="recorded" />
          <p className="mt-1">{chapter.legendVsRecord.record}</p>
        </div>
      ),
    },
  ];
  return (
    <aside
      aria-label={`Chương ${roman}: ${chapter.title}`}
      className="atlas-frame atlas-frame-paper flex flex-col p-3 xl:h-full"
    >
      <AtlasCorners />
      <FitPages className="flex-1" enabled={fit} units={units} tone="paper" label="Trang thông tin chương" footer={actions} />
    </aside>
  );
}

const CERTAINTY_TEXT = {
  recorded: "địa danh có sử chép",
  traditional: "định vị theo truyền thống",
  disputed: "vị trí còn tranh luận",
  fictional: "địa điểm do game dựng",
} as const;

/** Nhiệm vụ nút chính của panel: việc đang dở hoặc đang mở trước, rồi tới việc đã xong để xem lại. */
function focusMission(
  missions: readonly {
    readonly id: CampaignMissionId;
    readonly status: ChapterMissionStatus;
  }[],
) {
  return (
    missions.find((m) => m.status === "inProgress") ??
    missions.find((m) => m.status === "open") ??
    missions.find((m) => m.status === "completed")
  );
}

/**
 * Phần thưởng của một nhiệm vụ, chỉ gồm những gì server thật sự phát (applyCampaignFirstClear): vàng lần đầu theo
 * node, 250 vàng khi xong cả chương, tướng gia nhập khi chương xong, mở Đánh trùm. Trận còn cho kinh nghiệm, vàng nhặt và
 * đồ rơi nhưng số không cố định nên chỉ ghi chú. Đã nhận hay chưa đọc từ phiếu thưởng (rewardReceipts).
 */
export function MissionRewardCard({
  campaign,
  mission,
  status,
}: {
  campaign: CampaignProgressV2;
  mission: CampaignMissionId;
  status: ChapterMissionStatus;
}) {
  const node = storyNodeById(mission)!;
  const got = (r: string) =>
    (campaign.rewardReceipts as readonly string[]).includes(r);
  // Hoàn thành nhiệm vụ luôn ghi phiếu node: cùng lúc, nên nhiệm vụ đã xong coi như đã nhận vàng lần đầu.
  const firstClaimed = status === "completed" || got(`node:${mission}`);
  const chapterClaimed = got(`chapter:${node.chapter}`);
  const closed = status === "locked" || status === "comingSoon";
  const rows: {
    key: string;
    label: string;
    value: string;
    done: boolean;
    note?: string;
  }[] = [
    {
      key: "gold",
      label: "Vàng lần đầu",
      value: `${node.rewards.firstClearGold.toLocaleString("vi-VN")} vàng`,
      done: firstClaimed,
    },
  ];
  rows.push({
    key: "chapter",
    label: `Xong Chương ${ROMAN[node.chapter]}`,
    value: `${CAMPAIGN_CHAPTER_FIRST_CLEAR_GOLD} vàng`,
    done: chapterClaimed,
    note: "khi đủ 4 nhiệm vụ của chương",
  });
  for (const u of node.unlockedContent) {
    if (u.kind === "companion")
      rows.push({
        key: `hero:${u.id}`,
        label: "Tướng gia nhập",
        value: companionById(u.id)?.name ?? u.id,
        done: got(`hero:${u.id}`),
        note: "khi xong cả chương",
      });
    else
      rows.push({
        key: `raid:${u.target}`,
        label: "Mở Tái đấu sứ quân",
        value: companionById(u.target)?.name ?? u.target,
        done: status === "completed",
      });
  }
  return (
    <section
      aria-labelledby="atlas-reward-title"
      className="atlas-reward rounded-lg border p-2.5"
    >
      <h3
        id="atlas-reward-title"
        className="atlas-panel-heading flex items-baseline justify-between gap-2"
      >
        Ban thưởng
        <span className="text-caption font-normal tracking-normal normal-case opacity-75">
          {node.title}
        </span>
      </h3>
      {closed ? (
        <p className="text-sm opacity-80">
          Nhiệm vụ chưa mở, chưa phát thưởng.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-1 text-sm">
            {rows.map((r) => (
              <li
                key={r.key}
                className={`flex items-baseline gap-2 ${r.done ? "opacity-60" : ""}`}
              >
                <span className="min-w-0 flex-1">
                  {r.label}
                  {r.note && !r.done && (
                    <span className="block text-caption opacity-70">{r.note}</span>
                  )}
                </span>
                <span className="text-right font-bold">
                  {r.value}
                  <span className="block text-caption font-normal">
                    {r.done ? "✓ đã nhận" : ""}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {isCombatStoryNode(node) && (
            <p className="mt-1.5 text-caption opacity-75">
              Trận còn cho kinh nghiệm, vàng nhặt được và đồ rơi; số lượng tùy trận.
            </p>
          )}
          {status === "completed" && (
            <p className="mt-1.5 text-caption opacity-75">
              Xem lại không nhận lại thưởng lần đầu
              {isCombatStoryNode(node) ? ", chỉ nhận thưởng trận thường" : ""}.
            </p>
          )}
        </>
      )}
    </section>
  );
}

export function StrongholdPanel({
  campaign,
  stronghold: s,
  current,
  onPick,
  onClose,
  fit = false,
}: {
  campaign: CampaignProgressV2;
  stronghold: WorldStronghold;
  current: CampaignMissionId;
  onPick: (id: CampaignMissionId) => void;
  onClose: () => void;
  /** Khung cố định chiều cao (máy tính rộng): dài thì chia trang, nút chính luôn ở đáy. */
  fit?: boolean;
}) {
  const status = missionStatusMap(campaign);
  const missions = s.missions.map((id) => ({
    id,
    status: status.get(id) ?? ("locked" as const),
  }));
  const state = strongholdState(s, campaign.factions);
  const record = s.faction
    ? WARLORD_RECORDS.find((w) => w.faction === s.faction)
    : undefined;
  const resolution = s.faction ? factionResolutionOf(s.faction) : undefined;
  const focus = focusMission(missions);
  // Thẻ thưởng theo nhiệm vụ của nút chính; vùng chưa mở gì thì xem nhiệm vụ đầu tiên (hiện "chưa phát thưởng").
  const rewardFor = focus ?? missions[0];
  const backdrop = backdropUrl(missionBackdrop(s.missions[0] ?? "M01"));
  const units: FitUnit[] = [
    {
      key: "head",
      node: (
        <header className="flex items-start gap-3">
          <FactionFlag
            id={s.id}
            color={STATE_COLOR[state]}
            className="mt-1 h-12 w-9 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-caption font-semibold tracking-widest uppercase opacity-75">
              {s.faction ? "Cứ điểm sứ quân" : "Đầu não"}, {STATE_TEXT[state]}
            </p>
            <h2 className="text-2xl leading-tight font-black">{s.place}</h2>
            <p className="text-[15px] italic">
              {strongholdLeader(s)}
              {record ? `, ${record.title}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thông tin cứ điểm, về thông tin chương"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-frame-line-soft bg-paper-card text-ink hover:bg-paper-hi"
          >
            <XIcon className="size-5" />
          </button>
        </header>
      ),
    },
    {
      // Ảnh minh họa lấy từ ảnh nền thoại của vùng; ảnh lỗi thì chỉ còn màu nền.
      key: "art",
      node: (
        <div
          aria-hidden
          className="aspect-[16/8] rounded-lg border border-frame-line-soft bg-paper-card bg-cover bg-center"
          style={{ backgroundImage: `url(${backdrop})` }}
        />
      ),
    },
    {
      key: "facts",
      node: (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm leading-relaxed">
          <dt className="opacity-70">Địa danh</dt>
          <dd>
            {CERTAINTY_TEXT[s.certainty]}
            {s.modernRegion ? `, ngày nay: ${s.modernRegion}` : ""}
          </dd>
          {record && record.aliases.length > 0 && (
            <>
              <dt className="opacity-70">Còn chép</dt>
              <dd>{record.aliases.join(", ")}</dd>
            </>
          )}
          {resolution && (
            <>
              <dt className="opacity-70">Kết cục</dt>
              <dd>
                {state === "unresolved" ? (
                  <>
                    Hiện khi bạn đi qua “
                    {storyNodeById(resolution.mission)?.title ?? "nhiệm vụ"}”.
                  </>
                ) : (
                  <>
                    {record?.outcome}{" "}
                    <span className="opacity-70">
                      (game kể: {METHOD_TEXT[resolution.settlement]})
                    </span>
                  </>
                )}
              </dd>
            </>
          )}
        </dl>
      ),
    },
    ...(!s.faction
      ? [
          {
            key: "hq",
            node: (
              <p className="text-sm leading-relaxed">
                Căn cứ của Đinh Bộ Lĩnh, không tính là một trong 12 sứ quân. Các
                nhiệm vụ ở đây mở đầu và khép lại Bình Loạn.
              </p>
            ),
          },
        ]
      : []),
    ...(!s.at
      ? [
          {
            key: "unplaced",
            node: (
              <p className="text-sm leading-relaxed">
                Sử chép “nay không rõ chỗ nào”, các bản tổng thuật đặt ở hai vùng
                khác nhau, nên bản đồ không cắm cờ cho Bình Kiều.
              </p>
            ),
          },
        ]
      : []),
    {
      key: "reward",
      node: rewardFor ? (
        <div>
          <MissionRewardCard
            campaign={campaign}
            mission={rewardFor.id}
            status={rewardFor.status}
          />
        </div>
      ) : (
        <p className="rounded-lg border border-frame-line-soft p-2 text-center text-sm opacity-80">
          Chưa có nhiệm vụ nào gắn với vùng này.
        </p>
      ),
    },
    {
      key: "missions",
      node: (
        <div>
          <h3 className="atlas-panel-heading">Nhiệm vụ ở {s.place}</h3>
          <MissionList
            label={`Nhiệm vụ ở ${s.place}`}
            missions={missions}
            current={current}
            onPick={onPick}
          />
        </div>
      ),
    },
  ];
  return (
    <aside
      aria-label={`Cứ điểm ${s.place}`}
      className="atlas-frame atlas-frame-paper flex flex-col p-3 xl:h-full"
    >
      <AtlasCorners />
      <FitPages
        className="flex-1"
        enabled={fit}
        units={units}
        tone="paper"
        label={`Trang thông tin ${s.place}`}
        footer={
          <div className="mt-3">
            {focus ? (
              <button
                type="button"
                onClick={() => onPick(focus.id)}
                aria-label={`${
                  focus.status === "completed"
                    ? "Xem lại"
                    : focus.status === "inProgress"
                      ? "Tiếp tục"
                      : "Bắt đầu"
                }: ${storyNodeById(focus.id)?.title ?? ""}`}
                className={buttonVariants({ size: "lg", className: "min-h-12 w-full" })}
              >
                {focus.status === "completed"
                  ? "Xem lại"
                  : focus.status === "inProgress"
                    ? "Tiếp tục"
                    : "Bắt đầu"}
              </button>
            ) : (
              <p className="rounded-lg border border-frame-line-soft p-2 text-center text-sm opacity-80">
                Chưa mở nhiệm vụ nào ở đây.
              </p>
            )}
          </div>
        }
      />
    </aside>
  );
}

export type AtlasView = "atlas" | "mission" | "codex" | "raid" | "guide";

/** Icon thẻ lấy từ bộ chung (hình Lucide), không vẽ riêng (Shan 28/11/2026). */
const TAB_ICON: Record<AtlasView, ComponentType<{ className?: string }>> = {
  atlas: MapIcon,
  mission: ScrollTextIcon,
  codex: BookOpenIcon,
  raid: SwordsIcon,
  guide: CircleHelpIcon,
};

function TabIcon({ kind }: { kind: AtlasView }) {
  const Glyph = TAB_ICON[kind];
  return <Glyph className="size-5" />;
}

/**
 * Thanh header của màn Sử ký: Bản đồ, Nhiệm vụ (nhiệm vụ đang xem), Sử ký (sổ thế cục và hồ sơ sứ quân), Tái đấu (Tái đấu sứ quân, thay liên kết Binh lực sang Doanh Trại không có đường quay lại)
 * (đội hình ở trang Hồ sơ). Đổi thẻ chỉ đổi màn đang xem, không gọi API.
 */
type StatKind = "level" | "gold" | "supply";

/** Biểu tượng nhỏ trước Cấp, Vàng, Lương: thoi đồng, đồng xu, bó lúa. Chỉ trang trí, chữ bên cạnh mới là nhãn. */
function StatIcon({ kind }: { kind: StatKind }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="atlas-stat-icon size-4 shrink-0"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinejoin="round"
    >
      {kind === "level" && (
        <>
          <path d="M8 1.5 14.5 8 8 14.5 1.5 8z" />
          <path d="M8 5 11 8 8 11 5 8z" fill="currentColor" stroke="none" />
        </>
      )}
      {kind === "gold" && (
        <>
          <circle cx={8} cy={8} r={6.2} />
          <rect x={6.2} y={6.2} width={3.6} height={3.6} />
        </>
      )}
      {kind === "supply" && (
        <>
          <path d="M8 15V5M8 15c0-3-3-4-4.5-6M8 15c0-3 3-4 4.5-6" />
          <path d="M8 5c-1.2-1-1.2-2.6 0-3.5C9.2 2.4 9.2 4 8 5zM5 9c-1.5-.3-2.3-1.6-2-3 1.4.2 2.3 1.5 2 3zM11 9c1.5-.3 2.3-1.6 2-3-1.4.2-2.3 1.5-2 3z" />
        </>
      )}
    </svg>
  );
}

export function AtlasHeader({
  view,
  level,
  gold,
  supply,
  onView,
}: {
  view: AtlasView;
  level: number;
  gold: number;
  supply: number;
  onView: (v: AtlasView) => void;
}) {
  const phone = useMediaQuery(ANY_PHONE_QUERY);
  const tabs: readonly { v: AtlasView; label: string }[] = [
    { v: "atlas", label: "Bản đồ" },
    { v: "mission", label: "Nhiệm vụ" },
    { v: "codex", label: "Sử ký" },
    { v: "raid", label: "Tái đấu" },
    // Điện thoại (cả khi xoay ngang): thẻ Hướng dẫn thành nút "?" mở bảng trượt (Shan chọn 5B, 21/11/2026).
    ...(phone ? [] : [{ v: "guide" as const, label: "Hướng dẫn" }]),
  ];
  const tabClass = (active: boolean) =>
    `atlas-tab flex h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border px-0.5 text-caption leading-none font-bold tracking-wide whitespace-nowrap uppercase max-sm:tracking-normal max-sm:normal-case sm:h-12 sm:flex-row sm:gap-1.5 sm:px-2 sm:text-sm sm:max-lg:gap-1 sm:max-lg:px-1 sm:max-lg:text-caption sm:max-lg:tracking-normal ${
      active ? "atlas-tab-active" : ""
    }`;
  return (
    <>
    <header className="atlas-header flex flex-col gap-2 px-1 pt-1 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-4">
      <div className="atlas-header-title px-3 md:order-1">
        <h1
          id="chapter-one-title"
          className="atlas-title text-xl leading-tight font-black tracking-wide uppercase sm:text-2xl"
        >
          Sử ký Đại Việt
        </h1>
        <p className="text-caption text-on-wood-soft">Loạn 12 sứ quân, thế kỷ X</p>
      </div>
      <div className="flex items-center justify-end gap-1.5 px-1 md:order-2">
        <dl className="flex items-center justify-end gap-1.5 text-sm max-sm:grid max-sm:gap-1 max-sm:w-full max-sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          {[
            { k: "Cấp", v: level, icon: "level" },
            { k: "Vàng", v: gold, icon: "gold" },
            { k: "Lương", v: supply, icon: "supply" },
          ].map((x) => (
            <div
              key={x.k}
              className="atlas-stat flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 whitespace-nowrap max-sm:gap-1 max-sm:px-1.5"
            >
              <StatIcon kind={x.icon as StatKind} />
              <dt className="text-caption opacity-75">{x.k}</dt>
              <dd className="font-bold">{x.v.toLocaleString("vi-VN")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
    {/* Hàng thẻ tách khỏi header để dính đỉnh khi cuộn dưới 1280px, đổi thẻ không giật (Shan chốt 12/12/2026). */}
    <StickyTabBar active={view} className="atlas-tabs pb-3">
        <nav
          aria-label="Màn Sử ký"
          className="ui-tabs-named grid grid-cols-[repeat(5,auto)] gap-1 sm:grid-cols-5 sm:gap-1.5"
        >
          {tabs.map((t) => (
            <button
              key={t.v}
              type="button"
              aria-current={view === t.v ? "page" : undefined}
              onClick={() => onView(t.v)}
              className={tabClass(view === t.v)}
            >
              <TabIcon kind={t.v} />
              {/* Chữ hoa có dấu cao hơn cỡ chữ: dòng phải đủ cao, không thì phần cắt chữ dài (truncate) xén mất dấu (Shan 23/12/2026). */}
              <span className="ui-icon-label max-w-full truncate leading-normal">{t.label}</span>
            </button>
          ))}
          {phone && <GuideSheetButton scene="CAMPAIGN" className={`${tabClass(false)} h-auto! w-11`} />}
        </nav>
    </StickyTabBar>
    </>
  );
}
