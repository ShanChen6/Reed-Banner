// Khung chờ của từng màn, vẽ theo đúng bố cục màn thật ở từng cỡ màn: máy tính, máy tính bảng ngang và dọc, điện
// thoại ngang và dọc (Shan 23/12/2026: khung chờ cũ chỉ là ba cột chung cho mọi chế độ, nội dung về là đổi hình). Một nguồn cho cả hai lúc chờ: tải mã của màn (sceneScreens) và tải dữ liệu.
//
// Đổi bố cục cột của một màn thì sửa luôn khối cùng tên ở đây; lớp chia cột phải trùng với màn đó.
// Điện thoại cầm dọc dùng khối `phone*` riêng.

import type { ReactNode } from "react";
import { ModeScreen, ModeSkeleton, MODE_CONTENT_WIDTH, OrnateFrame, Skeleton } from "@/components/game-ui";
import { cn } from "@/lib/cn";
import { AtlasCorners } from "./campaign/AtlasFrame";
import { guideFirst } from "./guideSeen";
import type { GuideScene } from "./modeGuides";
import { SCENE_TITLE, type Scene } from "./scene";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Một cột của phần chơi: cùng khung với màn thật, dòng tên khối (và câu mô tả) ở đầu. */
function Pane({ title = true, note, className, children }: { title?: boolean; note?: boolean; className?: string; children?: ReactNode }) {
  return (
    <OrnateFrame as="div" className={cn("flex min-h-48 min-w-0 flex-col gap-3 overflow-hidden xl:min-h-0 *:shrink-0 fit-short:gap-2", className)}>
      {title && (
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-6 w-36 max-w-[70%]" />
          {note && <Skeleton className="h-3.5 w-64 max-w-[90%]" />}
        </div>
      )}
      {children}
    </OrnateFrame>
  );
}

/** Dãy dòng xếp dọc. */
function Rows({ n, className = "h-14" }: { n: number; className?: string }) {
  return <>{range(n).map((i) => <Skeleton key={i} className={cn("shrink-0", className)} />)}</>;
}

/** Ô tìm tên và nút lọc bên cạnh. */
function SearchRow() {
  return (
    <div className="flex gap-2">
      <Skeleton className="h-11 flex-1" />
      <Skeleton className="size-11" />
    </div>
  );
}

/** Lưới thẻ tướng và nút chuyển trang ở đáy cột. */
function HeroCards({ n, cols }: { n: number; cols: string }) {
  return (
    <>
      <div className={cn("grid gap-2 xl:min-h-0 xl:shrink xl:overflow-hidden", cols)}>
        {range(n).map((i) => <Skeleton key={i} className="aspect-[3/4]" />)}
      </div>
      <Pager />
    </>
  );
}

function Pager() {
  return (
    <div className="mt-auto flex items-center justify-end gap-2 max-xl:hidden">
      <Skeleton className="h-10 w-24" />
      <Skeleton className="h-4 w-14" />
      <Skeleton className="h-10 w-20" />
    </div>
  );
}

/** Thang tầng của hai tháp: các tầng cao đều nhau, tầng đang ở đáy cao gấp đôi. */
function Floors({ n }: { n: number }) {
  return (
    <div className="flex flex-col gap-2 xl:min-h-0 xl:flex-1">
      {range(n).map((i) => <Skeleton key={i} className="h-10 xl:h-auto xl:min-h-0 xl:flex-1" />)}
      <Skeleton className="h-20 xl:h-auto xl:min-h-0 xl:flex-[2]" />
    </div>
  );
}

function Columns({ cols, children }: { cols: string; children: ReactNode }) {
  return <div className={cn("grid gap-4 xl:min-h-0 xl:flex-1 xl:grid-rows-[minmax(0,1fr)] xl:gap-3.5", cols)}>{children}</div>;
}

/** Cột mục hẹp bên trái, nội dung mục bên phải (Cửa Hàng, Nhiệm vụ). */
function SideMenu({ items, children }: { items: number; children: ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)] landscape-short:grid-cols-[5rem_minmax(0,1fr)]! xl:min-h-0 xl:flex-1 xl:grid-rows-[minmax(0,1fr)]">
      <OrnateFrame as="div" className="p-3.5 xl:h-full">
        <div className="flex gap-2 lg:flex-col">
          {range(items).map((i) => <Skeleton key={i} className="h-16 flex-1 lg:flex-none landscape-short:h-12" />)}
        </div>
      </OrnateFrame>
      <Pane title={false}>{children}</Pane>
    </div>
  );
}

