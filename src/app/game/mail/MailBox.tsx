"use client";

// Hòm thư ở header (Shan chốt 22/12/2026, mẫu "Thư hệ thống"): thưởng bỏ quên server đã tự nhận thay được gửi thành thư.
// Vàng, phiếu đã cộng sẵn; thư chỉ để báo, đọc xong thì xóa. Có thư mới (tự nhận sau lần xem trước) thì tự mở lá thư
// mới nhất. Nút hòm thư chỉ hiện khi còn thư. Danh sách thư đến từ sự kiện PROFILE_MAIL_EVENT mỗi lần tải hồ sơ.

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AutoReward } from "@/core";
import { FrameDialog } from "@/components/game-ui";
import { Button, ChevronLeftIcon, MailIcon, ScrollTextIcon } from "@/components/ui";
import { PROFILE_MAIL_EVENT, sendProfileAction } from "../battle/online";
import { ItemIcon } from "../art/items";
import { CoinGlyph } from "../header/HeaderGold";
import { ParchmentScroll, ScrollSeal } from "../scroll/ParchmentScroll";
import { lettersOf, periodLabel, type Letter } from "./letters";

/** Mốc `at` của thư mới nhất người chơi đã thấy, lưu ở trình duyệt để không tự mở lại thư đã xem. */
const SEEN_KEY = "colau:mail-seen";

