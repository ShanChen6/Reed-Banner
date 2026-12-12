"use client";

// Nhạc nền trang giới thiệu: cùng vòng xoay với /game, nên bấm "Chơi ngay" vào game nhạc chạy tiếp không ngắt.
// Trình duyệt chỉ cho phát sau cú bấm đầu tiên trên trang. Nút nhỏ góc dưới bên trái để tắt/bật, lưu chung cài đặt với /game.

import { useSiteMusic } from "../game/audio/AudioProvider";

export default function SiteMusic() {
  const { muted, toggleMuted } = useSiteMusic();
  return (
    <button
      type="button"
      onClick={toggleMuted}
      aria-pressed={!muted}
      aria-label={muted ? "Bật nhạc" : "Tắt nhạc"}
      title={muted ? "Bật nhạc" : "Tắt nhạc"}
      className="fixed bottom-20 left-3 z-40 grid size-10 place-items-center rounded-full border border-frame-gold/50 bg-wood-lo/90 text-frame-gold shadow-lg backdrop-blur transition-colors hover:bg-wood md:bottom-4 md:left-4"
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        {muted ? <path d="M17 9l4 6M21 9l-4 6" /> : <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />}
      </svg>
    </button>
  );
}
