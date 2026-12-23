"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { BottomSheet, FitPages, FrameDialog, FrameInset, OrnateFrame, StickyTabBar, type FitUnit } from "@/components/game-ui";
import { ANY_PHONE_QUERY, DESKTOP_FIT_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { Button, choiceVariants, Tabs } from "@/components/ui";
import { ChevronDownIcon, CircleHelpIcon } from "@/components/ui/icons";
import { ElementIcon, SuLoAidIcon } from "./art/icons";
import { TileArt } from "./art/tiles";
import { Glyph } from "./formation/pieces";
import { pieceArt } from "./tam-quan-ky/parts";
import { ReachDiagram } from "./tam-quan-ky/ReachDiagram";
import { House } from "./dien-trang-ky/House";
import { colorHex } from "@/core/dien-trang-ky";
import { FactionFlag, STATE_COLOR } from "./campaign/WorldMap";
import { guideFirst, markGuideSeen } from "./guideSeen";
import { MODE_GUIDES, type GuideIcon, type GuideItems, type GuideScene, type ModeGuide as ModeGuideData } from "./modeGuides";

const SECTIONS: readonly { readonly key: Exclude<keyof ModeGuideData, "goal" | "items" | "places">; readonly title: string }[] = [
  { key: "steps", title: "Cách chơi" },
  { key: "modes", title: "Các lối chơi" },
  { key: "rules", title: "Luật cần nhớ" },
  { key: "rewards", title: "Ban thưởng" },
  { key: "tips", title: "Mẹo nhỏ" },
];

/** Icon đạo cụ trong Hướng dẫn, cùng hình với nút đạo cụ ở màn chơi. */
function GuideItemIcon({ icon }: { icon: GuideIcon }) {
  const box = "size-10 shrink-0";
  if (icon.kind === "element") return <ElementIcon element={icon.element} className={box} />;
  if (icon.kind === "suLoAid") return <SuLoAidIcon aid={icon.aid} className={box} />;
  if (icon.kind === "tile") return <TileArt kind={icon.tile} className={box} />;
  if (icon.kind === "stronghold")
    return <FactionFlag id={icon.id} color={icon.id === "hoaLu" ? STATE_COLOR.hq : STATE_COLOR.unresolved} className="h-10 w-7 shrink-0" />;
  // eslint-disable-next-line @next/next/no-img-element -- tranh quân nhỏ, cùng ảnh với sa bàn
  if (icon.kind === "tqkPiece") return <img src={pieceArt(icon.piece)} alt="" className={`${box} rounded-full`} />;
  if (icon.kind === "dtkHouse")
    return icon.level === 0 ? (
      <span aria-hidden className={`${box} grid place-items-center`}>
        <span className="size-7 rounded-sm border-2 border-black/30" style={{ background: colorHex("son") }} />
      </span>
    ) : (
      <House level={icon.level} element="hoa" color={colorHex("son")} className={box} />
    );
  return (
    <span className={`${box} block`}>
      <Glyph kind={icon.piece} />
    </span>
  );
}

/** Một món trong mục đạo cụ hoặc địa điểm: icon, tên, cách dùng. */
function GuideItemRow({ item, ...rest }: { item: GuideItems["list"][number] } & Record<`data-${string}`, unknown>) {
  // `rest`: dấu đo của FitPages (data-fit-unit) phải nằm trên chính thẻ li.
  return (
    <li {...rest} className="flex items-start gap-3 rounded-lg border border-frame-line-soft bg-wood-inset p-2">
      <GuideItemIcon icon={item.icon} />
      <div className="min-w-0 flex-1">
        <p className="font-bold text-title-on-wood">{item.name}</p>
        <p className="text-sm text-on-wood">{item.text}</p>
      </div>
      {item.icon.kind === "tqkPiece" && <ReachDiagram type={item.icon.piece} className="size-28 shrink-0 sm:size-32" />}
    </li>
  );
}

/** Mục đạo cụ: luật chung rồi từng món kèm icon, tên và cách dùng. Mục dùng chung (`shared`) thì gấp lại, bấm mới mở. */
function GuideItemsSection({ items }: { items: GuideItems }) {
  if (items.shared)
    return (
      <details className="ui-frame-inset group p-3">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block text-base font-bold text-frame-gold">{items.title}</span>
            <span className="block text-caption text-on-wood-soft">Giống nhau ở mọi chế độ đánh trận</span>
          </span>
          <ChevronDownIcon className="size-5 shrink-0 text-frame-gold transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="mt-3 flex flex-col gap-3"><GuideItemsBody items={items} /></div>
      </details>
    );
  return (
    <FrameInset className="flex flex-col gap-3 p-3">
      <h3 className="text-base font-bold text-frame-gold">{items.title}</h3>
      <GuideItemsBody items={items} />
    </FrameInset>
  );
}

function GuideItemsBody({ items }: { items: GuideItems }) {
  return (
    <>
      {items.notes.length > 0 && (
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-on-wood">
          {items.notes.map((text) => (
            <li key={text}><GuideText text={text} /></li>
          ))}
        </ul>
      )}
      <ul className="grid gap-2 sm:grid-cols-2" aria-label={items.title}>
        {items.list.map((item) => <GuideItemRow key={item.name} item={item} />)}
      </ul>
    </>
  );
}

/** Trong Hướng dẫn chia trang (máy tính), mục dùng chung là một nút mở hộp riêng, không chiếm mấy trang ở mỗi chế độ. */
function SharedItemsButton({ items }: { items: GuideItems }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" className="min-h-11 gap-2" aria-haspopup="dialog" onClick={() => setOpen(true)}>{items.title}</Button>
      <FrameDialog open={open} title={items.title} onClose={() => setOpen(false)} reading><GuideItemsBody items={items} /></FrameDialog>
    </>
  );
}

