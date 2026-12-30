"use client";

import { MessageCircle, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import type { PosCopy } from "@/lib/i18n/pos-copy";
import type { Locale } from "@/lib/i18n/locales";
import {
  deliveryLocationMessage,
  isWhatsAppPhone,
  whatsappSendUrl,
} from "@/lib/orders/whatsapp-location";

type Props = {
  open: boolean;
  locale: Locale;
  copy: PosCopy;
  restaurantWhatsApp: string | null;
  orderCode: string;
  address: string | null;
  mapsQuery: string | null;
  onClose: () => void;
};

export function PosWhatsAppLocationDialog({
  open,
  locale,
  copy,
  restaurantWhatsApp,
  orderCode,
  address,
  mapsQuery,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [driverPhone, setDriverPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const senderReady = isWhatsAppPhone(restaurantWhatsApp);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function close() {
    setDriverPhone("");
    setError(null);
    onClose();
  }

  function send() {
    if (!senderReady || !address || !mapsQuery) return;
    const message = deliveryLocationMessage({ orderCode, address, mapsQuery, locale });
    const href = whatsappSendUrl(driverPhone, message);
    if (!href) {
      setError(copy.whatsappDriverInvalid);
      return;
    }
    window.open(href, "_blank", "noopener,noreferrer");
    close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={close}
      className="z-[90] m-auto w-[min(calc(100%-2rem),24rem)] overflow-hidden rounded-[1.75rem] border border-[#128C7E]/15 bg-[linear-gradient(165deg,#e7f8f3_0%,#ffffff_46%,#f3fbf8_100%)] p-0 text-center text-foreground shadow-[0_22px_60px_rgba(18,140,126,0.18)] open:flex open:flex-col backdrop:bg-black/45 dark:border-[#128C7E]/25 dark:bg-[linear-gradient(165deg,#12352f_0%,#111827_48%,#0d2420_100%)]"
    >
      <div className="relative px-6 pb-2 pt-6">
        <button
          type="button"
          aria-label={copy.whatsappClose}
          onClick={close}
          className="absolute end-4 top-4 grid size-9 place-items-center rounded-full border border-line/80 bg-white/70 text-muted dark:bg-white/5"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#128C7E] text-white shadow-[0_10px_24px_rgba(18,140,126,0.28)]">
          <MessageCircle className="size-6" aria-hidden="true" />
        </span>
        <h2 id={titleId} className="mt-3 text-lg font-bold">
          {copy.whatsappSendLocation}
        </h2>
        <p className="mt-1 text-sm text-muted">#{orderCode}</p>
      </div>

      <div className="space-y-4 px-6 pb-6 pt-3">
        {senderReady && address && mapsQuery ? (
          <>
            <p className="text-sm text-muted">
              {copy.whatsappSender}
              <span className="mt-1 block font-semibold text-foreground" dir="ltr">
                {restaurantWhatsApp}
              </span>
            </p>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">{copy.whatsappDriverPhone}</span>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                value={driverPhone}
                onChange={(event) => {
                  setDriverPhone(event.target.value);
                  setError(null);
                }}
                placeholder={copy.whatsappDriverPlaceholder}
                className="h-11 rounded-2xl border border-line bg-white/80 px-3 text-center text-sm outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:bg-white/5"
              />
            </label>
            {error ? (
              <p role="alert" className="text-sm font-medium text-red-600">
                {error}
              </p>
            ) : null}
            <button
              type="button"
              onClick={send}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#128C7E] text-sm font-bold text-white shadow-[0_10px_22px_rgba(18,140,126,0.24)]"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              {copy.whatsappSend}
            </button>
          </>
        ) : (
          <p className="mx-auto max-w-[18rem] text-sm leading-6 text-foreground">
            {senderReady ? copy.whatsappNoLocation : copy.whatsappMissing}
          </p>
        )}
      </div>
    </dialog>
  );
}
