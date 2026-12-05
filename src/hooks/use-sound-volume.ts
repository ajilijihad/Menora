"use client";

import { useEffect, useState } from "react";

import {
  DEFAULT_SOUND_VOLUME,
  getSoundVolumePercent,
  setSoundVolumePercent,
  SOUND_VOLUME_EVENT,
} from "@/lib/sound/preferences";

const VOLUME_STORAGE_KEY = "menor.sound.volume";

export function useSoundVolume(fallback = DEFAULT_SOUND_VOLUME) {
  const [volume, setVolume] = useState(fallback);

  useEffect(() => {
    setVolume(getSoundVolumePercent(fallback));

    function syncFromStorage(event: StorageEvent) {
      if (event.key && event.key !== VOLUME_STORAGE_KEY) return;
      setVolume(getSoundVolumePercent(fallback));
    }

    function syncFromEvent(event: Event) {
      const detail = (event as CustomEvent<{ volume: number }>).detail;
      if (!detail || typeof detail.volume !== "number") return;
      setVolume(detail.volume);
    }

    window.addEventListener("storage", syncFromStorage);
    window.addEventListener(SOUND_VOLUME_EVENT, syncFromEvent);
    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener(SOUND_VOLUME_EVENT, syncFromEvent);
    };
  }, [fallback]);

  function setPreference(next: number) {
    const clamped = Math.min(100, Math.max(0, Math.round(next)));
    setVolume(clamped);
    setSoundVolumePercent(clamped);
  }

  return [volume, setPreference] as const;
}
