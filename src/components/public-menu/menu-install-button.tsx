"use client";

import { Share, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
  });
}

export function MenuInstallButton({ copy }: { copy: OrdersCopy }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    if (standalone) {
      setInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent;
    setIos(/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/menu-sw.js", { scope: "/" }).catch(() => {
        /* ignore registration failures on local/private contexts */
      });
    }

    if (deferredPrompt) {
      setDeferred(deferredPrompt);
    }

    function onBeforeInstall(event: Event) {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      deferredPrompt = promptEvent;
      setDeferred(promptEvent);
    }

    function onInstalled() {
      setInstalled(true);
      setDeferred(null);
      deferredPrompt = null;
      setHint(null);
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  async function onClick() {
    setHint(null);
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
        setDeferred(null);
        deferredPrompt = null;
      }
      return;
    }
    setHint(ios ? copy.gateInstallIos : copy.gateInstallManual);
  }

  return (
    <div className="mt-auto flex flex-col items-center px-4 pb-8 pt-4">
      <button
        type="button"
        onClick={() => void onClick()}
        className="flex flex-col items-center justify-center gap-1 text-[var(--menu-text)]"
      >
        {ios ? (
          <Share aria-hidden="true" className="size-6" strokeWidth={1.75} />
        ) : (
          <Smartphone aria-hidden="true" className="size-6" strokeWidth={1.75} />
        )}
        <span className="text-sm font-semibold">{copy.gateInstall}</span>
      </button>
      {hint ? (
        <p role="status" className="mt-3 max-w-xs text-center text-sm text-[var(--menu-text)]/70">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
