export type SoundPreferenceKey = "notifications" | "pos";

const STORAGE_PREFIX = "menor.sound.";
const VOLUME_STORAGE_KEY = "menor.sound.volume";
export const SOUND_PREFERENCE_EVENT = "menor:sound-preference";
export const SOUND_VOLUME_EVENT = "menor:sound-volume";

/** Default volume percent (0–100). */
export const DEFAULT_SOUND_VOLUME = 80;

export function soundStorageKey(key: SoundPreferenceKey): string {
  return `${STORAGE_PREFIX}${key}`;
}

export function getSoundEnabled(key: SoundPreferenceKey, fallback = true): boolean {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(soundStorageKey(key));
    if (raw === null) return fallback;
    return raw !== "0" && raw !== "false" && raw !== "off";
  } catch {
    return fallback;
  }
}

export function setSoundEnabled(key: SoundPreferenceKey, enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(soundStorageKey(key), enabled ? "1" : "0");
    window.dispatchEvent(
      new CustomEvent(SOUND_PREFERENCE_EVENT, {
        detail: { key, enabled },
      }),
    );
  } catch {
    // Ignore quota / private mode failures.
  }
}

function clampVolumePercent(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SOUND_VOLUME;
  return Math.min(100, Math.max(0, Math.round(value)));
}

/** Sound volume as 0–100. */
export function getSoundVolumePercent(fallback = DEFAULT_SOUND_VOLUME): number {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return fallback;
    return clampVolumePercent(Number(raw));
  } catch {
    return fallback;
  }
}

/** Multiplier for Web Audio gain (0–1). */
export function getSoundVolumeScale(fallback = DEFAULT_SOUND_VOLUME): number {
  return getSoundVolumePercent(fallback) / 100;
}

export function setSoundVolumePercent(percent: number): void {
  if (typeof window === "undefined") return;
  const next = clampVolumePercent(percent);
  try {
    window.localStorage.setItem(VOLUME_STORAGE_KEY, String(next));
    window.dispatchEvent(
      new CustomEvent(SOUND_VOLUME_EVENT, {
        detail: { volume: next },
      }),
    );
  } catch {
    // Ignore quota / private mode failures.
  }
}