const trial = (
  <Columns cols="xl:grid-cols-[minmax(340px,0.32fr)_minmax(0,1fr)_minmax(0,1.1fr)] tab-land:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)_minmax(0,1.05fr)]! landscape-short:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,1.05fr)]!">
    <Pane><Floors n={8} /></Pane>
    <Pane>
      <Skeleton className="h-48 tab-land:h-28 landscape-short:h-28" />
      <div className="grid grid-cols-2 gap-3 tab-land:grid-cols-1 landscape-short:grid-cols-1">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="h-28" />
      <div className="mt-auto grid grid-cols-2 gap-3">
        <Skeleton className="h-11" />
        <Skeleton className="h-11" />
      </div>
    </Pane>
    <Pane note>
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
      </div>
      <SearchRow />
      <div className="grid grid-cols-5 gap-2 tab-land:grid-cols-2 landscape-short:grid-cols-2">
        {range(5).map((i) => <Skeleton key={i} className="aspect-[3/4] tab-land:nth-[n+3]:hidden landscape-short:nth-[n+3]:hidden" />)}
      </div>
      <Skeleton className="mt-auto h-16" />
    </Pane>
  </Columns>
);

const destiny = (
  <Columns cols="xl:grid-cols-[minmax(320px,0.3fr)_minmax(0,1fr)_minmax(0,0.9fr)] tab-land:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,0.75fr)]! landscape-short:grid-cols-[minmax(0,1.05fr)_minmax(0,1.1fr)_minmax(0,0.8fr)]!">
    <Pane note><Floors n={9} /></Pane>
    <Pane note>
      <div className="grid grid-cols-3 gap-2 xl:min-h-0 xl:flex-1 xl:grid-cols-5 xl:grid-rows-2 tab-land:flex-none! tab-land:grid-cols-3! landscape-short:flex-none! landscape-short:grid-cols-3! landscape-short:grid-rows-1!">
        {range(9).map((i) => <Skeleton key={i} className="min-h-40 xl:min-h-0 xl:first:col-span-2 tab-land:col-span-1! tab-land:h-34 tab-land:nth-[n+7]:hidden landscape-short:col-span-1! landscape-short:h-22 landscape-short:nth-[n+4]:hidden" />)}
      </div>
      <Skeleton className="h-4 w-60" />
      <Skeleton className="h-12" />
    </Pane>
    <Pane>
      <SearchRow />
      <HeroCards n={5} cols="grid-cols-5 tab-land:grid-cols-2 landscape-short:grid-cols-2" />
    </Pane>
  </Columns>
);

const survival = (
  <Columns cols="lg:grid-cols-2 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,0.75fr)]">
    <Pane note>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-9 w-24" />
      </div>
      <Skeleton className="h-[5.5rem]" />
      <div className="grid grid-cols-2 gap-2 tab-land:grid-cols-1">{range(2).map((i) => <Skeleton key={i} className="h-[5.5rem]" />)}</div>
      <Skeleton className="mt-1 h-6 w-20" />
      <Skeleton className="h-3.5 w-64 max-w-[90%]" />
      <div className="grid grid-cols-2 gap-2 tab-land:grid-cols-1">{range(2).map((i) => <Skeleton key={i} className="h-[5.5rem]" />)}</div>
    </Pane>
    <Pane note>
      <div className="flex flex-wrap gap-1.5">{range(8).map((i) => <Skeleton key={i} className="h-9 w-9 first:w-16" />)}</div>
      <HeroCards n={5} cols="grid-cols-5 tab-land:grid-cols-3 landscape-short:grid-cols-2" />
    </Pane>
    <Pane note>
      <div className="grid grid-cols-2 gap-2">{range(4).map((i) => <Skeleton key={i} className="h-14" />)}</div>
      <Skeleton className="mt-auto h-12" />
    </Pane>
  </Columns>
);

