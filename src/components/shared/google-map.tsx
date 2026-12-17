"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LocateFixed, MapPinOff, Minus, Plus } from "lucide-react";

import {
  hasMapsKey,
  loadGoogleMaps,
  type LatLng,
  type MapInfoWindow,
  type MapInstance,
  type MapOverlay,
  type MapsApi,
} from "@/lib/google-maps";
import { cn } from "@/lib/utils";

export interface MapPoint {
  id: string;
  position: LatLng;
  title: string;
  color: string;
}

interface GoogleMapProps {
  points: MapPoint[];
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  /** Content of the info window of the selected point. */
  renderPopup?: (id: string) => React.ReactNode;
  circle?: { center: LatLng; radiusMeters: number } | null;
  className?: string;
}

const pin = (color: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="50" viewBox="0 0 40 50"><path d="M20 1C9.5 1 1 9.4 1 19.8 1 33 20 49 20 49s19-16 19-29.2C39 9.4 30.5 1 20 1Z" fill="${color}" stroke="#fff" stroke-width="2"/><circle cx="20" cy="19.5" r="7" fill="#0F172A" stroke="#fff" stroke-width="2"/></svg>`,
  )}`;

const control =
  "flex h-11 w-11 items-center justify-center bg-white text-[#0F172A] transition hover:bg-[#F1F5F9] cursor-pointer";

export function GoogleMap({
  points,
  selectedId = null,
  onSelect,
  renderPopup,
  circle = null,
  className,
}: GoogleMapProps) {
  const holder = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<{ api: MapsApi; map: MapInstance } | null>(null);
  const [failed, setFailed] = useState(!hasMapsKey);
  const [popupNode, setPopupNode] = useState<HTMLElement | null>(null);
  const overlays = useRef(new Map<string, MapOverlay>());
  const selectRef = useRef(onSelect);
  useEffect(() => {
    selectRef.current = onSelect;
  });

  useEffect(() => {
    if (!hasMapsKey) return;
    let active = true;
    window.gm_authFailure = () => setFailed(true);
    loadGoogleMaps()
      .then((api) => {
        if (!active || !holder.current) return;
        const map = new api.Map(holder.current, {
          center: { lat: 39.5, lng: -98.35 },
          zoom: 4,
          disableDefaultUI: true,
          clickableIcons: false,
          gestureHandling: "cooperative",
        });
        setReady({ api, map });
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const fit = () => {
    if (!ready || !points.length) return;
    if (points.length === 1) {
      ready.map.setCenter(points[0].position);
      ready.map.setZoom(14);
      return;
    }
    const bounds = new ready.api.LatLngBounds();
    points.forEach((point) => bounds.extend(point.position));
    ready.map.fitBounds(bounds, 80);
  };
  const fitRef = useRef(fit);
  useEffect(() => {
    fitRef.current = fit;
  });

  // Redraw only when the points really change, not on every render of the parent.
  const pointsKey = JSON.stringify(points);
  useEffect(() => {
    if (!ready) return;
    const drawn = new Map<string, MapOverlay>();
    for (const point of JSON.parse(pointsKey) as MapPoint[]) {
      const marker = new ready.api.Marker({
        map: ready.map,
        position: point.position,
        title: point.title,
        icon: {
          url: pin(point.color),
          scaledSize: new ready.api.Size(40, 50),
          anchor: new ready.api.Point(20, 49),
        },
      });
      marker.addListener("click", () => selectRef.current?.(point.id));
      drawn.set(point.id, marker);
    }
    overlays.current = drawn;
    fitRef.current();
    return () => drawn.forEach((marker) => marker.setMap(null));
  }, [ready, pointsKey]);

  const circleKey = circle ? `${circle.center.lat},${circle.center.lng},${circle.radiusMeters}` : "";
  useEffect(() => {
    if (!ready || !circleKey) return;
    const [lat, lng, radius] = circleKey.split(",").map(Number);
    const ring = new ready.api.Circle({
      map: ready.map,
      center: { lat, lng },
      radius,
      strokeColor: "#2563EB",
      strokeOpacity: 0.7,
      strokeWeight: 2,
      fillColor: "#2563EB",
      fillOpacity: 0.06,
      clickable: false,
    });
    return () => ring.setMap(null);
  }, [ready, circleKey]);

  const hasPopup = !!renderPopup;
  useEffect(() => {
    if (!ready || !selectedId || !hasPopup) return;
    const anchor = overlays.current.get(selectedId);
    if (!anchor) return;
    const node = document.createElement("div");
    const popup: MapInfoWindow = new ready.api.InfoWindow({ content: node, minWidth: 260 });
    popup.addListener("closeclick", () => selectRef.current?.(null));
    popup.open({ map: ready.map, anchor });
    setPopupNode(node);
    return () => {
      popup.close();
      setPopupNode(null);
    };
  }, [ready, selectedId, hasPopup, pointsKey]);

  const zoomBy = (step: number) => ready?.map.setZoom((ready.map.getZoom() ?? 4) + step);

  if (failed) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-[8px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center",
          className,
          "h-[260px] md:h-[260px]",
        )}
      >
        <MapPinOff className="h-7 w-7 text-[#94A3B8]" aria-hidden="true" />
        <p className="text-[16px] font-semibold text-[#0F172A]">Map is not connected</p>
        <p className="max-w-[420px] text-[14px] text-[#475569]">
          {hasMapsKey
            ? "Google Maps could not be loaded. Check the API key and try again."
            : "Add a Google Maps browser key to show locations on a map."}
        </p>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden rounded-[8px] bg-[#E2E8F0]", className)}>
      <div ref={holder} className="h-full w-full" />
      <div className="absolute left-5 top-5 flex flex-col gap-3">
        <div className="overflow-hidden rounded-[8px] shadow-md">
          <button type="button" aria-label="Zoom in" onClick={() => zoomBy(1)} className={cn(control, "border-b border-[#E2E8F0]")}>
            <Plus className="h-5 w-5" strokeWidth={2.6} />
          </button>
          <button type="button" aria-label="Zoom out" onClick={() => zoomBy(-1)} className={control}>
            <Minus className="h-5 w-5" strokeWidth={2.6} />
          </button>
        </div>
        <button
          type="button"
          aria-label="Show all locations"
          onClick={fit}
          className={cn(control, "rounded-[8px] shadow-md")}
        >
          <LocateFixed className="h-5 w-5" strokeWidth={2.4} />
        </button>
      </div>
      {popupNode && selectedId && renderPopup && createPortal(renderPopup(selectedId), popupNode)}
    </div>
  );
}
