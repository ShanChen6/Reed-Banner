"use client";

// Tầm Tướng Ký chế độ Thường: Vạn Vật Lục + Đài Hợp Nguyên + Tướng Lục. Phiếu, lượt, gợi ý và sổ khám phá nằm trên
// server theo tài khoản (LT-04, src/server/tamTuongKy.ts); màn chỉ gửi ý định và vẽ lại theo `view` server trả về.
// Chế độ Hạng là LT-06. Luật: docs/02-game-modes/tam-tuong-ky/design-freeze.md.
// Giao diện: docs/05-ui-ux/screens/tam-tuong-ky.md.

import { BottomSheet, FrameDialog, ModeBanner, ModeScreen, } from "@/components/game-ui";
import { ChoiceChip, buttonVariants, XIcon } from "@/components/ui";
import { PageControls, useFitPageSize, usePagedItems } from "@/components/ui/Pagination";
import { LoopRow } from "@/components/ui/LoopRow";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { PROFESSION_DISPLAY_NAME, type Element, type Profession } from "@/core/battle";
import { HINT_GROUP_NAMES, catalogForPack, heroStepsLeft, openIngredients, pickRecipes, rosterCharacter, type Catalog, type CatalogNode, type DiscoveryState, type Hint, type HintLevel, type NodeId } from "@/core/tam-tuong-ky";
import { AtlasCorners } from "../campaign/AtlasFrame";
import { ELEMENT_COLOR, ElementIcon, HintIcon, ProfessionIcon } from "../art/icons";
import { personalSkillArtFile } from "../art/skills";
import { portraitUrl } from "../art/portrait-data";
import { Portrait } from "../art/portraits";
import { ProfileArt } from "../art/ProfileArt";
import Biography from "../profile/Biography";
import {
  EMPTY_SLOTS,
  TIER_NAME,
  altarResult,
  clearSlot,
  putInto,
  defaultLedgerGroup,
  discoveredNodes,
  filterNodes,
  groupsOf,
  aimText,
  aimWho,
  hintText,
  ledger,
  ledgerGroup,
  ledgerGroups,
  ledgerSections,
  nameOf,
  rankedNodes,
  sectionOf,
  noticeFor,
  pairMemory,
  type PairMemory,
  pickInto,
  padPage,
  pickerGrid,
  type PickerGrid,
  recipeBook,
  type RecipeBook,
  swapSlots,
  tutorialTip,
  type AltarResult,
  type HistoryEntry,
  type LedgerEntry,
  type LedgerGroupId,
  type Notice,
  type Slots,
} from "./altar";
import {
  ERROR_TEXT,
  combineApi,
  fetchRanked,
  fetchState,
  hintApi,
  newRequestId,
  openSessionApi,
  rankedCombineApi,
  type ApiResult,
  type RankedResult,
  type TtkRankedView,
  type TtkView,
} from "./client";
import { ModeGuideTabs, type ModePlayTabs } from "../ModeGuide";
import { SceneSkeleton } from "../SceneSkeleton";
import { SceneLink } from "../SceneContext";
import { BookOpenIcon, CrownIcon, GemIcon, TrophyIcon, UsersIcon } from "@/components/ui/icons";
import { DESKTOP_FIT_QUERY, PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { PlayCard, usePlayCardExpanded } from "../PlayCard";
import { useAudio } from "../audio/AudioProvider";
import { combineCue, slotCue } from "./sounds";
import ModeTierPanel from "../leaderboard/ModeTierPanel";

/** Thẻ Bậc thưởng của Tầm Tướng Ký: bậc theo số tướng đã khám phá (cả chế độ Thường và Hạng). */
// Thẻ Công trạng (Shan 17/12/2026, thay Ban thưởng): Điểm, Đã tiêu, hạng và bảng Đoạt tướng cùng bậc thưởng, để màn chơi
// chỉ giữ thứ cần lúc ghép (Phiếu hoặc Túi nguyên tố).
const TTK_TIER_TAB = [{ value: "tier", label: "Công trạng", icon: TrophyIcon, content: <TtkHonors /> }];

function TtkHonors() {
  const [view, setView] = useState<TtkRankedView | null>(null);
  useEffect(() => {
    let alive = true;
    void fetchRanked().then((r) => alive && r.ok && setView(r.view));
    return () => {
      alive = false;
    };
  }, []);
  return (
    <div className="flex flex-col gap-3">
      {view && (
        <section aria-labelledby="ttk-honors-title" className="ui-frame flex flex-col gap-2 p-3 sm:p-4">
          <h2 id="ttk-honors-title" className="font-serif text-lg font-bold text-[var(--title-on-wood)]">Đoạt tướng tuần này</h2>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {([
              ["Điểm", view.points],
              ["Đã tiêu", view.unitsSpent],
              ["Hạng", view.board.mine ? `#${view.board.mine.rank}` : "–"],
            ] as const).map(([k, v]) => (
              <div key={k} className="ui-frame-inset flex flex-col gap-0.5 px-2 py-1.5">
                <dt className="text-caption text-on-wood-soft">{k}</dt>
                <dd className="font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <h3 className="font-serif font-bold text-[var(--title-on-wood)]">Bảng tuần</h3>
          {view.board.top.length === 0 ? (
            <p className="text-sm text-[var(--ash)]">Chưa ai ghép ra tướng đề cử. Chúa công hãy là người đầu tiên.</p>
          ) : (
            <ol className="space-y-0.5 text-sm">
              {view.board.top.map((e) => (
                <li key={e.rank} className={e.mine ? "font-bold text-[var(--title-on-wood)]" : ""}>
                  {e.rank}. {e.name}, {e.points} điểm
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
      <ModeTierPanel mode="tamTuongKy" />
    </div>
  );
}

/** Sổ đang chạy, theo `packId` server trả về (Gói 1, hoặc Gói 1 + Gói 2). */
const CatalogContext = createContext<Catalog>(catalogForPack(undefined));
const useCatalog = () => useContext(CatalogContext);

const ELEMENT_NAME: Readonly<Record<Element, string>> = { kim: "Kim", moc: "Mộc", thuy: "Thủy", hoa: "Hỏa", tho: "Thổ", loi: "Lôi", phong: "Phong" };

type Tab = "library" | "ledger";

/** Máy tính (≥ lg, 1024px): số ô mỗi trang của Vạn Vật Lục và Tướng Lục lớn hơn. Server dựng theo máy tính. */
const DESKTOP = "(min-width: 1024px)";
function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(DESKTOP);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(DESKTOP).matches,
    () => true,
  );
}

/** Cỡ ô trong lưới (px) để tính số cột × hàng vừa hộp khi phóng to. */
interface FitCell {
  readonly minWidth: number;
  readonly height: number;
  readonly gap: number;
}

/**
 * Vùng chơi phóng to trên máy tính: đo hộp chứa lưới (lớp `.ttk-fit`) và trả số cột × hàng vừa khít, để Vạn Vật Lục,
 * Tướng Lục hiện nhiều ô hơn thay vì để trống (Shan 20/11/2026). Không phóng to thì `fit` là null, dùng cỡ trang cố định.
 */
function useFitGrid(cell: FitCell, wanted = true): { ref: React.RefCallback<HTMLDivElement> | undefined; fit: { cols: number; rows: number } | null } {
  const expanded = usePlayCardExpanded();
  const desktop = useIsDesktop();
  // Từ 1280px khung vừa một màn (Shan 13/12/2026) nên lưới cũng đo hộp như lúc phóng to.
  const fitDesktop = useMediaQuery(DESKTOP_FIT_QUERY);
  const enabled = wanted && desktop && (expanded || fitDesktop);
  const [fit, setFit] = useState<{ cols: number; rows: number } | null>(null);
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el || typeof ResizeObserver === "undefined") return;
      const measure = () => {
        const cols = Math.max(1, Math.floor((el.clientWidth + cell.gap) / (cell.minWidth + cell.gap)));
        const rows = Math.max(1, Math.floor((el.clientHeight + cell.gap) / (cell.height + cell.gap)));
        setFit((prev) => (prev && prev.cols === cols && prev.rows === rows ? prev : { cols, rows }));
      };
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => {
        observer.disconnect();
        setFit(null);
      };
    },
    [cell.gap, cell.height, cell.minWidth],
  );
  return enabled ? { ref, fit } : { ref: undefined, fit: null };
}

/** Ô Vạn Vật Lục: rộng tối thiểu 88px, cao 5.25rem; Tướng Lục: rộng tối thiểu 100px, cao 6.75rem. */
const LIBRARY_CELL: FitCell = { minWidth: 88, height: 84, gap: 6 };
const LEDGER_CELL: FitCell = { minWidth: 100, height: 108, gap: 8 };

/**
 * Thẻ dưới hai ô (mục 7.5, mở rộng 06/11/2026): kết quả lần ghép vừa rồi, sổ công thức của yếu tố vừa bấm, hoặc
 * gợi ý vừa xin. Thẻ cao cố định nên đổi loại không đẩy bố cục.
 */
type AltarCardState =
  | { readonly kind: "result"; readonly result: AltarResult }
  | { readonly kind: "info"; readonly id: NodeId }
  | { readonly kind: "hint"; readonly hint: Hint | null; readonly seq: number }
  | null;

/** Lần đánh dấu một mục (yếu tố mới, tướng vừa tìm thấy); `seq` tăng để chạy lại hiệu ứng và mở đúng trang. */
interface Focus {
  readonly id: NodeId;
  readonly seq: number;
}

type Mode = "normal" | "ranked";

/** Màn chế độ. Cờ Hạng bật thì thẻ "Chơi" tách thành hai thẻ Thường / Hạng tuần, cùng hàng với Ban thưởng và Hướng dẫn (Shan 20/11/2026). */
export default function TamTuongKyScreen({
  initial = null,
  ranked = false,
  initialRanked = null,
  initialMode = "normal",
}: {
  initial?: TtkView | null;
  ranked?: boolean;
  initialRanked?: TtkRankedView | null;
  initialMode?: Mode;
}) {
  const [view, setView] = useState<Mode | Book>(ranked ? initialMode : "normal");
  // Điện thoại (Shan 17/12/2026): Vạn Vật Lục và Tướng Lục là hai thẻ riêng trên hàng thẻ, không mở màn phủ từ Đài.
  const phone = useMediaQuery(PHONE_QUERY);
  const book = phone && (view === "library" || view === "ledger") ? view : null;
  const mode: Mode = view === "ranked" ? "ranked" : "normal";
  const items = [...(ranked ? MODE_TABS : MODE_TABS.slice(0, 1)), ...(phone ? BOOK_TABS : [])];
  const playTabs: ModePlayTabs | undefined = items.length > 1
    ? { items, value: book ?? mode, onChange: (m) => setView(m === "ranked" || m === "library" || m === "ledger" ? m : "normal") }
    : undefined;
  return mode === "normal"
    ? <NormalMode initial={initial} playTabs={playTabs} book={book} onBook={setView} />
    : <RankedMode initial={initialRanked} playTabs={playTabs} />;
}

type Book = "library" | "ledger";

const BOOK_TABS = [
  { value: "library", label: "Vạn Vật Lục", icon: BookOpenIcon },
  { value: "ledger", label: "Tướng Lục", icon: UsersIcon },
] as const;

// Shan 13/12/2026: thẻ chơi đổi tên theo việc và có icon.
const MODE_TABS = [
  { value: "normal", label: "Hợp nguyên", icon: GemIcon },
  { value: "ranked", label: "Đoạt tướng", icon: CrownIcon },
] as const;

const DEFAULT_BANNER = {
  title: "Tầm Tướng Ký",
  kicker: "Ghép yếu tố",
  description: "Ghép yếu tố từ bảy hệ để tìm lại chân dung danh tướng. Công thức biểu trưng của trò chơi, không phải diễn giải sử học.",
};

/**
 * Khung chung của hai chế độ: banner, hàng thẻ (chế độ chơi, Ban thưởng, Hướng dẫn) và nội dung. Lúc chờ dữ liệu hay
 * lỗi vẫn giữ hàng thẻ để đổi chế độ được.
 */
function TtkShell({ banner, playTabs, dock: wantDock = false, children }: { banner: Partial<React.ComponentProps<typeof ModeBanner>>; playTabs?: ModePlayTabs; dock?: boolean; children: React.ReactNode }) {
  // Điện thoại không có thanh đáy (xem MobileBar).
  const phone = useMediaQuery(PHONE_QUERY);
  const dock = wantDock && !phone;
  return (
    <ModeScreen card fit="scroll" label="Tầm Tướng Ký" className={`campaign-atlas flex flex-col ${dock ? "has-mobile-dock max-lg:pb-28 lg:max-xl:pb-10" : ""}`}>
      <ModeBanner fit {...DEFAULT_BANNER} art="/art/home/tam-tuong-ky.webp" {...banner} />
      <ModeGuideTabs fit scene="TAM_TUONG_KY" extraTabs={TTK_TIER_TAB} playTabs={playTabs}>
        {children}
      </ModeGuideTabs>
    </ModeScreen>
  );
}

/** Chờ dữ liệu hoặc lỗi tải. */
function TtkLoading({ error, label, playTabs }: { error: string | null; label: string; playTabs?: ModePlayTabs }) {
  return (
    <TtkShell banner={{}} playTabs={playTabs}>
      {error ? <p role="alert" className="py-24 text-center">{error}</p> : <SceneSkeleton scene="TAM_TUONG_KY" label={label} chrome={false} />}
    </TtkShell>
  );
}

function NormalMode({ initial, playTabs, book = null, onBook }: { initial: TtkView | null; playTabs?: ModePlayTabs; book?: Book | null; onBook?: (b: Book) => void }) {
  const slotsSound = useSlotSound();
  const { play: playSound } = useAudio();
  const [view, setView] = useState<TtkView | null>(initial);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [slots, setSlotsRaw] = useState<Slots>(EMPTY_SLOTS);
  const setSlots = slotsSound(setSlotsRaw);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [recent, setRecent] = useState<readonly HistoryEntry[]>([]);
  const [tab, setTab] = useState<Tab>("library");
  // Điện thoại (Shan 16/12/2026, "gọn bớt cho vừa một màn"): màn đầu chỉ còn Đài Hợp Nguyên; Vạn Vật Lục và Tướng Lục
  // mở thành bảng trượt từ hai nút dưới đài.
  const phone = useMediaQuery(PHONE_QUERY);
  const [card, setCard] = useState<AltarCardState>(null);
  const [flash, setFlash] = useState<Focus | null>(null);
  const [hintId, setHintId] = useState<NodeId | null>(null);
  /** Mức gợi ý đang chờ chọn yếu tố (Shan 17/12/2026: bấm gợi ý mở hộp chọn yếu tố). */
  const [hintAsk, setHintAsk] = useState<HintLevel | null>(null);
  /** Yêu cầu Vạn Vật Lục đổi bộ lọc (bấm thẻ gợi ý nhóm, gợi ý nguyên liệu). */
  const [filter, setFilter] = useState<{ readonly group: string | null; readonly seq: number } | null>(null);
  const [ledgerTab, setLedgerTab] = useState<LedgerGroupId | null>(null);
  const [ledgerFocus, setLedgerFocus] = useState<Focus | null>(null);
  // Tướng mục tiêu của gợi ý gần nhất (Shan 17/12/2026): giữ một dải trên Đài, số lần ghép còn thiếu tự trừ theo những gì đã
  // tìm, tìm được tướng thì dải tự tắt. Lưu máy để mở lại vẫn còn.
  const aimId = useSyncExternalStore(subscribeAim, readAim, () => null);
  const setAimId = writeAim;
  const seq = useRef(0);
  // Một requestId cho mỗi ý định; lỗi mạng thì bấm lại dùng đúng id cũ để server không trừ hai lần.
  const retry = useRef<{ key: string; id: string } | null>(null);
  const requestIdFor = (key: string) => {
    if (retry.current?.key !== key) retry.current = { key, id: newRequestId() };
    return retry.current.id;
  };

  useEffect(() => {
    if (initial) return;
    let alive = true;
    fetchState().then((r) => {
      if (!alive) return;
      if (r.ok) setView(r.view);
      else setLoadError(ERROR_TEXT[r.error] ?? ERROR_TEXT.network!);
    });
    return () => {
      alive = false;
    };
  }, [initial]);

  const catalog = catalogForPack(view?.packId);
  const state: DiscoveryState | null = view?.discovery ?? null;
  const entries = useMemo(() => (state ? ledger(catalog, state) : []), [catalog, state]);
  const found = entries.filter((e) => e.found).length;
  const left = view?.session?.combinesLeft ?? 0;
  const ready = !pending && slots[0] !== null && slots[1] !== null && left > 0;
  const tried = state ? pairMemory(catalog, state, view?.triedPairs, slots) : null;
  const aimLeft = aimId && state ? heroStepsLeft(catalog, state, aimId) : null;
  const aim = aimId && aimLeft !== null ? { id: aimId, text: `${aimWho(catalog, aimId)}, còn ${aimLeft} lần ghép` } : null;
  const showAim = (id: NodeId) => {
    const characterId = catalog.nodes.get(id)?.characterId;
    if (characterId) setLedgerTab(ledgerGroup(characterId));
    setLedgerFocus({ id, seq: ++seq.current });
    setTab("ledger");
    if (phone) onBook?.("ledger");
  };

  /** Chạy một thao tác: khóa nút trong lúc chờ (chống bấm đúp), cập nhật view, báo lỗi. */
  const run = useCallback(async (key: string, call: (id: string) => Promise<ApiResult>, onOk: (r: Extract<ApiResult, { ok: true }>) => void) => {
    setPending(true);
    const r = await call(requestIdFor(key));
    setPending(false);
    if (r.ok || r.error !== "network") retry.current = null;
    if (r.view) setView(r.view);
    if (r.ok) onOk(r);
    else {
      playSound("ttk.reject");
      setNotice({ tone: "invalid", text: ERROR_TEXT[r.error] ?? ERROR_TEXT.network! });
    }
  }, [playSound]);

  const combine = () => {
    const [a, b] = slots;
    if (a === null || b === null || !ready) return;
    void run(`combine:${a}>${b}:${left}`, (id) => combineApi(id, a, b), (r) => {
      if (r.response?.kind !== "combine") return;
      const n = noticeFor(catalog, r.response);
      setNotice(n);
      playSound(combineCue(r.response));
      const res = altarResult(r.response, ++seq.current, [a, b]);
      if (res) setRecent((list) => [{ first: a, second: b, result: res.kind === "miss" ? null : (res.nodeId ?? null), text: `${nameOf(catalog, a)} + ${nameOf(catalog, b)}: ${n.text}` }, ...list].slice(0, HISTORY_MAX));
      setCard(res ? { kind: "result", result: res } : null);
      setHintId(null);
      if (res?.kind === "new" && res.nodeId) setFlash({ id: res.nodeId, seq: res.seq });
      if (res?.kind === "hero" && res.nodeId) {
        // Tướng vừa tìm thấy: mở nhóm và trang có tướng đó trong Tướng Lục (mục 7.2).
        const characterId = catalog.nodes.get(res.nodeId)?.characterId;
        if (characterId) setLedgerTab(ledgerGroup(characterId));
        setLedgerFocus({ id: res.nodeId, seq: res.seq });
        setTab("ledger");
      }
      setSlots(EMPTY_SLOTS, true);
    });
  };

  const askHint = (level: HintLevel, pick: NodeId) => {
    if (pending || !view || view.hintsLeft <= 0) return;
    void run(`hint:${level}:${pick}:${view.hintsLeft}:${view.discovery.discoveredRecipeIds.length}`, (id) => hintApi(id, level, pick), (r) => {
      if (r.response?.kind !== "hint") return;
      const hint = r.response.hint;
      playSound("ttk.hint");
      if (hint?.aim) setAimId(hint.aim.heroId);
      setNotice({ tone: "repeat", text: hintText(hint, catalog) });
      const s = ++seq.current;
      setCard({ kind: "hint", hint, seq: s });
      if (!hint) return;
      // Yếu tố đã chọn vào ô trước; gợi ý Nguyên liệu đặt luôn yếu tố ghép cùng vào ô sau và đánh dấu nó trong Vạn Vật
      // Lục; gợi ý Nhóm lọc Vạn Vật Lục theo nhóm đó.
      if (hint.level === 2) {
        setSlots([pick, hint.ingredientId]);
        setHintId(hint.ingredientId);
        setFilter({ group: null, seq: s });
        setFlash({ id: hint.ingredientId, seq: s });
      } else {
        setSlots([pick, null]);
        setFilter({ group: hint.hintGroup, seq: s });
      }
    });
  };

  const openSession = () => {
    if (pending || !view) return;
    void run(`session:${view.tickets}`, openSessionApi, (r) => {
      if (r.response?.kind === "session")
        setNotice({ tone: "repeat", text: r.response.charged ? "Đã mở lượt mới, trừ 1 phiếu." : "Đang có lượt dở, chơi tiếp lượt đó." });
    });
  };

  if (!view || !state) return <TtkLoading error={loadError} label="Đang mở Tướng Lục…" playTabs={playTabs} />;

  const tip = tutorialTip(state);
  const shownTab = book ?? tab;
  // Hộp chọn của gợi ý chỉ có yếu tố còn công thức ghép được ngay, nên không bao giờ mất lượt vào yếu tố đã cạn.
  const hintable = discoveredNodes(catalog, state).filter((n) => pickRecipes(catalog, state, n.id).recipes.length > 0);

  const booksEl = (
    <>
          {/* Bấm yếu tố ở Vạn Vật Lục chỉ mở sổ công thức của nó, không đặt vào ô: đặt nguyên liệu bằng hộp thoại của
              từng ô ở Đài Hợp Nguyên (Shan 20/11/2026). */}
          <Library
            nodes={discoveredNodes(catalog, state)}
            badges={openIngredients(catalog, state)}
            onPick={(id) => setCard({ kind: "info", id })}
            viewing={card?.kind === "info" ? card.id : null}
            detail={!phone && card?.kind === "info" ? <InfoCard key={card.id} id={card.id} state={state} /> : null}
            help="Bấm một yếu tố để xem công thức của nó. Đặt nguyên liệu bằng cách bấm Ô trước hoặc Ô sau ở Đài Hợp Nguyên."
            hidden={shownTab !== "library"}
            flash={flash}
            hintId={hintId}
            filter={filter}
            showHelp={tip !== null}
          />
          <Ledger entries={entries} found={found} hidden={shownTab !== "ledger"} group={ledgerTab} onGroup={setLedgerTab} focus={ledgerFocus} aimId={aim?.id} />
    </>
  );
  return (
    <CatalogContext.Provider value={catalog}>
    <TtkShell dock playTabs={playTabs} banner={{ stats: [{ label: "Phiếu", value: `${view.tickets}/${view.maxTickets}` }] }}>
        {phone && book && (
          // Thẻ sổ trên điện thoại: khung sổ giãn kín thân thẻ, công thức của yếu tố đang xem dính đáy.
          <div className="phone-grow flex flex-col gap-2 [&>section]:flex-1">
            {booksEl}
            {book === "library" && card?.kind === "info" && (
              <div className="sticky bottom-0 z-10"><InfoCard key={card.id} id={card.id} state={state} /></div>
            )}
          </div>
        )}
        {/* Điện thoại (Shan 19/12/2026): khung Đài giãn kín tới đáy màn như các thẻ khác. */}
        <PlayCard label="Đài Hợp Nguyên" className={`ttk-play ${phone && book ? "hidden" : "phone-grow max-sm:flex max-sm:flex-col max-sm:[&>.play-card-body]:flex max-sm:[&>.play-card-body]:flex-1 max-sm:[&>.play-card-body]:flex-col"}`}>
        <div data-phone-fit={phone || undefined} className="ttk-board grid gap-4 max-sm:flex-1 max-sm:grid-rows-[1fr] lg:grid-cols-[minmax(16rem,26fr)_minmax(20rem,44fr)_minmax(16rem,30fr)]">
          <Altar
            view={view}
            slots={slots}
            ready={ready}
            pending={pending}
            notice={notice ?? (tip && !phone ? { tone: "repeat", text: tip } : null)}
            recent={recent}
            tried={tried}
            card={card}
            state={state}
            onUseResult={(id) => {
              setSlots([id, null]);
              setCard({ kind: "info", id });
            }}
            onFilterGroup={(group) => setFilter({ group, seq: ++seq.current })}
            onReplay={(e) => {
              setSlots([e.first, e.second]);
              setCard(null);
              setNotice(null);
            }}
            onClear={(i) => {
              // Bỏ nguyên liệu thì bỏ luôn thẻ công thức của nó (Shan 19/12/2026); ô kia còn yếu tố thì hiện công thức ô kia.
              const removed = slots[i];
              const other = slots[i === 0 ? 1 : 0];
              if (card?.kind === "info" && card.id === removed) setCard(other ? { kind: "info", id: other } : null);
              setSlots((s) => clearSlot(s, i));
            }}
            onSwap={() => setSlots(swapSlots)}
            onCombine={combine}
            onHint={setHintAsk}
            onOpenSession={openSession}
            aim={aim}
            onShowAim={showAim}
            onDismissAim={() => setAimId(null)}
            picker={{
              nodes: discoveredNodes(catalog, state),
              badges: openIngredients(catalog, state),
              onPick: (i, id) => {
                setSlots((s) => putInto(s, i, id));
                setCard({ kind: "info", id });
              },
            }}
          />

          <NodePickDialog
            open={hintAsk !== null}
            title={hintAsk === 2 ? "Gợi ý nguyên liệu: chọn một yếu tố" : "Gợi ý nhóm: chọn một yếu tố"}
            note={hintAsk === 2 ? "Gợi ý cho biết yếu tố này ghép với thứ gì." : "Gợi ý cho biết yếu tố này còn ghép ra thứ thuộc nhóm nào."}
            nodes={hintable}
            onPick={(id) => hintAsk && askHint(hintAsk, id)}
            onClose={() => setHintAsk(null)}
          />

          <div role="group" aria-label="Chọn sổ" className="flex gap-2 max-sm:hidden lg:hidden">
            {(["library", "ledger"] as const).map((t) => (
              <ChoiceChip
                key={t}
                size="md"
                selected={tab === t}
                aria-controls={`ttk-${t}`}
                onClick={() => setTab(t)}
                className="flex-1"
              >
                {t === "library" ? "Vạn Vật Lục" : `Tướng Lục ${found}/${entries.length}`}
              </ChoiceChip>
            ))}
          </div>

          {!phone && booksEl}
        </div>
        <MobileBar slots={slots} ready={ready} tried={tried} onCombine={combine} />
        </PlayCard>
    </TtkShell>
    </CatalogContext.Provider>
  );
}

/**
 * Bọc `setSlots` để phát `ttk.slot`/`ttk.unslot` khi người chơi đổi ô (luật ở `slotCue`). Tính tiếng ngoài hàm cập nhật
 * để chế độ dev chạy hàm cập nhật hai lần cũng chỉ một tiếng. `silent` dùng khi màn tự dọn ô sau lần ghép.
 */
function useSlotSound() {
  const { play } = useAudio();
  const last = useRef<Slots>(EMPTY_SLOTS);
  return (set: (next: Slots) => void) =>
    (next: Slots | ((s: Slots) => Slots), silent = false) => {
      const value = typeof next === "function" ? next(last.current) : next;
      const cue = silent ? null : slotCue(last.current, value);
      if (cue) play(cue);
      last.current = value;
      set(value);
    };
}

/**
 * Cảnh báo khi đặt lại một cặp đã ghép (Shan 04/11 và 23/12/2026). Cặp không ra gì: nhắc đã thử và cái giá nếu ghép lại,
 * không nói thẳng là công thức sai. Cặp đã ra thành phẩm: nêu tên thành phẩm để không ghép lại nhầm.
 */
function PairWarning({ memory, failCost, knownCost }: { memory: PairMemory; failCost: string; knownCost: string }) {
  return (
    <p role="note" className="rounded-lg border border-[var(--lacquer-hi)] px-3 py-2 text-sm">
      {memory.kind === "failed" ? `Bạn đã ghép cặp này ở lần trước. Ghép lại vẫn ${failCost}.` : `Cặp này đã ghép ra ${memory.name}. Ghép lại ${knownCost}.`}
    </p>
  );
}

/** Chế độ Hạng tuần (LT-06): túi nguyên tố tự chọn, kho tuần, ô đề cử chỉ có lời dẫn (A-23), cửa hàng bó, bảng tuần. */
function RankedMode({ initial, playTabs }: { initial: TtkRankedView | null; playTabs?: ModePlayTabs }) {
  const slotsSound = useSlotSound();
  const { play: playSound } = useAudio();
  const [view, setView] = useState<TtkRankedView | null>(initial);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [slots, setSlotsRaw] = useState<Slots>(EMPTY_SLOTS);
  const setSlots = slotsSound(setSlotsRaw);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [card, setCard] = useState<AltarCardState>(null);
  const [featuredOpen, setFeaturedOpen] = useState(false);
  /** Hộp "hết túi nguyên tố" (Shan 17/12/2026): tự mở khi túi về 0, đóng thì thôi tới lần mua gói kế tiếp; bấm ô nguyên tố
   *  lúc túi rỗng mở lại. Lưu số gói đã mua lúc đóng để biết khi nào túi rỗng lần mới. */
  const [emptySeen, setEmptySeen] = useState<number | null>(null);
  const seq = useRef(0);
  const retry = useRef<{ key: string; id: string } | null>(null);
  const requestIdFor = (key: string) => {
    if (retry.current?.key !== key) retry.current = { key, id: newRequestId() };
    return retry.current.id;
  };

  useEffect(() => {
    if (initial) return;
    let alive = true;
    fetchRanked().then((r) => {
      if (!alive) return;
      if (r.ok) setView(r.view);
      else setLoadError(ERROR_TEXT[r.error] ?? ERROR_TEXT.network!);
    });
    return () => {
      alive = false;
    };
  }, [initial]);

  const run = useCallback(async (key: string, call: (id: string) => Promise<RankedResult>, onOk: (r: Extract<RankedResult, { ok: true }>) => void) => {
    setPending(true);
    const r = await call(requestIdFor(key));
    setPending(false);
    if (r.ok || r.error !== "network") retry.current = null;
    if (r.view) setView(r.view);
    if (r.ok) onOk(r);
    else {
      playSound("ttk.reject");
      setNotice({ tone: "invalid", text: ERROR_TEXT[r.error] ?? ERROR_TEXT.network! });
    }
  }, [playSound]);

  if (!view) return <TtkLoading error={loadError} label="Đang mở Đoạt tướng…" playTabs={playTabs} />;

  const catalog = catalogForPack(view.packId);
  const ready = !pending && slots[0] !== null && slots[1] !== null;
  const tried = pairMemory(catalog, view.discovery, view.triedPairs, slots);
  const combine = () => {
    const [a, b] = slots;
    if (a === null || b === null || !ready) return;
    void run(`ranked:${a}>${b}:${view.unitsSpent}:${JSON.stringify(view.stock)}`, (id) => rankedCombineApi(id, a, b), (r) => {
      if (r.response?.kind !== "rankedCombine") return;
      const res = r.response;
      playSound(combineCue({ ...res, status: res.status }));
      const base = res.status === "noRecipe" ? "Chưa tìm được mối liên hệ. Nguyên liệu đã mất." : noticeFor(catalog, { ...res, status: res.status }).text;
      setNotice({ tone: res.points > 0 ? "hero" : res.status === "created" ? "discovery" : res.status === "invalid" ? "invalid" : "miss", text: res.points > 0 ? `${base} +${res.points} điểm.` : base });
      const result = altarResult({ ...res, status: res.status }, ++seq.current, [a, b], res.points);
      setCard(result ? { kind: "result", result } : null);
      setSlots(EMPTY_SLOTS, true);
    });
  };
  const featuredTitle = `Đề cử tuần – ${view.featured.filter((f) => f.found).length}/${view.featured.length}`;

  return (
    <CatalogContext.Provider value={catalog}>
    <TtkShell
      dock
      playTabs={playTabs}
      banner={{
        title: `Tầm Tướng Ký – Đoạt tướng ${view.week}`,
        kicker: `Đoạt tướng ${view.week}`,
        description: "Không có gợi ý. Mỗi lần ghép tiêu nguyên liệu, ghép sai cũng mất.",
        stats: [{ label: "Túi nguyên tố", value: view.units }],
      }}
    >

        {/* Điện thoại: khung Đài giãn kín thân thẻ như các thẻ khác (Shan 17/12/2026, các thẻ cao bằng nhau). */}
        <PlayCard label="Đài Hợp Nguyên" className="ttk-play phone-grow max-sm:flex max-sm:flex-col max-sm:[&>.play-card-body]:flex max-sm:[&>.play-card-body]:flex-1 max-sm:[&>.play-card-body]:flex-col">
        <div className="ttk-board grid gap-4 max-sm:flex-1 max-sm:grid-rows-[1fr_auto] lg:grid-cols-[minmax(16rem,26fr)_minmax(20rem,44fr)_minmax(16rem,30fr)]">
          <Panel id="ttk-ranked-altar" title="Đài Hợp Nguyên">
            <SlotsRow
              slots={slots}
              busy={pending}
              result={card?.kind === "result" ? card.result : null}
              onClear={(i) => setSlots((s) => clearSlot(s, i))}
              onSwap={() => setSlots(swapSlots)}
              picker={{ nodes: rankedNodes(catalog, view.stock), counts: view.stock, units: view.units, onPick: (i, id) => setSlots((s) => putInto(s, i, id)) }}
            />
            <AltarCard card={card} onUse={(id) => setSlots([id, null])} />
            <ul aria-label={`Túi nguyên tố, còn ${view.units} đơn vị`} className="grid grid-cols-7 gap-1 sm:hidden">
              {rankedNodes(catalog, view.stock).map((n) => (
                <li key={n.id}>
                  <button type="button" aria-disabled={view.units <= 0 || undefined} onClick={() => (view.units <= 0 ? setEmptySeen(null) : setSlots((s) => pickInto(s, n.id)))} aria-label={nameOf(catalog, n.id)}
                    className="ui-frame-inset flex min-h-12 w-full items-center justify-center rounded-lg aria-disabled:opacity-40">
                    <NodeGlyph node={n} className="size-7" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-caption text-[var(--ash)] max-sm:hidden">Nguyên tố lấy từ túi, dùng cho hệ nào cũng được.</p>
            <button type="button" disabled={!ready} aria-busy={pending} onClick={combine} className={buttonVariants({ className: "min-h-12 text-lg tracking-[0.12em] uppercase" })}>
              Hợp Nguyên
            </button>
            {tried && <PairWarning memory={tried} failCost="tiêu nguyên liệu" knownCost="vẫn tiêu nguyên liệu" />}
            <div aria-live="polite" role="status" className={card && notice && notice.tone !== "invalid" ? "sr-only" : `min-h-12 rounded-lg border border-[var(--frame-line-mid)] px-3 py-2 text-sm ${notice ? "" : "max-sm:sr-only"}`}>
              {notice?.text ?? "Đoán tướng từ lời dẫn, rồi ghép theo công thức đã học ở Hợp nguyên."}
            </div>
            {/* Mua gói chỉ ở Cửa Hàng (Shan 17/12/2026: không bày hành động mua trong màn chơi). */}
          </Panel>
          {/* Mua gói chỉ ở Cửa Hàng (Shan 17/12/2026): hết túi thì hộp báo và dẫn sang quầy Vật phẩm, không mua tại đây. */}
          <FrameDialog narrow open={view.units <= 0 && emptySeen !== view.shop.bought} title="Túi nguyên tố đã hết" onClose={() => setEmptySeen(view.shop.bought)}>
            <p className="text-sm">Mỗi lần ghép tiêu nguyên tố trong túi. Mua thêm gói nguyên tố ở quầy Vật phẩm của Cửa Hàng rồi quay lại ghép tiếp.</p>
            <SceneLink scene="SHOP" params={{ stall: "items" }} className={buttonVariants({ variant: "secondary", className: "self-start" })}>Đến Cửa Hàng</SceneLink>
          </FrameDialog>

          {/* Điện thoại: Đoạt tướng chỉ có bảy nguyên tố nên Vạn Vật Lục thu thành một hàng ô trong Đài (bấm để đặt vào ô). */}
          <Library nodes={rankedNodes(catalog, view.stock)} counts={view.stock} units={view.units} onPick={(id) => setSlots((s) => pickInto(s, id))} hidden={false} className="max-sm:hidden" />

          {/* Điện thoại (Shan 16/12/2026): Đề cử tuần và Bảng tuần vào bảng trượt, mở bằng nút dưới Vạn Vật Lục. */}
          <Panel id="ttk-featured" title={featuredTitle} className="max-sm:hidden">
            <FeaturedBody view={view} idPrefix="ttk-board" />
          </Panel>
          <button type="button" aria-haspopup="dialog" onClick={() => setFeaturedOpen(true)}
            className="ui-frame-inset flex min-h-12 items-center justify-between gap-2 rounded-lg px-3 text-left font-serif font-bold text-[var(--title-on-wood)] sm:hidden">
            <span className="min-w-0 truncate">{featuredTitle}</span>
            <span aria-hidden className="shrink-0 text-[var(--frame-gold)]">›</span>
          </button>
        </div>
        <MobileBar slots={slots} ready={ready} tried={tried} onCombine={combine} />
        </PlayCard>
        <BottomSheet open={featuredOpen} onClose={() => setFeaturedOpen(false)} title={featuredTitle}>
          {featuredOpen && <FeaturedBody view={view} idPrefix="ttk-board-sheet" board={false} />}
        </BottomSheet>
    </TtkShell>
    </CatalogContext.Provider>
  );
}

/** Đề cử tuần và Bảng tuần của Đoạt tướng: ở cột phải trên máy tính, trong bảng trượt trên điện thoại. */
/** `board` false: bảng tuần đã ở thẻ Công trạng (bảng trượt điện thoại chỉ còn danh sách đề cử). */
function FeaturedBody({ view, idPrefix, board = true }: { view: TtkRankedView; idPrefix: string; board?: boolean }) {
  return (
    <>
      <FeaturedList featured={view.featured} />
      {board && <section aria-labelledby={`${idPrefix}-title`} className="shrink-0">
        <h3 id={`${idPrefix}-title`} className="font-serif font-bold text-[var(--title-on-wood)]">Bảng tuần</h3>
        {view.board.top.length === 0 ? (
          <p className="text-sm text-[var(--ash)]">Chưa ai ghép ra tướng đề cử. Chúa công hãy là người đầu tiên.</p>
        ) : (
          <ol className="mt-1 space-y-0.5 text-sm">
            {view.board.top.map((e) => (
              <li key={e.rank} className={e.mine ? "font-bold text-[var(--title-on-wood)]" : ""}>
                {e.rank}. {e.name}, {e.points} điểm
              </li>
            ))}
          </ol>
        )}
        {view.board.mine && !view.board.top.some((e) => e.mine) && <p className="mt-1 text-sm">Bạn: hạng {view.board.mine.rank}, {view.board.mine.points} điểm</p>}
      </section>}
    </>
  );
}

/** Điện thoại: thanh ghép cố định ở đáy để đặt đủ hai ô xong bấm ngay, không phải cuộn lên. */
function MobileBar({ slots, ready, tried, onCombine }: { slots: Slots; ready: boolean; tried: PairMemory | null; onCombine: () => void }) {
  const catalog = useCatalog();
  const label = (id: NodeId | null) => (id ? nameOf(catalog, id) : "…");
  return (
    // Điện thoại (Shan 17/12/2026): thanh đáy trùng nút Hợp Nguyên trong Đài và chiếm chỗ, chỉ giữ từ 640px tới dưới 1024px.
    <div className="mobile-dock fixed inset-x-0 bottom-0 z-20 max-sm:hidden border-t border-[var(--frame-line)] bg-wood-lo/95 px-4 py-2 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <p className="min-w-0 flex-1 truncate text-sm" aria-hidden>
          {label(slots[0])} <span className="text-[var(--ash)]">+</span> {label(slots[1])}
          {tried && <span className="block truncate text-caption text-[var(--ash)]">{tried.kind === "failed" ? "Đã ghép cặp này ở lần trước" : `Đã ghép ra ${tried.name}`}</span>}
        </p>
        <button type="button" disabled={!ready} onClick={onCombine} className={buttonVariants({ className: "min-h-11 shrink-0 px-5" })}>
          Hợp Nguyên
        </button>
      </div>
    </div>
  );
}

/**
 * Khung một cột. Không dùng `self-start` hay `sticky` (mục 7.3): ba cột cùng hàng lưới giãn bằng nhau, mép trên thẳng
 * hàng. Danh sách dài thì phân trang thay vì cuộn dài (mục 7.2, 7.6).
 */
function Panel({ id, title, aside, children, className = "", hidden = false }: { id: string; title: React.ReactNode; /** Số liệu ngắn cùng hàng với tên khung. */ aside?: React.ReactNode; children: React.ReactNode; className?: string; hidden?: boolean }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`atlas-frame atlas-frame-wood relative flex min-w-0 flex-col gap-3 p-4 xl:min-h-0 fit-short:gap-2 ${hidden ? "hidden lg:flex" : ""} ${className}`}
    >
      <AtlasCorners size="size-5" />
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={`${id}-title`} className="atlas-title font-serif text-lg font-bold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/**
 * Ô yếu tố dạng thẻ vuông, icon là chính (mục 7.6, chỉnh 06/11/2026): icon trên, tên tối đa 2 dòng chữ nhỏ dưới,
 * cao cố định; chấm vàng “còn công thức” hoặc ×n ở góc trên phải. `title` và nhãn đọc màn hình có đủ tên.
 */
function NodeChip({ node, onPick, badge, count, flash, hint, selected }: { node: CatalogNode; onPick: (id: NodeId) => void; badge?: boolean; count?: number; flash?: boolean; hint?: boolean; selected?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onPick(node.id)}
      aria-current={selected || undefined}
      title={node.nameVi}
      aria-label={`${node.nameVi}${count !== undefined ? `, còn ${count}` : ""}${badge ? ", còn công thức chưa tìm" : ""}${hint ? ", được gợi ý" : ""}`}
      className={`relative flex h-[5.25rem] w-full flex-col items-center justify-center gap-1 rounded-lg border bg-[var(--wood-lo)] px-1 pt-1.5 pb-1 text-center transition-colors hover:border-[var(--frame-gold)] focus-visible:outline-2 focus-visible:outline-[var(--frame-gold-hi)] ${flash ? "border-[var(--frame-gold-hi)] motion-safe:animate-[ttk-flash_0.9s_ease-out]" : selected ? "border-[var(--frame-gold)] bg-[var(--wood-hi)]" : "border-[var(--frame-line-mid)]"} ${hint ? "ring-2 ring-[var(--frame-gold-hi)]" : ""}`}
    >
      {hint && <HintIcon className="absolute top-0.5 left-0.5 size-4" />}
      <NodeGlyph node={node} className="size-9" />
      <span aria-hidden className="line-clamp-2 w-full text-caption leading-[1.15]">{node.nameVi}</span>
      {count !== undefined && <span aria-hidden className="absolute top-0.5 right-1 text-[11px] text-[var(--ash)] tabular-nums">×{count}</span>}
      {badge && <span aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[var(--frame-gold-hi)]" title="Còn công thức chưa tìm" />}
    </button>
  );
}

/** Yếu tố có tranh riêng ở public/art/tam-tuong-ky/yeu-to/<mã yếu tố>.webp. */
const NODE_ART: ReadonlySet<NodeId> = new Set([
  "know.daiCoViet",
  "know.doHoPhu",
  "know.duongLam",
  "know.guardRoad",
  "know.hoaLuHerbs",
  "know.hoaLuy",
  "know.hoiHo",
  "know.magic",
  "know.martial",
  "know.medicine",
  "know.ngoGia",
  "know.outerArmor",
  "know.phaGiap",
  "know.phongChau",
  "know.reedBanner",
  "know.riverGuard",
  "know.royalSeal",
  "know.steadfast",
  "know.stratagem",
  "know.tamDai",
  "know.teGiang",
  "know.tenCircuits",
  "know.tienDu",
  "know.tigerLeaves",
  "know.troops",
  "know.wandering",
  "know.warManual",
  "know.whiteTiger",
  "mat.armor",
  "mat.bamboo",
  "mat.bambooSlips",
  "mat.blackBronze",
  "mat.boat",
  "mat.boulder",
  "mat.bridge",
  "mat.charcoal",
  "mat.cloth",
  "mat.cloud",
  "mat.commandFlag",
  "mat.dew",
  "mat.estuary",
  "mat.forgedIron",
  "mat.fortress",
  "mat.gourd",
  "mat.grain",
  "mat.granary",
  "mat.herbs",
  "mat.hoaLu",
  "mat.ink",
  "mat.jadeStone",
  "mat.lake",
  "mat.mountain",
  "mat.rampart",
  "mat.reed",
  "mat.road",
  "mat.seal",
  "mat.storm",
  "mat.village",
  "mat.waterOrb",
  "mat.weapon",
  "role.hybrid",
]);

/**
 * Tranh của yếu tố, nếu có. Không có tranh riêng thì tri thức sơ học và node vai trò (tri thức nghề nhuộm hệ) dùng tranh
 * của nghề ở public/art/tam-tuong-ky/tri-thuc-nghe/<nghề>.webp.
 */
const SKILL_NODE_PREFIX = "know.skill.";

function nodeArt(node: CatalogNode): string | undefined {
  if (NODE_ART.has(node.id)) return `/art/tam-tuong-ky/yeu-to/${node.id}.webp`;
  // Tuyệt chiêu Gói 3 (`know.skill.<mã tướng>`) dùng ảnh kỹ năng ô 4 của chính tướng đó.
  if (node.id.startsWith(SKILL_NODE_PREFIX)) {
    const file = personalSkillArtFile(node.id.slice(SKILL_NODE_PREFIX.length));
    if (file) return `/art/skills/${file}.webp`;
  }
  const profession = node.professionHint ?? (node.role?.hybrid ? undefined : node.role?.profession);
  return profession && `/art/tam-tuong-ky/tri-thuc-nghe/${profession}.webp`;
}

function NodeGlyph({ node, className = "size-6" }: { node: CatalogNode; className?: string }) {
  if (node.element) return <ElementIcon element={node.element} className={className} />;
  // Tướng đã ghép ra: ảnh đại diện của tướng thay cho chữ cái đầu tên (Shan 23/12/2026).
  const hero = node.characterId ? rosterCharacter(node.characterId) : undefined;
  if (hero && node.characterId) return <Portrait id={node.characterId} element={hero.element} profession={hero.profession} className={`${className} shrink-0`} />;
  const art = nodeArt(node);
  if (art) {
    return (
      <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden focusable="false">
        <image href={art} width={24} height={24} />
      </svg>
    );
  }
  return (
    <span aria-hidden className={`${className} grid shrink-0 place-items-center rounded-full border border-[var(--frame-bronze)] bg-[var(--paper-deep)] font-serif text-caption font-bold text-[var(--ink)]`}>
      {node.nameVi.charAt(0)}
    </span>
  );
}

function Library({
  nodes: all,
  onPick,
  hidden,
  badges,
  counts,
  units,
  flash = null,
  showHelp = false,
  help,
  hintId = null,
  filter = null,
  viewing = null,
  detail = null,
  className,
}: {
  nodes: readonly CatalogNode[];
  onPick: (id: NodeId) => void;
  hidden: boolean;
  className?: string;
  /** Chế độ Thường: dấu “còn công thức chưa tìm” (L5-4). */
  badges?: ReadonlySet<NodeId>;
  /** Chế độ Hạng: số đơn vị trong kho tuần; nguyên tố hiện số đơn vị trong túi. */
  counts?: Readonly<Record<NodeId, number>>;
  units?: number;
  /** Yếu tố vừa khám phá: mở trang có nó và nhấp nháy một lần (mục 7.5). */
  flash?: Focus | null;
  /** Câu hướng dẫn `help`: chỉ hiện cho người mới (chưa ghép ra gì). */
  showHelp?: boolean;
  help?: string;
  /** Nguyên liệu của gợi ý mức 2: viền vàng và đèn gợi ý (HintIcon). */
  hintId?: NodeId | null;
  /** Yêu cầu đổi bộ lọc từ thẻ gợi ý; `seq` mới thì áp dụng một lần (xóa ô tìm, đặt nhóm). */
  filter?: { readonly group: string | null; readonly seq: number } | null;
  /** Yếu tố đang xem sổ công thức: ô đó sáng viền. */
  viewing?: NodeId | null;
  /**
   * Sổ công thức của yếu tố đang xem, chỉ hiện ở điện thoại: ở đó Đài Hợp Nguyên nằm trên Vạn Vật Lục, thẻ dưới hai ô
   * khuất khỏi màn hình khi đang bấm trong sổ. Máy tính đã thấy thẻ ở cột giữa.
   */
  detail?: React.ReactNode;
}) {
  return (
    <Panel id="ttk-library" title="Vạn Vật Lục" hidden={hidden} className={`lg:order-first ${className ?? ""}`}>
      <LibraryBody nodes={all} onPick={onPick} badges={badges} counts={counts} units={units} flash={flash} help={showHelp ? help : undefined} hintId={hintId} filter={filter} viewing={viewing} fitToBox />
      {detail && <div className="lg:hidden">{detail}</div>}
    </Panel>
  );
}

/** Ô tìm, lọc nhóm và lưới yếu tố có phân trang: dùng cho Vạn Vật Lục và hộp thoại chọn nguyên liệu của một ô. */
function LibraryBody({
  nodes: all,
  onPick,
  badges,
  counts,
  units,
  flash = null,
  help,
  hintId = null,
  filter = null,
  autoFocus = false,
  viewing = null,
  layout,
  fitToBox = false,
}: {
  nodes: readonly CatalogNode[];
  onPick: (id: NodeId) => void;
  badges?: ReadonlySet<NodeId>;
  counts?: Readonly<Record<NodeId, number>>;
  units?: number;
  flash?: Focus | null;
  help?: string;
  hintId?: NodeId | null;
  filter?: { readonly group: string | null; readonly seq: number } | null;
  autoFocus?: boolean;
  viewing?: NodeId | null;
  /** Hộp thoại chọn nguyên liệu: số ô mỗi trang, số cột; `fixed` lấp ô trống và luôn hiện phân trang. Mặc định theo Vạn Vật Lục. */
  layout?: { readonly pageSize: number; readonly grid: string; readonly fixed?: boolean };
  /** Vạn Vật Lục khi vùng chơi phóng to: lưới lấp chỗ trống của cột (`useFitGrid`). */
  fitToBox?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  // Chỉnh state theo prop ngay khi dựng (mẫu “adjusting state when a prop changes” của React), không cần effect.
  const [filterSeq, setFilterSeq] = useState(filter?.seq ?? 0);
  if (filter && filter.seq !== filterSeq) {
    setFilterSeq(filter.seq);
    setQuery("");
    setGroup(filter.group);
  }
  const nodes = filterNodes(all, query, group);
  const groups = groupsOf(all);
  // 2 cột × 8 hàng trên máy tính, 12 ô trên điện thoại (mục 7.6). Đổi từ khóa/nhóm thì về trang 1 (key mới);
  // có yếu tố mới trong danh sách đang lọc thì mở trang có nó.
  const desktop = useIsDesktop();
  const { ref: boxRef, fit } = useFitGrid(LIBRARY_CELL, fitToBox);
  const pageSize = fit ? fit.cols * fit.rows : (layout?.pageSize ?? (desktop ? 24 : 16));
  const flashIndex = flash ? nodes.findIndex((n) => n.id === flash.id) : -1;
  const listKey = `${query}|${group ?? ""}${flashIndex >= 0 ? `|${flash!.seq}` : ""}`;
  return (
    <>
      <label className="flex flex-col gap-1 text-sm">
        <span className="sr-only">Tìm yếu tố</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm yếu tố, ví dụ: thap dao"
          autoFocus={autoFocus}
          className="min-h-11 rounded-lg border border-[var(--frame-line-mid)] bg-[var(--wood-lo)] px-3 text-[var(--on-wood)] placeholder:text-[var(--ash)]"
        />
      </label>
      {/* Mọi nhóm là một hàng tab, cuộn ngang khép vòng khi chật, nhóm đang chọn tự vào giữa (LoopRow; hộp thoại chọn
          nguyên liệu tính chiều cao theo một hàng). */}
      <LoopRow className="fade-x flex shrink-0 items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" role="group" aria-label="Lọc theo nhóm" selected={group ?? "all"}
        render={() => [{ id: null, name: "Tất cả" }, ...groups].map((g) => (
          <button
            key={g.id ?? "all"}
            type="button"
            aria-pressed={group === g.id}
            onClick={() => setGroup(g.id)}
            className={`min-h-8 pointer-coarse:min-h-11 shrink-0 rounded-full border px-2.5 text-caption whitespace-nowrap ${group === g.id ? "border-[var(--frame-gold)] bg-[var(--wood-hi)] text-[var(--title-on-wood)]" : "border-[var(--frame-line-mid)]"}`}
          >
            {g.name}
          </button>
        ))} />
      {(help || units !== undefined) && (
        <p className="text-caption text-[var(--ash)]">
          {/* Lời hướng dẫn chỉ trên máy tính; điện thoại bỏ (Shan 17/12/2026: bỏ chữ hướng dẫn trong màn chơi). */}
          {help && <span className="max-sm:hidden">{help}</span>}
          {units !== undefined && `Bảy nguyên tố dùng chung túi (còn ${units} đơn vị).`}
        </p>
      )}
      <LibraryPage
        key={listKey}
        nodes={nodes}
        pageSize={pageSize}
        initialPage={flashIndex >= 0 ? Math.floor(flashIndex / pageSize) : 0}
        onPick={onPick}
        badges={badges}
        counts={counts}
        flashId={flash?.id}
        hintId={hintId ?? undefined}
        viewing={viewing ?? undefined}
        grid={layout?.grid}
        fixed={layout?.fixed}
        boxRef={boxRef}
        cols={fit?.cols}
      />
      {nodes.length === 0 && <p className="text-sm text-[var(--ash)]">Không có yếu tố nào khớp.</p>}
    </>
  );
}


/** Nguồn của hộp thoại chọn nguyên liệu: cùng danh sách với Vạn Vật Lục của chế độ đang chơi. */
interface SlotPicker {
  readonly nodes: readonly CatalogNode[];
  readonly badges?: ReadonlySet<NodeId>;
  readonly counts?: Readonly<Record<NodeId, number>>;
  readonly units?: number;
  readonly onPick: (index: 0 | 1, id: NodeId) => void;
}

/** `pickerGrid` theo khung nhìn, mã hóa thành một số để `useSyncExternalStore` so sánh được (cột × 10 + hàng). */
function usePickerGrid(): PickerGrid {
  const code = useSyncExternalStore(
    (onChange) => {
      window.addEventListener("resize", onChange);
      return () => window.removeEventListener("resize", onChange);
    },
    () => {
      const g = pickerGrid(window.innerWidth, window.innerHeight);
      return g.cols * 10 + g.rows;
    },
    () => 64,
  );
  return { cols: Math.floor(code / 10) as 4 | 6, rows: code % 10 };
}

/** Hộp thoại chọn nguyên liệu cho một ô (hộp thoại gốc của trình duyệt: Esc hoặc bấm nền để đóng). */
function PickerDialog({ index, picker, onClose }: { index: 0 | 1 | null; picker: SlotPicker; onClose: () => void }) {
  const label = index === 1 ? "ô sau" : "ô trước";
  return (
    <NodePickDialog
      open={index !== null}
      title={`Chọn nguyên liệu cho ${label}`}
      nodes={picker.nodes}
      badges={picker.badges}
      counts={picker.counts}
      units={picker.units}
      onPick={(id) => index !== null && picker.onPick(index, id)}
      onClose={onClose}
    />
  );
}

/** Hộp thoại chọn một yếu tố từ danh sách (ô Đài, gợi ý theo yếu tố). */
function NodePickDialog({
  open,
  title,
  note,
  nodes,
  badges,
  counts,
  units,
  onPick,
  onClose,
}: {
  open: boolean;
  title: string;
  note?: string;
  nodes: readonly CatalogNode[];
  badges?: ReadonlySet<NodeId>;
  counts?: Readonly<Record<NodeId, number>>;
  units?: number;
  onPick: (id: NodeId) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const grid = usePickerGrid();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={title}
      className="campaign-atlas m-auto max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100vw-2rem))] rounded-xl border border-[var(--frame-gold)] ui-surface-wood p-0 text-[var(--on-wood)] backdrop:bg-black/70"
    >
      {open && (
        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="ui-title-on-wood font-serif text-lg font-bold">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Đóng" className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--frame-line-mid)] text-lg hover:border-[var(--frame-gold)]">
              <XIcon className="size-5" />
            </button>
          </div>
          {note && <p className="text-sm text-[var(--ash)]">{note}</p>}
          <LibraryBody
            nodes={nodes}
            badges={badges}
            counts={counts}
            units={units}
            autoFocus
            layout={{ pageSize: grid.cols * grid.rows, grid: grid.cols === 6 ? "grid-cols-6" : "grid-cols-4", fixed: true }}
            onPick={(id) => {
              onPick(id);
              onClose();
            }}
          />
        </div>
      )}
    </dialog>
  );
}

function LibraryPage({
  nodes,
  pageSize,
  initialPage,
  onPick,
  badges,
  counts,
  flashId,
  hintId,
  viewing,
  grid = "grid-cols-4 sm:grid-cols-8 lg:grid-cols-4",
  fixed = false,
  boxRef,
  cols,
}: {
  nodes: readonly CatalogNode[];
  pageSize: number;
  initialPage: number;
  onPick: (id: NodeId) => void;
  badges?: ReadonlySet<NodeId>;
  counts?: Readonly<Record<NodeId, number>>;
  flashId?: NodeId;
  hintId?: NodeId;
  viewing?: NodeId;
  grid?: string;
  /** Luôn đủ `pageSize` chỗ (chỗ thiếu là ô vuông trống) và luôn hiện phân trang. */
  fixed?: boolean;
  /** Hộp đo của `useFitGrid` (vùng chơi phóng to) và số cột đo được. */
  boxRef?: React.RefCallback<HTMLDivElement>;
  cols?: number;
}) {
  const paged = usePagedItems(nodes, pageSize, initialPage);
  const cells = fixed ? padPage(paged.pageItems, pageSize) : paged.pageItems;
  const list = (
      <ul {...paged.listProps} style={fitStyle(paged.listProps.style, cols)} className={`grid gap-1.5 ${grid}`}>
        {cells.map((n, i) =>
          n === null ? (
            <li key={`empty-${i}`} aria-hidden>
              <span className="block h-[5.25rem] rounded-lg border border-dashed border-[var(--frame-line-soft)] bg-[var(--wood-lo)]/40" />
            </li>
          ) : (
          <li key={n.id}>
            <NodeChip
              node={n}
              onPick={onPick}
              badge={badges?.has(n.id)}
              count={counts && n.kind !== "element" ? counts[n.id] : undefined}
              flash={n.id === flashId}
              hint={n.id === hintId}
              selected={n.id === viewing}
            />
          </li>
          ),
        )}
      </ul>
  );
  return (
    <>
      {boxRef ? <div ref={boxRef} className="ttk-fit">{list}</div> : list}
      <PageControls paged={paged} always={fixed} label="Trang Vạn Vật Lục" className="mt-auto" />
    </>
  );
}

/** Lưới theo số cột đo được (ghi đè lớp `grid-cols-*`). */
function fitStyle(style: React.CSSProperties | undefined, cols: number | undefined): React.CSSProperties | undefined {
  return cols ? { ...style, gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : style;
}

function Altar(props: {
  view: TtkView;
  slots: Slots;
  ready: boolean;
  pending: boolean;
  notice: Notice | null;
  recent: readonly HistoryEntry[];
  tried: PairMemory | null;
  card: AltarCardState;
  state: DiscoveryState;
  onUseResult: (id: NodeId) => void;
  onFilterGroup: (group: string) => void;
  onReplay: (e: HistoryEntry) => void;
  onClear: (i: 0 | 1) => void;
  onSwap: () => void;
  onCombine: () => void;
  onHint: (level: HintLevel) => void;
  onOpenSession: () => void;
  aim?: { readonly id: NodeId; readonly text: string } | null;
  onShowAim?: (id: NodeId) => void;
  onDismissAim?: () => void;
  picker?: SlotPicker;
}) {
  const { view, slots, ready, pending, notice, recent, aim } = props;
  const session = view.session;
  const toneClass =
    notice?.tone === "hero" || notice?.tone === "discovery"
      ? "border-[var(--frame-gold-hi)] text-[var(--title-on-wood)] motion-safe:animate-[ttk-reveal_0.4s_ease-out]"
      : notice?.tone === "invalid"
        ? "border-[var(--lacquer-hi)] text-[var(--on-wood)]"
        : "border-[var(--frame-line-mid)] text-[var(--on-wood)]/90";
  return (
    <Panel id="ttk-altar" title="Đài Hợp Nguyên" aside={session && (
      <p className="text-sm max-sm:whitespace-nowrap max-sm:first-letter:uppercase">
        <span className="max-sm:hidden">Lượt này </span>còn <strong className="text-[var(--title-on-wood)]">{session.combinesLeft}</strong>/{session.combinesPerSession} lần ghép
      </p>
    )}>
      {aim && (
        <div role="status" className="flex items-center gap-2 rounded-lg border border-[var(--frame-gold)] bg-frame-gold/15 px-2 py-1 text-sm">
          <HintIcon className="size-4 shrink-0" />
          <button type="button" onClick={() => props.onShowAim?.(aim.id)} className="min-h-10 min-w-0 flex-1 text-left pointer-coarse:min-h-11" title="Xem ô tướng này trong Tướng Lục">
            <span className="text-[var(--ash)]">Mục tiêu: </span>
            <span className="font-semibold text-[var(--title-on-wood)]">{aim.text}</span>
          </button>
          <button type="button" onClick={props.onDismissAim} aria-label="Bỏ mục tiêu" title="Bỏ mục tiêu" className="grid size-10 shrink-0 place-items-center rounded-lg hover:bg-[var(--wood-hi)] pointer-coarse:size-11">
            <XIcon className="size-4" />
          </button>
        </div>
      )}
      <SlotsRow slots={slots} busy={pending} result={props.card?.kind === "result" ? props.card.result : null} onClear={props.onClear} onSwap={props.onSwap} picker={props.picker} />
      <AltarCard card={props.card} state={props.state} onUse={props.onUseResult} onFilterGroup={props.onFilterGroup} aimShown={!!aim} />
      {session ? (
        <button
          type="button"
          disabled={!ready}
          aria-busy={pending}
          onClick={props.onCombine}
          className={buttonVariants({ className: "min-h-12 text-lg tracking-[0.12em] uppercase" })}
        >
          Hợp Nguyên
        </button>
      ) : (
        <button
          type="button"
          disabled={pending || view.tickets < 1}
          onClick={props.onOpenSession}
          className={buttonVariants({ className: "min-h-12 text-lg" })}
        >
          Mở lượt mới, 1 phiếu
        </button>
      )}
      {/* Khi thẻ dưới hai ô đã nói kết quả hoặc gợi ý, ô thông báo chỉ còn cho máy đọc màn hình (không lặp chữ); khung
          ngoài vẫn giữ chỗ để phần dưới không nhảy lên xuống sau mỗi lần ghép (Shan 20/11/2026). */}
      {/* Điện thoại: không có thông báo thì không hiện ô chữ hướng dẫn mặc định (Shan 17/12/2026), chỉ còn cho trình đọc màn hình. */}
      <div className={!notice && !props.tried && (session || view.tickets > 0) ? "min-h-12 max-sm:h-0 max-sm:min-h-0 max-sm:overflow-hidden" : "min-h-12"}>
        {/* Cảnh báo cặp đã thử nằm ngay trong ô thông báo, không thêm hàng nên khung không cao lên (Shan 23/12/2026). */}
        {session && props.tried && <PairWarning memory={props.tried} failCost="trừ 1 lần ghép" knownCost="không trừ lần ghép, cũng không ra thứ mới" />}
        <div aria-live="polite" role="status" className={(session && props.tried) || (props.card && notice && notice.tone !== "invalid") ? "sr-only" : `min-h-12 rounded-lg border px-3 py-2 text-sm ${toneClass} ${!notice && (session || view.tickets > 0) ? "max-sm:sr-only" : ""}`}>
          {notice?.text ?? (session ? "Chọn hai yếu tố rồi bấm Hợp Nguyên." : view.tickets > 0 ? "Mở lượt để bắt đầu ghép." : ERROR_TEXT.noTicket)}
        </div>
      </div>
      <div role="group" aria-label={`Gợi ý, còn ${view.hintsLeft}/${view.hintsPerDay} hôm nay`} className="flex items-center gap-2 text-sm">
        <button type="button" disabled={pending || view.hintsLeft <= 0} onClick={() => props.onHint(1)} className="min-h-10 pointer-coarse:min-h-11 flex-1 rounded-lg border border-[var(--frame-line-mid)] px-2 hover:border-[var(--frame-gold)] disabled:opacity-50">
          <HintIcon className="mr-1 inline size-4 align-[-3px]" />Nhóm
        </button>
        <button type="button" disabled={pending || view.hintsLeft <= 0} onClick={() => props.onHint(2)} className="min-h-10 pointer-coarse:min-h-11 flex-1 rounded-lg border border-[var(--frame-line-mid)] px-2 hover:border-[var(--frame-gold)] disabled:opacity-50">
          <HintIcon className="mr-1 inline size-4 align-[-3px]" />Nguyên liệu
        </button>
        <span className="shrink-0 text-caption text-[var(--ash)] tabular-nums">còn {view.hintsLeft}/{view.hintsPerDay}</span>
      </div>
      <History entries={recent} onReplay={props.onReplay} />
    </Panel>
  );
}

/**
 * Ô trước ⇄ ô sau. Có kết quả mới thì icon hai yếu tố vừa ghép trượt vào giữa rồi tan (mục 7.5; ghép hụt thì không
 * trượt, thẻ kết quả tự vẽ hai icon tách ra). Lớp hiệu ứng nằm đè lên hàng ô, không đổi bố cục.
 */
function SlotsRow({ slots, busy, result, onClear, onSwap, picker }: { slots: Slots; busy: boolean; result: AltarResult | null; onClear: (i: 0 | 1) => void; onSwap: () => void; picker?: SlotPicker }) {
  const catalog = useCatalog();
  const [open, setOpen] = useState<0 | 1 | null>(null);
  const merging = result && result.kind !== "miss" ? result.from.map((id) => catalog.nodes.get(id)) : null;
  return (
    <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <Slot label="Ô trước" id={slots[0]} busy={busy} onClear={() => onClear(0)} onOpen={picker ? () => setOpen(0) : undefined} />
      <button
        type="button"
        onClick={onSwap}
        aria-label="Đổi chỗ ô trước và ô sau"
        className="grid size-11 place-items-center rounded-full border border-[var(--frame-line-mid)] font-serif text-lg hover:border-[var(--frame-gold)]"
      >
        ⇄
      </button>
      <Slot label="Ô sau" id={slots[1]} busy={busy} onClear={() => onClear(1)} onOpen={picker ? () => setOpen(1) : undefined} />
      {merging && merging[0] && merging[1] && (
        <div key={result!.seq} aria-hidden className="pointer-events-none absolute inset-0 hidden motion-safe:block [--ttk-merge-dx:min(9rem,24vw)]">
          <span className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2">
            <span className="block opacity-0 motion-safe:animate-[ttk-merge-l_450ms_ease-in]">
              <NodeGlyph node={merging[0]} className="size-12" />
            </span>
          </span>
          <span className="absolute top-1/2 left-3/4 -translate-x-1/2 -translate-y-1/2">
            <span className="block opacity-0 motion-safe:animate-[ttk-merge-r_450ms_ease-in]">
              <NodeGlyph node={merging[1]} className="size-12" />
            </span>
          </span>
        </div>
      )}
      {picker && <PickerDialog index={open} picker={picker} onClose={() => setOpen(null)} />}
    </div>
  );
}

/**
 * Ô trước/ô sau cao cố định, ba hàng cố định: nhãn, icon, tên tối đa 2 dòng (mục 7.4). Ô có yếu tố là nút: bấm để bỏ,
 * hover/focus hiện ✕ và viền đỏ nhạt. Ô trống giữ chỗ icon bằng vòng nét đứt; có `onOpen` thì bấm để mở hộp thoại
 * chọn nguyên liệu cho đúng ô đó (Shan 18/11/2026).
 */
function Slot({ label, id, busy, onClear, onOpen }: { label: string; id: NodeId | null; busy: boolean; onClear: () => void; onOpen?: () => void }) {
  const catalog = useCatalog();
  const node = id ? catalog.nodes.get(id) : undefined;
  const frame = `atlas-frame atlas-frame-paper relative flex h-28 w-full flex-col items-center gap-1 p-2 text-center lg:h-32 lg:gap-1.5 lg:pt-3 xl:[@media(max-height:700px)]:h-[6.5rem] xl:[@media(max-height:700px)]:gap-0.5 xl:[@media(max-height:700px)]:pt-1.5 ${busy && node ? "ring-2 ring-[var(--frame-gold-hi)] motion-safe:animate-[ttk-shake_0.3s_ease-in-out_infinite]" : ""}`;
  const content = (
    <>
      <span className="text-caption font-semibold tracking-[0.15em] uppercase text-[var(--ink-soft)]">{label}</span>
      <span className="grid size-10 shrink-0 place-items-center lg:size-12 xl:[@media(max-height:700px)]:size-9">
        {node ? (
          <NodeGlyph node={node} className="size-10 lg:size-12 xl:[@media(max-height:700px)]:size-9" />
        ) : (
          <span aria-hidden className="size-9 rounded-full border-2 border-dashed border-[var(--ink-soft)]/45 lg:size-11 xl:[@media(max-height:700px)]:size-8" />
        )}
      </span>
      <span className={`line-clamp-2 font-serif text-sm leading-tight ${node ? "font-bold text-[var(--ink)]" : "text-[var(--ink-soft)]"}`}>{node?.nameVi ?? (onOpen ? "Bấm để chọn" : "Trống")}</span>
    </>
  );
  if (!node && onOpen)
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-label={`Chọn nguyên liệu cho ${label.toLowerCase()}`}
        className={`${frame} cursor-pointer transition-shadow hover:ring-2 hover:ring-[var(--frame-gold-hi)]/70 focus-visible:ring-2 focus-visible:ring-[var(--frame-gold-hi)]/70 focus-visible:outline-none`}
      >
        {content}
        <span aria-hidden className="absolute top-1 right-2 text-lg leading-none font-bold text-[var(--ink-soft)]">+</span>
      </button>
    );
  if (!node) return <div className={frame}>{content}</div>;
  return (
    <button
      type="button"
      onClick={onClear}
      title={node.nameVi}
      aria-label={`Bỏ ${node.nameVi} khỏi ${label.toLowerCase()}`}
      className={`${frame} group cursor-pointer transition-shadow hover:ring-2 hover:ring-[var(--lacquer-hi)]/60 focus-visible:ring-2 focus-visible:ring-[var(--lacquer-hi)]/60 focus-visible:outline-none`}
    >
      {content}
      <span aria-hidden className="absolute top-1 right-2 text-sm font-bold text-[var(--lacquer)] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        <XIcon className="size-3.5" />
      </span>
    </button>
  );
}

/** Khung chung của thẻ dưới hai ô: cao 7rem, màn thấp thì co lại nhưng không thấp hơn nội dung. */
const CARD_BOX = "relative flex basis-28 items-center gap-3 rounded-lg border px-3 py-2.5 text-left";

/**
 * Thẻ dưới hai ô (mục 7.5; mở rộng 06/11/2026): kết quả lần ghép vừa rồi, sổ công thức của yếu tố vừa bấm (chỉ
 * công thức đã tự ghép ra), hoặc gợi ý vừa xin. Chữ cho người đọc màn hình của kết quả, gợi ý vẫn ở ô `aria-live`.
 */
function AltarCard({ card, state, onUse, onFilterGroup, aimShown = false }: { card: AltarCardState; state?: DiscoveryState; onUse: (id: NodeId) => void; onFilterGroup?: (group: string) => void; aimShown?: boolean }) {
  // Điện thoại (Shan 19/12/2026): giữ chỗ thẻ nhưng không chữ, để chọn nguyên liệu hay gợi ý không làm khung Đài đổi cao.
  if (!card) return <div className={`${CARD_BOX} max-sm:invisible border-dashed border-[var(--frame-line-mid)] text-sm text-[var(--ash)]`}>Bấm một yếu tố ở Vạn Vật Lục để xem công thức đã biết; thứ ghép ra cũng hiện ở đây.</div>;
  if (card.kind === "result") return <ResultCard result={card.result} onUse={onUse} />;
  if (card.kind === "info") return state ? <InfoCard key={card.id} id={card.id} state={state} /> : null;
  return <HintCard key={card.seq} hint={card.hint} onUse={onUse} onFilterGroup={onFilterGroup} aimShown={aimShown} />;
}

/** Icon nhỏ kèm tên ở `title` (dùng trong dòng công thức). */
function MiniGlyph({ id }: { id: NodeId }) {
  const node = useCatalog().nodes.get(id);
  if (!node) return null;
  return (
    <span title={node.nameVi} className="inline-flex">
      <NodeGlyph node={node} className="size-5" />
    </span>
  );
}

const NARROW_QUERY = "(max-width: 399.98px)";

/** Sổ công thức của yếu tố vừa bấm: tạo từ đâu, dùng để ghép gì (chỉ công thức đã biết), còn công thức chưa tìm không. */
function InfoCard({ id, state }: { id: NodeId; state: DiscoveryState }) {
  const catalog = useCatalog();
  const [full, setFull] = useState(false);
  const phone = useMediaQuery(PHONE_QUERY);
  const narrow = useMediaQuery(NARROW_QUERY);
  const node = catalog.nodes.get(id);
  if (!node) return null;
  const book = recipeBook(catalog, state, id);
  const name = (x: NodeId) => nameOf(catalog, x);
  // Điện thoại: hàng công thức vừa một dòng trong khung (Shan 17/12/2026: bị tràn), phần còn lại ở nút +n. Màn hẹp
  // dưới 400px (Galaxy A55 360px, Shan 19/12/2026 vẫn tràn) chỉ vừa một ô công thức.
  const USED_MAX = narrow ? 1 : phone ? 2 : 4;
  const MADE_MAX = phone ? 1 : 2;
  const more = (count: number) => (
    <button type="button" onClick={() => setFull(true)} aria-haspopup="dialog" aria-label={`Xem đủ công thức đã biết của ${node.nameVi}`} title="Xem đủ công thức đã biết" className="shrink-0 rounded-lg border border-[var(--frame-gold)] px-1.5 font-bold text-[var(--frame-gold-hi)] hover:bg-[var(--wood-hi)]">
      +{count}
    </button>
  );
  return (
    <div className={`${CARD_BOX} border-[var(--frame-line-mid)] motion-safe:animate-[ttk-reveal_0.25s_ease-out]`}>
      <RecipeBookDialog id={id} book={book} open={full} onClose={() => setFull(false)} />
      <NodeGlyph node={node} className="size-12" />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-caption">
        <p className="flex items-baseline gap-2">
          <span className="truncate font-serif text-sm font-bold">{node.nameVi}</span>
          {book.open && <span className="shrink-0 text-caption text-[var(--frame-gold-hi)]">• còn công thức chưa tìm</span>}
        </p>
        <p className="flex items-center gap-1.5" aria-label={node.element ? "Nguyên tố gốc" : `Tạo từ: ${book.madeFrom.map(([a, b]) => `${name(a)} + ${name(b)}`).join("; ") || "chưa rõ"}`}>
          <span className="shrink-0 text-[var(--ash)]">Tạo từ</span>
          {node.element ? (
            <span>nguyên tố gốc</span>
          ) : (
            book.madeFrom.slice(0, MADE_MAX).map(([a, b], i) => (
              <span key={i} aria-hidden className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--frame-line-mid)] px-2 py-0.5">
                <MiniGlyph id={a} />+<MiniGlyph id={b} />
              </span>
            ))
          )}
          {!node.element && book.madeFrom.length > MADE_MAX && more(book.madeFrom.length - MADE_MAX)}
        </p>
        <p className="flex items-center gap-1.5" aria-label={`Dùng để ghép: ${book.usedIn.map((r) => `${name(r.first)} + ${name(r.second)} ra ${name(r.result)}`).join("; ") || "chưa có công thức đã biết"}`}>
          <span className="shrink-0 text-[var(--ash)]">Dùng ghép</span>
          {book.usedIn.length === 0 && <span aria-hidden className="text-[var(--ash)]">chưa có</span>}
          {book.usedIn.slice(0, USED_MAX).map((r, i) => (
            <span key={i} aria-hidden className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--frame-line-mid)] px-2 py-0.5">
              <MiniGlyph id={r.first === id ? r.second : r.first} />→<MiniGlyph id={r.result} />
            </span>
          ))}
          {book.usedIn.length > USED_MAX && more(book.usedIn.length - USED_MAX)}
        </p>
      </div>
    </div>
  );
}

/** Một ô yếu tố trong dòng công thức đầy đủ: icon kèm tên. */
function NamedGlyph({ id }: { id: NodeId }) {
  const node = useCatalog().nodes.get(id);
  if (!node) return null;
  return (
    <span className="inline-flex min-w-0 items-center gap-1">
      <NodeGlyph node={node} className="size-6 shrink-0" />
      <span className="truncate">{node.nameVi}</span>
    </span>
  );
}

/**
 * Sổ công thức đầy đủ của một yếu tố (Shan 21/11/2026): mọi công thức đã ghép thành công, không cắt “+n” như thẻ dưới
 * hai ô. Công thức chưa tìm vẫn giấu. Hộp thoại gốc của trình duyệt: Esc hoặc bấm nền để đóng.
 */
function RecipeBookDialog({ id, book, open, onClose }: { id: NodeId; book: RecipeBook; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const node = useCatalog().nodes.get(id);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const row = "flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-[var(--frame-line-mid)] px-2 py-1.5 text-sm";
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={`Công thức đã biết của ${node?.nameVi ?? ""}`}
      className="campaign-atlas m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-[var(--frame-gold)] ui-surface-wood p-0 text-[var(--on-wood)] backdrop:bg-black/70"
    >
      {open && node && (
        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="ui-title-on-wood flex min-w-0 items-center gap-2 font-serif text-lg font-bold">
              <NodeGlyph node={node} className="size-8 shrink-0" />
              <span className="truncate">{node.nameVi}</span>
            </h2>
            <button type="button" onClick={onClose} aria-label="Đóng" className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--frame-line-mid)] text-lg hover:border-[var(--frame-gold)]">
              <XIcon className="size-5" />
            </button>
          </div>
          {!node.element && (
            <section aria-label="Tạo từ" className="flex flex-col gap-1.5">
              <h3 className="text-caption text-[var(--ash)]">Tạo từ ({book.madeFrom.length})</h3>
              <ul className="flex flex-col gap-1.5">
                {book.madeFrom.map(([a, b], i) => (
                  <li key={i} className={row}>
                    <NamedGlyph id={a} /> <span aria-hidden>+</span> <NamedGlyph id={b} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-label="Dùng ghép" className="flex flex-col gap-1.5">
            <h3 className="text-caption text-[var(--ash)]">Dùng ghép ({book.usedIn.length})</h3>
            <ul className="flex flex-col gap-1.5">
              {book.usedIn.map((r, i) => (
                <li key={i} className={row}>
                  <NamedGlyph id={id} /> <span aria-hidden>+</span> <NamedGlyph id={r.first === id ? r.second : r.first} />
                  <span aria-hidden>→</span> <span className="sr-only">ra</span> <strong><NamedGlyph id={r.result} /></strong>
                </li>
              ))}
            </ul>
          </section>
          {book.open && <p className="text-caption text-[var(--frame-gold-hi)]">Còn công thức chưa tìm có dùng {node.nameVi}.</p>}
        </div>
      )}
    </dialog>
  );
}

/** Thẻ gợi ý: mức 1 bấm để lọc Vạn Vật Lục theo nhóm, mức 2 bấm để đặt nguyên liệu vào ô trước. */
function HintCard({ hint, onUse, onFilterGroup, aimShown = false }: { hint: Hint | null; onUse: (id: NodeId) => void; onFilterGroup?: (group: string) => void; aimShown?: boolean }) {
  const catalog = useCatalog();
  if (!hint)
    return (
      <div className={`${CARD_BOX} border-[var(--frame-line-mid)] text-sm`}>
        <HintIcon className="size-8 shrink-0" /> Yếu tố này không còn công thức nào ghép được ngay.
      </div>
    );
  const group = HINT_GROUP_NAMES[hint.hintGroup] ?? hint.hintGroup;
  const ingredient = hint.level === 2 ? catalog.nodes.get(hint.ingredientId) : undefined;
  const pick = hint.pick ? catalog.nodes.get(hint.pick) : undefined;
  // Gợi ý Nguyên liệu theo yếu tố chọn đã đặt sẵn hai ô, bấm thẻ không làm gì thêm.
  const act = () => (pick && ingredient ? undefined : ingredient ? onUse(ingredient.id) : onFilterGroup?.(hint.hintGroup));
  // Dải mục tiêu trên Đài đã nói tướng đang tới gần thì thẻ chỉ còn bước kế, không lặp chữ.
  const aim = aimShown ? null : aimText(catalog, hint);
  const outcome = hint.known ? "ra một thứ bạn đã có (cách ghép khác)" : "ra một thứ mới";
  return (
    <button type="button" onClick={act} className={`${CARD_BOX} w-full border-[var(--frame-gold)] hover:border-[var(--frame-gold-hi)] motion-safe:animate-[ttk-reveal_0.3s_ease-out]`}>
      <HintIcon className="size-8 shrink-0" />
      {pick && <NodeGlyph node={pick} className="size-12" />}
      {ingredient && <NodeGlyph node={ingredient} className="size-12" />}
      <span className="min-w-0 flex-1 text-sm">
        {/* Mục tiêu rõ (Shan 17/12/2026): tướng đang tới gần (nghề, hệ, số lần ghép còn thiếu), rồi bước kế. */}
        {aim && <span className="block text-caption font-semibold text-[var(--frame-gold-hi)]">Đang tới gần {aim}</span>}
        {pick ? (
          ingredient ? (
            <>
              <strong>{pick.nameVi}</strong> ghép với <strong>{ingredient.nameVi}</strong>, {outcome}.
            </>
          ) : (
            <>
              <strong>{pick.nameVi}</strong> còn ghép ra một thứ nhóm <strong>{group}</strong>{hint.known ? " (thứ bạn đã có)" : ""}.
              <span className="block text-caption text-[var(--ash)] max-sm:hidden">Bấm để lọc Vạn Vật Lục theo nhóm này</span>
            </>
          )
        ) : ingredient ? (
          <>
            Bước kế dùng <strong>{ingredient.nameVi}</strong>, ra một thứ nhóm <strong>{group}</strong>.
            <span className="block text-caption text-[var(--ash)] max-sm:hidden">Bấm để đặt vào ô trước</span>
          </>
        ) : (
          <>
            Bước kế ra một thứ thuộc nhóm <strong>{group}</strong>.
            <span className="block text-caption text-[var(--ash)] max-sm:hidden">Bấm để lọc Vạn Vật Lục theo nhóm này</span>
          </>
        )}
      </span>
    </button>
  );
}

/**
 * Lịch sử các lần ghép gần nhất dạng icon: bấm một dòng để đặt lại đúng cặp đó vào hai ô. Từ 1280px (khung cao cố định) danh
 * sách nhận phần còn trống của Đài, xếp hai cột và chỉ hiện những dòng vừa chỗ, không tràn khỏi khung (Shan 23/12/2026); màn khác
 * giữ chỗ sẵn số dòng cố định nên ghép thêm không đẩy bố cục.
 */
function History({ entries, onReplay }: { entries: readonly HistoryEntry[]; onReplay: (e: HistoryEntry) => void }) {
  return (
    <section aria-label="Lần ghép gần đây" className="flex flex-col gap-1 xl:min-h-[3.25rem] xl:flex-1 xl:[@media(max-height:700px)]:hidden">
      <h3 className="text-caption text-[var(--ash)]">Lần ghép gần đây{entries.length > 0 && ", bấm để ghép lại"}</h3>
      {/* Xếp theo cột rồi mới sang cột kế: dòng không đủ chỗ bị đẩy ra ngoài bề ngang và ẩn cả dòng, không bao giờ cắt nửa dòng.
          Màn thấp giữ 3 dòng, điện thoại giữ 2 dòng gần nhất (Shan 13/12, 16/12/2026). */}
      <ol className="flex h-[calc(5*1.625rem+4*0.25rem)] flex-col gap-1 overflow-hidden fit-short:max-xl:h-[calc(3*1.625rem+2*0.25rem)] max-sm:h-[calc(2*1.625rem+0.25rem)] xl:h-auto xl:min-h-0 xl:flex-1 xl:flex-wrap xl:content-start xl:gap-x-3 xl:[contain:size]">
        {entries.slice(0, HISTORY_MAX).map((e, i) => (
          <li key={i} className={`xl:w-[calc(50%-0.375rem)] ${i >= 5 ? "max-xl:hidden" : i >= 3 ? "fit-short:max-xl:hidden max-sm:hidden" : i >= 2 ? "max-sm:hidden" : ""}`}>
            <button type="button" onClick={() => onReplay(e)} aria-label={`${e.text} Đặt lại cặp này`} title={e.text} className="flex h-[1.625rem] w-full items-center gap-1.5 rounded-lg border border-transparent px-1.5 text-left text-caption hover:border-[var(--frame-line-mid)]">
              <MiniGlyph id={e.first} />
              <span aria-hidden>+</span>
              <MiniGlyph id={e.second} />
              <span aria-hidden>→</span>
              {e.result ? <MiniGlyph id={e.result} /> : <span aria-hidden className="text-[var(--ash)]">✕</span>}
              <span aria-hidden className="min-w-0 truncate text-[var(--ash)]">{e.result ? <ResultName id={e.result} /> : "không ra gì"}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

const HISTORY_MAX = 10;

function ResultName({ id }: { id: NodeId }) {
  return <>{nameOf(useCatalog(), id)}</>;
}

function ResultCard({ result, onUse }: { result: AltarResult; onUse: (id: NodeId) => void }) {
  const catalog = useCatalog();
  const box = CARD_BOX;
  const appear = "motion-safe:animate-[ttk-reveal_0.4s_ease-out_450ms_backwards]";
  if (result.kind === "miss") {
    const [a, b] = result.from.map((id) => catalog.nodes.get(id));
    return (
      <div key={result.seq} className={`${box} border-[var(--frame-line-mid)] text-sm`}>
        <span aria-hidden className="relative flex w-20 shrink-0 items-center justify-center gap-2 grayscale">
          <span className="motion-safe:animate-[ttk-split-l_0.6s_ease-out_forwards]">{a && <NodeGlyph node={a} className="size-8" />}</span>
          <span className="motion-safe:animate-[ttk-split-r_0.6s_ease-out_forwards]">{b && <NodeGlyph node={b} className="size-8" />}</span>
          <span className="absolute inset-0 m-auto size-10 rounded-full bg-[radial-gradient(circle,rgb(180_170_160/0.55),transparent_70%)] opacity-0 motion-safe:animate-[ttk-smoke_0.9s_ease-out]" />
        </span>
        <span className="text-[var(--ash)]">Chưa tìm được mối liên hệ</span>
      </div>
    );
  }
  const node = result.nodeId ? catalog.nodes.get(result.nodeId) : undefined;
  if (!node) return <div className={`${box} border-[var(--frame-line-mid)]`} />;
  if (result.kind === "hero") {
    const info = node.characterId ? rosterCharacter(node.characterId) : undefined;
    return (
      <div key={result.seq} className={`${box} border-[var(--frame-gold-hi)] bg-[var(--wood-hi)] ${appear}`}>
        <span className="rounded-full motion-safe:animate-[ttk-glow_1.1s_ease-out_450ms_2]">
          {info && node.characterId ? <Portrait id={node.characterId} element={info.element} profession={info.profession} className="size-14 shrink-0" /> : null}
        </span>
        <span className="min-w-0">
          <span className="block font-serif font-bold text-[var(--title-on-wood)]">{node.nameVi}</span>
          <span className="block text-caption text-[var(--ash)]">
            {TIER_NAME[node.tier ?? "thuong"]}, đã ghi vào Tướng Lục{result.points ? `, +${result.points} điểm` : ""}
          </span>
        </span>
      </div>
    );
  }
  const fresh = result.kind === "new";
  return (
    <button
      key={result.seq}
      type="button"
      onClick={() => onUse(node.id)}
      aria-label={`${node.nameVi}${fresh ? ", mới" : ", đã biết"}. Đặt vào ô trước`}
      title="Đặt vào ô trước để ghép tiếp"
      className={`${box} w-full hover:border-[var(--frame-gold)] ${fresh ? "border-[var(--frame-gold-hi)]" : "border-[var(--frame-line-mid)]"} ${appear}`}
    >
      <span className={`grid shrink-0 place-items-center rounded-full ${fresh ? "motion-safe:animate-[ttk-glow_1s_ease-out_450ms]" : ""}`}>
        <NodeGlyph node={node} className="size-16" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 font-serif font-bold leading-tight">{node.nameVi}</span>
        <span className="block text-caption text-[var(--ash)]">Bấm để đặt vào ô trước</span>
      </span>
      <span className={`shrink-0 rounded-full border px-2 py-0.5 text-caption font-semibold ${fresh ? "border-[var(--frame-gold-hi)] text-[var(--title-on-wood)]" : "border-[var(--frame-line-mid)] text-[var(--ash)]"}`}>
        {fresh ? "Mới" : "Đã biết"}
      </span>
    </button>
  );
}

/**
 * Tướng Lục chia nhóm theo quan hệ (mục 7.2, chỉnh 06/11/2026). Bộ lọc hai tầng, luôn một hàng mỗi tầng: Hoa Lư ·
 * Sứ quân · Kỳ nhân · Tướng thường; chọn Tướng thường thì hiện hàng icon 8 nghề. Thẻ là ô chân dung 3 cột, bấm tướng
 * đã tìm thì mở khung chi tiết (nghề, hệ, dấu tích). Tướng vừa tìm thấy: mở nhóm và trang của nó, ô sáng lên.
 */
function Ledger({
  entries,
  found,
  hidden,
  group,
  onGroup,
  focus,
  aimId,
}: {
  entries: readonly LedgerEntry[];
  found: number;
  hidden: boolean;
  group: LedgerGroupId | null;
  onGroup: (g: LedgerGroupId) => void;
  focus: Focus | null;
  aimId?: NodeId;
}) {
  const groups = ledgerGroups(entries);
  const sections = ledgerSections(groups);
  const active = groups.find((g) => g.id === group) ?? groups.find((g) => g.id === defaultLedgerGroup(groups)) ?? groups[0];
  const activeSection = active ? sectionOf(active.id) : undefined;
  const desktop = useIsDesktop();
  const { ref: boxRef, fit } = useFitGrid(LEDGER_CELL);
  const pageSize = fit ? fit.cols * fit.rows : desktop ? 9 : 6;
  const focusIndex = active && focus ? active.entries.findIndex((e) => e.nodeId === focus.id) : -1;
  const [detail, setDetail] = useState<LedgerEntry | null>(null);
  const pickSection = (sec: (typeof sections)[number]) => onGroup((defaultLedgerGroup(sec.groups) ?? sec.groups[0]!.id) as LedgerGroupId);
  const professions = sections.find((x) => x.id === "thuong")?.groups ?? [];
  return (
    <Panel id="ttk-ledger" title={`Tướng Lục – ${found}/${entries.length}`} hidden={hidden}>
      {/* Chữ nhóm dài thì cuộn ngang khép vòng thay vì đè lên nhau (Shan 16/12/2026, quy tắc cuộn chung LoopRow). */}
      <LoopRow role="group" aria-label="Nhóm tướng" selected={activeSection}
        className="fade-x flex gap-1 overflow-x-auto rounded-lg border border-[var(--frame-line-mid)] bg-[var(--wood-lo)] p-1 [scrollbar-width:none] lg:grid lg:auto-cols-[minmax(max-content,1fr)] lg:grid-flow-col lg:overflow-visible [&>*>*]:shrink-0"
        render={() => sections.map((sec) => {
          const selected = sec.id === activeSection;
          return (
            <button
              key={sec.id}
              type="button"
              aria-pressed={selected}
              onClick={() => pickSection(sec)}
              className={`flex min-w-0 flex-col items-center rounded-lg px-3 py-1 leading-tight lg:px-1 ${selected ? "bg-[var(--wood-hi)] text-[var(--title-on-wood)] ring-1 ring-[var(--frame-gold)]" : "hover:bg-[var(--wood-hi)]/60"}`}
            >
              <span className="whitespace-nowrap text-caption font-semibold lg:truncate">{sec.name}</span>
              <span className="text-caption text-[var(--ash)] tabular-nums">
                {sec.found}/{sec.total}
              </span>
            </button>
          );
        })} />
      {activeSection === "thuong" && professions.length > 0 && (
        <div role="group" aria-label="Nghề" className="flex justify-between gap-1">
          {professions.map((g) => {
            const profession = g.id.slice("nghe.".length) as Profession;
            const selected = g.id === active?.id;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={selected}
                aria-label={`${g.name} ${g.found}/${g.entries.length}`}
                title={`${g.name} ${g.found}/${g.entries.length}`}
                onClick={() => onGroup(g.id)}
                className={`flex min-w-0 flex-1 flex-col items-center rounded-lg border px-0.5 py-1 ${selected ? "border-[var(--frame-gold)] bg-[var(--wood-hi)]" : "border-transparent hover:border-[var(--frame-line-mid)]"}`}
              >
                <ProfessionIcon profession={profession} className="size-7" />
                <span aria-hidden className="text-caption text-[var(--ash)] tabular-nums">{g.found}/{g.entries.length}</span>
              </button>
            );
          })}
        </div>
      )}
      {active && (
        <>
          <p className="text-caption text-[var(--ash)] italic">
            <span className="font-semibold not-italic">{active.name}.</span> {active.intro}
          </p>
          <LedgerPage
            key={`${active.id}${focusIndex >= 0 ? `|${focus!.seq}` : ""}`}
            entries={active.entries}
            pageSize={pageSize}
            initialPage={focusIndex >= 0 ? Math.floor(focusIndex / pageSize) : 0}
            focusId={focusIndex >= 0 ? focus!.id : undefined}
            onOpen={setDetail}
            aimId={aimId}
            boxRef={boxRef}
            cols={fit?.cols}
          />
        </>
      )}
      <HeroDetail entry={detail} onClose={() => setDetail(null)} />
    </Panel>
  );
}

/** Chân dung của thẻ Tướng Lục, để nạp sẵn trang kế. */
function ledgerImages(e: LedgerEntry): readonly string[] {
  const src = e.found ? portraitUrl(e.characterId) : null;
  return src ? [src] : [];
}

function LedgerPage({
  entries,
  pageSize,
  initialPage,
  focusId,
  onOpen,
  aimId,
  boxRef,
  cols,
}: {
  entries: readonly LedgerEntry[];
  pageSize: number;
  initialPage: number;
  focusId?: NodeId;
  aimId?: NodeId;
  onOpen: (e: LedgerEntry) => void;
  boxRef?: React.RefCallback<HTMLDivElement>;
  cols?: number;
}) {
  const paged = usePagedItems(entries, pageSize, initialPage, ledgerImages);
  const list = (
      <ul {...paged.listProps} style={fitStyle(paged.listProps.style, cols)} className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3">
        {paged.pageItems.map((e) => (
          <li key={e.nodeId} className={e.nodeId === focusId ? "rounded-lg motion-safe:animate-[ttk-glow_1.1s_ease-out_2]" : undefined}>
            <LedgerTile entry={e} onOpen={onOpen} aim={e.nodeId === aimId} />
          </li>
        ))}
      </ul>
  );
  return (
    <>
      {boxRef ? <div ref={boxRef} className="ttk-fit">{list}</div> : list}
      <PageControls paged={paged} label="Trang Tướng Lục" className="mt-auto" />
    </>
  );
}

/** Viền theo bậc cho ô chưa tìm: thay cho dòng chữ, bậc vẫn đọc được qua nhãn. */
const TIER_RING: Readonly<Record<string, string>> = {
  thuong: "border-[var(--frame-line-mid)]",
  dacBiet: "border-info",
  lichSu: "border-[var(--frame-gold)]",
};

/** Ô chân dung trong Tướng Lục. Chưa tìm: bóng “?”, viền theo bậc, không tên, không nghề/hệ (P-24). */
function LedgerTile({ entry, onOpen, aim = false }: { entry: LedgerEntry; onOpen: (e: LedgerEntry) => void; aim?: boolean }) {
  const tile = "flex h-[6.75rem] w-full flex-col items-center justify-center gap-1 rounded-lg border p-1.5 text-center";
  if (!entry.found)
    return (
      // Ô của tướng mục tiêu gợi ý sáng viền vàng liền, để biết đang lấp ô nào (Shan 17/12/2026).
      <div data-aim={aim || undefined} className={`${tile} ${aim ? "border-2 border-[var(--frame-gold-hi)] bg-frame-gold/15 shadow-[0_0_12px_var(--frame-gold)]" : "border-dashed border-[var(--frame-line-mid)] opacity-80"}`} title={aim ? "Tướng mục tiêu của gợi ý" : `Tướng chưa tìm thấy, ${TIER_NAME[entry.tier]}`}>
        <span aria-hidden className={`grid size-12 place-items-center rounded-full border-2 bg-[var(--wood-lo)] font-serif text-xl ${aim ? "border-[var(--frame-gold-hi)] text-[var(--title-on-wood)]" : `text-[var(--ash)] ${TIER_RING[entry.tier]}`}`}>?</span>
        <span className="sr-only">{aim ? "Tướng mục tiêu của gợi ý, chưa tìm thấy" : "Tướng chưa tìm thấy"}</span>
        <span className={`text-caption leading-tight ${aim ? "font-semibold text-[var(--title-on-wood)]" : "text-[var(--ash)]"}`}>{aim ? "Mục tiêu" : TIER_NAME[entry.tier]}</span>
      </div>
    );
  return (
    <button
      type="button"
      onClick={() => onOpen(entry)}
      aria-label={`${entry.name}, ${TIER_NAME[entry.tier]}. Xem chi tiết`}
      className={`${tile} border-[var(--frame-gold)] bg-[var(--wood-hi)] hover:border-[var(--frame-gold-hi)]`}
    >
      <Portrait id={entry.characterId} element={entry.info.element} profession={entry.info.profession} className="size-12 shrink-0" />
      <span className="line-clamp-2 font-serif text-caption leading-tight font-bold text-[var(--title-on-wood)]">{entry.name}</span>
    </button>
  );
}

/** Chi tiết tướng đã tìm (Shan 23/12/2026: mô tả như trong Doanh Trại): tranh lớn, nghề, hệ, dấu tích và tiểu sử. */
function HeroDetail({ entry, onClose }: { entry: LedgerEntry | null; onClose: () => void }) {
  const hero = entry?.found ? entry : null;
  return (
    <FrameDialog reading open={hero !== null} title={hero?.name ?? ""} onClose={onClose}>
      {hero && (
        <div className="barracks grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div
            className="barracks-stage relative h-64 overflow-hidden rounded-lg sm:h-auto sm:min-h-80"
            style={{ ["--stage-tint" as string]: `${ELEMENT_COLOR[hero.info.element]}66` }}
          >
            <ProfileArt
              id={hero.characterId}
              element={hero.info.element}
              profession={hero.info.profession}
              className="absolute inset-0 m-auto size-full object-contain object-bottom p-2"
              fallbackClassName="absolute inset-0 m-auto size-40"
            />
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <ul className="flex flex-wrap gap-1.5 text-sm" aria-label="Phẩm, nghề và hệ">
              <li className="barracks-pill">{TIER_NAME[hero.tier]}</li>
              <li className="barracks-pill"><ProfessionIcon profession={hero.info.profession} /> {PROFESSION_DISPLAY_NAME[hero.info.profession]}</li>
              <li className="barracks-pill"><ElementIcon element={hero.info.element} /> {ELEMENT_NAME[hero.info.element]}</li>
            </ul>
            {hero.symbols.length > 0 && <p className="text-sm">Dấu tích: {hero.symbols.join(", ")}</p>}
            <Biography id={hero.characterId} name={hero.name} element={hero.info.element} profession={hero.info.profession} />
          </div>
        </div>
      )}
    </FrameDialog>
  );
}

/**
 * Đề cử tuần: từ 1280px chia trang theo chỗ trống của cột để khung không cuộn (Shan 13/12/2026); thẻ cao bằng nhau để
 * đo số thẻ mỗi trang. Màn nhỏ hơn hiện hết và trang cuộn như cũ.
 */
function FeaturedList({ featured }: { featured: TtkRankedView["featured"] }) {
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const { areaRef, pageSize } = useFitPageSize(fit, featured.length || 1);
  const paged = usePagedItems(featured, fit ? pageSize : Math.max(1, featured.length));
  return (
    <div className="flex flex-col gap-2 xl:min-h-0 xl:flex-1">
      <div ref={areaRef} className="xl:min-h-0 xl:flex-1 xl:overflow-hidden">
        <ul className="grid gap-2">
          {paged.pageItems.map((f) => (
            <li key={f.slot} className={`rounded-lg border p-3 xl:min-h-[5.75rem] ${f.found ? "border-[var(--frame-gold)] bg-[var(--wood-hi)]" : "border-dashed border-[var(--frame-line-mid)]"}`}>
              {f.found ? (
                <p className="font-serif font-bold text-[var(--title-on-wood)]">{f.found.name}, +{f.points}</p>
              ) : (
                <p className="text-caption text-[var(--ash)]">Tướng chưa tìm thấy, {f.points} điểm</p>
              )}
              <p className="mt-1 text-sm italic">“{f.clue}”</p>
            </li>
          ))}
        </ul>
      </div>
      <PageControls paged={paged} label="Trang đề cử tuần" />
    </div>
  );
}

const AIM_KEY = "ttk.aim";

/** Tướng mục tiêu lưu trên máy (localStorage); lỗi đọc ghi (chế độ riêng tư) thì coi như không có. */
function readAim(): NodeId | null {
  try {
    return (localStorage.getItem(AIM_KEY) as NodeId | null) ?? null;
  } catch {
    return null;
  }
}

const aimListeners = new Set<() => void>();

function subscribeAim(fn: () => void) {
  aimListeners.add(fn);
  return () => {
    aimListeners.delete(fn);
  };
}

function writeAim(id: NodeId | null) {
  try {
    if (id) localStorage.setItem(AIM_KEY, id);
    else localStorage.removeItem(AIM_KEY);
  } catch {
    /* bỏ qua */
  }
  aimListeners.forEach((fn) => fn());
}
