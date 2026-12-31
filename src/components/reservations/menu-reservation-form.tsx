"use client";

import { useEffect, useMemo, useState, useTransition } from "react";

import { ReservationFloorPlan } from "@/components/tables/reservation-floor-plan";
import type { ReservationsCopy } from "@/lib/i18n/reservations-copy";
import type { Locale } from "@/lib/i18n/locales";
import type { PublicMenu } from "@/lib/menus/public-menu";
import type {
  PublicReservationFloorElement,
  PublicReservationTable,
} from "@/lib/reservations/schema";
import { reservationDurationOptions } from "@/lib/reservations/schema";
import {
  getReservedTableIdsAction,
  placeReservationAction,
} from "@/modules/reservations/actions";

import { themeStyle } from "@/components/public-menu/theme-parts";

type Props = {
  menu: PublicMenu;
  locale: Locale;
  copy: ReservationsCopy;
  tables: PublicReservationTable[];
  floorElements?: PublicReservationFloorElement[];
  defaultName?: string | null;
  onBack: () => void;
};

function toLocalDateValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toLocalTimeValue(date: Date): string {
  const rounded = new Date(date);
  const minutes = Math.ceil(rounded.getMinutes() / 15) * 15;
  rounded.setMinutes(minutes, 0, 0);
  return `${String(rounded.getHours()).padStart(2, "0")}:${String(rounded.getMinutes()).padStart(2, "0")}`;
}

function formatDurationLabel(minutes: number, copy: ReservationsCopy): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) {
    return copy.durationOption.replace("{hours}", String(hours)).replace("{minutes}", String(mins));
  }
  if (hours > 0) {
    return copy.durationOption.replace("{hours}", String(hours)).replace("{minutes}", "0");
  }
  return copy.durationShort.replace("{minutes}", String(minutes));
}