/** Một dòng hướng dẫn; phần phím tắt ("Bàn phím: …") ẩn trên màn cảm ứng (quy tắc điện thoại 21/11/2026). */
function GuideText({ text }: { text: string }) {
  const at = text.indexOf("Bàn phím:");
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="pointer-coarse:hidden">{text.slice(at)}</span>
    </>
  );
}

/** Một lối chơi: tên thẻ in đậm, phần tả sau dấu hai chấm. */
function ModeLine({ text }: { text: string }) {
  const at = text.indexOf(":");
  return <><strong className="text-title-on-wood">{text.slice(0, at)}</strong>{text.slice(at)}</>;
}

/** Nội dung Hướng dẫn của một chế độ: mục tiêu, các bước, luật, thưởng, mẹo. Dùng cả ở màn có thẻ riêng (Bình Loạn, Trận Đồ). */
export function ModeGuidePanel({ scene, headingId, onPlay, bare, paged }: {
  scene: GuideScene;
  headingId?: string;
  onPlay?: () => void;
  /** Không bọc khung (trong bảng trượt đáy đã có khung). */
  bare?: boolean;
  /**
   * Khung cha cao cố định (màn chế độ vừa một màn hình, Shan chốt 28/11/2026): chia Hướng dẫn thành trang trên máy
   * tính rộng, nút "Vào chơi" luôn ở đáy. Màn hẹp vẫn hiện hết.
   */
  paged?: boolean;
}) {
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  if (paged) return <PagedGuide scene={scene} headingId={headingId} onPlay={onPlay} enabled={fit} />;
  const guide = MODE_GUIDES[scene];
  const Frame = bare ? "div" : OrnateFrame;
  return (
    <Frame className="flex flex-col gap-4" aria-labelledby={headingId}>
      <section className="flex flex-col gap-1">
        <h2 id={headingId} className="text-lg font-bold text-title-on-wood">
          Mục tiêu
        </h2>
        <p className="text-on-wood">{guide.goal}</p>
      </section>
      {SECTIONS.flatMap(({ key, title }) => {
        const items = guide[key] ?? [];
        // Mục đạo cụ đứng ngay sau Luật cần nhớ, trước Ban thưởng.
        const after =
          key === "rules"
            ? [guide.items, guide.places].flatMap((g, i) => (g ? [<GuideItemsSection key={`items${i}`} items={g} />] : []))
            : [];
        if (items.length === 0) return after;
        const List = key === "steps" ? "ol" : "ul";
        return [
          <FrameInset key={key} className="flex flex-col gap-2 p-3">
            <h3 className="text-base font-bold text-frame-gold">{title}</h3>
            <List className={`flex flex-col gap-1.5 pl-5 text-on-wood ${key === "steps" ? "list-decimal" : "list-disc"}`}>
              {items.map((text) => (
                <li key={text}>{key === "modes" ? <ModeLine text={text} /> : <GuideText text={text} />}</li>
              ))}
            </List>
          </FrameInset>,
          ...after,
        ];
      })}
      {onPlay && (
        <Button className="min-h-11 self-center px-8" onClick={onPlay}>
          Vào chơi
        </Button>
      )}
    </Frame>
  );
}

