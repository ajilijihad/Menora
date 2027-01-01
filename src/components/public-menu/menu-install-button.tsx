"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferredPrompt: InstallPromptEvent | null = null;

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as InstallPromptEvent;
  });
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function MenuInstallButton({ copy }: { copy: OrdersCopy }) {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    if (isStandalone()) {
      setInstalled(true);
      return;
    }

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/menu-sw.js", { scope: "/" }).catch(() => undefined);
    }

    if (deferredPrompt) {
      setPromptEvent(deferredPrompt);
    }

    function onPrompt(event: Event) {
      event.preventDefault();
      deferredPrompt = event as InstallPromptEvent;
      setPromptEvent(deferredPrompt);
    }

    function onInstalled() {
      setInstalled(true);
      setPromptEvent(null);
      setHint(copy.gateInstallDone);
    }

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [copy.gateInstallDone]);

  if (installed) {
    return null;
  }

  async function install() {
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      deferredPrompt = null;
      setPromptEvent(null);
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      return;
    }

    setHint(isIos() ? copy.gateInstallIos : copy.gateInstallManual);
  }

  return (
    <div className="mt-auto flex flex-col items-center px-4 pb-8 pt-4">
      {hint ? (
        <p role="status" className="mb-3 max-w-xs text-center text-sm text-[var(--menu-text)]/70">
          {hint}
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className="flex flex-col items-center justify-center gap-1 text-[var(--menu-text)]"
      >
        <Download className="size-6" aria-hidden="true" />
        <span className="text-sm font-semibold">{copy.gateInstall}</span>
      </button>
    </div>
  );
}