const daily = (
  <Columns cols="lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,0.95fr)]">
    <Pane note className="lg:max-xl:col-span-2">
      <div className="my-auto flex flex-col gap-3 sm:max-xl:grid sm:max-xl:grid-cols-2 sm:max-xl:gap-10">
        {range(2).map((i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-24" />
            <div className="grid grid-cols-3 gap-2 sm:max-xl:grid-cols-1">{range(3).map((j) => <Skeleton key={j} className="h-14 xl:h-32" />)}</div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-12 w-36" />
        <Skeleton className="h-12 w-32" />
      </div>
    </Pane>
    <Pane note>
      <div className="grid grid-cols-7 gap-1.5">{range(35).map((i) => <Skeleton key={i} className="h-10" />)}</div>
      <div className="grid grid-cols-4 gap-2">{range(4).map((i) => <Skeleton key={i} className="h-12" />)}</div>
    </Pane>
    <Pane note><Rows n={5} className="h-16" /></Pane>
  </Columns>
);

const arena = (
  <Columns cols="xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <div className="flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-hidden">
      <Pane note className="xl:flex-1 tab-land:shrink-0 landscape-short:shrink-0">
        <div className="grid grid-cols-3 gap-2 xl:min-h-0 xl:flex-1">{range(3).map((i) => <Skeleton key={i} className="min-h-40 xl:min-h-0" />)}</div>
        <div className="flex gap-2">{range(3).map((i) => <Skeleton key={i} className="h-10 w-28" />)}</div>
      </Pane>
      <Pane note className="xl:shrink-0">
        <div className="flex gap-2">{range(3).map((i) => <Skeleton key={i} className="size-12 rounded-full" />)}</div>
        <div className="grid grid-cols-3 gap-2">{range(3).map((i) => <Skeleton key={i} className="h-14" />)}</div>
      </Pane>
    </div>
    <Pane note>
      <div className="grid gap-4 md:grid-cols-3 xl:min-h-0 xl:flex-1">
        {range(3).map((i) => (
          <div key={i} className="ui-frame-inset flex flex-col gap-2 p-3.5">
            <Skeleton className="h-5 w-28" />
            <Rows n={3} />
            <Skeleton className="mt-auto h-11" />
          </div>
        ))}
      </div>
    </Pane>
  </Columns>
);

const expedition = (
  <Columns cols="xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.25fr)]">
    <Pane>
      <div className="grid grid-cols-3 gap-3 xl:flex xl:flex-col">{range(6).map((i) => <Skeleton key={i} className="h-72 xl:h-16" />)}</div>
      <div className="mt-auto flex gap-2">{range(3).map((i) => <Skeleton key={i} className="h-11 w-20" />)}</div>
      <Skeleton className="h-3.5 w-56" />
    </Pane>
    <Pane>
      <div className="grid grid-cols-3 gap-2 xl:min-h-0 xl:flex-1">{range(6).map((i) => <Skeleton key={i} className="min-h-36 xl:min-h-0" />)}</div>
      <Skeleton className="h-12" />
    </Pane>
    <Pane note>
      <SearchRow />
      <HeroCards n={5} cols="grid-cols-5 tab-land:grid-cols-3 landscape-short:grid-cols-2" />
    </Pane>
  </Columns>
);

const trade = (
  <Columns cols="xl:grid-cols-[minmax(0,1fr)_minmax(25rem,32%)]">
    <Skeleton className="min-h-80 xl:min-h-0" />
    <Pane title={false} className="p-3.5 sm:p-3.5">
      <div className="grid grid-cols-3 gap-2">{range(3).map((i) => <Skeleton key={i} className="h-10" />)}</div>
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-10" />
      <div className="grid grid-cols-2 gap-2">{range(10).map((i) => <Skeleton key={i} className="h-20" />)}</div>
      <Pager />
    </Pane>
  </Columns>
);

const tamTuongKy = (
  <Columns cols="xl:grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)_minmax(0,0.65fr)] landscape-short:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,0.8fr)]!">
    <Pane>
      <Skeleton className="h-11" />
      <div className="flex gap-2">
        <Skeleton className="h-9 w-16" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="grid grid-cols-4 gap-2">{range(7).map((i) => <Skeleton key={i} className="aspect-square" />)}</div>
    </Pane>
    <Pane>
      <div className="grid grid-cols-2 gap-10">{range(2).map((i) => <Skeleton key={i} className="h-36" />)}</div>
      <Skeleton className="h-24" />
      <Rows n={3} className="h-12" />
    </Pane>
    <Pane>
      <div className="grid grid-cols-4 gap-2">{range(4).map((i) => <Skeleton key={i} className="h-14" />)}</div>
      <div className="mt-6 grid grid-cols-4 gap-2">{range(7).map((i) => <Skeleton key={i} className="h-28" />)}</div>
    </Pane>
  </Columns>
);

/** Bốn thẻ bậc của Trận Đồ. */
const formation = (
  <>
    <div className="flex items-center justify-between">
      <Skeleton className="h-4 w-96 max-w-[60%]" />
      <Skeleton className="h-10 w-28" />
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:min-h-0 xl:flex-1 xl:grid-cols-4">
      {range(4).map((i) => <Skeleton key={i} className="min-h-64 xl:min-h-0" />)}
    </div>
  </>
);

/** Bàn chơi giữa, cột điều khiển hẹp bên trái, cột đạo cụ bên phải (Khai Lộ). */
const khaiLo = (
  <Columns cols="xl:grid-cols-[minmax(0,0.23fr)_minmax(0,1fr)_minmax(0,0.25fr)]">
    <div className="flex flex-col gap-2 xl:min-h-0">
      <Rows n={2} className="h-20" />
      <div className="grid grid-cols-2 gap-2">{range(4).map((i) => <Skeleton key={i} className="h-16" />)}</div>
      <Skeleton className="min-h-24 flex-1" />
    </div>
    <Skeleton className="min-h-96 xl:min-h-0" />
    <div className="flex flex-col gap-3 xl:min-h-0">
      <Skeleton className="h-56" />
      <Skeleton className="h-48" />
      <Skeleton className="min-h-24 flex-1" />
    </div>
  </Columns>
);

const quests = (
  <SideMenu items={4}>
    <Skeleton className="h-20" />
    <Skeleton className="h-6 w-36" />
    <Skeleton className="h-3.5 w-48" />
    <div className="grid gap-2 xl:grid-cols-2">{range(4).map((i) => <Skeleton key={i} className="h-16" />)}</div>
  </SideMenu>
);

const shop = (
  <SideMenu items={3}>
    <Skeleton className="h-4 w-80 max-w-full" />
    <div className="flex flex-wrap justify-between gap-2">
      <div className="flex gap-2">{range(4).map((i) => <Skeleton key={i} className="h-10 w-28" />)}</div>
      <div className="flex gap-2">{range(2).map((i) => <Skeleton key={i} className="h-10 w-32" />)}</div>
    </div>
    <div className="grid gap-2 md:grid-cols-2 xl:min-h-0 xl:shrink xl:grid-cols-3 xl:overflow-hidden tab-land:grid-cols-2! landscape-short:grid-cols-2!">{range(21).map((i) => <Skeleton key={i} className="h-[3.75rem]" />)}</div>
    <Pager />
  </SideMenu>
);

const tiers = (
  <div className="grid gap-4 overflow-hidden lg:grid-cols-2 xl:min-h-0 xl:flex-1">
    {range(4).map((i) => (
      <Pane key={i} note className="xl:min-h-[34rem]">
        <Skeleton className="h-3" />
        <Rows n={6} className="h-16" />
      </Pane>
    ))}
  </div>
);

const combos = (
  <>
    <div className="flex items-center justify-between">
      <Skeleton className="h-4 w-[32rem] max-w-[60%]" />
      <div className="flex gap-2">{range(2).map((i) => <Skeleton key={i} inset className="h-9 w-24" />)}</div>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">{range(3).map((i) => <Skeleton key={i} inset className="h-[5.25rem]" />)}</div>
    <Columns cols="xl:grid-cols-2">
      <Pane>
        <div className="flex gap-2">
          <Skeleton className="h-11 flex-1" />
          <Skeleton className="h-11 w-36" />
          <Skeleton className="h-11 w-32" />
        </div>
        <HeroCards n={14} cols="grid-cols-5 xl:grid-cols-7 tab-land:grid-cols-3! landscape-short:grid-cols-3!" />
      </Pane>
      <Pane note>
        <Skeleton className="h-4 w-80 max-w-full" />
        <Skeleton className="h-4 w-[30rem] max-w-full" />
      </Pane>
    </Columns>
  </>
);

/** Ba cột Sử ký của Bình Loạn: tuyến chương, bản đồ, bảng chương; hai cột bên là giấy như màn thật. */
const campaign = (
  <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,320px)] xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(260px,0.22fr)_minmax(0,1fr)_minmax(300px,0.3fr)] xl:grid-rows-[minmax(0,1fr)]">
    <div className="atlas-frame atlas-frame-paper flex flex-col gap-2 overflow-hidden p-2 max-xl:hidden">
      <Skeleton className="mx-auto my-1 h-5 w-40" />
      <Rows n={6} className="h-[4.75rem]" />
    </div>
    <Skeleton className="min-h-80 xl:min-h-0" />
    <div className="atlas-frame atlas-frame-paper flex flex-col gap-2.5 overflow-hidden p-3">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-7 w-52" />
      <Skeleton className="h-4" />
      <Skeleton className="h-4 w-3/5" />
      <Skeleton className="mt-2 h-4 w-36" />
      <Rows n={4} />
      <Skeleton className="h-4" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  </div>
);