/**
 * Hướng dẫn chia trang: mỗi dòng (bước, luật, đạo cụ) là một khối; khối cùng mục bọc chung khung, sang trang thì khung
 * lặp tiêu đề kèm chữ "tiếp". Thứ tự mục giống bản đầy đủ.
 */
function PagedGuide({ scene, headingId, onPlay, enabled }: { scene: GuideScene; headingId?: string; onPlay?: () => void; enabled: boolean }) {
  const guide = MODE_GUIDES[scene];
  const units: FitUnit[] = [
    {
      key: "goal",
      node: (
        <section className="flex flex-col gap-1">
          <h2 id={headingId} className="text-lg font-bold text-title-on-wood">Mục tiêu</h2>
          <p className="text-on-wood">{guide.goal}</p>
        </section>
      ),
    },
  ];
  const titles: Record<string, string> = {};
  for (const { key, title } of SECTIONS) {
    guide[key]?.forEach((text, i) => units.push({ key: `${key}${i}`, group: key, node: <li>{key === "modes" ? <ModeLine text={text} /> : <GuideText text={text} />}</li> }));
    titles[key] = title;
    if (key !== "rules") continue;
    for (const [name, items] of [["items", guide.items], ["places", guide.places]] as const) {
      if (!items) continue;
      if (items.shared) {
        units.push({ key: `${name}-shared`, node: <SharedItemsButton items={items} /> });
        continue;
      }
      titles[name] = items.title;
      if (items.notes.length)
        units.push({
          key: `${name}-notes`,
          group: name,
          node: (
            <li className="sm:col-span-2">
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-on-wood">
                {items.notes.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </li>
          ),
        });
      items.list.forEach((item) => units.push({ key: `${name}-${item.name}`, group: name, node: <GuideItemRow item={item} /> }));
    }
  }
  const steps = new Set<string>(["steps"]);
  const firstStep = units.findIndex((u) => u.group === "steps");
  return (
    <OrnateFrame className="flex min-h-0 flex-1 flex-col" aria-labelledby={headingId}>
      <FitPages
        className="flex-1"
        enabled={enabled}
        label="Trang Hướng dẫn"
        units={units}
        groupWrap={(group, items, continued, from) => {
          const title = `${titles[group] ?? ""}${continued ? " (tiếp)" : ""}`;
          if (group === "items" || group === "places")
            return (
              <FrameInset className="flex flex-col gap-3 p-3">
                <h3 className="text-base font-bold text-frame-gold">{title}</h3>
                <ul className="grid gap-2 sm:grid-cols-2" aria-label={titles[group]}>{items}</ul>
              </FrameInset>
            );
          const List = steps.has(group) ? "ol" : "ul";
          return (
            <FrameInset className="flex flex-col gap-2 p-3">
              <h3 className="text-base font-bold text-frame-gold">{title}</h3>
              <List start={List === "ol" ? from - firstStep + 1 : undefined}
                className={`flex flex-col gap-1.5 pl-5 text-on-wood ${List === "ol" ? "list-decimal" : "list-disc"}`}>{items}</List>
            </FrameInset>
          );
        }}
        footer={
          onPlay && (
            <Button className="mt-3 min-h-11 self-center px-8" onClick={onPlay}>
              Vào chơi
            </Button>
          )
        }
      />
    </OrnateFrame>
  );
}

/** Khóa localStorage: chế độ đã tự mở bảng Hướng dẫn trên điện thoại một lần. */
const SHEET_SEEN_KEY = "co-lau:guide-sheet-seen";

/** Đọc danh sách chế độ đã xem bảng Hướng dẫn; không đọc được bộ nhớ thì coi như đã xem (không tự mở). */
function sheetSeen(scene: GuideScene): boolean {
  try {
    return (JSON.parse(localStorage.getItem(SHEET_SEEN_KEY) ?? "[]") as string[]).includes(scene);
  } catch {
    return true;
  }
}

function markSheetSeen(scene: GuideScene): void {
  try {
    const seen = new Set<string>(JSON.parse(localStorage.getItem(SHEET_SEEN_KEY) ?? "[]") as string[]);
    seen.add(scene);
    localStorage.setItem(SHEET_SEEN_KEY, JSON.stringify([...seen]));
  } catch {
    // Bộ nhớ bị chặn: lần sau lại tự mở, không sao.
  }
}

/** Nút "?" mở Hướng dẫn dạng bảng trượt đáy trên điện thoại (Shan chọn 5B, 21/11/2026). */
/** `className`: thay kiểu nút mặc định để nút khớp hàng thẻ chứa nó (ví dụ thẻ Sử ký Bình Loạn). */
export function GuideSheetButton({ scene, className }: { scene: GuideScene; className?: string }) {
  const [open, setOpen] = useState(false);
  // Lần đầu vào chế độ trên trình duyệt này thì tự mở; chỉ ghi nhớ khi người chơi đóng bảng, để màn dựng lại (đang
  // tải xong) vẫn mở tiếp chứ không chớp rồi mất.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đồng bộ với localStorage sau khi gắn vào trang
    if (!sheetSeen(scene)) setOpen(true);
  }, [scene]);
  const close = () => {
    markSheetSeen(scene);
    setOpen(false);
  };
  return (
    <>
      <button type="button" aria-label="Hướng dẫn" aria-haspopup="dialog" onClick={() => setOpen(true)}
        className={className ?? choiceVariants({ className: "min-h-11 w-11 shrink-0 px-0 font-bold" })}>
        {/* Cùng icon với thẻ Hướng dẫn trên máy tính (Shan 12/12/2026). */}
        <CircleHelpIcon className="size-5" />
      </button>
      <BottomSheet open={open} onClose={close} title="Hướng dẫn">
        <ModeGuidePanel scene={scene} bare onPlay={close} />
      </BottomSheet>
    </>
  );
}

