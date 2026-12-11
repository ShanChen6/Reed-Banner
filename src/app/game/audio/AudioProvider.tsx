"use client";

// Nhà cung cấp âm thanh cho toàn màn chơi: dựng engine một lần, mở khóa ở cử chỉ đầu tiên của người dùng, giữ cài đặt (tắt tiếng, âm lượng)
// và tạm dừng khi tab ẩn. Ngoài nhà cung cấp, `useAudio()` trả bản im lặng nên component dùng được ở mọi nơi (test, trang khác).

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AmbienceId, Bus, CueId, MusicId } from "./cues";
import { AudioEngine, browserEnv, type PlayOptions } from "./engine";
import { MUSIC_ROTATION } from "./sceneMusic";
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type AudioSettings } from "./settings";

export interface AudioApi {
  readonly muted: boolean;
  readonly volume: Readonly<Record<Bus, number>>;
  setMuted(muted: boolean): void;
  setVolume(bus: Bus, value: number): void;
  play(id: CueId, opts?: PlayOptions): void;
  preload(ids: readonly CueId[]): void;
  playMusic(id: MusicId, fadeMs?: number): void;
  stopMusic(fadeMs?: number): void;
  /** Vòng xoay nhạc nền chung (`MUSIC_ROTATION`); đang chạy thì giữ nguyên bài. */
  playRotation(fadeMs?: number): void;
  setLayer(value: number): void;
  playAmbience(id: AmbienceId, fadeMs?: number): void;
  stopAmbience(fadeMs?: number): void;
}

const SILENT: AudioApi = {
  muted: false,
  volume: DEFAULT_SETTINGS.volume,
  setMuted: () => undefined,
  setVolume: () => undefined,
  play: () => undefined,
  preload: () => undefined,
  playMusic: () => undefined,
  stopMusic: () => undefined,
  playRotation: () => undefined,
  setLayer: () => undefined,
  playAmbience: () => undefined,
  stopAmbience: () => undefined,
};

const AudioContextApi = createContext<AudioApi>(SILENT);

// Engine dùng chung cả phiên, dựng lười ở lần dùng đầu (effect của màn con chạy trước effect của nhà cung cấp, nên không thể dựng trong effect của nhà cung cấp).
// Engine sống theo module nên đi từ trang giới thiệu sang /game (điều hướng phía client) nhạc vẫn chạy tiếp.
let shared: AudioEngine | null = null;
function getEngine(): AudioEngine | null {
  if (typeof window === "undefined") return null;
  shared ??= new AudioEngine(browserEnv(), loadSettings());
  return shared;
}

/**
 * Gắn engine vào trang: mở khóa ở cử chỉ người dùng (thử lại mỗi cử chỉ cho tới khi AudioContext chạy), tạm dừng khi tab ẩn.
 * Trang đã có cử chỉ trước đó (bấm link từ trang khác) thì mở khóa luôn, không bắt bấm thêm lần nữa.
 */
export function attachAudio(engine: AudioEngine): () => void {
  const unlock = () => void engine.unlock();
  const opts = { passive: true } as const;
  const gestures = ["pointerdown", "pointerup", "click", "touchend", "keydown"] as const;
  for (const g of gestures) window.addEventListener(g, unlock, opts);
  const onVisibility = () => engine.setHidden(document.hidden);
  document.addEventListener("visibilitychange", onVisibility);
  if ((navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive) unlock();
  return () => {
    for (const g of gestures) window.removeEventListener(g, unlock);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

/** Trang ngoài /game (trang giới thiệu): phát vòng xoay nhạc chung, không cần nhà cung cấp. Trả trạng thái tắt tiếng và hàm đổi. */
export function useSiteMusic(): { muted: boolean; toggleMuted(): void } {
  const [muted, setMutedState] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc localStorage chỉ làm được sau khi mount
    setMutedState(loadSettings().muted);
    const engine = getEngine();
    if (!engine) return;
    void engine.playRotation(MUSIC_ROTATION);
    return attachAudio(engine);
  }, []);
  const toggleMuted = useCallback(() => {
    const next = { ...loadSettings(), muted: !loadSettings().muted };
    saveSettings(next);
    setMutedState(next.muted);
    const engine = getEngine();
    engine?.setMuted(next.muted);
    void engine?.unlock();
  }, []);
  return { muted, toggleMuted };
}

export const useAudio = (): AudioApi => useContext(AudioContextApi);

/**
 * Nhạc riêng khi đang chơi một ván (các chế độ cờ, Hành Thương Ký): `active` bật thì phát `id`, tắt hoặc rời màn thì trả về vòng xoay chung
 * (phát tiếp đúng chỗ cũ). Chưa từng bật thì không đụng tới nhạc, nên dùng nhiều chỗ trong cùng màn không giành nhau.
 */
export function useMatchMusic(id: MusicId, active: boolean): void {
  const { playMusic, playRotation } = useAudio();
  useEffect(() => {
    if (!active) return;
    playMusic(id);
    return () => playRotation();
  }, [active, id, playMusic, playRotation]);
}

export default function AudioProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AudioSettings>(DEFAULT_SETTINGS);

  // Cài đặt chỉ đọc được sau khi mount (HTML server và client phải khớp nhau); cử chỉ đầu tiên mở khóa engine, tab ẩn thì tạm dừng.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc localStorage chỉ làm được sau khi mount
    setSettings(loadSettings());
    const engine = getEngine();
    if (!engine) return;
    return attachAudio(engine);
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    setSettings((prev) => {
      const next = { ...prev, muted };
      saveSettings(next);
      return next;
    });
    getEngine()?.setMuted(muted);
  }, []);

  const setVolume = useCallback((bus: Bus, value: number) => {
    setSettings((prev) => {
      const next = { ...prev, volume: { ...prev.volume, [bus]: value } };
      saveSettings(next);
      return next;
    });
    getEngine()?.setVolume(bus, value);
  }, []);

  // Các hàm phát giữ nguyên danh tính suốt đời nhà cung cấp (đổi âm lượng không làm các effect của màn chơi chạy lại và tắt nhạc).
  const actions = useMemo(
    () => ({
      play: (id: CueId, opts?: PlayOptions) => void getEngine()?.play(id, opts),
      preload: (ids: readonly CueId[]) => void getEngine()?.preload(ids),
      playMusic: (id: MusicId, fadeMs?: number) => void getEngine()?.playMusic(id, fadeMs),
      stopMusic: (fadeMs?: number) => getEngine()?.stopMusic(fadeMs),
      playRotation: (fadeMs?: number) => void getEngine()?.playRotation(MUSIC_ROTATION, fadeMs),
      setLayer: (v: number) => getEngine()?.setLayer(v),
      playAmbience: (id: AmbienceId, fadeMs?: number) => void getEngine()?.playAmbience(id, fadeMs),
      stopAmbience: (fadeMs?: number) => getEngine()?.stopAmbience(fadeMs),
    }),
    [],
  );
  const api = useMemo<AudioApi>(
    () => ({ muted: settings.muted, volume: settings.volume, setMuted, setVolume, ...actions }),
    [settings, setMuted, setVolume, actions],
  );

  return <AudioContextApi.Provider value={api}>{children}</AudioContextApi.Provider>;
}
