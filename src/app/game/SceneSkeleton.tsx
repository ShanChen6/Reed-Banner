// Khung chờ của từng màn, vẽ theo đúng bố cục màn thật ở từng cỡ màn: máy tính, máy tính bảng, điện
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
import { ListSkeleton } from "./ListSkeleton";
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

/** Hàng lọc tướng (HeroFilterRow): ô tìm tên và `picks` ô thả xuống; hàng hẹp thì ô thả xuống chỉ còn icon. */
function FilterRow({ picks = 2 }: { picks?: number }) {
  return (
    <div className="@container">
      <div className="flex gap-2 @max-xs:gap-1.5">
        <Skeleton className="h-11 flex-1" />
        {range(picks).map((i) => <Skeleton key={i} className="h-11 w-14 shrink-0 @max-xs:w-11 @min-[34rem]:w-38" />)}
      </div>
    </div>
  );
}

/** Ô tướng của đội hình (HeroSlot). */
function Slots({ n, className = "min-h-0" }: { n: number; className?: string }) {
  return <>{range(n).map((i) => <Skeleton key={i} className={className} />)}</>;
}

function Pager() {
  return (
    <div className="mt-auto flex items-center justify-end gap-2 max-xl:hidden">
      <Skeleton className="h-10 w-24 tab-land:h-11 tab-land:w-11" />
      <Skeleton className="h-4 w-14" />
      <Skeleton className="h-10 w-20 tab-land:h-11 tab-land:w-11" />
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

/** Thanh dưới cùng của sảnh: câu tóm tắt và nút vào ván. */
const startBar = (
  <div className="ui-frame flex items-center justify-between gap-3 p-3">
    <Skeleton className="h-4 w-80 max-w-[60%]" />
    <Skeleton className="h-12 w-32" />
  </div>
);

const trial = (
  <Columns cols="xl:grid-cols-[minmax(340px,0.32fr)_minmax(0,1fr)_minmax(0,1.1fr)] tab-land:grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)_minmax(0,0.95fr)]! landscape-short:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,1.05fr)]!">
    <Pane><Floors n={8} /></Pane>
    <Pane>
      <Skeleton className="h-48 tab-land:h-28 landscape-short:h-28" />
      <div className="grid grid-cols-2 gap-3 landscape-short:grid-cols-1">
        <Skeleton className="h-28 tab-land:h-34" />
        <Skeleton className="h-28 tab-land:h-34" />
      </div>
      <Skeleton className="h-28" />
      <div className="mt-auto grid grid-cols-2 gap-3">
        <Skeleton className="h-11" />
        <Skeleton className="h-11" />
      </div>
    </Pane>
    <Pane>
      <div className="ui-lineup--trio xl:min-h-0 xl:flex-1 xl:shrink!"><Slots n={3} className="min-h-0 first:col-span-2" /></div>
      <Skeleton className="h-3.5 w-48 max-w-full" />
      <Skeleton className="h-3.5 w-40 max-w-full" />
    </Pane>
  </Columns>
);

const destiny = (
  <Columns cols="xl:grid-cols-[minmax(0,0.4fr)_minmax(0,1fr)] landscape-short:grid-cols-[minmax(0,0.55fr)_minmax(0,1fr)]!">
    <Pane note><Floors n={9} /></Pane>
    <Pane>
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-4 w-56 max-w-[40%]" />
        <div className="flex gap-2">
          <Skeleton className="h-11 w-48" />
          <Skeleton className="h-11 w-24" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 xl:min-h-0 xl:flex-1 xl:grid-cols-5 xl:grid-rows-2 xl:shrink!">
        {range(9).map((i) => <Skeleton key={i} className="min-h-40 xl:min-h-0 xl:first:col-span-2" />)}
      </div>
      <Skeleton className="h-4 w-60" />
      <Skeleton className="h-11" />
    </Pane>
  </Columns>
);

const survival = (
  <Columns cols="xl:grid-cols-[minmax(0,1fr)_minmax(16rem,0.42fr)]">
    <Pane title={false}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-3.5 w-56" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-36" />
          <Skeleton className="h-11 w-24" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:min-h-0 xl:flex-1 xl:shrink! xl:grid-rows-[minmax(0,1fr)] tab-land:grid-cols-1! tab-land:grid-rows-[repeat(2,minmax(0,1fr))]!">
        {[3, 2].map((n) => (
          <div key={n} className="flex min-h-0 flex-col gap-2">
            <Skeleton className="h-5 w-20" />
            <div className={cn("grid min-h-28 flex-1 gap-2 tab-land:grid-cols-3!", n === 3 ? "grid-cols-3" : "grid-cols-2")}><Slots n={n} /></div>
          </div>
        ))}
      </div>
      <Skeleton className="h-3.5 w-80 max-w-[90%]" />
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
            <div className="grid grid-cols-3 gap-2 sm:max-xl:grid-cols-1">{range(3).map((j) => <Skeleton key={j} className="h-14 xl:h-32 tab-land:h-25" />)}</div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-12 w-36" />
        <Skeleton className="h-12 w-32" />
      </div>
    </Pane>
    <Pane note>
      <Skeleton className="h-11 w-30" />
      <Skeleton className="h-4" />
      <div className="grid grid-cols-7 gap-1.5">{range(35).map((i) => <Skeleton key={i} className="h-10 tab-land:h-9" />)}</div>
      <div className="grid grid-cols-4 gap-2">{range(4).map((i) => <Skeleton key={i} className="h-12" />)}</div>
    </Pane>
    <Pane note><Rows n={5} className="h-16" /></Pane>
  </Columns>
);

const arena = (
  <Columns cols="xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
    <div className="flex min-w-0 flex-col gap-4 xl:min-h-0 xl:overflow-hidden">
      <Pane note className="xl:flex-1">
        <div className="grid grid-cols-3 gap-2 xl:min-h-0 xl:flex-1 xl:shrink!">{range(3).map((i) => <Skeleton key={i} className="min-h-40 xl:min-h-0" />)}</div>
        <div className="flex gap-2">{range(2).map((i) => <Skeleton key={i} className="h-11 w-32" />)}</div>
      </Pane>
      <Pane note className="xl:shrink-0">
        <Skeleton className="h-4 w-28" />
        <div className="flex gap-2">{range(3).map((i) => <Skeleton key={i} className="size-12 rounded-full" />)}<Skeleton className="ml-auto size-11" /></div>
      </Pane>
    </div>
    <Pane note>
      <Skeleton className="h-11 w-28 xl:max-2xl:block 2xl:hidden" />
      <div className="grid gap-3 md:grid-cols-3 xl:min-h-0 xl:flex-1">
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
  <Columns cols="lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] landscape-short:gap-2">
    <Pane>
      <div className="grid grid-cols-2 gap-2 xl:min-h-0 xl:flex-1 xl:shrink! xl:auto-rows-fr">{range(6).map((i) => <Skeleton key={i} className="h-40 xl:h-auto xl:min-h-0" />)}</div>
      <div className="flex gap-2">{range(3).map((i) => <Skeleton key={i} className="h-11 w-24" />)}</div>
      <Skeleton className="h-3.5 w-56 max-w-full" />
    </Pane>
    <Pane title={false}>
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-6 w-32" />
        <div className="flex gap-2">
          <Skeleton className="h-11 w-32" />
          <Skeleton className="h-11 w-24" />
        </div>
      </div>
      {range(2).map((k) => (
        <div key={k} className="flex flex-col gap-2 xl:min-h-0 xl:flex-1 xl:shrink!">
          <Skeleton className="h-4 w-28" />
          <div className="grid min-h-28 grid-cols-3 gap-2 xl:min-h-0 xl:flex-1"><Slots n={3} /></div>
        </div>
      ))}
      <Skeleton className="h-12" />
      <Skeleton className="mx-auto h-3.5 w-52" />
    </Pane>
  </Columns>
);

const trade = (
  <Columns cols="xl:grid-cols-[minmax(0,1fr)_minmax(25rem,32%)]">
    <Skeleton className="min-h-80 xl:min-h-0" />
    <Pane title={false} className="p-3.5 sm:p-3.5">
      <div className="grid grid-cols-3 gap-2">{range(3).map((i) => <Skeleton key={i} className="h-10" />)}</div>
      <Skeleton className="h-6 w-40" />
      <div className="flex gap-2">
        <Skeleton className="h-11 w-14" />
        <Skeleton className="h-11 w-14" />
        <Skeleton className="ml-auto h-11 w-28" />
      </div>
      <div className="grid grid-cols-2 gap-2 xl:min-h-0 xl:shrink! xl:overflow-hidden">{range(10).map((i) => <Skeleton key={i} className="h-20 tab-land:h-16 tab-land:nth-[n+9]:hidden" />)}</div>
      <Pager />
    </Pane>
  </Columns>
);

const tamTuongKy = (
  <Columns cols="lg:grid-cols-[minmax(16rem,26fr)_minmax(20rem,44fr)_minmax(16rem,30fr)] tab-land:grid-cols-[minmax(0,26fr)_minmax(0,39fr)_minmax(0,26fr)]! landscape-short:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,0.8fr)]!">
    <Pane>
      <div className="grid grid-cols-2 gap-1.5">{range(2).map((i) => <Skeleton key={i} className="h-11" />)}</div>
      <div className="grid grid-cols-4 gap-2 tab-land:grid-cols-3">{range(7).map((i) => <Skeleton key={i} className="h-20" />)}</div>
    </Pane>
    <Pane>
      <div className="grid grid-cols-2 gap-12">{range(2).map((i) => <Skeleton key={i} className="h-32" />)}</div>
      <Skeleton className="h-24" />
      <Rows n={2} className="h-12" />
      <div className="grid grid-cols-2 gap-2">{range(2).map((i) => <Skeleton key={i} className="h-11" />)}</div>
    </Pane>
    <Pane>
      <Skeleton className="h-11" />
      <div className="grid grid-cols-4 gap-2 xl:min-h-0 xl:shrink! xl:overflow-hidden tab-land:grid-cols-3">{range(12).map((i) => <Skeleton key={i} className="h-28 tab-land:h-20" />)}</div>
      <Pager />
    </Pane>
  </Columns>
);

/** Sảnh cờ (Tam Quân Kỳ, Vây Thành Kỳ, Điền Trang Ký): sứ quân bên trái, lựa chọn bên phải, thanh vào trận dưới cùng. */
const rivals = (
  <>
    <Columns cols="xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Pane className="p-3.5 sm:p-3.5">
        <div className="grid grid-cols-6 gap-2">
          {range(12).map((i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 py-1">
              <Skeleton className="size-11 rounded-full" />
              <Skeleton className="h-7 w-4/5" />
            </div>
          ))}
        </div>
        <Rows n={2} className="h-11" />
      </Pane>
      <Pane title={false} className="p-3.5 sm:p-3.5">
        {range(4).map((i) => (
          <div key={i} className="flex items-center justify-between gap-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-11 w-1/2" />
          </div>
        ))}
      </Pane>
    </Columns>
    {startBar}
  </>
);

/** Sảnh Sử Lộ: bốn mê cung bên trái, độ khó và hai tướng đi cùng bên phải, thanh Lên đường dưới cùng. */
const maze = (
  <>
    <Columns cols="xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Pane><div className="grid grid-cols-2 gap-3 xl:min-h-0 xl:flex-1 xl:shrink! xl:grid-rows-2">{range(4).map((i) => <Skeleton key={i} className="min-h-48 xl:min-h-0" />)}</div></Pane>
      <div className="flex flex-col gap-4 xl:min-h-0">
        <Pane className="min-h-0 shrink-0"><div className="grid grid-cols-3 gap-2">{range(3).map((i) => <Skeleton key={i} className="h-28 fit-short:h-24" />)}</div></Pane>
        <Pane className="xl:flex-1"><div className="grid grid-cols-6 gap-2 tab-land:gap-1">{range(12).map((i) => <Skeleton key={i} className="mx-auto size-12 rounded-full tab-land:size-11" />)}</div></Pane>
      </div>
    </Columns>
    {startBar}
  </>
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
    <FilterRow />
    <ListSkeleton name="shop" n={21} className="sm:grid-cols-2 lg:grid-cols-3 xl:min-h-0 xl:shrink xl:overflow-hidden tab-land:grid-cols-2 landscape-short:grid-cols-2" itemClassName="h-[3.75rem]" />
    <Pager />
  </SideMenu>
);

/** Thẻ Thứ hạng của Công Trạng: hạng mùa này ở từng chế độ, rồi các mùa trước. */
const honors = (
  <div className="flex flex-col gap-4 overflow-hidden xl:min-h-0 xl:flex-1">
    <Pane note className="xl:shrink-0">
      <div className="grid gap-2 sm:grid-cols-2">{range(8).map((i) => <Skeleton key={i} className="h-15" />)}</div>
    </Pane>
    <Pane note><Skeleton className="h-12" /></Pane>
  </div>
);

const phoneHonors = (
  <>
    <Pane><Rows n={8} className="h-10" /></Pane>
    <Pane note><Skeleton className="h-12" /></Pane>
  </>
);

const combos = (
  <Columns cols="xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
    <Pane note>
      <div className="flex gap-2">{range(2).map((i) => <Skeleton key={i} className="h-11 w-24" />)}</div>
      <div className="grid grid-cols-3 gap-2"><Slots n={3} className="h-80" /></div>
    </Pane>
    <Pane note>
      <Skeleton className="h-4 w-80 max-w-full" />
      <Skeleton className="h-4 w-[30rem] max-w-full" />
    </Pane>
  </Columns>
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
    <div className="flex flex-col gap-3 overflow-hidden">{range(4).map((i) => <Skeleton key={i} className="h-24 shrink-0" />)}</div>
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
    <FilterRow />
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

/** Tam Quân Kỳ ở điện thoại: thẻ đối thủ, bàn cờ, thẻ người chơi, hàng nút. */
const phoneChess = (
  <Pane title={false}>
    <Skeleton className="h-15" />
    <Skeleton className="aspect-[15/16]" />
    <Skeleton className="h-15" />
    <div className="flex gap-2">{range(3).map((i) => <Skeleton key={i} className="size-11" />)}</div>
  </Pane>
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
  SURVIVAL: { chips: 2, tabs: 3, body: survival, phone: phoneSurvival, phoneChips: 2, bannerClassName: "min-h-32" },
  DAILY: { chips: 2, tabs: 3, body: daily, phone: phoneDaily },
  ARENA: { chips: 4, tabs: 4, body: arena, phone: phoneArena, bannerClassName: "min-h-44" },
  EXPEDITION: { chips: 0, tabs: 2, body: expedition, phone: phoneExpedition, bannerClassName: "min-h-32" },
  TRADE: { chips: 4, tabs: 3, body: trade, phone: phoneTrade, phoneChips: 0, bannerClassName: "min-h-39" },
  TAM_TUONG_KY: { chips: 1, tabs: 4, body: tamTuongKy, phone: phoneTamTuongKy, phoneChips: 0 },
  FORMATION: { chips: 0, tabs: 4, body: formation, phone: phoneFormation },
  KHAI_LO: { chips: 2, tabs: 2, body: khaiLo, phone: phoneBoard },
  DO_THAM: { chips: 3, tabs: 2, phone: phoneBoard },
  SU_LO: { chips: 3, tabs: 2, body: maze, phone: phoneMazes },
  TAM_QUAN_KY: { chips: 0, tabs: 5, body: rivals, phone: phoneChess, phoneChips: 0 },
  VAY_THANH_KY: { chips: 0, tabs: 5, body: rivals, phone: phoneRivals, phoneChips: 0 },
  DIEN_TRANG_KY: { chips: 0, tabs: 4, body: rivals, phone: phoneRivals, phoneChips: 0 },
  QUESTS: { chips: 1, tabs: 0, body: quests, phone: phoneQuests },
  SHOP: { chips: 3, tabs: 0, body: shop, phone: phoneShop },
  COMBOS: { chips: 2, tabs: 0, body: combos, phone: phoneCombos },
  LEADERBOARD: { chips: 2, tabs: 2, body: honors, phone: phoneHonors },
};

/** Màn không có thẻ Hướng dẫn. */
const NO_GUIDE: ReadonlySet<Scene> = new Set<Scene>(["QUESTS", "SHOP", "COMBOS", "LEADERBOARD"]);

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
 * 30:70. Máy tính bảng ngang không có cột danh sách: đổi tướng bằng hai mũi tên và hộp chọn.
 */
export function BarracksSkeleton() {
  return (
    <OrnateFrame level="raised" className="flex flex-col gap-3 p-4 sm:p-6 xl:h-[var(--mode-fit-h)] xl:min-h-0">
      <div role="status" className="contents">
        <span className="sr-only">Đang mở Doanh Trại…</span>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 flex-[1_1_22rem] gap-1.5 sm:max-w-[34rem]">
            {range(3).map((i) => <Skeleton key={i} inset className="h-11 flex-1 landscape-short:max-w-11" />)}
          </div>
          <div className="ml-auto flex gap-2 max-sm:hidden">
            <Skeleton inset className="h-11 w-24" />
            <Skeleton inset className="h-11 w-32" />
            <Skeleton inset className="h-11 w-14 rounded-full max-lg:hidden" />
          </div>
        </div>
        <div className="ui-tab-body grid gap-3 lg:h-[max(32rem,calc(100dvh-14rem))] lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)] xl:h-auto xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,30fr)_minmax(0,70fr)] hero-dialog:grid-cols-1!">
          <div className="barracks-panel flex flex-col gap-2 hero-dialog:hidden *:shrink-0 overflow-hidden rounded-lg p-3 xl:min-h-0">
            <FilterRow picks={3} />
            <Skeleton className="h-4 w-28" />
            <ListSkeleton name="barracks" n={9} className="grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] max-sm:grid-cols-3 max-sm:gap-1.5 xl:min-h-0 xl:shrink xl:overflow-hidden" itemClassName="aspect-[5/7]" />
            <Pager />
          </div>
          <div className="barracks-panel flex flex-col gap-3 overflow-hidden rounded-lg p-4 max-lg:hidden xl:min-h-0">
            <div className="flex items-center gap-3 border-b border-frame-line-soft pb-3">
              <Skeleton className="hidden h-11 w-24 hero-dialog:block" />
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
