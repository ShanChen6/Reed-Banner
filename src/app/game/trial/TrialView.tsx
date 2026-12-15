"use client";

import {
  BottomSheet,
  FrameDialog,
  FrameInset,
  ModeBanner,
  OrnateFrame,
  PrepStepBar,
  StepScreen,
  SurrenderButton,
  usePrepSteps,
} from "@/components/game-ui";
import {
  Alert,
  Button,
  ChoiceChip,
  Input,
  XIcon,
  choiceVariants,
} from "@/components/ui";
import {
  ArrowRightIcon,
  CheckIcon,
  GemIcon,
  ScrollTextIcon,
  TargetIcon,
  CrownIcon,
  LockIcon,
  LockOpenIcon,
  SlidersIcon,
  SwordsIcon,
} from "@/components/ui/icons";
import {
  DESKTOP_FIT_QUERY,
  LANDSCAPE_PHONE,
  SHORT_FIT_QUERY,
  useMediaQuery,
} from "@/lib/useMediaQuery";
import { cn } from "@/lib/cn";
import { PageControls, useFitPageSize, usePagedItems } from "@/components/ui/Pagination";
import { HERO_PICK_GRID, HeroPickCard } from "../art/HeroPickCard";

// Giao diện thuần của Tháp Thí Luyện: nhận dữ liệu và callback qua props (không tự gọi mạng, không dùng context
// phân cảnh) nên dựng được ở mọi nơi. Server là nguồn sự thật: số đá, "đã nhận" và kỷ lục chỉ hiện đúng như
// server trả; client không tự cộng.

import { useLayoutEffect, useRef, useState } from "react";
import { MAIN_ID, progressOf, type Element, type Profession, type Profile } from "@/core";
import { CounterStar, counteredFoes, type CounterFoe } from "../art/CounterStar";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { ELEMENTS } from "@/core";
import { ItemIcon, type ItemArtId } from "../art/items";
import { Portrait } from "../art/portraits";
import {
  DIFFICULTY_NAME,
  ELEMENT_NAME,
  PROFESSION_NAME,
} from "../battle/labels";
import {
  companionOptions,
  defaultBuild,
  describeRules,
  describeWin,
  firstClearText,
  foeInfo,
  isBossFloor,
  nextSweepTierHint,
  FLOOR_STATE_TEXT,
  leaderPicker,
  lineupErrorText,
  lockedHint,
  previewLineup,
  RULE_TAG,
  sweepButtonState,
  sweepTiers,
  type CompanionOption,
  type LeaderBuild,
  type LeaderPick,
  type TrialFloorEntry,
  type TrialOverview,
} from "./trial-ui";
import { GuideSheetButton, ModeGuideTabs } from "../ModeGuide";
import {
  HeroFilterBar,
  filterHeroes,
  useHeroFilter,
} from "../arena/HeroFilterBar";

export interface TrialViewProps {
  readonly overview: TrialOverview;
  readonly profile: Profile;
  readonly floor: number | null;
  readonly companions: readonly string[];
  /** null = giữ build hiện tại của hồ sơ. */
  readonly build: LeaderBuild | null;
  readonly busy: boolean;
  readonly sweepBusy: boolean;
  readonly message: string | null;
  readonly onSelectFloor: (floor: number) => void;
  readonly onToggleCompanion: (id: string) => void;
  readonly onBuild: (build: LeaderBuild) => void;
  readonly onStart: () => void;
  readonly onAbandon: () => void;
  readonly onSweep: () => void;
}

/** Icon trạng thái ô tầng (Shan 28/11/2026: icon thay chữ "Đang mở", "Khóa"); chữ đầy đủ nằm ở aria-label. */
function FloorStateIcon({
  entry,
  active,
}: {
  entry: TrialFloorEntry;
  active: boolean;
}) {
  const cls = "ui-floor__state mt-1 size-4";
  if (active) return <SwordsIcon className={cls} />;
  if (entry.state === "cleared") return <CheckIcon className={cls} />;
  if (entry.state === "locked") return <LockIcon className={cls} />;
  return isBossFloor(entry) ? (
    <CrownIcon className={cls} />
  ) : (
    <LockOpenIcon className={cls} />
  );
}

/** Nhãn trạng thái của tấm tầng đang chọn. */
function plateTag(entry: TrialFloorEntry, active: boolean): string {
  if (active) return "Đang đánh";
  if (entry.state === "cleared") return "Đã qua";
  if (entry.state === "locked") return "Chưa mở";
  return isBossFloor(entry) ? "Ải trùm" : "Đang mở";
}

/** Điện thoại: thân tháp không thấp hơn chừng này dù màn rất thấp (khi đó trang cuộn). */
const MIN_FILL_PX = 220;

/**
 * Thân tháp (Shan chọn 28/11/2026, phong cách leo tháp): các tầng xếp chồng liền mạch từ dưới lên trên nền tranh tháp,
 * tầng đang chọn là tấm lớn có đối thủ và thưởng lần đầu, tầng khác là bậc mỏng (đã qua đóng dấu, chưa mở có khóa và
 * không chọn được). Chỉ vẽ một khúc quanh tầng đang chọn; bấm bậc trên hoặc dưới (hay mũi tên lên, xuống) để leo.
 */
