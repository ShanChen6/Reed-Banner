"use client";

// Điểm danh theo lịch tháng, đặt ở Nhật Lệnh (Shan chốt 13/12/2026): thẻ lịch cả tháng, ngày nào điểm danh thì ô ngày đó
// có dấu tích. Mỗi ngày nhận vàng như nhau; đủ 7, 14, 21, 28 ngày trong tháng thì nhận thêm quà mốc. Bỏ ngày không mất gì.

import { Button, CheckIcon } from "@/components/ui";
import { OrnateFrame, SectionTitle } from "@/components/game-ui";
import { useAudio } from "../audio/AudioProvider";
import {
  CHECKIN_DAY_GOLD,
  CHECKIN_MILESTONES,
  TTK_TICKETS_CHECKIN_MILESTONE,
  checkInDays,
  vnDay,
  type Profile,
  type ProfileAction,
} from "@/core";

/** Thứ trong tuần, bắt đầu từ thứ Hai như lịch Việt Nam. */
const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

export default function CheckInPanel({ profile, now, busy, act }: {
  profile: Profile;
  /** Giờ lúc mở trang, chỉ để hiển thị; server dùng giờ của server khi điểm danh. */
  now: number;
  busy: boolean;
  act: (action: ProfileAction) => Promise<string | null>;
}) {
  const { play: playSound } = useAudio();
  // Điểm danh thành công (server không báo lỗi) thì đóng dấu: `daily.checkin`.
  const checkIn = async () => {
    if ((await act({ type: "checkIn" })) === null) playSound("daily.checkin");
  };
  // Phiếu Tầm Tướng Ký ở mỗi mốc chỉ cộng cho người đã vào chế độ đó.
  const ttk = profile.tamTuongKy;
  const todayKey = vnDay(now);
  const [year, month, today] = todayKey.split("-").map(Number) as [number, number, number];
  const checked = new Set(checkInDays(profile.quests, now));
  const checkedToday = profile.quests.checkIn.last === todayKey;
  const count = checked.size;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  // Ô trống trước ngày 1 để ngày rơi đúng cột thứ (getUTCDay: 0 là Chủ nhật).
  const lead = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;

  return (
    <OrnateFrame className="flex min-w-0 flex-col gap-3 xl:min-h-0 fit-short:overflow-y-auto" aria-label="Điểm danh">
      <SectionTitle
        description={`Tháng ${month}/${year}: đã điểm danh ${count} ngày, mỗi ngày ${CHECKIN_DAY_GOLD} vàng.`}
        action={
          checkedToday ? (
            <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-jade">
              <CheckIcon aria-hidden className="size-4" />
              Đã điểm danh
            </span>
          ) : (
            <Button disabled={busy} onClick={() => void checkIn()}>
              Điểm danh
            </Button>
          )
        }
      >
        Điểm danh
      </SectionTitle>
      <div className="ui-checkin flex flex-col xl:min-h-0 fit-short:shrink-0">
        <div aria-hidden className="grid grid-cols-7 gap-1 text-center text-caption text-on-wood-soft">
          {WEEKDAYS.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <ol aria-label={`Lịch điểm danh tháng ${month}/${year}`} className="ui-checkin__days mt-1 grid grid-cols-7 gap-1 text-center">
          {Array.from({ length: lead }, (_, i) => (
            <li key={`lead-${i}`} aria-hidden />
          ))}
          {Array.from({ length }, (_, i) => {
            const d = i + 1;
            const got = checked.has(d);
            const isToday = d === today;
            const state = got ? "got" : isToday ? "today" : d < today ? "missed" : "later";
            return (
              <li
                key={d}
                data-state={state}
                aria-current={isToday ? "date" : undefined}
                aria-label={`Ngày ${d}${got ? ", đã điểm danh" : isToday ? ", hôm nay" : ""}`}
                className="ui-checkin__day"
              >
                <span className="tabular-nums">{d}</span>
                {got && <CheckIcon aria-hidden className="ui-checkin__tick" />}
              </li>
            );
          })}
        </ol>
      </div>
      {/* Quà mốc trong tháng: đạt thì sáng ngọc, ô kế tiếp ghi còn bao nhiêu ngày. */}
      <ol className="grid grid-cols-4 gap-1.5 text-center">
        {CHECKIN_MILESTONES.map((m) => {
          const done = count >= m.days;
          return (
            <li
              key={m.days}
              className={`flex flex-col items-center rounded-control border px-1 py-1 ${done ? "border-jade/60 bg-jade/15" : "border-frame-line-soft bg-wood-inset"}`}
            >
              <span className={`text-caption ${done ? "text-jade" : "text-on-wood-soft"}`}>{m.days} ngày</span>
              <span className="text-sm font-bold text-title-on-wood">+{m.gold}</span>
              {ttk && <span className="text-caption text-frame-gold">+{TTK_TICKETS_CHECKIN_MILESTONE} phiếu</span>}
            </li>
          );
        })}
      </ol>
    </OrnateFrame>
  );
}