/** Điện thoại cầm dọc: dải đội hình (chân dung và nút đổi đội). */
function TeamStrip({ n = 3 }: { n?: number }) {
  return (
    <div className="ui-frame-inset flex items-center gap-2 p-2">
      {range(n).map((i) => <Skeleton key={i} className="size-9 rounded-full" />)}
      <Skeleton className="ml-auto h-10 w-20" />
    </div>
  );
}

/** Thanh đáy của màn bước: câu tóm tắt bên trái, nút chính bên phải. */
const phoneFooter = (
  <div className="flex items-center justify-between gap-3 py-1">
    <Skeleton inset className="h-4 w-36" />
    <Skeleton inset className="h-12 w-28" />
  </div>
);

const phoneTrial = (
  <>
    <Pane className="flex-1"><div className="flex min-h-0 flex-1 shrink! flex-col gap-2">{range(7).map((i) => <Skeleton key={i} className="min-h-0 flex-1" />)}<Skeleton className="h-36" /></div></Pane>
    <div className="grid grid-cols-2 gap-2 py-1">{range(2).map((i) => <Skeleton key={i} inset className="h-12" />)}</div>
  </>
);

const phoneDestiny = (
  <>
    <TeamStrip n={5} />
    <Pane title={false} className="flex-1"><Skeleton className="h-4 w-28" /><div className="flex min-h-0 flex-1 shrink! flex-col gap-2">{range(7).map((i) => <Skeleton key={i} className="min-h-0 flex-1" />)}<Skeleton className="h-20" /></div></Pane>
    {phoneFooter}
  </>
);

