"use client";

import { FrameDialog, ModeBanner, ModeScreen, OrnateFrame, SectionTitle, usePhoneFill } from "@/components/game-ui";
import { GiftIcon } from "@/components/ui/icons";
import { Alert, Button, buttonVariants, ScrollTextIcon, SwordsIcon, Tabs, TrophyIcon } from "@/components/ui";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";

// Thử thách hằng ngày: đề chung hôm nay (đội cho sẵn, đối thủ, sân nhà), lượt của mình, bảng xếp hạng, điểm danh và nhiệm vụ ngày.
// Mỗi người một lượt mỗi ngày; server giữ chỗ lượt trước khi tạo trận.

import { useEffect, useState } from "react";
import {
  DAILY_GOLD,
  DAILY_LEVEL,
  warlordEncounter,
  type DailyScore,
  type FighterConfig,
} from "@/core";
import { CounterStar, counteredFoes, counterText, type CounterFoe } from "../art/CounterStar";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { Portrait } from "../art/portraits";
import { DIFFICULTY_NAME, ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";
import {
  createOnline,
  fetchDaily,
  ONLINE_BATTLE_KEY,
  ONLINE_ERROR_TEXT,
  type DailyResponse,
} from "../battle/online";
import RankRewardsPanel from "../rankRewards/RankRewardsPanel";
import { SceneLink, useScene } from "../SceneContext";
import { ModeGuideTabs } from "../ModeGuide";
import { SceneSkeleton } from "../SceneSkeleton";
import CheckInPanel from "../quests/CheckInPanel";
import DailyQuestsPanel from "../quests/DailyQuestsPanel";
import { RankBoard } from "../leaderboard/RankBoard";
import { BoardColumns, BoardEmpty } from "../leaderboard/boards";
import ModeTierPanel from "../leaderboard/ModeTierPanel";
import { useProfile } from "../profile/useProfile";

function scoreText(s: DailyScore): string {
  return s.won
    ? `Thắng, ${s.turns} lượt, còn ${Math.round(s.permille / 10)}% máu`
    : `Thua, gây ${Math.round(s.permille / 10)}% sát thương`;
}

/**
 * Đội ba tướng (Shan 13/12/2026): thẻ chỉ có chân dung, tên một dòng, icon hệ và icon nghề; máu và chi tiết ở hộp mở khi
 * bấm thẻ. Dưới 1280px là danh sách dòng; từ 1280px (cột hẹp của bố cục ba cột) là ba thẻ đứng cạnh nhau.
 */
function Fighters({ list, foes = [] }: { list: readonly FighterConfig[]; foes?: readonly CounterFoe[] }) {
  const [open, setOpen] = useState<FighterConfig | null>(null);
  const countered = open ? counteredFoes(open.element, foes) : [];
  return (
    <>
      <ul className="flex flex-col gap-2 xl:grid xl:grid-cols-3">
        {list.map((f) => (
          <li key={f.id} className="flex min-w-0">
            <button
              type="button"
              onClick={() => setOpen(f)}
              aria-haspopup="dialog"
              aria-label={`Xem ${f.name}: ${ELEMENT_NAME[f.element]}, ${PROFESSION_NAME[f.profession]}`}
              className="ui-frame-inset relative flex min-w-0 flex-1 cursor-pointer items-center gap-2 p-2 text-left transition-colors hover:border-frame-gold focus-visible:outline-2 focus-visible:outline-frame-gold xl:flex-col xl:gap-1 xl:px-1 xl:text-center"
            >
              <Portrait id={f.id} element={f.element} profession={f.profession} className="size-10 shrink-0 xl:size-14 fit-short:size-11" />
              <span className="flex min-w-0 flex-col gap-0.5 xl:w-full xl:items-center">
                <span className="max-w-full whitespace-nowrap text-sm font-semibold text-on-wood tab-land:truncate">{f.name}</span>
                <span aria-hidden className="flex items-center gap-1.5">
                  <ElementIcon element={f.element} className="size-4" />
                  <ProfessionIcon profession={f.profession} className="size-4" />
                </span>
              </span>
              <CounterStar element={f.element} foes={foes} className="absolute right-1.5 top-1 text-sm" />
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <FrameDialog open narrow title={open.name} onClose={() => setOpen(null)}>
          <div className="flex items-center gap-4">
            <Portrait id={open.id} element={open.element} profession={open.profession} className="size-20 shrink-0" />
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-on-wood">
              <dt className="text-on-wood-soft">Hệ</dt>
              <dd className="flex items-center gap-1.5 font-semibold">
                <ElementIcon element={open.element} className="size-4" />
                {ELEMENT_NAME[open.element]}
              </dd>
              <dt className="text-on-wood-soft">Nghề</dt>
              <dd className="flex items-center gap-1.5 font-semibold">
                <ProfessionIcon profession={open.profession} className="size-4" />
                {PROFESSION_NAME[open.profession]}
              </dd>
              <dt className="text-on-wood-soft">Máu</dt>
              <dd className="font-semibold tabular-nums">{open.maxHp}</dd>
              <dt className="text-on-wood-soft">Cấp</dt>
              <dd className="font-semibold">{DAILY_LEVEL}</dd>
            </dl>
          </div>
          {countered.length > 0 && <p className="mt-3 text-sm text-jade">★ {counterText(countered)}</p>}
        </FrameDialog>
      )}
    </>
  );
}

type DailyPart = "setup" | "checkin" | "quests";
const DAILY_PARTS: readonly { value: DailyPart; label: string }[] = [
  { value: "setup", label: "Đề hôm nay" },
  { value: "checkin", label: "Điểm danh" },
  { value: "quests", label: "Nhiệm vụ" },
];

export default function DailyScreen() {
  const { go } = useScene();
  const [data, setData] = useState<DailyResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // Hồ sơ cho điểm danh và nhiệm vụ ngày; nhận thưởng cập nhật cả hai khung.
  const quests = useProfile();
  const [now] = useState(() => Date.now());
  // Điện thoại (Shan 15/12/2026): ba khối không xếp chồng thành trang dài mà là ba thẻ con, mỗi lúc một khối.
  const phone = useMediaQuery(PHONE_QUERY);
  const [part, setPart] = useState<DailyPart>("setup");
  const show = (p: DailyPart) => !phone || part === p;
  // Thẻ Đề hôm nay: hai đội cuộn trong khung vừa phần còn lại của màn, nút Đánh dính đáy (Shan 16/12/2026).
  const setupRef = usePhoneFill<HTMLDivElement>(phone && part === "setup" && !!data?.setup);

  useEffect(() => {
    void fetchDaily().then(setData);
  }, []);

  if (!data?.setup) {
    return (
      <ModeScreen card fit="scroll" label="Nhật Lệnh">
        {data ? (
          <p role="alert" className="py-24 text-center text-on-wood-soft">Chưa nhận được Nhật Lệnh hôm nay. Xin tải lại trang.</p>
        ) : (
          <SceneSkeleton scene="DAILY" label="Đang tải Nhật Lệnh…" />
        )}
      </ModeScreen>
    );
  }

  const { setup, mine, top = [] } = data;
  const warlord = warlordEncounter(setup.warlord);

  const play = async () => {
    if (mine && !mine.result) {
      try {
        window.localStorage.setItem(ONLINE_BATTLE_KEY, mine.matchId);
      } catch {
        // Bỏ qua: phân cảnh trận vẫn có nút Tiếp tục.
      }
      go("PLAYING", { resume: "1" });
      return;
    }
    setBusy(true);
    setMessage(null);
    const res = await createOnline({
      mode: "3v3",
      element: "moc",
      profession: "tuongSi",
      companions: [],
      difficulty: "hard",
      daily: true,
    });
    if (!res.id) {
      setBusy(false);
      setMessage(
        ONLINE_ERROR_TEXT[res.error ?? "network"] ?? "Chưa bày được trận. Xin thử lại.",
      );
      return;
    }
    try {
      window.localStorage.setItem(ONLINE_BATTLE_KEY, res.id);
    } catch {
      // Không lưu được thì phân cảnh trận không tự tiếp tục.
    }
    go("PLAYING", { resume: "1" });
  };

  const day = data.day?.split("-").reverse().join("/");

  return (
    <ModeScreen card fit="scroll" label="Nhật Lệnh">
      <ModeBanner fit
        title="Nhật Lệnh"
        kicker={day ? `Ngày ${day}` : "Mỗi ngày"}
        art="/art/home/daily.webp"
        description="Một đề chung cho mọi người, mỗi người đánh một lần. Đề mới lúc 0 giờ."
        stats={[
          { label: "Thắng", value: `${DAILY_GOLD.win} vàng` },
          { label: "Thua", value: `${DAILY_GOLD.loss} vàng` },
        ]}
      />
      <ModeGuideTabs fit
        scene="DAILY"
        playLabel="Lĩnh lệnh"
        playIcon={ScrollTextIcon}
        extraTabs={[
          {
            value: "board",
            label: "Công trạng",
            icon: TrophyIcon,
            content: (
              // Hai cột chạm đáy khung như các thẻ Công trạng khác: trái bậc và thưởng hạng, phải bảng hôm nay.
              <BoardColumns
                left={
                  <>
                    {!phone && <ModeTierPanel mode="daily" />}
                    <RankRewardsPanel mode="daily" />
                  </>
                }
                right={
                <OrnateFrame className="flex min-w-0 flex-col gap-2">
                  <SectionTitle>Bảng hôm nay</SectionTitle>
                  {top.length === 0 ? (
                    <BoardEmpty>Hôm nay chưa ai đánh xong. Chúa công hãy là người đầu tiên lưu tên.</BoardEmpty>
                  ) : (
                    <RankBoard
                      entries={top.map((r) => ({
                        rank: r.rank,
                        name: r.name,
                        avatar: r.avatar,
                        mine: r.mine,
                        score: r.score.won ? `Thắng, ${r.score.turns} lượt` : "Thua",
                        detail: r.score.won ? `còn ${Math.round(r.score.permille / 10)}% máu` : `gây ${Math.round(r.score.permille / 10)}% sát thương`,
                      }))}
                      mine={mine?.result ? { rank: mine.rank ?? null, score: scoreText(mine.result) } : { rank: null, score: null }}
                    />
                  )}
                </OrnateFrame>
                }
              />
            ),
          },
          // Điện thoại: phân bậc là thẻ riêng, như Tháp Thiên Mệnh (Shan 23/12/2026).
          ...(phone ? [{ value: "tiers", label: "Phân bậc", icon: GiftIcon, content: <ModeTierPanel mode="daily" full /> }] : []),
        ]}
      >


      {quests.message && <Alert className="p-3 text-sm">{quests.message}</Alert>}

      {/* Ba cột vừa khung (13/12/2026): đề hôm nay | lịch điểm danh tháng | nhiệm vụ ngày. Luật đề và cách xếp hạng chỉ ở
          thẻ Hướng dẫn. Dưới 1280px xếp chồng (lg hai cột: đề hôm nay chiếm trọn hàng đầu). */}
      {phone && <Tabs label="Phần Nhật Lệnh" items={DAILY_PARTS} value={part} onChange={setPart} fullWidth panelId="daily-part" />}
      <div id={phone ? "daily-part" : undefined} role={phone ? "tabpanel" : undefined} className="grid gap-4 lg:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,0.95fr)] xl:grid-rows-[minmax(0,1fr)] xl:gap-3.5">
        {show("setup") && (
        <OrnateFrame className="flex min-w-0 flex-col gap-3 lg:col-span-2 xl:col-span-1 xl:min-h-0 landscape-short:overflow-y-auto tab-land:overflow-y-auto">
          <SectionTitle
            description={`Cấp ${DAILY_LEVEL}, không trang bị, đối thủ mức ${DIFFICULTY_NAME[setup.difficulty]}${
              warlord ? `, sân nhà ${warlord.place}` : ""
            }. Bạn đi trước.`}
          >
            Đề hôm nay
          </SectionTitle>
          <div ref={setupRef} className="ui-scroll-fade grid gap-3 max-sm:overflow-y-auto max-sm:overscroll-contain sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center xl:flex xl:min-h-0 xl:flex-1 xl:flex-col xl:items-stretch xl:justify-center xl:gap-2 landscape-short:flex-none! tab-land:flex-none!">
            <div>
              <h3 className="mb-1 text-sm font-semibold text-frame-gold">Đội của bạn</h3>
              <Fighters list={setup.team} foes={setup.foes} />
            </div>
            <SwordsIcon aria-hidden className="hidden size-6 shrink-0 text-frame-gold sm:block xl:size-5 xl:self-center" />
            <div>
              <h3 className="mb-1 text-sm font-semibold text-frame-gold">Đối thủ</h3>
              <Fighters list={setup.foes} />
            </div>
          </div>
          {message && (
            <Alert tone="error" className="p-3 text-sm">
              {message}
            </Alert>
          )}
          <div className="flex flex-wrap items-center gap-3 xl:mt-auto">
            {mine?.result ? (
              <Alert tone="success" className="p-3 text-sm font-semibold">
                Chúa công đã đánh hôm nay: {scoreText(mine.result)}
                {mine.rank !== null && `, hạng ${mine.rank}`}
              </Alert>
            ) : (
              <Button size="lg" type="button" disabled={busy} onClick={() => void play()} className="min-h-11">
                {busy ? "Đang vào trận…" : mine ? "Tiếp tục trận" : "Đánh (1 lần)"}
              </Button>
            )}
            <SceneLink scene="SURVIVAL" className={buttonVariants({ variant: "secondary", className: "min-h-11" })}>
              Sang Trấn Ải
            </SceneLink>
          </div>
        </OrnateFrame>
        )}

        {show("checkin") && quests.profile && <CheckInPanel profile={quests.profile} now={now} busy={quests.busy} act={quests.act} />}
        {show("quests") && quests.profile && <DailyQuestsPanel profile={quests.profile} now={now} busy={quests.busy} act={quests.act} />}
      </div>
      </ModeGuideTabs>
    </ModeScreen>
  );
}
