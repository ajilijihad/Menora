"use client";

import { LocateFixed } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { OrdersCopy } from "@/lib/i18n/orders-copy";

const DEFAULT_CENTER: [number, number] = [24.7136, 46.6753];
const DEFAULT_ZOOM = 6;
const PIN_ZOOM = 16;

type MapInstance = import("leaflet").Map;
type MarkerInstance = import("leaflet").Marker;

export function AddressMapPicker({
  locale,
  copy,
  onAddress,
  initialQuery,
}: {
  locale: string;
  copy: OrdersCopy;
  onAddress: (address: string) => void;
  initialQuery?: string;
}) {
  const mapNodeRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapInstance | null>(null);
  const markerRef = useRef<MarkerInstance | null>(null);
  const onAddressRef = useRef(onAddress);
  const placePinRef = useRef<(lat: number, lng: number, fly: boolean) => Promise<void>>(async () => {});
  const [status, setStatus] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    onAddressRef.current = onAddress;
  }, [onAddress]);

  useEffect(() => {
    const node = mapNodeRef.current;
    if (!node) return;
    let cancelled = false;
    let map: MapInstance | null = null;

    async function lookupAddress(lat: number, lng: number) {
      setStatus(copy.addressLookup);
      try {
        const response = await fetch(
          `/api/geocode/reverse?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(String(lng))}&locale=${encodeURIComponent(locale)}`,
        );
        const payload = (await response.json()) as { ok?: boolean; address?: string };
        if (cancelled) return;
        if (!response.ok || !payload.ok || !payload.address) {
          setStatus(copy.addressLookupFailed);
          return;
        }
        onAddressRef.current(payload.address);
        setStatus(null);
      } catch {
        if (!cancelled) setStatus(copy.addressLookupFailed);
      }
    }

    async function setup() {
      const leaflet = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !mapNodeRef.current) return;

      map = leaflet.map(mapNodeRef.current, {
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        scrollWheelZoom: true,
      });
      leaflet
        .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        })
        .addTo(map);

      const icon = leaflet.divIcon({
        className: "address-map-pin",
        html: '<span class="address-map-pin-dot"></span>',
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      async function placePin(lat: number, lng: number, fly: boolean) {
        if (!map) return;
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          const marker = leaflet.marker([lat, lng], { icon, draggable: true }).addTo(map);
          marker.on("dragend", () => {
            const point = marker.getLatLng();
            void lookupAddress(point.lat, point.lng);
          });
          markerRef.current = marker;
        }
        if (fly) {
          map.flyTo([lat, lng], Math.max(map.getZoom(), PIN_ZOOM), { duration: 0.45 });
        }
        await lookupAddress(lat, lng);
      }

      placePinRef.current = placePin;
      map.on("click", (event) => {
        void placePin(event.latlng.lat, event.latlng.lng, true);
      });

      if (initialQuery && initialQuery.trim().length >= 3) {
        try {
          const response = await fetch(
            `/api/geocode/search?q=${encodeURIComponent(initialQuery.trim())}&locale=${encodeURIComponent(locale)}`,
          );
          const payload = (await response.json()) as { ok?: boolean; lat?: number; lng?: number };
          if (!cancelled && payload.ok && typeof payload.lat === "number" && typeof payload.lng === "number") {
            if (markerRef.current) {
              markerRef.current.setLatLng([payload.lat, payload.lng]);
            } else {
              const marker = leaflet.marker([payload.lat, payload.lng], { icon, draggable: true }).addTo(map);
              marker.on("dragend", () => {
                const point = marker.getLatLng();
                void lookupAddress(point.lat, point.lng);
              });
              markerRef.current = marker;
            }
            map.setView([payload.lat, payload.lng], PIN_ZOOM);
          }
        } catch {
          // Keep the default map view when the saved address cannot be located.
        }
      }

      mapRef.current = map;
      const refreshSize = () => {
        if (cancelled || !map || mapRef.current !== map) return;
        try {
          map.invalidateSize();
        } catch {
          // Leaflet throws if the map node was removed while the popup closed.
        }
      };
      refreshSize();
      const sizeTimers = [window.setTimeout(refreshSize, 80), window.setTimeout(refreshSize, 320)];
      const observer = new ResizeObserver(refreshSize);
      observer.observe(mapNodeRef.current);
      if (cancelled) {
        observer.disconnect();
        for (const timer of sizeTimers) window.clearTimeout(timer);
        map.remove();
        return;
      }
      cleanupSize = () => {
        observer.disconnect();
        for (const timer of sizeTimers) window.clearTimeout(timer);
      };
    }

    let cleanupSize: (() => void) | undefined;
    void setup();

    return () => {
      cancelled = true;
      cleanupSize?.();
      placePinRef.current = async () => {};
      markerRef.current = null;
      map?.remove();
      map = null;
      mapRef.current = null;
    };
  }, [copy, initialQuery, locale]);

  function useMyLocation() {
    if (!navigator.geolocation) {
      setStatus(copy.locationUnavailable);
      return;
    }
    setLocating(true);
    setStatus(copy.locating);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        void placePinRef.current(position.coords.latitude, position.coords.longitude, true);
      },
      (error) => {
        setLocating(false);
        setStatus(error.code === error.PERMISSION_DENIED ? copy.locationDenied : copy.locationUnavailable);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 },
    );
  }

  return (
    <div className="grid h-full gap-1.5 text-sm md:grid-rows-[auto_minmax(16rem,1fr)]">
      <span className="font-medium">{copy.pickLocation}</span>
      <div className="relative h-52 overflow-hidden rounded-2xl border border-[var(--menu-primary)]/20 md:h-full md:min-h-[16rem]">
        <div
          ref={mapNodeRef}
          className="h-full w-full bg-[color-mix(in_srgb,var(--menu-primary)_8%,var(--menu-bg))]"
        />
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="absolute end-2 top-2 z-[500] inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--menu-bg)] px-3 text-xs font-semibold text-[var(--menu-primary)] shadow-[0_8px_18px_rgba(15,23,42,0.16)] disabled:opacity-60"
        >
          <LocateFixed className="size-3.5" aria-hidden="true" />
          {copy.myLocation}
        </button>
      </div>
      {status ? <p className="text-xs text-[var(--menu-text)]/65">{status}</p> : null}
    </div>
  );
}