const phoneSurvival = (
  <>
    <TeamStrip />
    <Pane note><div className="grid grid-cols-2 gap-2">{range(4).map((i) => <Skeleton key={i} className="h-14" />)}</div></Pane>
    <Skeleton inset className="h-12" />
  </>
);

const phoneDaily = (
  <>
    <div className="flex justify-center gap-2 overflow-hidden">{range(3).map((i) => <Skeleton key={i} inset className="h-11 w-28 shrink-0" />)}</div>
    <Pane note className="flex-1">
      {range(2).map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-20" />
          <Rows n={3} />
        </div>
      ))}
      <div className="mt-auto flex gap-2">{range(2).map((i) => <Skeleton key={i} className="h-12 w-32" />)}</div>
    </Pane>
  </>
);

const phoneArena = (
  <>
    <TeamStrip />
    <Skeleton inset className="h-12" />
    <Pane><Rows n={3} className="h-20" /></Pane>
  </>
);

const phoneExpedition = (
  <>
    <Pane>
      <div className="flex gap-3 overflow-hidden">{range(2).map((i) => <Skeleton key={i} className="h-48 w-[78%] shrink-0" />)}</div>
      <Skeleton className="h-5 w-12" />
      <div className="flex flex-wrap gap-2">{range(3).map((i) => <Skeleton key={i} className="h-11 w-28" />)}</div>
      <Skeleton className="h-4 w-56" />
    </Pane>
    <TeamStrip />
    <Skeleton inset className="h-12" />
  </>
);

const phoneTrade = (
  <Pane title={false} className="flex-1">
    <div className="flex gap-2">{range(4).map((i) => <Skeleton key={i} className="h-11 flex-1 first:w-11 first:flex-none" />)}</div>
    <Skeleton className="h-6 w-28" />
    <div className="flex gap-2">
      <Skeleton className="h-11 w-14" />
      <Skeleton className="h-11 w-14" />
      <Skeleton className="ml-auto h-11 w-24" />
    </div>
    <div className="grid grid-cols-2 gap-2 overflow-hidden shrink!">{range(14).map((i) => <Skeleton key={i} className="h-16" />)}</div>
  </Pane>
);

