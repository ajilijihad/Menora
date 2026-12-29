"use client";

import {
  getSoundEnabled,
  getSoundVolumeScale,
  type SoundPreferenceKey,
} from "@/lib/sound/preferences";

let sharedContext: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedContext || sharedContext.state === "closed") {
    sharedContext = new AudioCtx();
  }
  return sharedContext;
}

async function ensureRunning(context: AudioContext): Promise<boolean> {
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      return false;
    }
  }
  return context.state === "running";
}

function tone(
  context: AudioContext,
  {
    frequency,
    startAt,
    duration,
    volume = 0.08,
    type = "sine",
  }: {
    frequency: number;
    startAt: number;
    duration: number;
    volume?: number;
    type?: OscillatorType;
  },
) {
  const peak = Math.max(0.0001, volume);
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(peak, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.02);
}

async function playIfEnabled(
  key: SoundPreferenceKey,
  build: (context: AudioContext, now: number, volumeScale: number) => void,
  options?: { ignoreEnabled?: boolean },
): Promise<void> {
  const volumeScale = getSoundVolumeScale();
  if (volumeScale <= 0) return;
  if (!options?.ignoreEnabled && !getSoundEnabled(key)) return;
  const context = getContext();
  if (!context) return;
  if (!(await ensureRunning(context))) return;
  build(context, context.currentTime, volumeScale);
}

/** Soft two-note chime for dashboard notifications. */
export function playNotificationSound(options?: { ignoreEnabled?: boolean }): void {
  void playIfEnabled(
    "notifications",
    (context, now, volumeScale) => {
      tone(context, {
        frequency: 880,
        startAt: now,
        duration: 0.12,
        volume: 0.07 * volumeScale,
      });
      tone(context, {
        frequency: 1174.7,
        startAt: now + 0.11,
        duration: 0.16,
        volume: 0.06 * volumeScale,
      });
    },
    options,
  );
}

const PAGE_TURN_SRC = "/sounds/menu-page-turn.mp3";
let pageTurnAudio: HTMLAudioElement | null = null;

function getPageTurnAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!pageTurnAudio) {
    pageTurnAudio = new Audio(PAGE_TURN_SRC);
    pageTurnAudio.preload = "auto";
  }
  return pageTurnAudio;
}

/** Warm the menu page-turn clip so the first flip can play immediately. */
export function preloadPageTurnSound(): void {
  getPageTurnAudio();
}

/** Paper rustle from the supplied menu page-turn clip. */
export function playPageTurnSound(): void {
  const volumeScale = getSoundVolumeScale();
  if (volumeScale <= 0) return;
  const audio = getPageTurnAudio();
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
  audio.volume = volumeScale;
  void audio.play().catch(() => {
    // Autoplay can be blocked until the first user gesture.
  });
}

/** Short blip when a product is added to the POS cart. */
export function playPosAddSound(): void {
  void playIfEnabled("pos", (context, now, volumeScale) => {
    tone(context, {
      frequency: 740,
      startAt: now,
      duration: 0.07,
      volume: 0.05 * volumeScale,
      type: "triangle",
    });
  });
}