function FloorNavigator({
  floors,
  selected,
  active,
  onSelect,
  short,
  fill,
}: {
  floors: readonly TrialFloorEntry[];
  selected: number | null;
  active: number | null;
  onSelect: (floor: number) => void;
  /** Máy tính thấp: khúc tháp ngắn hơn. */
  short?: boolean;
  /** Điện thoại (Shan 15/12/2026, màn gói trong một màn hình): thân tháp cao vừa phần còn lại của màn, chừa chỗ cho
   *  thanh nút dính đáy và thanh tab dưới; tháp tự cuộn, trang không cuộn. */
  fill?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const ul = listRef.current;
    if (!ul || !fill) return;
    // Cho tháp cao bằng cửa sổ rồi trừ đúng phần trang bị tràn, để cả màn vừa khít một màn hình.
    const size = () => {
      ul.style.maxHeight = `${window.innerHeight}px`;
      const over = document.documentElement.scrollHeight - window.innerHeight;
      ul.style.maxHeight = `${Math.max(MIN_FILL_PX, ul.clientHeight - over)}px`;
    };
    size();
    window.addEventListener("resize", size);
    return () => {
      window.removeEventListener("resize", size);
      ul.style.maxHeight = "";
    };
  }, [fill]);
  const selIndex = floors.findIndex((f) => f.floor.floor === selected);
  const anchor =
    selIndex >= 0
      ? selIndex
      : Math.max(
          0,
          floors.findIndex((f) => f.state !== "cleared"),
        );
  // Shan 29/11/2026: thân tháp là một cột cuộn đủ mọi tầng; đổi tầng thì cuộn để tầng đó nằm gần đáy, còn thấy vài
  // tầng đã qua bên dưới. Chỉ cuộn trong cột, không kéo cả trang.
  const anchorFloor = floors[anchor]?.floor.floor;
  useLayoutEffect(() => {
    const ul = listRef.current;
    const li = ul?.querySelector<HTMLElement>(`[data-floor="${anchorFloor}"]`);
    if (!ul || !li) return;
    const below = short ? 1.5 : 2.5;
    const rowPx = 52;
    ul.scrollTop = Math.max(
      0,
      li.offsetTop + li.offsetHeight + rowPx * below - ul.clientHeight,
    );
  }, [anchorFloor, short, fill]);
  if (floors.length === 0) return null;
  // Trên xuống: tầng cao ở trên như thân tháp.
  const rows = [...floors].reverse();
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const j = i + (e.key === "ArrowUp" ? -1 : 1);
    const next = rows[j];
    if (next && next.state !== "locked") onSelect(next.floor.floor);
    refs.current[Math.max(0, Math.min(rows.length - 1, j))]?.focus();
  };
  return (
    <div className="ui-tower relative isolate flex min-h-0 flex-col overflow-hidden rounded-xl border border-frame-gold/45 xl:flex-1">
      {/* eslint-disable-next-line @next/next/no-img-element -- tranh nền thân tháp co giãn theo cột */}
      <img
        src="/art/trial/tower.webp"
        alt=""
        className="ui-tower__art absolute inset-0 size-full object-cover object-[50%_20%]"
      />
      <ul
        ref={listRef}
        aria-label={`Tầng ${rows.at(-1)!.floor.floor} đến ${rows[0]!.floor.floor}`}
        className="ui-tower__list ui-scroll-fade relative flex max-h-[28rem] flex-col gap-2 overflow-y-auto overscroll-contain p-3 xl:max-h-none xl:min-h-0 xl:flex-1 fit-short:gap-1.5"
      >
        {rows.map((f, i) => {
          const isSel = f.floor.floor === selected;
          const locked = f.state === "locked";
          const isActive = active === f.floor.floor;
          const label = `Tầng ${f.floor.floor}${isBossFloor(f) ? ", ải trùm" : ""}, ${FLOOR_STATE_TEXT[f.state]}${isActive ? ", đang đánh dở" : ""}`;
          return (
            <li key={f.floor.id} data-floor={f.floor.floor}>
              <button
                type="button"
                ref={(el) => {
                  refs.current[i] = el;
                }}
                tabIndex={
                  isSel || (selIndex < 0 && f.floor.floor === anchorFloor)
                    ? 0
                    : -1
                }
                aria-pressed={isSel}
                aria-label={label}
                title={locked ? lockedHint(f) : undefined}
                disabled={locked && !isSel}
                onClick={() => onSelect(f.floor.floor)}
                onKeyDown={(e) => onKey(e, i)}
                data-state={f.state}
                data-selected={isSel || undefined}
                className="ui-tower__floor w-full text-left"
              >
                {isSel ? (
                  <FloorPlate entry={f} active={isActive} />
                ) : (
                  <span className="flex h-11 items-center justify-between gap-2 px-3.5 fit-short:h-9">
                    <span className="font-bold">Tầng {f.floor.floor}</span>
                    <span className="flex items-center gap-2">
                      {isBossFloor(f) && (
                        <CrownIcon className="size-4 text-frame-gold" />
                      )}
                      {f.state === "cleared" ? (
                        <span className="ui-tower__stamp">Đã qua</span>
                      ) : (
                        <FloorStateIcon entry={f} active={isActive} />
                      )}
                    </span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Tấm tầng đang chọn trên thân tháp: tên, trạng thái, chân dung đối thủ (hệ, nghề bằng icon), thưởng lần đầu. */
function FloorPlate({
  entry,
  active,
}: {
  entry: TrialFloorEntry;
  active: boolean;
}) {
  const f = entry.floor;
  const foes = f.foeIds.map(foeInfo);
  return (
    <span className="ui-tower__plate flex flex-col gap-2 px-3.5 py-3 fit-short:gap-1.5 fit-short:py-2">
      <span className="flex items-center justify-between gap-2">
        <span className="min-w-0 truncate">
          <span className="text-xl font-bold text-title-on-wood">
            Tầng {f.floor}
          </span>{" "}
          <span className="text-sm text-on-wood-soft">{f.narrative.title}</span>
        </span>
        <span className="ui-tower__tag shrink-0">
          {plateTag(entry, active)}
        </span>
      </span>
      <span aria-label="Đối thủ" className="flex justify-center gap-3">
        {foes.map((foe) => (
          <span
            key={foe.id}
            className="flex w-20 min-w-0 flex-col items-center gap-0.5 text-center"
          >
            {foe.element && foe.profession && (
              <Portrait
                id={foe.id}
                element={foe.element}
                profession={foe.profession}
                className="size-14 fit-short:size-11"
              />
            )}
            <span className="w-full truncate text-caption font-semibold text-on-wood">
              {foe.name}
            </span>
            {foe.element && foe.profession && (
              <BuildIcons
                element={foe.element}
                profession={foe.profession}
                className="mt-0 justify-center"
              />
            )}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Một hàng chip chọn hệ hoặc nghề của thủ lĩnh: icon + tên, chấm ngọc là chọn vào thì đội hợp luật. */
function LeaderPickRow<T extends string>({
  label,
  picks,
  value,
  names,
  icon,
  busy,
  onPick,
  badge,
}: {
  label: string;
  picks: readonly LeaderPick<T>[];
  value: T;
  names: Readonly<Record<T, string>>;
  icon: (value: T) => React.ReactNode;
  busy: boolean;
  onPick: (value: T) => void;
  /** Dấu nhỏ ở góc trái trên (ví dụ ★ khắc địch cho hàng Hệ). */
  badge?: (value: T) => React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={`${label} của Đinh Bộ Lĩnh`}
      className="flex flex-col gap-1.5"
    >
      <span className="text-caption text-on-wood-soft">{label}</span>
      <div
        className={cn(
          "grid grid-cols-4 gap-1.5",
          picks.length === 7 ? "sm:grid-cols-7" : "sm:grid-cols-8",
        )}
      >
        {picks.map((p) => {
          const note = p.banned
            ? ", bị cấm ở tầng này"
            : p.fits
              ? ", hợp luật"
              : "";
          return (
            <ChoiceChip
              key={p.value}
              selected={p.value === value}
              disabled={busy}
              aria-label={`${names[p.value]}${note}`}
              title={
                p.banned
                  ? `${names[p.value]} bị cấm ở tầng này`
                  : names[p.value]
              }
              onClick={() => onPick(p.value)}
              data-banned={p.banned || undefined}
              className={cn(
                "relative min-h-14 flex-col gap-0.5 px-1 py-1.5 pointer-coarse:min-h-14",
                p.banned && p.value !== value && "opacity-60",
              )}
            >
              {icon(p.value)}
              <span
                className={cn(
                  "whitespace-nowrap text-caption font-normal",
                  p.banned && "line-through",
                )}
              >
                {names[p.value]}
              </span>
              {p.fits && (
                <span
                  aria-hidden
                  className="absolute right-1 top-1 size-1.5 rounded-full bg-jade"
                />
              )}
              {badge && (
                <span className="absolute left-1 top-0.5 text-caption leading-none">
                  {badge(p.value)}
                </span>
              )}
            </ChoiceChip>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Hệ và nghề bằng icon thay chữ (Shan 28/11/2026); tên đầy đủ đọc qua chữ ẩn cho trình đọc màn hình và hiện khi rê chuột.
 */
function BuildIcons({
  element,
  profession,
  className,
}: {
  element: Element;
  profession: Profession;
  className?: string;
}) {
  const text = `${ELEMENT_NAME[element]}, ${PROFESSION_NAME[profession]}`;
  return (
    <span
      className={cn("mt-0.5 flex items-center gap-1.5", className)}
      title={text}
    >
      <ElementIcon element={element} className="size-4 shrink-0" />
      <ProfessionIcon profession={profession} className="size-4 shrink-0" />
      <span className="sr-only">{text}</span>
    </span>
  );
}

/** Chân dung, tên, hệ/nghề của một tướng kèm. Lý do bị cấm không ghi dưới tên (luật tầng đã ghi), chỉ ở tooltip. */
function CompanionCardBody({
  option: o,
  foes,
}: {
  option: CompanionOption;
  foes: readonly CounterFoe[];
}) {
  return (
    <>
      <Portrait
        id={o.id}
        element={o.element}
        profession={o.profession}
        className="size-9 shrink-0 sm:size-10"
      />
      <span className="min-w-0 text-caption">
        <span className="flex items-center gap-1 text-sm font-semibold">
          <span className="truncate">{o.name}</span>
          <CounterStar element={o.element} foes={foes} />
        </span>
        <BuildIcons element={o.element} profession={o.profession} />
      </span>
    </>
  );
}

/**
 * Ô quà của tầng (Shan 28/11/2026, kiểu bảng thưởng leo tháp): icon vật phẩm và số lượng. Chưa qua tầng thì mờ,
 * qua rồi thì sáng; đã nhận thì đóng dấu, không nhận lại (đá lần đầu do máy chủ cộng một lần khi thắng).
 */
function RewardTile({
  art,
  amount,
  title,
  lit,
  claimed,
}: {
  art: ItemArtId;
  amount: number;
  title: string;
  lit: boolean;
  claimed?: boolean;
}) {
  return (
    <span
      className="ui-reward-tile self-start"
      title={title}
      data-lit={lit || undefined}
      data-claimed={claimed || undefined}
    >
      <ItemIcon
        id={art}
        className="size-14 fit-short:size-11"
      />
      <span className="ui-reward-tile__count">{amount}</span>
      {claimed && (
        <CheckIcon className="ui-reward-tile__check" aria-label="Đã nhận" />
      )}
    </span>
  );
}

/** Một khối của khung Tầng: icon, tiêu đề và nội dung. */
function FloorSection({
  icon,
  title,
  className,
  headingClassName,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  className?: string;
  headingClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <FrameInset
      className={cn(
        "flex flex-col gap-2 p-3.5 fit-short:gap-1.5 fit-short:p-3",
        className,
      )}
    >
      <h3
        className={cn(
          "flex items-center gap-2 whitespace-nowrap text-base font-bold text-frame-gold fit-short:text-sm",
          headingClassName,
        )}
      >
        {icon}
        {title}
      </h3>
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 text-sm">
        {children}
      </div>
    </FrameInset>
  );
}

/**
 * Chi tiết tầng thành hai khung: "Tầng" (luật, đối thủ) và "Đội hình" (tướng kèm, thủ lĩnh). Màn vừa một màn hình
 * (Shan chốt 28/11/2026): hai khung là cột giữa và cột phải, nút Vào tầng ở đáy cột giữa, chọn hệ nghề thủ lĩnh và lọc
 * tướng kèm mở bằng hộp, danh sách tướng kèm chia trang vừa chỗ. Màn hẹp hai khung xếp chồng, nút ở cuối khung Đội hình.
 */
function FloorDetail(
  props: TrialViewProps & {
    entry: TrialFloorEntry;
    fit: boolean;
    short: boolean;
    prep: ReturnType<typeof usePrepSteps>;
    /** Điện thoại: bảng trượt chi tiết tầng đang mở. */
    sheetOpen: boolean;
    onSheet: (open: boolean) => void;
  },
) {
  const { entry, profile, companions, busy, message, fit, prep } = props;
  // Điện thoại chia bước (Shan 12/12/2026): bước 1 chọn tầng và xem tầng, bước 2 chọn đội rồi Khiêu chiến.
  const compact = fit || prep.on;
  const f = entry.floor;
  const rules = describeRules(f.rules);
  const win = describeWin(f.win);
  const options = companionOptions(profile, f.rules, companions);
  const foes = f.foeIds.map(foeInfo);
  // Tướng đã chọn nằm ở hai ô riêng phía trên; danh sách dưới chỉ còn tướng chưa chọn, tướng bị luật cấm xếp cuối.
  // Màn hẹp cắt trang 12; màn vừa một màn hình cắt theo chỗ trong cột (6 thẻ, máy tính thấp 2 thẻ).
  const picked = companions.flatMap((id) => options.filter((o) => o.id === id));
  const candidates = options
    .filter((o) => !o.selected)
    .sort((a, b) => Number(a.reason !== null) - Number(b.reason !== null));
  // Lọc tên, hệ, nghề như Viễn Chinh; đổi bộ lọc thì về trang đầu.
  const [filter, updateFilter] = useHeroFilter();
  const shown = filterHeroes(
    candidates,
    filter.query,
    filter.element,
    filter.profession,
  );
  const { areaRef: optionsArea, pageSize: optionsPageSize } = useFitPageSize(fit, 12);
  const pagedOptions = usePagedItems(shown, optionsPageSize);
  const setFilter = (patch: Parameters<typeof updateFilter>[0]) => {
    updateFilter(patch);
    pagedOptions.setPage(0);
  };
  const [dialog, setDialog] = useState<"filter" | "leader" | "sweep" | null>(
    null,
  );
  const sweep = props.overview.sweep;
  const sweepReady =
    sweep.eligible && !sweep.claimedToday && props.overview.supported;
  const build = props.build ?? defaultBuild(profile);
  const preview = previewLineup(profile, f.rules, companions, build);
  const picker = leaderPicker(profile, f.rules, companions, build);
  const hasActiveHere = props.overview.active?.floor === f.floor;
  const activeElsewhere = props.overview.active !== null && !hasActiveHere;
  const locked = entry.state === "locked";
  const canStart =
    !busy &&
    !locked &&
    win.supported &&
    (hasActiveHere || (!activeElsewhere && preview.status === "valid"));
  const noLegalBuild =
    companions.length >= 2 &&
    preview.status === "invalid" &&
    picker.suggestion === null;
  const filterCount =
    Number(filter.element !== "all") + Number(filter.profession !== "all");

  const actions = (
    <div className={cn("flex flex-wrap items-center gap-3", fit && "mt-auto")}>
      <Button
        type="button"
        disabled={!canStart}
        onClick={props.onStart}
        className="min-h-11 flex-1 px-6"
      >
        {busy
          ? "Đang vào tầng…"
          : hasActiveHere
            ? "Tiếp tục trận"
            : entry.state === "cleared"
              ? "Đánh lại"
              : "Khiêu chiến"}
      </Button>
      {/* Quét tháp nằm ngang nút Khiêu chiến (Shan 28/11/2026), bấm mở bảng các bậc quét. */}
      <Button
        variant="secondary"
        type="button"
        aria-haspopup="dialog"
        onClick={() => setDialog("sweep")}
        className="relative min-h-11 flex-1 px-6"
      >
        Quét tháp
        {sweepReady && (
          <span
            aria-label="Có đá chờ nhận"
            className="absolute right-2 top-2 size-2 rounded-full bg-jade"
          />
        )}
      </Button>
      {hasActiveHere && (
        <SurrenderButton
          size="md"
          disabled={busy}
          consequence={`Trận dở ở tầng ${f.floor} tính là thua, tầng chưa được vượt. Bạn có thể đổi đội rồi vào lại tầng này.`}
          onConfirm={props.onAbandon}
        />
      )}
      {activeElsewhere && (
        <span role="status" className="text-sm text-frame-gold">
          Đang có trận dở ở tầng {props.overview.active!.floor}; chọn tầng đó để
          tiếp tục hoặc bỏ.
        </span>
      )}
      {message && (
        <span role="alert" className="text-sm text-danger">
          {message}
        </span>
      )}
    </div>
  );

  const leaderRows = (
    <>
      <LeaderPickRow
        label="Hệ"
        picks={picker.elements}
        value={build.element}
        names={ELEMENT_NAME}
        icon={(e) => <ElementIcon element={e} className="size-5" />}
        badge={(e) => <CounterStar element={e} foes={foes} />}
        busy={busy}
        onPick={(element) =>
          props.onBuild({ element, profession: build.profession })
        }
      />
      <LeaderPickRow
        label="Nghề"
        picks={picker.professions}
        value={build.profession}
        names={PROFESSION_NAME}
        icon={(p) => <ProfessionIcon profession={p} className="size-5" />}
        busy={busy}
        onPick={(profession) =>
          props.onBuild({ element: build.element, profession })
        }
      />
      <p className="flex items-center gap-1.5 text-caption text-on-wood-soft">
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-jade" />
        {companions.length < 2
          ? "Hợp luật tầng (xét riêng thủ lĩnh). Chọn đủ 2 tướng kèm để xét cả đội."
          : noLegalBuild
            ? "Hai tướng kèm này chưa ghép được với nghề và hệ nào để hợp luật tầng. Hãy đổi tướng kèm."
            : "Chọn vào thì đội hợp luật với 2 tướng kèm đang chọn."}{" "}
        Đổi nghề/hệ chỉ áp dụng cho trận này.
      </p>
    </>
  );

  const frameClass =
    "ui-scroll-fade flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-y-auto fit-short:gap-3";

  // Chi tiết tầng: máy tính là một khung (cột giữa), điện thoại là bảng trượt trên màn tháp (Shan 15/12/2026).
  const floorInfo = (
    <>
        <header className={cn(prep.on && "sr-only")}>
          <p className="text-kicker text-frame-gold">
            {FLOOR_STATE_TEXT[entry.state]}, độ khó{" "}
            {DIFFICULTY_NAME[f.difficulty]}
            {isBossFloor(entry) && ", ải trùm"}
          </p>
          <h2
            id="trial-floor-title"
            className="ui-title-on-wood mt-1 text-title"
          >
            Tầng {f.floor}: {f.narrative.title}
          </h2>
        </header>

        {locked && (
          <FrameInset role="status" className="text-sm text-on-wood-soft">
            {lockedHint(entry)}.
          </FrameInset>
        )}

        {/* Khung Tầng (Shan 28/11/2026): quân trấn tầng giãn hết chỗ trống, dưới là luật và điều kiện thắng cạnh nhau, rồi phần thưởng. */}
        <FloorSection
          icon={<SwordsIcon className="size-5" />}
          title="Quân trấn tầng"
          headingClassName="fit-short:sr-only"
          className="overflow-hidden xl:min-h-36 fit-short:py-2 xl:flex-1 fit-short:min-h-0"
        >
          <ul
            aria-label="Đối thủ"
            className="ui-foes grid flex-1 grid-cols-3 content-center gap-3 fit-short:gap-1"
          >
            {foes.map((foe) => (
              <li
                key={foe.id}
                className="flex min-w-0 flex-col items-center gap-1 text-center"
              >
                {foe.element && foe.profession && (
                  <Portrait
                    id={foe.id}
                    element={foe.element}
                    profession={foe.profession}
                    className="ui-foes__portrait"
                  />
                )}
                <span className="w-full truncate font-semibold text-on-wood">
                  {foe.name}
                </span>
                {foe.element && foe.profession && prep.on && (
                  <BuildIcons element={foe.element} profession={foe.profession} className="mt-0 justify-center" />
                )}
                {foe.element && foe.profession && !prep.on && (
                  <span className="ui-foes__meta items-center gap-1 text-caption text-on-wood-soft">
                    <ElementIcon element={foe.element} className="size-4" />
                    {ELEMENT_NAME[foe.element]}
                    <ProfessionIcon
                      profession={foe.profession}
                      className="ml-1 size-4"
                    />
                    {PROFESSION_NAME[foe.profession]}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </FloorSection>

        <div className="grid gap-3 sm:grid-cols-2 fit-short:gap-2">
          <FloorSection
            icon={<ScrollTextIcon className="size-5" />}
            title="Luật tầng"
          >
            {rules.length === 0 ? (
              <p className="text-on-wood-soft">
                Tự do chọn đội: mọi nghề, mọi hệ đều được.
              </p>
            ) : (
              <ul className="flex flex-col gap-2 text-on-wood">
                {rules.map((r) => (
                  <li key={r.text} className="flex items-start gap-2">
                    <span className="ui-rule-tag shrink-0" data-kind={r.kind}>
                      {RULE_TAG[r.kind]}
                    </span>
                    <span>{r.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </FloorSection>

          <FloorSection
            icon={<TargetIcon className="size-5" />}
            title="Điều kiện thắng"
          >
            <p
              className={cn(
                "font-semibold",
                win.supported ? "text-on-wood" : "text-danger",
              )}
            >
              {win.text}
              {!win.supported && " (chưa hỗ trợ, chưa vào được)"}
            </p>
            <p className="text-caption text-on-wood-soft">
              Tối đa {f.turnLimit} lượt, máu đầy, mỗi lần thử 60 lương.
            </p>
          </FloorSection>
        </div>

        {/* Shan 29/11/2026: Ban thưởng chỉ còn thưởng lần đầu; quét mỗi ngày xem ở hộp Quét tháp. */}
        <FloorSection icon={<GemIcon className="size-5" />} title="Ban thưởng">
          <div className="flex items-center gap-3">
            <RewardTile
              art="stone"
              amount={f.firstClearStones}
              title="Đá Cường Hóa, nhận một lần khi qua tầng lần đầu"
              lit={entry.state === "cleared"}
              claimed={entry.firstClearClaimed}
            />
            <div className="flex min-w-0 flex-col items-start gap-1 text-caption text-on-wood-soft">
              <span className="font-semibold text-on-wood">Lần đầu qua</span>
              <span
                className="ui-reward-status"
                data-state={
                  entry.firstClearClaimed
                    ? "claimed"
                    : entry.state === "cleared"
                      ? "ready"
                      : "pending"
                }
              >
                {entry.firstClearClaimed ? (
                  <>
                    <CheckIcon className="size-3.5" /> Đã nhận
                  </>
                ) : entry.state === "cleared" ? (
                  "Chờ nhận"
                ) : (
                  "Chưa qua"
                )}
              </span>
              <p className="sr-only" data-testid="first-clear">
                {firstClearText(entry)}
              </p>
            </div>
            {entry.record && (
              <p className="ml-auto text-right text-caption text-on-wood-soft">
                Kỷ lục {entry.record.bestTurns} lượt
                <br />
                qua {entry.record.clears} lần
              </p>
            )}
          </div>
        </FloorSection>

    </>
  );

  const statusText = message ? (
    <span role="alert" className="text-danger">{message}</span>
  ) : preview.status === "valid" ? (
    <span className="text-jade">Đội hợp luật</span>
  ) : preview.status === "incomplete" ? (
    `Cần thêm ${preview.missing} tướng`
  ) : (
    <span className="text-danger">Chưa hợp luật</span>
  );

  return (
    <>
      {!prep.on && (
      <OrnateFrame aria-labelledby="trial-floor-title" className={frameClass}>
        {floorInfo}
        {(fit || hasActiveHere) && actions}
      </OrnateFrame>
      )}

      {prep.on && (
        <BottomSheet
          open={props.sheetOpen && prep.index === 0}
          onClose={() => props.onSheet(false)}
          title={`Tầng ${f.floor}: ${f.narrative.title}`}
          footer={
            <div className="flex flex-wrap items-center gap-2">
              {hasActiveHere ? (
                <>
                  <Button type="button" disabled={!canStart} onClick={props.onStart} className="min-h-11 flex-1">
                    {busy ? "Đang vào tầng…" : "Tiếp tục trận"}
                  </Button>
                  <SurrenderButton
                    size="md"
                    disabled={busy}
                    consequence={`Trận dở ở tầng ${f.floor} tính là thua, tầng chưa được vượt. Bạn có thể đổi đội rồi vào lại tầng này.`}
                    onConfirm={props.onAbandon}
                  />
                </>
              ) : (
                <Button
                  type="button"
                  disabled={locked || !win.supported || activeElsewhere}
                  onClick={() => {
                    props.onSheet(false);
                    prep.go(1);
                  }}
                  className="min-h-11 flex-1"
                >
                  Chọn đội <ArrowRightIcon className="size-5" />
                </Button>
              )}
              {activeElsewhere && (
                <p role="status" className="w-full text-sm text-frame-gold">
                  Đang có trận dở ở tầng {props.overview.active!.floor}; chọn tầng đó để tiếp tục hoặc bỏ.
                </p>
              )}
              {message && <p role="alert" className="w-full text-sm text-danger">{message}</p>}
            </div>
          }
        >
          <div className="flex flex-col gap-3">{floorInfo}</div>
        </BottomSheet>
      )}

      {prep.on && prep.index === 1 && (
        <PhoneTeamStep
          {...props}
          entry={entry}
          foes={foes}
          picked={picked}
          shown={shown}
          build={build}
          picker={picker}
          filter={filter}
          setFilter={setFilter}
          statusText={statusText}
          canStart={canStart}
          hasActiveHere={hasActiveHere}
          onBack={() => prep.go(0)}
          onDialog={setDialog}
        />
      )}

      {!prep.on && (
      <OrnateFrame aria-labelledby="trial-team-title" className={frameClass}>
        <h2 id="trial-team-title" className="ui-title-on-wood text-title">
          Đội hình
        </h2>
        {hasActiveHere ? (
          <Alert tone="warning" className="p-3 text-sm">
            Bạn đang có trận dở ở tầng này. Tiếp tục để quay lại trận, hoặc bỏ
            trận để đổi đội.
          </Alert>
        ) : (
          <>
            {/* Từ 1280px khối chọn tướng chiếm phần còn lại của cột để lưới tự chia trang vừa khung, cột không cuộn
                (Shan 14/12/2026: cột phải vỡ, còn cuộn). */}
            <div className={cn(fit && "flex min-h-0 flex-1 flex-col")}>
              <h3 className="ui-title-on-wood mb-1.5 text-base">
                Chọn 2 tướng kèm{" "}
                <span className="text-sm font-normal text-on-wood-soft">
                  (đã chọn {companions.length}/2)
                </span>
              </h3>
              <p className="mb-2 text-caption text-on-wood-soft fit-short:hidden">
                <span className="font-bold text-jade">★</span> tướng có hệ khắc
                ít nhất một đối thủ tầng này.
              </p>
              <ul
                aria-label="Tướng kèm đã chọn"
                className="mb-3 grid grid-cols-2 gap-2"
              >
                {[0, 1].map((slot) => {
                  const o = picked[slot];
                  return (
                    <li key={o?.id ?? `empty-${slot}`}>
                      {o ? (
                        <button
                          type="button"
                          aria-pressed
                          aria-label={`Bỏ chọn ${o.name}`}
                          disabled={busy}
                          onClick={() => props.onToggleCompanion(o.id)}
                          className={choiceVariants({
                            className:
                              "min-h-14 w-full justify-start p-2 text-left font-normal",
                          })}
                        >
                          <CompanionCardBody option={o} foes={foes} />
                          <span
                            aria-hidden
                            className="ml-auto shrink-0 self-start text-caption opacity-70"
                          >
                            Bỏ
                          </span>
                        </button>
                      ) : (
                        <div className="ui-frame-inset flex min-h-14 items-center justify-center p-2 text-caption text-on-wood-soft">
                          Chưa chọn tướng kèm {slot + 1}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              {compact ? (
                <div className="flex gap-2">
                  <Input
                    type="search"
                    aria-label="Tìm tướng theo tên"
                    placeholder="Tìm tên tướng…"
                    value={filter.query}
                    onChange={(e) =>
                      setFilter({ query: e.currentTarget.value })
                    }
                    className="min-h-11 flex-1"
                  />
                  <Button
                    variant="secondary"
                    type="button"
                    className="relative min-h-11 min-w-11 px-0"
                    aria-haspopup="dialog"
                    aria-label={`Lọc hệ, nghề${filterCount > 0 ? `, đang lọc ${filterCount}` : ""}`}
                    title="Lọc hệ, nghề"
                    onClick={() => setDialog("filter")}
                  >
                    <SlidersIcon className="size-5" />
                    {filterCount > 0 && (
                      <span
                        aria-hidden
                        className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-lacquer text-caption font-bold leading-none text-title-on-wood"
                      >
                        {filterCount}
                      </span>
                    )}
                  </Button>
                </div>
              ) : (
                <HeroFilterBar filter={filter} onChange={setFilter} />
              )}
              <p
                className="mb-2 mt-2 text-caption text-on-wood-soft"
                role="status"
              >
                {shown.length === candidates.length
                  ? `${candidates.length} tướng`
                  : `${shown.length}/${candidates.length} tướng khớp bộ lọc`}
              </p>
              {shown.length === 0 && (
                <p className="py-4 text-center text-sm text-on-wood-soft">
                  Không có tướng khớp bộ lọc.
                </p>
              )}
              {/* Thẻ chọn tướng chữ nhật dùng chung (Shan 13/12/2026); ★ khắc địch ở góc phải, lý do khóa dưới tên. */}
              <div ref={optionsArea} className="contents xl:block xl:min-h-0 xl:flex-1 xl:overflow-hidden">
              <ul
                aria-label="Tướng kèm có thể chọn"
                {...pagedOptions.listProps}
                style={fit ? undefined : pagedOptions.listProps.style}
                className={HERO_PICK_GRID}
              >
                {pagedOptions.pageItems.map((o) => (
                  <li key={o.id} className="flex">
                    <HeroPickCard
                      id={o.id}
                      name={o.name}
                      element={o.element}
                      profession={o.profession}
                      level={progressOf(profile, o.id).level}
                      selected={false}
                      disabled={o.disabled || busy}
                      status={o.reason?.toLowerCase()}
                      title={o.reason ?? undefined}
                      note={o.reason}
                      badge={counteredFoes(o.element, foes).length > 0 ? <CounterStar element={o.element} foes={foes} /> : undefined}
                      onClick={() => props.onToggleCompanion(o.id)}
                    />
                  </li>
                ))}
              </ul>
              </div>
              <PageControls
                paged={pagedOptions}
                label="Phân trang tướng kèm"
                className="mt-2"
              />
            </div>

            <FrameInset className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Portrait
                  id={MAIN_ID}
                  element={build.element}
                  profession={build.profession}
                  className="size-12 shrink-0"
                />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="flex flex-wrap items-center gap-x-1 font-semibold">
                    Đinh Bộ Lĩnh{" "}
                    <CounterStar element={build.element} foes={foes} />
                    <span className="font-normal text-on-wood-soft">
                      (thủ lĩnh, luôn ra trận)
                    </span>
                  </p>
                  <span
                    data-testid="leader-preview"
                    className="text-on-wood-soft"
                  >
                    <BuildIcons
                      element={build.element}
                      profession={build.profession}
                    />
                  </span>
                </div>
                {picker.suggestion && (
                  <Button
                    variant="secondary"
                    size="sm"
                    type="button"
                    disabled={busy}
                    onClick={() => props.onBuild(picker.suggestion!)}
                  >
                    Đổi sang {ELEMENT_NAME[picker.suggestion.element]},{" "}
                    {PROFESSION_NAME[picker.suggestion.profession]}
                  </Button>
                )}
                {fit && (
                  <Button
                    variant="secondary"
                    size="sm"
                    type="button"
                    disabled={busy}
                    aria-haspopup="dialog"
                    onClick={() => setDialog("leader")}
                  >
                    Đổi hệ, nghề
                  </Button>
                )}
              </div>
              {!fit && leaderRows}
            </FrameInset>

            <div
              aria-live="polite"
              data-testid="lineup-status"
              className="text-sm"
            >
              {preview.status === "incomplete" && (
                <p className="text-on-wood-soft">
                  Cần chọn thêm {preview.missing} tướng kèm.
                </p>
              )}
              {preview.status === "valid" && (
                <p className="text-jade">
                  Đội hình hợp luật, sẵn sàng vào tầng.
                </p>
              )}
              {preview.status === "invalid" && (
                <ul
                  className="list-inside list-disc text-danger"
                  aria-label="Đội hình chưa đạt yêu cầu tầng"
                >
                  {preview.errors.map((e, i) => (
                    <li key={i}>{lineupErrorText(e)}</li>
                  ))}
                </ul>
              )}
            </div>
            {!fit && !prep.on && actions}
          </>
        )}
      </OrnateFrame>
      )}

      {/* Điện thoại, màn tháp: Quét tháp dính đáy (Shan 15/12/2026: quét áp cả tháp, không cần chọn đội) và nút mở
          bảng chi tiết tầng đang chọn. */}
      {prep.on && prep.index === 0 && (
        <PrepStepBar summary={<>Tầng <strong className="text-title-on-wood">{f.floor}</strong>, {DIFFICULTY_NAME[f.difficulty].toLowerCase()}</>}>
          <Button variant="secondary" type="button" aria-haspopup="dialog" onClick={() => setDialog("sweep")} className="relative min-h-11 px-4">
            Quét tháp
            {sweepReady && <span aria-label="Có đá chờ nhận" className="absolute right-1.5 top-1.5 size-2 rounded-full bg-jade" />}
          </Button>
          <Button type="button" aria-haspopup="dialog" onClick={() => props.onSheet(true)} className="min-h-11 px-4">
            {hasActiveHere ? "Trận dở" : "Xem tầng"}
          </Button>
        </PrepStepBar>
      )}

      <FrameDialog
        open={dialog === "sweep"}
        title="Quét tháp hằng ngày"
        onClose={() => setDialog(null)}
      >
        <SweepTiers
          overview={props.overview}
          sweepBusy={props.sweepBusy}
          onSweep={props.onSweep}
        />
      </FrameDialog>
      {compact && (
        <>
          <FrameDialog
            open={dialog === "filter"}
            title="Lọc tướng kèm"
            onClose={() => setDialog(null)}
          >
            <HeroFilterBar
              filter={filter}
              onChange={setFilter}
              search={false}
            />
          </FrameDialog>
          <FrameDialog
            open={dialog === "leader"}
            title="Hệ, nghề của Đinh Bộ Lĩnh"
            onClose={() => setDialog(null)}
          >
            {leaderRows}
          </FrameDialog>
        </>
      )}
    </>
  );
}

/**
 * Điện thoại, bước chọn đội (Shan chọn 15/12/2026): màn toàn phần như app. Trên cố định ba ô đội (thủ lĩnh bấm để
 * đổi hệ, nghề; hai tướng kèm bấm để bỏ) và hàng chip hệ + nút lọc; giữa là lưới bốn cột chân dung tự cuộn; đáy là
 * trạng thái đội và nút Khiêu chiến.
 */
function PhoneTeamStep(
  props: TrialViewProps & {
    entry: TrialFloorEntry;
    foes: readonly CounterFoe[];
    picked: readonly CompanionOption[];
    shown: readonly CompanionOption[];
    build: LeaderBuild;
    picker: ReturnType<typeof leaderPicker>;
    filter: ReturnType<typeof useHeroFilter>[0];
    setFilter: ReturnType<typeof useHeroFilter>[1];
    statusText: React.ReactNode;
    canStart: boolean;
    hasActiveHere: boolean;
    onBack: () => void;
    onDialog: (d: "filter" | "leader") => void;
  },
) {
  const { entry, foes, picked, shown, build, picker, filter, setFilter, busy, profile } = props;
  const f = entry.floor;
  const moreFilters = Number(filter.profession !== "all") + Number(filter.query.trim() !== "");
  return (
    <StepScreen
      title="Tháp Thí Luyện"
      subtitle={`Tầng ${f.floor}: ${f.narrative.title}, chọn đội`}
      onBack={props.onBack}
      backLabel="Về thân tháp"
      aside={<GuideSheetButton scene="TRIAL" className="flex size-11 items-center justify-center rounded-lg text-on-wood hover:text-title-on-wood" />}
      toolbar={
        <>
          <ul aria-label="Đội ra trận" className="grid grid-cols-3 gap-2">
            <li>
              <button type="button" aria-haspopup="dialog" disabled={busy} onClick={() => props.onDialog("leader")}
                aria-label={`Đinh Bộ Lĩnh, ${ELEMENT_NAME[build.element]}, ${PROFESSION_NAME[build.profession]}. Đổi hệ, nghề`}
                className={choiceVariants({ className: "relative h-full min-h-20 w-full flex-col gap-0.5 p-1.5 font-normal" })}>
                <Portrait id={MAIN_ID} element={build.element} profession={build.profession} className="size-11" />
                <span className="text-caption font-semibold">Thủ lĩnh</span>
                <BuildIcons element={build.element} profession={build.profession} className="mt-0" />
              </button>
            </li>
            {[0, 1].map((slot) => {
              const o = picked[slot];
              return (
                <li key={o?.id ?? `empty-${slot}`}>
                  {o ? (
                    <button type="button" aria-label={`Bỏ chọn ${o.name}`} disabled={busy}
                      onClick={() => props.onToggleCompanion(o.id)}
                      className={choiceVariants({ className: "relative h-full min-h-20 w-full flex-col gap-0.5 p-1.5 font-normal" })}>
                      <Portrait id={o.id} element={o.element} profession={o.profession} className="size-11" />
                      <span className="w-full truncate text-caption font-semibold">{o.name}</span>
                      <BuildIcons element={o.element} profession={o.profession} className="mt-0" />
                      <XIcon aria-hidden className="absolute right-1 top-1 size-4 opacity-70" />
                    </button>
                  ) : (
                    <div className="flex h-full min-h-20 items-center justify-center rounded-lg border border-dashed border-frame-line p-1.5 text-center text-caption text-on-wood-soft">
                      Tướng kèm {slot + 1}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-2">
            <div role="group" aria-label="Lọc theo hệ" className="fade-x flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none] [&>*]:shrink-0">
              <ChoiceChip selected={filter.element === "all"} className="min-h-11" onClick={() => setFilter({ element: "all" })}>Tất cả</ChoiceChip>
              {ELEMENTS.map((e) => (
                <ChoiceChip key={e} selected={filter.element === e} className="min-h-11 min-w-11 px-2" aria-label={`Hệ ${ELEMENT_NAME[e]}`} title={`Hệ ${ELEMENT_NAME[e]}`}
                  onClick={() => setFilter({ element: e })}>
                  <ElementIcon element={e} className="size-5" />
                </ChoiceChip>
              ))}
            </div>
            <Button variant="secondary" type="button" className="relative min-h-11 min-w-11 shrink-0 px-0" aria-haspopup="dialog"
              aria-label={`Tìm tên, lọc nghề${moreFilters > 0 ? `, đang lọc ${moreFilters}` : ""}`} title="Tìm tên, lọc nghề"
              onClick={() => props.onDialog("filter")}>
              <SlidersIcon className="size-5" />
              {moreFilters > 0 && (
                <span aria-hidden className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-lacquer text-caption font-bold leading-none text-title-on-wood">
                  {moreFilters}
                </span>
              )}
            </Button>
          </div>
        </>
      }
      footer={
        props.hasActiveHere ? (
          <Button type="button" disabled={!props.canStart} onClick={props.onStart} className="min-h-11 flex-1">
            {busy ? "Đang vào tầng…" : "Tiếp tục trận"}
          </Button>
        ) : (
          <>
            <div aria-live="polite" data-testid="lineup-status" className="flex min-w-0 flex-1 flex-col items-start gap-1 text-sm text-on-wood-soft">
              {props.statusText}
              {picker.suggestion && picked.length >= 2 && (
                <button type="button" disabled={busy} onClick={() => props.onBuild(picker.suggestion!)}
                  className="text-caption text-frame-gold underline underline-offset-2">
                  Đổi thủ lĩnh sang {ELEMENT_NAME[picker.suggestion.element]}, {PROFESSION_NAME[picker.suggestion.profession]}
                </button>
              )}
            </div>
            <Button type="button" disabled={!props.canStart} onClick={props.onStart} className="min-h-11 shrink-0 px-5">
              {busy ? "Đang vào…" : entry.state === "cleared" ? "Đánh lại" : "Khiêu chiến"}
            </Button>
          </>
        )
      }
    >
      <p className="mb-2 text-caption text-on-wood-soft" role="status">
        {shown.length} tướng <span className="font-bold text-jade">★</span> khắc đối thủ tầng này
      </p>
      {shown.length === 0 ? (
        <p className="py-6 text-center text-sm text-on-wood-soft">Không có tướng khớp bộ lọc.</p>
      ) : (
        <ul aria-label="Tướng kèm có thể chọn" className="grid grid-cols-4 gap-1.5">
          {shown.map((o) => (
            <li key={o.id}>
              <button type="button" disabled={o.disabled || busy} title={o.reason ?? o.name}
                aria-label={`${o.name}, ${ELEMENT_NAME[o.element]}, ${PROFESSION_NAME[o.profession]}, cấp ${progressOf(profile, o.id).level}${o.reason ? `, ${o.reason.toLowerCase()}` : ""}`}
                onClick={() => props.onToggleCompanion(o.id)}
                className="relative flex w-full flex-col items-center gap-0.5 rounded-lg border border-transparent p-1 text-center transition hover:border-frame-line disabled:opacity-40">
                <Portrait id={o.id} element={o.element} profession={o.profession} className="size-14" />
                {counteredFoes(o.element, foes).length > 0 && (
                  <span className="absolute right-0.5 top-0.5"><CounterStar element={o.element} foes={foes} /></span>
                )}
                {o.reason && <LockIcon aria-hidden className="absolute left-1 top-1 size-4 text-on-wood-soft" />}
                <span className="w-full truncate text-caption font-semibold">{o.name}</span>
                <BuildIcons element={o.element} profession={o.profession} className="mt-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </StepScreen>
  );
}

/** Bảng các bậc quét (như danh sách càn quét): bậc đã mở có dấu, bậc đang giữ có nút nhận, bậc sau có khóa và tầng cần qua. */
function SweepTiers({
  overview,
  sweepBusy,
  onSweep,
}: Pick<TrialViewProps, "overview" | "sweepBusy" | "onSweep">) {
  const { sweep } = overview;
  const button = sweepButtonState(sweep, sweepBusy);
  const tiers = sweepTiers(overview.floors.length);
  return (
    <>
      <p className="text-sm text-on-wood-soft">
        Mỗi ngày nhận Đá Cường Hóa một lần mà không cần đánh lại. Qua tầng càng
        cao, bậc quét càng nhiều đá. Đổi ngày lúc 0 giờ (giờ Việt Nam).
      </p>
      <ul aria-label="Các bậc quét" className="grid gap-2 sm:grid-cols-2">
        {tiers.map((t) => {
          const current = sweep.eligible && t.tier === sweep.tier;
          const reached = sweep.eligible && t.tier <= sweep.tier;
          return (
            <li
              key={t.tier}
              data-current={current || undefined}
              className={cn(
                "ui-frame-inset flex items-center gap-3 p-3",
                current && "outline outline-1 outline-frame-gold-hi",
                !reached && "opacity-70",
              )}
            >
              <span className="min-w-0 flex-1 text-sm">
                <strong className="block text-title-on-wood">
                  Bậc {t.tier}: {t.amount} đá mỗi ngày
                </strong>
                <span className="text-caption text-on-wood-soft">
                  Qua tầng {t.floor}
                </span>
              </span>
              {current ? (
                <Button
                  size="sm"
                  type="button"
                  disabled={button.disabled || !overview.supported}
                  onClick={onSweep}
                >
                  {sweep.claimedToday
                    ? "Đã nhận"
                    : sweepBusy
                      ? "Đang quét…"
                      : "Nhận"}
                </Button>
              ) : reached ? (
                <CheckIcon className="size-5 text-jade" aria-label="Đã mở" />
              ) : (
                <LockIcon
                  className="size-5 text-on-wood-soft"
                  aria-label="Chưa mở"
                />
              )}
            </li>
          );
        })}
      </ul>
      {!sweep.eligible && (
        <p className="text-sm text-frame-gold">
          Vượt tầng 1 để mở bậc quét đầu tiên.
        </p>
      )}
    </>
  );
}

function SweepPanel({
  overview,
  sweepBusy,
  onSweep,
  className,
}: Pick<TrialViewProps, "overview" | "sweepBusy" | "onSweep"> & {
  className?: string;
}) {
  const { sweep } = overview;
  const button = sweepButtonState(sweep, sweepBusy);
  const hint = nextSweepTierHint(overview.cleared, overview.floors.length);
  return (
    <OrnateFrame
      aria-labelledby="trial-sweep-title"
      className={cn(
        "flex min-w-0 flex-col gap-3 fit-short:gap-2",
        className,
      )}
    >
      <div className="min-w-0">
        <h2 id="trial-sweep-title" className="ui-title-on-wood text-title">
          Quét tháp hằng ngày
        </h2>
        {sweep.eligible ? (
          <p className="mt-0.5 text-sm text-on-wood fit-short:hidden">
            Bậc {sweep.tier}: mỗi ngày nhận{" "}
            <strong>{sweep.amount} Đá Cường Hóa</strong> mà không cần đánh lại.
          </p>
        ) : (
          <p className="mt-0.5 text-sm text-on-wood-soft fit-short:hidden">
            Vượt tầng 1 để mở quyền quét: mỗi ngày nhận đá một lần mà không cần
            đánh lại.
          </p>
        )}
        {sweep.eligible && hint && (
          <p className="mt-1 text-caption text-on-wood-soft fit-short:hidden">
            {hint}.
          </p>
        )}
      </div>
      <Button
        type="button"
        disabled={button.disabled || !overview.supported}
        onClick={onSweep}
        className="min-h-11 w-full px-5"
      >
        {button.text}
      </Button>
    </OrnateFrame>
  );
}

export default function TrialView(props: TrialViewProps) {
  const { overview, floor } = props;
  const entry = overview.floors.find((f) => f.floor.floor === floor) ?? null;
  const detailRef = useRef<HTMLDivElement>(null);
  const total = overview.floors.length;
  // Vừa một màn hình (Shan chốt 28/11/2026): từ 1280px ba cột cao bằng khung, xem FloorDetail.
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const short = useMediaQuery(SHORT_FIT_QUERY);
  const prep = usePrepSteps(2, overview.available);
  const [sheetOpen, setSheetOpen] = useState(false);
  // Bố cục một cột (dưới lg): chọn tầng xong cuộn tới khung chi tiết, khỏi phải tự kéo qua lưới tầng. Điện thoại chia
  // bước thì mở bảng trượt chi tiết tầng ngay trên màn tháp (Shan 15/12/2026).
  const selectFloor = (next: number) => {
    props.onSelectFloor(next);
    if (prep.on) {
      setSheetOpen(true);
      return;
    }
    if (
      typeof window === "undefined" ||
      window.matchMedia(`(min-width: 1024px), ${LANDSCAPE_PHONE}`).matches
    )
      return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    requestAnimationFrame(() =>
      detailRef.current?.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
        block: "start",
      }),
    );
  };
  const stats = [
    { label: "Đã qua", value: `${overview.cleared}/${total}` },
  ];
  return (
    <>
      {fit ? (
        <ModeBanner
          compact
          title="Tháp Thí Luyện"
          tagline={`${total} tầng, mỗi tầng một luật chọn đội riêng`}
          stats={stats}
        />
      ) : (
        <ModeBanner
          title="Tháp Thí Luyện"
          kicker="Leo tháp"
          art="/art/home/trial.webp"
          artPosition="center 42%"
          description={
            // Điện thoại: banner gọn một dòng để thân tháp có chỗ (luật đầy đủ ở Hướng dẫn).
            prep.on
              ? `${total} tầng, mỗi tầng một luật chọn đội riêng.`
              : `${total} tầng, mỗi tầng một luật chọn đội riêng. Đánh lại tùy ý; Đá Cường Hóa lần đầu của mỗi tầng chỉ nhận một lần.`
          }
          stats={stats}
        />
      )}
      <ModeGuideTabs
        scene="TRIAL"
        fit={fit}
        playLabel="Chinh phạt"
        playIcon={SwordsIcon}
      >
        {!overview.supported && (
          <Alert role="alert" className="p-3 text-sm">
            Dữ liệu Tháp Thí Luyện thuộc phiên bản mới hơn bản này. Xin tải lại
            trang hoặc chờ cập nhật; tiến trình không bị ghi đè.
          </Alert>
        )}

        {!overview.available ? (
          <>
            <OrnateFrame
              as="div"
              role="status"
              className="p-6 text-center text-on-wood-soft"
            >
              Tháp Thí Luyện chưa mở: các tầng thử thách chưa được phát hành.
              Tiến trình của bạn được giữ nguyên.
            </OrnateFrame>
            <SweepPanel
              overview={overview}
              sweepBusy={props.sweepBusy}
              onSweep={props.onSweep}
            />
          </>
        ) : (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(340px,0.32fr)_minmax(0,1fr)_minmax(0,1.1fr)] xl:grid-rows-[minmax(0,1fr)] xl:gap-3.5">
            <div className={cn("flex min-w-0 flex-col gap-4 xl:min-h-0 xl:gap-3", !prep.at(0) && "hidden")}>
              <OrnateFrame
                aria-labelledby="trial-floors-title"
                data-phone-fit={prep.on && prep.index === 0 ? "" : undefined}
                className="flex min-w-0 flex-col gap-3 xl:min-h-0 xl:flex-1 fit-short:gap-2"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2
                    id="trial-floors-title"
                    className="ui-title-on-wood text-title"
                  >
                    Tháp
                  </h2>
                  <p className="text-caption text-on-wood-soft">
                    {overview.cleared >= total
                      ? "Đã chinh phục cả tháp"
                      : `Đang ở tầng ${overview.cleared + 1}`}
                  </p>
                </div>
                <FloorNavigator
                  floors={overview.floors}
                  selected={floor}
                  active={overview.active?.floor ?? null}
                  onSelect={selectFloor}
                  short={short}
                  fill={prep.on && prep.index === 0}
                />
              </OrnateFrame>
            </div>
            {/* Màn hẹp: hai khung chi tiết xếp chồng ở cột phải; từ 1280px mỗi khung là một cột (contents). */}
            <div
              ref={detailRef}
              className="flex min-w-0 scroll-mt-20 flex-col gap-4 xl:contents"
            >
              {entry ? (
                <FloorDetail {...props} entry={entry} fit={fit} short={short} prep={prep} sheetOpen={sheetOpen} onSheet={setSheetOpen} />
              ) : (
                <OrnateFrame
                  as="div"
                  role="status"
                  className="p-6 text-center text-on-wood-soft xl:col-span-2"
                >
                  Chọn một tầng để xem luật và chuẩn bị đội.
                </OrnateFrame>
              )}
            </div>
          </div>
        )}
      </ModeGuideTabs>
    </>
  );
}