const phoneTamTuongKy = (
  <Pane className="flex-1">
    <div className="grid grid-cols-2 gap-10">{range(2).map((i) => <Skeleton key={i} className="h-28" />)}</div>
    <Skeleton className="mt-32 h-12" />
    <div className="grid grid-cols-2 gap-2">{range(2).map((i) => <Skeleton key={i} className="h-11" />)}</div>
  </Pane>
);

const phoneFormation = (
  <>
    <Skeleton className="h-4" />
    <Skeleton inset className="h-10 w-28" />
    <div className="flex flex-col gap-3 overflow-hidden">{range(3).map((i) => <Skeleton key={i} className="h-52 shrink-0" />)}</div>
  </>
);

/** Quầy, mục ở điện thoại: khung ô icon rồi khung danh sách của mục đang mở. */
function PhoneMenu({ items, children }: { items: number; children: ReactNode }) {
  return (
    <>
      <Pane title={false} className="min-h-0 shrink-0"><div className="flex gap-2">{range(items).map((i) => <Skeleton key={i} className="h-16 flex-1" />)}</div></Pane>
      <Pane title={false} className="flex-1">{children}</Pane>
    </>
  );
}

const phoneQuests = (
  <PhoneMenu items={4}>
    <Skeleton className="h-36" />
    <Skeleton className="h-6 w-36" />
    <Skeleton className="h-3.5 w-40" />
    <Rows n={5} className="h-[4.25rem]" />
  </PhoneMenu>
);

const phoneShop = (
  <PhoneMenu items={3}>
    <Skeleton className="h-4 w-64" />
    <div className="flex gap-2 overflow-hidden">{range(3).map((i) => <Skeleton key={i} className="h-11 w-28 shrink-0" />)}</div>
    <div className="flex gap-2">{range(2).map((i) => <Skeleton key={i} className="h-11 w-32" />)}</div>
    <Rows n={8} className="h-[3.75rem]" />
  </PhoneMenu>
);

const phoneCombos = (
  <>
    <Skeleton className="h-9" />
    <div className="flex gap-2">{range(2).map((i) => <Skeleton key={i} inset className="h-11 w-24" />)}</div>
    <div className="flex flex-col gap-3">{range(3).map((i) => <Skeleton key={i} inset className="h-[5.25rem]" />)}</div>
    <Pane note><Rows n={2} className="h-10" /></Pane>
  </>
);

const phoneCampaign = (
  <>
    <div className="atlas-frame atlas-frame-paper p-2"><Skeleton className="h-16" /></div>
    <Skeleton className="h-96" />
    <div className="atlas-frame atlas-frame-paper flex flex-1 flex-col gap-2.5 p-3">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-7 w-52" />
      <Rows n={3} className="h-4" />
    </div>
  </>
);

/** Sảnh cờ ở điện thoại: danh sách sứ quân, thanh đáy có nút Chuẩn bị. */
const phoneRivals = (
  <>
    <Pane className="flex-1"><Rows n={10} className="h-11" /></Pane>
    {phoneFooter}
  </>
);

/** Sảnh Sử Lộ ở điện thoại: bốn thẻ tranh hai cột. */
const phoneMazes = (
  <>
    <Pane><div className="grid grid-cols-2 gap-2">{range(4).map((i) => <Skeleton key={i} className="h-40" />)}</div></Pane>
    {phoneFooter}
  </>
);

/** Màn vào thẳng bàn chơi (Khai Lộ, Do Thám): bàn chiếm gần hết màn, hàng nút dưới bàn. */
const phoneBoard = (
  <>
    <Skeleton className="min-h-80 flex-1" />
    <div className="grid grid-cols-4 gap-2">{range(4).map((i) => <Skeleton key={i} inset className="h-12" />)}</div>
  </>
);

interface Look {
  readonly chips?: number;
  readonly tabs?: number;
  readonly body?: ReactNode;
  /** Điện thoại cầm dọc. */
  readonly phone?: ReactNode;
  readonly phoneChips?: number;
  /** Banner cao hơn hai dòng chữ ở máy tính bảng cầm dọc. */
  readonly bannerClassName?: string;
}

