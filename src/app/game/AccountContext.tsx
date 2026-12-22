"use client";
// Tài khoản đang chơi cho các màn bên trong khung game: ảnh đại diện và danh hiệu của người chơi ở thẻ "Bạn" trong các trò
// cờ, phòng chờ (Shan 23/12/2026: dùng ảnh đại diện của nhân vật thay cho tranh Đinh Bộ Lĩnh mặc định).

import { createContext, useContext } from "react";
import { MAIN_ID } from "@/core";
import { cn } from "@/lib/cn";
import { Portrait } from "./art/portraits";

export const AccountContext = createContext<{ readonly name: string; readonly avatarUrl: string | null } | null>(null);

/** Ảnh đại diện của người chơi; chưa có ảnh thì hiện chân dung Đinh Bộ Lĩnh. */
export function PlayerAvatar({ className = "size-10" }: { className?: string }) {
  const account = useContext(AccountContext);
  if (!account?.avatarUrl) return <Portrait id={MAIN_ID} element="hoa" profession="tuongSi" className={className} />;
  return (
    // Ảnh nhỏ, có thể ở máy chủ khác (Google, GitHub) nên không qua next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={account.avatarUrl} alt="" referrerPolicy="no-referrer" className={cn("rounded-full border-2 border-frame-gold object-cover", className)} />
  );
}

/** Ảnh cho người chơi khác (không có ảnh đại diện gửi kèm): chữ cái đầu của danh hiệu. */
export function NameAvatar({ name, className = "size-10" }: { name: string; className?: string }) {
  return (
    <span aria-hidden className={cn("grid place-items-center rounded-full border-2 border-frame-gold bg-[var(--lacquer)] font-serif text-xl font-bold text-on-wood", className)}>
      {[...name.trim()][0]?.toUpperCase() ?? "?"}
    </span>
  );
}