/** Thẻ riêng của một màn, nằm giữa "Chơi" và "Hướng dẫn" (ví dụ bảng xếp hạng tuần của Tháp Thiên Mệnh). */
export interface ModeExtraTab {
  readonly value: string;
  readonly label: string;
  /** Icon của thẻ (khi màn có `playIcon`, mọi thẻ đều có icon). */
  readonly icon?: ComponentType<{ className?: string }>;
  /** Dấu nhỏ cạnh tên thẻ (ví dụ chấm báo thưởng chờ nhận ở Chiến tích Trận Đồ). */
  readonly badge?: ReactNode;
  readonly content: ReactNode;
}

/**
 * Thay thẻ "Chơi" bằng nhiều thẻ chơi (ví dụ Thường / Hạng tuần của Tầm Tướng Ký, Shan 20/11/2026): chọn một thẻ thì
 * về nội dung chơi và báo `onChange`; màn tự đổi nội dung theo `value`.
 */
export interface ModePlayTabs {
  /** `icon`: có thì mọi thẻ của màn đều có icon, màn hẹp chỉ còn icon (Quần Hùng, Shan 13/12/2026). */
  readonly items: readonly { readonly value: string; readonly label: string; readonly icon?: ComponentType<{ className?: string }> }[];
  readonly value: string;
  readonly onChange: (value: string) => void;
}

/**
 * Thêm thẻ Hướng dẫn cho màn chế độ: hai thẻ "Chơi" và "Hướng dẫn" nằm dưới banner. Vào chế độ thì mở Hướng dẫn
 * trước (nút "Vào chơi" ở cuối), xem `guideFirst`. Thẻ Chơi giữ nguyên nội dung màn; chọn Hướng dẫn thì thay bằng
 * luật và thưởng của chế độ. Không gọi API, chuyển thẻ không mất tiến độ ván.
 * `extraTabs` chèn thẻ riêng của màn vào giữa hai thẻ đó; nội dung thẻ chỉ dựng khi được chọn.
 */