/** Màn có khung chế độ (ModeScreen card). Màn không có mục riêng thì phần chơi là hai cột đều. */
const LOOKS: Partial<Record<Scene, Look>> = {
  TRIAL: { chips: 1, tabs: 2, body: trial, phone: phoneTrial, phoneChips: 0 },
  DESTINY: { chips: 1, tabs: 3, body: destiny, phone: phoneDestiny },
  SURVIVAL: { chips: 3, tabs: 3, body: survival, phone: phoneSurvival, phoneChips: 2, bannerClassName: "min-h-32" },
  DAILY: { chips: 2, tabs: 3, body: daily, phone: phoneDaily },
  ARENA: { chips: 4, tabs: 4, body: arena, phone: phoneArena, bannerClassName: "min-h-44" },
  EXPEDITION: { chips: 0, tabs: 2, body: expedition, phone: phoneExpedition, bannerClassName: "min-h-32" },
  TRADE: { chips: 4, tabs: 3, body: trade, phone: phoneTrade, bannerClassName: "min-h-39" },
  TAM_TUONG_KY: { chips: 1, tabs: 4, body: tamTuongKy, phone: phoneTamTuongKy },
  FORMATION: { chips: 0, tabs: 4, body: formation, phone: phoneFormation },
  KHAI_LO: { chips: 2, tabs: 2, body: khaiLo, phone: phoneBoard },
  DO_THAM: { chips: 3, tabs: 2, phone: phoneBoard },
  SU_LO: { chips: 3, tabs: 2, phone: phoneMazes },
  TAM_QUAN_KY: { chips: 2, tabs: 5, phone: phoneRivals },
  VAY_THANH_KY: { chips: 2, tabs: 5, phone: phoneRivals },
  DIEN_TRANG_KY: { chips: 1, tabs: 4, phone: phoneRivals },
  QUESTS: { chips: 1, tabs: 0, body: quests, phone: phoneQuests },
  SHOP: { chips: 3, tabs: 0, body: shop, phone: phoneShop },
  TIERS: { chips: 2, tabs: 0, body: tiers },
  COMBOS: { chips: 2, tabs: 0, body: combos, phone: phoneCombos, bannerClassName: "min-h-32" },
  LEADERBOARD: { chips: 2, tabs: 0 },
};

/** Màn không có thẻ Hướng dẫn. */
const NO_GUIDE: ReadonlySet<Scene> = new Set<Scene>(["QUESTS", "SHOP", "TIERS", "COMBOS", "LEADERBOARD"]);

/** Phần trong khung màn khi đang tải. `chrome={false}` khi màn đã tự vẽ dòng tên và hàng thẻ (Tầm Tướng Ký). */
export function SceneSkeleton({ scene, label = "Đang tải…", chrome }: { scene: Scene; label?: string; chrome?: boolean }) {
  const { body, ...look } = LOOKS[scene] ?? {};
  const info = NO_GUIDE.has(scene);
  return (
    <ModeSkeleton label={label} title={SCENE_TITLE[scene]} chrome={chrome} guideTab={!info} guide={!info && guideFirst(scene as GuideScene)} {...look}>
      {body}
    </ModeSkeleton>
  );
}

/** Bình Loạn đang mở: khung Sử ký gỗ có góc hoa văn riêng, không dùng khung chế độ chung. */
export function CampaignSkeleton() {
  return (
    <div className="flex flex-col gap-4 xl:h-[var(--mode-fit-h)]">
      <div className="campaign-atlas xl:flex xl:min-h-0 xl:flex-1 xl:flex-col">
        <div className="atlas-frame atlas-frame-wood atlas-shell flex flex-col gap-3 p-2 sm:p-3 xl:min-h-0 xl:flex-1">
          <AtlasCorners />
          <ModeSkeleton label="Đang mở Bình Loạn…" title="Sử ký Đại Việt" chips={3} tabs={5} ruled guide={guideFirst("CAMPAIGN")} phone={phoneCampaign}>{campaign}</ModeSkeleton>
        </div>
      </div>
    </div>
  );
}

/**
 * Doanh Trại đang tải (Shan 15/12/2026): cùng khung với Barracks. Hàng ba thẻ bên trái và ba nút bên phải; dưới là cột
 * danh sách tướng (ô tìm, lọc, lưới thẻ) và cột chi tiết (tên, tranh bên trái, ba thẻ và chỉ số bên phải), từ 1280px chia
 * 30:70.
 */
