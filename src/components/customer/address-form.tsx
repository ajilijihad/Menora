"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useFormStatus } from "react-dom";

import { saveCustomerAddressAction } from "@/modules/orders/actions";
import type { OrdersCopy } from "@/lib/i18n/orders-copy";

import { AddressMapPicker } from "./address-map-picker";

type AddressValue = {
  id: string;
  label: string;
  line1: string;
  notes: string | null;
  isDefault: boolean;
};

function addressChanged(
  address: AddressValue,
  next: { label: string; line1: string; notes: string; isDefault: boolean },
) {
  return (
    next.label.trim() !== address.label
    || next.line1.trim() !== address.line1
    || next.notes.trim() !== (address.notes ?? "")
    || next.isDefault !== address.isDefault
  );
}

export function AddressForm({
  locale,
  copy,
  defaultChecked,
  address,
}: {
  locale: string;
  copy: OrdersCopy;
  defaultChecked: boolean;
  address?: AddressValue;
}) {
  const [label, setLabel] = useState(address?.label ?? "");
  const [line1, setLine1] = useState(address?.line1 ?? "");
  const [notes, setNotes] = useState(address?.notes ?? "");
  const [isDefault, setIsDefault] = useState(address?.isDefault ?? defaultChecked);
  const unchanged = Boolean(
    address && !addressChanged(address, { label, line1, notes, isDefault }),
  );

  return (
    <form action={saveCustomerAddressAction} className="grid gap-3 md:grid-cols-2 md:items-stretch md:gap-x-5 md:gap-y-3">
      <input type="hidden" name="locale" value={locale} className="hidden" />
      {address ? <input type="hidden" name="addressId" value={address.id} className="hidden" /> : null}
      <label className="grid gap-1.5 text-sm md:col-start-2">
        <span className="font-medium">{copy.addressLabel}</span>
        <input
          name="label"
          required
          maxLength={40}
          placeholder="Home"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          className="h-11 rounded-2xl border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] px-3"
        />
      </label>
      <div className="md:col-start-1 md:row-span-5 md:row-start-1">
        <AddressMapPicker locale={locale} copy={copy} onAddress={setLine1} initialQuery={address?.line1} />
      </div>
      <label className="grid gap-1.5 text-sm md:col-start-2">
        <span className="font-medium">{copy.addressLine}</span>
        <input
          name="line1"
          required
          maxLength={300}
          value={line1}
          onChange={(event) => setLine1(event.target.value)}
          className="h-11 rounded-2xl border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] px-3"
        />
      </label>
      <label className="grid gap-1.5 text-sm md:col-start-2">
        <span className="font-medium">{copy.addressNotes}</span>
        <input
          name="notes"
          maxLength={300}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="h-11 rounded-2xl border border-[var(--menu-primary)]/20 bg-[var(--menu-bg)] px-3"
        />
      </label>
      <label className="flex items-center gap-2 text-sm md:col-start-2">
        <input
          type="checkbox"
          name="isDefault"
          checked={isDefault}
          onChange={(event) => setIsDefault(event.target.checked)}
        />
        <span>{copy.setDefault}</span>
      </label>
      <div className="md:col-start-2">
        <SaveAddressButton
          saveLabel={copy.saveAddress}
          savingLabel={copy.savingAddress}
          disabled={unchanged}
        />
      </div>
    </form>
  );
}

function SaveAddressButton({
  saveLabel,
  savingLabel,
  disabled,
}: {
  saveLabel: string;
  savingLabel: string;
  disabled: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--menu-primary)] text-sm font-bold text-[var(--menu-on-primary)] disabled:opacity-70"
    >
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {pending ? savingLabel : saveLabel}
    </button>
  );
}
