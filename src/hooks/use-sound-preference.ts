"use client";

import { useEffect, useState } from "react";

import {
  getSoundEnabled,
  setSoundEnabled,
  SOUND_PREFERENCE_EVENT,
  type SoundPreferenceKey,
} from "@/lib/sound/preferences";

export function useSoundPreference(key: SoundPreferenceKey, fallback = true) {
  const [enabled, setEnabled] = useState(fallback);

  useEffect(() => {
    setEnabled(getSoundEnabled(key, fallback));

    function syncFromStorage(event: StorageEvent) {
      if (event.key && event.key !== `menor.sound.${key}`) return;
      setEnabled(getSoundEnabled(key, fallback));
    }

    function syncFromEvent(event: Event) {
      const detail = (event as CustomEvent<{ key: SoundPreferenceKey; enabled: boolean }>).detail;
      if (!detail || detail.key !== key) return;
      setEnabled(detail.enabled);
    }

    window.addEventListener("storage", syncFromStorage);
    window.addEventListener(SOUND_PREFERENCE_EVENT, syncFromEvent);
    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener(SOUND_PREFERENCE_EVENT, syncFromEvent);
    };
  }, [fallback, key]);

  function setPreference(next: boolean) {
    setEnabled(next);
    setSoundEnabled(key, next);
  }

  return [enabled, setPreference] as const;
}