export function BarracksSkeleton() {
  return (
    <OrnateFrame level="raised" className="flex flex-col gap-3 p-4 sm:p-6 xl:h-[var(--mode-fit-h)] xl:min-h-0">
      <div role="status" className="contents">
        <span className="sr-only">Đang mở Doanh Trại…</span>
        <div className="flex flex-wrap items-center gap-2">
          {/* Điện thoại (Shan 19/12/2026): ba ô icon vuông, nút Hợp Kích ở mép phải, như hàng thẻ thật. */}
          <div className="flex min-w-0 flex-[1_1_22rem] gap-1.5 sm:max-w-[34rem]">
            {range(3).map((i) => <Skeleton key={i} inset className="h-11 flex-1 max-sm:w-16 max-sm:flex-none landscape-short:max-w-11" />)}
            <Skeleton inset className="ml-auto h-11 w-24 sm:hidden" />
          </div>
          <div className="ml-auto flex gap-2 max-sm:hidden">
            <Skeleton inset className="h-11 w-24" />
            <Skeleton inset className="h-11 w-32" />
            <Skeleton inset className="h-11 w-14 rounded-full max-lg:hidden" />
          </div>
        </div>
        <div className="ui-tab-body grid gap-3 lg:h-[max(32rem,calc(100dvh-14rem))] lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)] xl:h-auto xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,30fr)_minmax(0,70fr)]">
          <div className="barracks-panel flex flex-col gap-2 *:shrink-0 overflow-hidden rounded-lg p-3 xl:min-h-0">
            <Skeleton className="h-11 max-sm:hidden" />
            <div className="flex gap-2">
              <Skeleton className="h-11 max-sm:flex-1 sm:w-24" />
              <Skeleton className="size-11 sm:h-11 sm:w-auto sm:flex-1" />
              <Skeleton className="size-11 sm:hidden" />
            </div>
            <Skeleton className="h-4 w-28" />
            <div className="grid grid-cols-5 gap-2 max-sm:grid-cols-3 max-sm:gap-1.5 lg:max-xl:grid-cols-3 xl:min-h-0 xl:shrink xl:grid-cols-4 xl:overflow-hidden tab-land:grid-cols-2! landscape-short:grid-cols-2!">
              {range(6).map((i) => <Skeleton key={i} className="aspect-[3/4] xl:aspect-[5/7]" />)}
            </div>
            <Pager />
          </div>
          <div className="barracks-panel flex flex-col gap-3 overflow-hidden rounded-lg p-4 max-lg:hidden xl:min-h-0">
            <div className="flex items-center gap-3 border-b border-frame-line-soft pb-3">
              <Skeleton className="h-9 w-48" />
              <Skeleton className="h-9 w-16 rounded-full" />
              <Skeleton className="h-9 w-24" />
              <Skeleton className="h-9 w-32" />
              <Skeleton className="ml-auto h-9 w-52 rounded-full" />
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              <Skeleton className="min-h-56 flex-1" />
              <div className="flex flex-col gap-3 *:shrink-0 overflow-hidden max-xl:hidden">
                <div className="grid grid-cols-3 gap-1.5">{range(3).map((i) => <Skeleton key={i} className="h-11" />)}</div>
                <Skeleton className="h-4" />
                <Skeleton className="h-14" />
                <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-2">
                  <Skeleton className="h-60" />
                  <div className="flex flex-col gap-2">{range(3).map((i) => <Skeleton key={i} className="flex-1" />)}</div>
                </div>
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-44" />
                <Skeleton className="h-36 shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </OrnateFrame>
  );
}

/** Cả màn khi mã của màn chưa về: khung ngoài giống màn thật rồi mới tới phần đang tải. */
export function ScenePending({ scene }: { scene: Scene }) {
  if (scene === "CAMPAIGN")
    return <ModeScreen label={SCENE_TITLE.CAMPAIGN} className="ui-mode-fit ui-page-scroll"><CampaignSkeleton /></ModeScreen>;
  if (scene === "PROFILE")
    return (
      <main className="barracks ui-mode-screen ui-mode-fit ui-mode-fit-scroll">
        <div className={`mx-auto w-full ${MODE_CONTENT_WIDTH}`}><BarracksSkeleton /></div>
      </main>
    );
  return <ModeScreen card fit="scroll" label={SCENE_TITLE[scene]}><SceneSkeleton scene={scene} /></ModeScreen>;
}
