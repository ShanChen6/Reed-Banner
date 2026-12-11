"use client";

// Áp nhạc nền và âm thanh nền theo phân cảnh hiện tại. Đặt trong AudioProvider; không vẽ gì ra màn hình.

import { useEffect } from "react";
import type { Scene } from "../scene";
import { useAudio } from "./AudioProvider";
import { ROTATION, soundOfScene } from "./sceneMusic";

export default function SceneAudio({ scene }: { scene: Scene }) {
  const { playRotation, playAmbience, stopAmbience } = useAudio();
  useEffect(() => {
    const s = soundOfScene(scene);
    // Phân cảnh tự lo nhạc (Trận Đồ, trận đánh) đã gọi playMusic ở effect của màn con, chạy trước effect này.
    // Vòng xoay chung: đang phát thì giữ nguyên bài, không ngắt khi đổi màn.
    if (s.music === ROTATION) playRotation();
    if (s.ambience) playAmbience(s.ambience);
    else stopAmbience(800);
  }, [scene, playRotation, playAmbience, stopAmbience]);
  return null;
}