export function MenuReservationForm({
  menu,
  locale,
  copy,
  tables,
  floorElements = [],
  defaultName,
  onBack,
}: Props) {
  const now = useMemo(() => new Date(Date.now() + 60 * 60 * 1000), []);
  const durationChoices = useMemo(
    () => reservationDurationOptions(menu.ordering.reservationMaxDurationMinutes),
    [menu.ordering.reservationMaxDurationMinutes],
  );
  const defaultDuration = durationChoices.includes(60)
    ? 60
    : durationChoices[Math.min(1, durationChoices.length - 1)] ?? 30;
  const [guestName, setGuestName] = useState(defaultName ?? "");
  const [guestPhone, setGuestPhone] = useState("");
  const [partySize, setPartySize] = useState(2);
  const [date, setDate] = useState(toLocalDateValue(now));
  const [time, setTime] = useState(toLocalTimeValue(now));
  const [durationMinutes, setDurationMinutes] = useState(defaultDuration);
  const [tableId, setTableId] = useState<string>("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);
  const [reservedIds, setReservedIds] = useState<string[]>([]);
  const [loadingFloor, setLoadingFloor] = useState(false);
  const [pending, startTransition] = useTransition();

  const scheduleReady = Boolean(date && time && durationMinutes);
  const reservedAtIso = useMemo(() => {
    if (!date || !time) return null;
    const value = new Date(`${date}T${time}:00`);
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }, [date, time]);

  const reservedSet = useMemo(() => new Set(reservedIds), [reservedIds]);

  const areas = useMemo(() => {
    const map = new Map<string, { id: string; name: string; sortOrder: number }>();
    for (const table of tables) {
      if (!table.areaId || map.has(table.areaId)) continue;
      map.set(table.areaId, {
        id: table.areaId,
        name: table.areaName || table.areaId,
        sortOrder: table.areaSortOrder ?? 0,
      });
    }
    return [...map.values()].sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.name.localeCompare(b.name);
    });
  }, [tables]);

  const [areaId, setAreaId] = useState("");

  useEffect(() => {
    if (areas.length === 0) {
      setAreaId("");
      return;
    }
    if (!areas.some((area) => area.id === areaId)) {
      setAreaId(areas[0]!.id);
    }
  }, [areaId, areas]);

  const areaTables = useMemo(
    () => tables.filter((table) => !areaId || table.areaId === areaId),
    [areaId, tables],
  );

  const areaElements = useMemo(
    () => floorElements.filter((element) => !areaId || element.areaId === areaId),
    [areaId, floorElements],
  );

  const availableTables = useMemo(
    () =>
      areaTables.filter(
        (table) =>
          table.reservationEnabled !== false
          && table.seats >= partySize
          && !reservedSet.has(table.id),
      ),
    [areaTables, partySize, reservedSet],
  );

  useEffect(() => {
    if (tableId && !areaTables.some((table) => table.id === tableId)) {
      setTableId("");
    }
  }, [areaTables, tableId]);

  useEffect(() => {
    if (!durationChoices.includes(durationMinutes)) {
      setDurationMinutes(durationChoices[durationChoices.length - 1] ?? 30);
    }
  }, [durationChoices, durationMinutes]);

  useEffect(() => {
    if (!reservedAtIso || !durationMinutes) {
      setReservedIds([]);
      setLoadingFloor(false);
      return;
    }

    let cancelled = false;
    setLoadingFloor(true);
    void getReservedTableIdsAction({
      businessId: menu.businessId,
      reservedAt: reservedAtIso,
      durationMinutes,
    }).then((ids) => {
      if (cancelled) return;
      setReservedIds(ids);
      setLoadingFloor(false);
    });

    return () => {
      cancelled = true;
    };
  }, [durationMinutes, menu.businessId, reservedAtIso]);

  useEffect(() => {
    if (!tableId) return;
    if (!availableTables.some((table) => table.id === tableId)) {
      setTableId("");
    }
  }, [availableTables, tableId]);

  if (tables.length === 0) {
    return (
      <div
        dir={locale === "ar" ? "rtl" : "ltr"}
        data-menu-theme={menu.appearance.theme === "clean-light" ? "clean-light" : undefined}
        className="flex min-h-dvh items-center justify-center bg-[var(--menu-bg)] px-4 text-[var(--menu-text)]"
        style={themeStyle(menu.appearance, "light")}
      >
        <div className="w-full max-w-sm rounded-[1.75rem] border border-black/10 bg-white/90 p-6 text-center shadow-lg">
          <p className="text-lg font-bold">{copy.formTitle}</p>
          <p className="mt-2 text-sm text-[var(--menu-text)]/70">{copy.messages.no_tables}</p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-semibold text-[var(--menu-on-primary)]"
          >
            {copy.backToMenu}
          </button>
        </div>
      </div>
    );
  }

  if (successCode) {
    return (
      <div
        dir={locale === "ar" ? "rtl" : "ltr"}
        data-menu-theme={menu.appearance.theme === "clean-light" ? "clean-light" : undefined}
        className="flex min-h-dvh items-center justify-center bg-[var(--menu-bg)] px-4 text-[var(--menu-text)]"
        style={themeStyle(menu.appearance, "light")}
      >
        <div className="w-full max-w-sm rounded-[1.75rem] border border-black/10 bg-white/90 p-6 text-center shadow-lg">
          <p className="text-lg font-bold">{copy.successTitle}</p>
          <p className="mt-2 text-sm text-[var(--menu-text)]/70">
            {copy.successBody.replace("{code}", successCode)}
          </p>
          <p className="mt-4 text-2xl font-extrabold tracking-[0.2em] text-[var(--menu-primary)]">
            #{successCode}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-semibold text-[var(--menu-on-primary)]"
          >
            {copy.backToMenu}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-menu-theme={menu.appearance.theme === "clean-light" ? "clean-light" : undefined}
      className="flex min-h-dvh items-center justify-center bg-[var(--menu-bg)] px-3 py-6 text-[var(--menu-text)] sm:px-4 sm:py-8"
      style={themeStyle(menu.appearance, "light")}
    >
      <form
        className="w-full max-w-5xl space-y-4 rounded-[1.75rem] border border-black/10 bg-white/90 p-4 shadow-lg sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          setError(null);
          if (!tableId || !reservedAtIso) {
            setError(copy.messages.invalid);
            return;
          }
          startTransition(async () => {
            const result = await placeReservationAction({
              businessId: menu.businessId,
              slug: menu.slug,
              tableId,
              guestName,
              guestPhone,
              partySize,
              reservedAt: reservedAtIso,
              durationMinutes,
              customerNote: note.trim() || null,
            });
            if (!result.ok) {
              setError(copy.messages[result.message]);
              if (result.message === "table_unavailable" && reservedAtIso) {
                const ids = await getReservedTableIdsAction({
                  businessId: menu.businessId,
                  reservedAt: reservedAtIso,
                  durationMinutes,
                });
                setReservedIds(ids);
              }
              return;
            }
            setSuccessCode(result.publicCode);
          });
        }}
      >
        <div>
          <h1 className="text-xl font-bold tracking-tight">{copy.formTitle}</h1>
          <p className="mt-1 text-sm text-[var(--menu-text)]/65">{copy.formSubtitle}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">
            {copy.nameLabel}
            <input
              required
              value={guestName}
              onChange={(event) => setGuestName(event.target.value)}
              className="h-11 rounded-2xl border border-black/10 bg-white px-3"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-medium">
            {copy.phoneLabel}
            <input
              required
              inputMode="tel"
              value={guestPhone}
              onChange={(event) => setGuestPhone(event.target.value)}
              className="h-11 rounded-2xl border border-black/10 bg-white px-3"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="grid gap-1.5 text-sm font-medium">
            {copy.partyLabel}
            <input
              required
              type="number"
              min={1}
              max={30}
              value={partySize}
              onChange={(event) => setPartySize(Number(event.target.value))}
              className="h-11 rounded-2xl border border-black/10 bg-white px-3"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {copy.dateLabel}
            <input
              required
              type="date"
              min={toLocalDateValue(new Date())}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-11 rounded-2xl border border-black/10 bg-white px-3"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {copy.timeLabel}
            <input
              required
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className="h-11 rounded-2xl border border-black/10 bg-white px-3"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            {copy.durationLabel}
            <select
              required
              value={durationMinutes}
              onChange={(event) => setDurationMinutes(Number(event.target.value))}
              className="h-11 rounded-2xl border border-black/10 bg-white px-3"
            >
              {durationChoices.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {formatDurationLabel(minutes, copy)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{copy.tableLabel}</legend>
          <p className="text-xs text-[var(--menu-text)]/55">{copy.tableHint}</p>

          {!scheduleReady ? (
            <p className="rounded-xl bg-black/[0.04] px-3 py-4 text-center text-sm text-[var(--menu-text)]/70">
              {copy.pickDateTimeFirst}
            </p>
          ) : loadingFloor ? (
            <p className="rounded-xl bg-black/[0.04] px-3 py-4 text-center text-sm text-[var(--menu-text)]/70">
              {copy.loadingFloor}
            </p>
          ) : (
            <>
              {areas.length > 1 ? (
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={copy.areaLabel}>
                  {areas.map((area) => (
                    <button
                      key={area.id}
                      type="button"
                      role="tab"
                      aria-selected={area.id === areaId}
                      onClick={() => setAreaId(area.id)}
                      className={`h-10 rounded-full border px-3 text-sm font-semibold ${
                        area.id === areaId
                          ? "border-[var(--menu-primary)] bg-[var(--menu-primary)] text-white"
                          : "border-black/10 bg-white text-[var(--menu-text)]/80"
                      }`}
                    >
                      {area.name}
                    </button>
                  ))}
                </div>
              ) : null}
              <ReservationFloorPlan
                key={areaId || "floor"}
                tables={areaTables}
                elements={areaElements}
                partySize={partySize}
                reservedIds={reservedSet}
                selectedTableId={tableId}
                seatsLabel={copy.tableSeats}
                occupiedLabel={copy.tableOccupied}
                tooSmallLabel={copy.tableTooSmall}
                notBookableLabel={copy.tableNotBookable}
                zoomInLabel={copy.zoomIn}
                zoomOutLabel={copy.zoomOut}
                zoomResetLabel={copy.zoomReset}
                onSelect={setTableId}
              />
              {availableTables.length === 0 ? (
                <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
                  {copy.noFittingTables}
                </p>
              ) : null}
            </>
          )}

          {tableId ? (
            <p className="text-sm font-semibold text-[var(--menu-primary)]">
              {copy.table}{" "}
              {tables.find((table) => table.id === tableId)?.label ?? tableId}
            </p>
          ) : null}
        </fieldset>

        <label className="grid gap-1.5 text-sm font-medium">
          {copy.noteLabel}
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={copy.notePlaceholder}
            rows={2}
            className="rounded-2xl border border-black/10 bg-white px-3 py-2"
          />
        </label>

        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
            {error}
          </p>
        ) : null}

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-black/10 text-sm font-semibold"
          >
            {copy.backToMenu}
          </button>
          <button
            type="submit"
            disabled={pending || !tableId}
            className="inline-flex h-11 flex-[1.4] items-center justify-center rounded-full bg-[var(--menu-primary)] text-sm font-semibold text-[var(--menu-on-primary)] disabled:opacity-60"
          >
            {pending ? copy.submitting : copy.submit}
          </button>
        </div>
        <p className="text-center text-[11px] text-[var(--menu-text)]/50" dir="auto">
          {menu.name}
        </p>
      </form>
    </div>
  );
}