export function ModeGuideTabs({ scene, extraTabs = [], playTabs, fit, playLabel = "Chơi", playIcon, children }: {
  scene: GuideScene;
  extraTabs?: readonly ModeExtraTab[];
  /** Nhiều thẻ chơi thay cho một thẻ "Chơi". */
  playTabs?: ModePlayTabs;
  /**
   * Màn vừa một màn hình (ModeScreen fit): thẻ trải đều hàng ngang, Hướng dẫn chia trang và bỏ nút "Vào chơi"
   * (đã có thẻ Chơi ngay trên), như Bình Loạn.
   */
  fit?: boolean;
  /** Tên thẻ chơi riêng của chế độ thay chữ "Chơi" (Shan 28/11/2026, ví dụ Tháp Thí Luyện là "Chinh phạt"). */
  playLabel?: string;
  /** Icon thẻ chơi; có thì thẻ Hướng dẫn cũng có icon, màn hẹp chỉ còn icon (như thẻ Bình Loạn). */
  playIcon?: ComponentType<{ className?: string }>;
  children: ReactNode;
}) {
  // Điện thoại: không có thẻ Hướng dẫn, thay bằng nút "?" mở bảng trượt đáy (Shan chọn 5B, 21/11/2026). Xoay ngang cũng vậy: khung thấp chia Hướng dẫn thành mấy chục trang (Shan đồng ý đổi 23/12/2026).
  const guideSheet = useMediaQuery(ANY_PHONE_QUERY);
  // Bố cục vừa khung chỉ có từ 1280px; hẹp hơn thì thẻ và Hướng dẫn như màn thường (còn nút "Vào chơi").
  const desktopFit = useMediaQuery(DESKTOP_FIT_QUERY);
  const fitOn = fit === true && desktopFit;
  const [view, setViewState] = useState<string>(() => (guideFirst(scene) ? "guide" : "play"));
  const setView = (next: string) => {
    if (next !== "guide") markGuideSeen(scene);
    setViewState(next);
  };
  const shown = guideSheet && view === "guide" ? "play" : view;
  const extra = extraTabs.find((tab) => tab.value === shown);
  const withIcon = (Icon: ComponentType<{ className?: string }> | undefined, text: string): ReactNode =>
    Icon ? (
      <span className="flex items-center gap-2" title={text}>
        <Icon className="size-4" />
        <span className="ui-icon-label">{text}</span>
      </span>
    ) : text;
  const tabIcon = playIcon ?? playTabs?.items.find((tab) => tab.icon)?.icon;
  const plays = playTabs
    ? playTabs.items.map(({ value, label, icon }) => ({ value, label: withIcon(icon, label) }))
    : [{ value: "play", label: withIcon(playIcon, playLabel) }];
  const pick = (next: string) => {
    if (playTabs?.items.some((tab) => tab.value === next)) {
      setView("play");
      playTabs.onChange(next);
    } else setView(next);
  };
  return (
    <>
      <StickyTabBar active={shown === "play" ? `play:${playTabs?.value ?? ""}` : shown} className="flex items-center gap-2">
        <Tabs<string>
          label="Màn chế độ"
          loops={false}
          fullWidth={fitOn || !guideSheet}
          className="flex-1 max-sm:min-w-0 sm:max-lg:[&_button]:px-1.5 sm:max-lg:[&_button]:whitespace-nowrap"
          value={shown === "play" ? (playTabs?.value ?? "play") : shown}
          onChange={pick}
          items={[
            ...plays,
            ...extraTabs.map(({ value, label, icon, badge }) => ({ value, label: badge ? <span className="flex items-center">{withIcon(tabIcon && icon, label)}{badge}</span> : withIcon(tabIcon && icon, label) })),
            ...(guideSheet ? [] : [{ value: "guide", label: withIcon(tabIcon && CircleHelpIcon, "Hướng dẫn") }]),
          ]}
        />
        {guideSheet && <GuideSheetButton scene={scene} />}
      </StickyTabBar>
      {fit ? (
        // Vừa khung: thẻ đứng yên, phần dưới thẻ chiếm chỗ còn lại của khung và tự cuộn khi dài (components.css).
        <div data-slot="mode-fit-body" className="ui-tab-body flex min-w-0 flex-col gap-4 sm:gap-5">
          {shown === "guide" ? (
            fitOn ? <ModeGuidePanel scene={scene} paged /> : <ModeGuidePanel scene={scene} onPlay={() => setView("play")} />
          ) : extra ? extra.content : children}
        </div>
      ) : (
        <div className="ui-tab-body flex min-w-0 flex-col gap-4 sm:gap-5">
          {shown === "guide" ? <ModeGuidePanel scene={scene} onPlay={() => setView("play")} /> : extra ? extra.content : children}
        </div>
      )}
    </>
  );
}