function readSeen(): number {
  try {
    return Number(window.localStorage.getItem(SEEN_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeSeen(at: number) {
  try {
    window.localStorage.setItem(SEEN_KEY, String(at));
  } catch {
    // Chế độ riêng tư chặn localStorage: lần sau thư cũ tự mở lại, không hỏng gì.
  }
}

export default function MailBox() {
  const [rewards, setRewards] = useState<readonly AutoReward[]>([]);
  const [open, setOpen] = useState(false);
  const [reading, setReading] = useState<string | null>(null);
  const [seen, setSeen] = useState(0);
  const [busy, setBusy] = useState(false);
  const letters = useMemo(() => lettersOf(rewards), [rewards]);
  const letter = letters.find((l) => l.id === reading) ?? null;

  useEffect(() => {
    const onMail = (e: Event) => setRewards((e as CustomEvent<readonly AutoReward[]>).detail);
    window.addEventListener(PROFILE_MAIL_EVENT, onMail);
    return () => window.removeEventListener(PROFILE_MAIL_EVENT, onMail);
  }, []);

  // Thư mới hơn lần xem trước: mở ngay lá mới nhất, như thư hệ thống báo thưởng mùa giải.
  useEffect(() => {
    const newest = letters[0];
    if (!newest) return;
    const last = readSeen();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đồng bộ mốc đã xem từ localStorage khi có thư
    setSeen(last);
    if (newest.at > last) {
      setReading(newest.id);
      setOpen(true);
      writeSeen(newest.at);
    }
  }, [letters]);

  const close = useCallback(() => {
    setOpen(false);
    setReading(null);
    if (letters[0]) {
      writeSeen(letters[0].at);
      setSeen(letters[0].at);
    }
  }, [letters]);

  const remove = async (ids: readonly string[]) => {
    setBusy(true);
    await sendProfileAction({ type: "deleteMail", ids });
    setBusy(false);
    setReading(null);
  };

  if (letters.length === 0) return null;
  const unread = letters.filter((l) => l.at > seen).length;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Hòm thư"
        aria-label={`Hòm thư, ${letters.length} thư`}
        className="game-header-btn game-header-chip relative grid size-10 shrink-0 place-items-center rounded-lg pointer-coarse:size-11"
      >
        <MailIcon className="size-5 text-[var(--frame-gold)]" />
        <span aria-hidden className={`absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full px-1 text-caption leading-5 font-bold tabular-nums ${unread > 0 ? "bg-[var(--lacquer)] text-white" : "bg-wood-inset text-on-wood-soft"}`}>
          {letters.length}
        </span>
      </button>
      <FrameDialog open={open} title={letter ? letter.title : "Hòm thư"} onClose={close} reading narrow={!!letter}>
        {letter ? (
          <LetterView letter={letter} busy={busy} onBack={() => setReading(null)} onDelete={() => void remove(letter.ids)} />
        ) : (
          <MailList letters={letters} seen={seen} busy={busy} onRead={setReading} onDeleteAll={() => void remove(letters.flatMap((l) => l.ids))} />
        )}
      </FrameDialog>
    </>
  );
}

function MailList({ letters, seen, busy, onRead, onDeleteAll }: {
  letters: readonly Letter[];
  seen: number;
  busy: boolean;
  onRead: (id: string) => void;
  onDeleteAll: () => void;
}) {
  return (
    <>
      <p className="text-sm text-on-wood-soft">
        Thưởng tướng quân quên nhận được doanh trại nhận thay và gửi về đây. Vàng, phiếu đã cộng sẵn; đọc xong có thể xóa thư.
      </p>
      <ul className="flex flex-col gap-2">
        {letters.map((l) => (
          <li key={l.id}>
            <button type="button" onClick={() => onRead(l.id)} className="ui-frame-inset flex w-full items-center gap-3 px-3 py-2 text-left text-on-wood hover:border-[var(--frame-bronze-hi)]">
              <MailIcon className={`size-5 shrink-0 ${l.at > seen ? "text-[var(--lacquer)]" : "text-on-wood-soft"}`} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-serif font-semibold">{l.title}</span>
                <span className="text-caption text-on-wood-soft">Gửi ngày {periodLabel(new Date(l.at + 7 * 3600_000).toISOString().slice(0, 10))}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1 font-semibold tabular-nums text-frame-gold">
                <CoinGlyph className="size-5 shrink-0" />
                {l.gold}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Button variant="secondary" disabled={busy} className="min-h-11 self-end px-6" onClick={onDeleteAll}>
        Xóa hết thư
      </Button>
    </>
  );
}

function LetterView({ letter, busy, onBack, onDelete }: { letter: Letter; busy: boolean; onBack: () => void; onDelete: () => void }) {
  return (
    <>
      <ParchmentScroll label={letter.title} bodyClassName="ui-on-paper flex flex-col gap-3 px-5 py-4">
        <p className="font-serif">Tướng quân thân mến,</p>
        <p className="text-sm leading-relaxed">{letter.body}</p>
        {letter.lines.length > 0 && (
          <ul className="list-disc pl-5 text-sm">
            {letter.lines.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
        <ul aria-label="Thưởng đã nhận" className="flex flex-wrap gap-2">
          <Reward icon={<CoinGlyph className="size-7 shrink-0" />} amount={letter.gold} label="vàng" />
          {letter.stones > 0 && <Reward icon={<ItemIcon id="stone" className="size-7" />} amount={letter.stones} label="Đá Cường Hóa" />}
          {letter.tickets > 0 && <Reward icon={<ScrollTextIcon className="size-6" />} amount={letter.tickets} label="phiếu Tầm Tướng Ký" />}
          {letter.bundles > 0 && <Reward icon={<ItemIcon id="ttkBundle" className="size-7" />} amount={letter.bundles} label="gói nguyên tố" />}
        </ul>
        <div className="flex items-center justify-end gap-2 font-serif text-sm italic">
          Thư hệ thống
          <span className="relative block size-12 shrink-0">
            <ScrollSeal className="inset-0" />
          </span>
        </div>
      </ParchmentScroll>
      <div className="flex shrink-0 items-center justify-between gap-2">
        <Button variant="ghost" className="min-h-11 gap-1 px-3" onClick={onBack}>
          <ChevronLeftIcon className="size-4" />
          Hòm thư
        </Button>
        <Button disabled={busy} className="min-h-11 px-8" onClick={onDelete}>
          Xóa thư
        </Button>
      </div>
    </>
  );
}

function Reward({ icon, amount, label }: { icon: React.ReactNode; amount: number; label: string }) {
  return (
    <li className="flex items-center gap-1.5 rounded-lg border border-[var(--frame-bronze)]/50 bg-white/30 px-2 py-1 text-sm font-semibold tabular-nums">
      {icon}
      {amount} <span className="font-normal">{label}</span>
    </li>
  );
}
