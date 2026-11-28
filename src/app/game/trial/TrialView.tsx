"use client";

import {
  FrameDialog,
  FrameInset,
  ModeBanner,
  OrnateFrame,
  SurrenderButton,
} from "@/components/game-ui";
import {
  Alert,
  Button,
  ChoiceChip,
  Input,
  choiceVariants,
} from "@/components/ui";
import {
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
  SHORT_FIT_QUERY,
  useMediaQuery,
} from "@/lib/useMediaQuery";
import { cn } from "@/lib/cn";
import { PageControls, usePagedItems } from "@/components/ui/Pagination";

// Giao diện thuần của Tháp Thí Luyện: nhận dữ liệu và callback qua props (không tự gọi mạng, không dùng context
// phân cảnh) nên dựng được ở mọi nơi. Server là nguồn sự thật: số đá, "đã nhận" và kỷ lục chỉ hiện đúng như
// server trả; client không tự cộng.

import { useLayoutEffect, useRef, useState } from "react";
import { MAIN_ID, type Element, type Profession, type Profile } from "@/core";
import { CounterStar, type CounterFoe } from "../art/CounterStar";
import { ElementIcon, ProfessionIcon } from "../art/icons";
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
  formatDateKey,
  formatSweepTime,
  isBossFloor,
  nextSweepTierHint,
  towerWindow,
  FLOOR_STATE_TEXT,
  leaderPicker,
  lineupErrorText,
  lockedHint,
  previewLineup,
  RULE_TAG,
  sweepButtonState,
  sweepTiers,
  towerCapacity,
  type CompanionOption,
  type LeaderBuild,
  type LeaderPick,
  type TrialFloorEntry,
  type TrialOverview,
} from "./trial-ui";
import { ModeGuideTabs } from "../ModeGuide";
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
}: {
  floors: readonly TrialFloorEntry[];
  selected: number | null;
  active: number | null;
  onSelect: (floor: number) => void;
  /** Máy tính thấp: khúc tháp ngắn hơn. */
  short?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLUListElement>(null);
  // Đo thân tháp để xếp đủ bậc lấp hết chiều cao cột (Shan 28/11/2026: còn chỗ phía trên thì thêm tầng).
  const [fit, setFit] = useState({ list: 0, plate: 0, row: 0, gap: 0 });
  useLayoutEffect(() => {
    const ul = listRef.current;
    if (!ul) return;
    const measure = () => {
      const style = getComputedStyle(ul);
      const list =
        ul.clientHeight -
        parseFloat(style.paddingTop) -
        parseFloat(style.paddingBottom);
      const gap = parseFloat(style.rowGap) || 0;
      const items = [...ul.children] as HTMLElement[];
      const plate =
        items.find((li) => li.querySelector("[data-selected]"))?.offsetHeight ??
        0;
      const row =
        items.find((li) => !li.querySelector("[data-selected]"))
          ?.offsetHeight ?? 0;
      setFit((prev) =>
        prev.list === list &&
        prev.plate === plate &&
        prev.row === row &&
        prev.gap === gap
          ? prev
          : { list, plate, row, gap },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(ul);
    measure();
    return () => observer.disconnect();
  });
  if (floors.length === 0) return null;
  const selIndex = floors.findIndex((f) => f.floor.floor === selected);
  const anchor =
    selIndex >= 0
      ? selIndex
      : Math.max(
          0,
          floors.findIndex((f) => f.state !== "cleared"),
        );
  const below = short ? 1 : 2;
  const capacity = towerCapacity(
    fit.list,
    fit.plate,
    fit.row,
    fit.gap,
    short ? 4 : 6,
  );
  // Tầng dưới cùng (anchor gần 0) không có bậc dưới: dồn chỗ đó lên trên.
  const realBelow = Math.min(below, anchor);
  const [from, to] = towerWindow(
    floors.length,
    anchor,
    Math.max(0, capacity - realBelow),
    realBelow,
  );
  // Trên xuống: tầng cao ở trên như thân tháp.
  const rows = floors.slice(from, to + 1).reverse();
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
        className="relative flex flex-col justify-end gap-2 overflow-hidden p-3 xl:min-h-0 xl:flex-1 [@media(max-height:860px)]:xl:gap-1.5"
      >
        {rows.map((f, i) => {
          const isSel = f.floor.floor === selected;
          const locked = f.state === "locked";
          const isActive = active === f.floor.floor;
          const label = `Tầng ${f.floor.floor}${isBossFloor(f) ? ", ải trùm" : ""}, ${FLOOR_STATE_TEXT[f.state]}${isActive ? ", đang đánh dở" : ""}`;
          return (
            <li key={f.floor.id}>
              <button
                type="button"
                ref={(el) => {
                  refs.current[i] = el;
                }}
                tabIndex={
                  isSel || (selIndex < 0 && i === rows.length - 1) ? 0 : -1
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
                  <span className="flex h-11 items-center justify-between gap-2 px-3.5 [@media(max-height:860px)]:xl:h-9">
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
    <span className="ui-tower__plate flex flex-col gap-2 px-3.5 py-3 [@media(max-height:860px)]:xl:gap-1.5 [@media(max-height:860px)]:xl:py-2">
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
                className="size-14 [@media(max-height:860px)]:xl:size-11"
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
      <span className="flex items-center justify-between gap-2 text-caption">
        <span className="text-on-wood-soft">
          {entry.firstClearClaimed ? "Đã nhận thưởng lần đầu" : "Lần đầu qua"}
        </span>
        <span
          className={
            entry.firstClearClaimed ? "text-jade" : "font-bold text-frame-gold"
          }
        >
          +{f.firstClearStones} Đá Cường Hóa
        </span>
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
        className="size-14 [@media(max-height:860px)]:xl:size-11"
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
        "flex flex-col gap-2 p-3.5 [@media(max-height:860px)]:xl:gap-1.5 [@media(max-height:860px)]:xl:p-3",
        className,
      )}
    >
      <h3
        className={cn(
          "flex items-center gap-2 whitespace-nowrap text-base font-bold text-frame-gold [@media(max-height:860px)]:xl:text-sm",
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
  },
) {
  const { entry, profile, companions, busy, message, fit, short } = props;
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
  const pagedOptions = usePagedItems(shown, fit ? (short ? 2 : 6) : 12);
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
  const unlock = sweepTiers(f.floor).find((t) => t.floor === f.floor) ?? null;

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
    "flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-y-auto [@media(max-height:860px)]:xl:gap-3";

  return (
    <>
      <OrnateFrame aria-labelledby="trial-floor-title" className={frameClass}>
        <header>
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
          <p className="mt-1 text-sm leading-relaxed text-on-wood">
            {f.narrative.intro}
          </p>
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
          headingClassName="[@media(max-height:860px)]:xl:sr-only"
          className="overflow-hidden xl:min-h-36 [@media(max-height:860px)]:xl:py-2 xl:flex-1 [@media(max-height:860px)]:xl:min-h-0"
        >
          <ul
            aria-label="Đối thủ"
            className="grid flex-1 grid-cols-3 content-center gap-3 [@media(max-height:860px)]:xl:gap-1"
          >
            {foes.map((foe) => (
              <li
                key={foe.id}
                className="flex min-w-0 flex-col items-center gap-1 text-center [@media(max-height:860px)]:xl:gap-0.5"
              >
                {foe.element && foe.profession && (
                  <Portrait
                    id={foe.id}
                    element={foe.element}
                    profession={foe.profession}
                    className="size-20 [@media(max-height:860px)]:xl:size-10 [@media(min-height:1000px)]:xl:size-28"
                  />
                )}
                <span className="w-full truncate font-semibold text-on-wood [@media(max-height:860px)]:xl:text-caption">
                  {foe.name}
                </span>
                {foe.element && foe.profession && (
                  <span className="flex items-center gap-1 text-caption text-on-wood-soft [@media(max-height:860px)]:xl:hidden">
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

        <div className="grid gap-3 sm:grid-cols-2 [@media(max-height:860px)]:xl:gap-2">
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

        {/* Shan 28/11/2026: thưởng lần đầu và quét mỗi ngày là hai nhóm riêng, không gộp. */}
        <FloorSection icon={<GemIcon className="size-5" />} title="Ban thưởng">
          <div className="grid grid-cols-2 gap-3">
            <section
              aria-label="Thưởng lần đầu qua"
              className="flex min-w-0 flex-col gap-1.5"
            >
              <h4 className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-caption font-semibold text-on-wood">
                <span className="whitespace-nowrap">Lần đầu qua</span>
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
              </h4>
              <RewardTile
                art="stone"
                amount={f.firstClearStones}
                title="Đá Cường Hóa, nhận một lần khi qua tầng lần đầu"
                lit={entry.state === "cleared"}
                claimed={entry.firstClearClaimed}
              />
              <p className="sr-only" data-testid="first-clear">
                {firstClearText(entry)}
              </p>
            </section>
            <section
              aria-label="Quét mỗi ngày"
              className="flex min-w-0 flex-col gap-1.5 border-l border-frame-line-soft pl-3"
            >
              <h4 className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-caption font-semibold text-on-wood">
                <span className="whitespace-nowrap">Quét mỗi ngày</span>
                {unlock && (
                  <span
                    className="ui-reward-status"
                    data-state={
                      entry.state === "cleared" ? "claimed" : "pending"
                    }
                  >
                    Bậc {unlock.tier}
                  </span>
                )}
              </h4>
              {unlock ? (
                <RewardTile
                  art="stone"
                  amount={unlock.amount}
                  title={
                    entry.state === "cleared"
                      ? `Đã mở bậc quét ${unlock.tier}: ${unlock.amount} Đá Cường Hóa mỗi ngày`
                      : `Qua tầng này mở bậc quét ${unlock.tier}: ${unlock.amount} Đá Cường Hóa mỗi ngày`
                  }
                  lit={entry.state === "cleared"}
                />
              ) : (
                <p className="text-caption text-on-wood-soft">
                  Tầng này không mở bậc quét mới.
                </p>
              )}
            </section>
          </div>
          {entry.record && (
            <p className="text-caption text-on-wood-soft [@media(max-height:860px)]:xl:hidden">
              Kỷ lục {entry.record.bestTurns} lượt, qua {entry.record.clears}{" "}
              lần
            </p>
          )}
        </FloorSection>

        {(fit || hasActiveHere) && actions}
      </OrnateFrame>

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
            <div>
              <h3 className="ui-title-on-wood mb-1.5 text-base">
                Chọn 2 tướng kèm{" "}
                <span className="text-sm font-normal text-on-wood-soft">
                  (đã chọn {companions.length}/2)
                </span>
              </h3>
              <p className="mb-2 text-caption text-on-wood-soft [@media(max-height:860px)]:xl:hidden">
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
              {fit ? (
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
              <ul
                aria-label="Tướng kèm có thể chọn"
                {...pagedOptions.listProps}
                className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-2"
              >
                {pagedOptions.pageItems.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      aria-pressed={false}
                      aria-disabled={o.disabled}
                      aria-label={
                        o.reason
                          ? `${o.name}, ${o.reason.toLowerCase()}`
                          : undefined
                      }
                      title={o.reason ?? undefined}
                      disabled={o.disabled || busy}
                      onClick={() => props.onToggleCompanion(o.id)}
                      className={choiceVariants({
                        className:
                          "min-h-14 w-full justify-start p-2 text-left font-normal",
                      })}
                    >
                      <CompanionCardBody option={o} foes={foes} />
                    </button>
                  </li>
                ))}
              </ul>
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
            {!fit && actions}
          </>
        )}
      </OrnateFrame>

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
      {fit && (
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
      {sweep.claimedToday && (
        <p className="text-caption text-jade">
          Hôm nay đã nhận. Lượt tiếp theo:{" "}
          <time dateTime={new Date(sweep.nextAt).toISOString()}>
            {formatSweepTime(sweep.nextAt)}
          </time>{" "}
          (giờ Việt Nam).
        </p>
      )}
      {sweep.history.length > 0 && (
        <details className="text-caption text-on-wood-soft">
          <summary className="cursor-pointer py-1 text-on-wood-soft hover:text-on-wood">
            Lịch sử nhận gần đây
          </summary>
          <ul className="mt-1 flex flex-col gap-0.5">
            {sweep.history.map((item) => (
              <li
                key={item.dateKey}
                data-testid={
                  item.dateKey === sweep.lastClaim?.dateKey
                    ? "last-sweep"
                    : undefined
                }
              >
                {formatDateKey(item.dateKey)}
                {item.amount === null ? ": đã nhận" : `: +${item.amount} đá`}
              </li>
            ))}
          </ul>
        </details>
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
        "flex min-w-0 flex-col gap-3 [@media(max-height:860px)]:xl:gap-2",
        className,
      )}
    >
      <div className="min-w-0">
        <h2 id="trial-sweep-title" className="ui-title-on-wood text-title">
          Quét tháp hằng ngày
        </h2>
        {sweep.eligible ? (
          <p className="mt-0.5 text-sm text-on-wood [@media(max-height:860px)]:xl:hidden">
            Bậc {sweep.tier}: mỗi ngày nhận{" "}
            <strong>{sweep.amount} Đá Cường Hóa</strong> mà không cần đánh lại.
          </p>
        ) : (
          <p className="mt-0.5 text-sm text-on-wood-soft [@media(max-height:860px)]:xl:hidden">
            Vượt tầng 1 để mở quyền quét: mỗi ngày nhận đá một lần mà không cần
            đánh lại.
          </p>
        )}
        {sweep.eligible && hint && (
          <p className="mt-1 text-caption text-on-wood-soft [@media(max-height:860px)]:xl:hidden">
            {hint}.
          </p>
        )}
        {sweep.claimedToday && (
          <p className="mt-1 text-caption text-jade">
            Hôm nay đã nhận. Lượt tiếp theo:{" "}
            <time dateTime={new Date(sweep.nextAt).toISOString()}>
              {formatSweepTime(sweep.nextAt)}
            </time>{" "}
            (giờ Việt Nam).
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
      {sweep.history.length > 0 && (
        <details className="text-caption text-on-wood-soft [@media(max-height:860px)]:xl:hidden">
          <summary className="cursor-pointer py-1 text-on-wood-soft hover:text-on-wood">
            Lịch sử nhận gần đây
          </summary>
          <ul className="mt-1 flex flex-col gap-0.5">
            {sweep.history.map((item) => (
              <li
                key={item.dateKey}
                data-testid={
                  item.dateKey === sweep.lastClaim?.dateKey
                    ? "last-sweep"
                    : undefined
                }
              >
                {formatDateKey(item.dateKey)}
                {item.amount === null ? ": đã nhận" : `: +${item.amount} đá`}
              </li>
            ))}
          </ul>
        </details>
      )}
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
  // Bố cục một cột (dưới lg): chọn tầng xong cuộn tới khung chi tiết, khỏi phải tự kéo qua lưới tầng.
  const selectFloor = (next: number) => {
    props.onSelectFloor(next);
    if (
      typeof window === "undefined" ||
      window.matchMedia("(min-width: 1024px)").matches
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
    {
      label: "Đá Cường Hóa",
      value: <span data-testid="stones">{overview.stones}</span>,
    },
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
          description={`${total} tầng, mỗi tầng một luật chọn đội riêng. Đánh lại tùy ý; Đá Cường Hóa lần đầu của mỗi tầng chỉ nhận một lần.`}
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
            <div className="flex min-w-0 flex-col gap-4 xl:min-h-0 xl:gap-3">
              <OrnateFrame
                aria-labelledby="trial-floors-title"
                className="flex min-w-0 flex-col gap-3 xl:min-h-0 xl:flex-1 [@media(max-height:860px)]:xl:gap-2"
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
                />
              </OrnateFrame>
            </div>
            {/* Màn hẹp: hai khung chi tiết xếp chồng ở cột phải; từ 1280px mỗi khung là một cột (contents). */}
            <div
              ref={detailRef}
              className="flex min-w-0 scroll-mt-20 flex-col gap-4 xl:contents"
            >
              {entry ? (
                <FloorDetail {...props} entry={entry} fit={fit} short={short} />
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
