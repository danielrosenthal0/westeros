"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildShapes, LABELS, MAP_H, MAP_W, MOUNTAINS } from "@/lib/geo";
import { LOCATIONS, getLocation, type Location } from "@/lib/locations";
import type { PovState } from "@/lib/books";
import { povColor, povInitials, povShortName } from "@/lib/povs";

type VB = { x: number; y: number; w: number; h: number };
const FULL: VB = { x: 0, y: 0, w: MAP_W, h: MAP_H };
const MIN_W = 110;
const MAX_W = MAP_W * 1.15;

export type MapHandle = { focus: (x: number, y: number, w?: number) => void; reset: () => void };

type Props = {
  povs: PovState[];
  selected: string | null;
  onSelect: (pov: string | null) => void;
  showAllTrails: boolean;
  focusRequest: { x: number; y: number; w: number; key: number } | null;
  /** change this value to re-fit the view around all narrators */
  fitKey: string | null;
};

const BaseMap = memo(function BaseMap() {
  const shapes = useMemo(() => buildShapes(), []);
  return (
    <g>
      <defs>
        <radialGradient id="ocean" cx="45%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#c7d6d2" />
          <stop offset="100%" stopColor="#a9bfbd" />
        </radialGradient>
        <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#efe6cc" />
          <stop offset="55%" stopColor="#e9ddbc" />
          <stop offset="100%" stopColor="#e6cf9f" />
        </linearGradient>
        <linearGradient id="frost" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.55} />
          <stop offset="80%" stopColor="#ffffff" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <pattern id="waves" width="28" height="16" patternUnits="userSpaceOnUse">
          <path d="M2 10 q5 -5 10 0 t10 0" fill="none" stroke="#8fa9a7" strokeWidth="0.6" opacity="0.45" />
        </pattern>
      </defs>
      <rect x={-2000} y={-2000} width={MAP_W + 4000} height={MAP_H + 4000} fill="#a9bfbd" />
      <rect x={-2000} y={-2000} width={MAP_W + 4000} height={MAP_H + 4000} fill="url(#waves)" />
      {/* coastal halos */}
      {shapes.land.map((d, i) => (
        <path key={`h2${i}`} d={d} fill="none" stroke="#b9cdca" strokeWidth={14} strokeLinejoin="round" />
      ))}
      {shapes.land.map((d, i) => (
        <path key={`h1${i}`} d={d} fill="none" stroke="#d6e2de" strokeWidth={6} strokeLinejoin="round" />
      ))}
      {shapes.land.map((d, i) => (
        <path key={`l${i}`} d={d} fill="url(#land)" stroke="#6e5a3a" strokeWidth={1.1} strokeLinejoin="round" />
      ))}
      {/* the far north is frozen */}
      <rect x={-3000} y={-3000} width={MAP_W + 6000} height={3240} fill="url(#frost)" pointerEvents="none" />
      {shapes.lakes.map((d, i) => (
        <path key={`k${i}`} d={d} fill="#b7cbc8" stroke="#6e5a3a" strokeWidth={0.7} />
      ))}
      {shapes.rivers.map((d, i) => (
        <path key={`r${i}`} d={d} fill="none" stroke="#7d9fa6" strokeWidth={1.2} strokeLinecap="round" opacity={0.9} />
      ))}
      {MOUNTAINS.map(([x, y, s], i) => (
        <g key={`m${i}`} transform={`translate(${x},${y})`} opacity={0.75}>
          <path d={`M${-s},${s * 0.55} L0,${-s * 0.6} L${s},${s * 0.55}`} fill="#d9c9a3" stroke="#6e5a3a" strokeWidth={0.8} strokeLinejoin="round" />
          <path d={`M0,${-s * 0.6} L${s * 0.25},${s * 0.55}`} stroke="#6e5a3a" strokeWidth={0.5} opacity={0.6} />
        </g>
      ))}
      {/* The Wall */}
      <path d={shapes.wall} fill="none" stroke="#f8fbff" strokeWidth={5} strokeLinecap="round" />
      <path d={shapes.wall} fill="none" stroke="#5f7d93" strokeWidth={1.4} strokeDasharray="3 2" strokeLinecap="round" />
      {LABELS.map((l, i) => (
        <text
          key={`t${i}`}
          x={l.x}
          y={l.y}
          transform={l.rotate ? `rotate(${l.rotate} ${l.x} ${l.y})` : undefined}
          textAnchor="middle"
          fontSize={l.size}
          className={l.kind === "sea" ? "map-sea-label" : "map-region-label"}
          letterSpacing={l.kind === "sea" ? 0.5 : l.size * 0.35}
          opacity={l.kind === "continent" ? 0.22 : l.kind === "sea" ? 0.65 : 0.45}
          pointerEvents="none"
        >
          {l.text}
        </text>
      ))}
    </g>
  );
});

export default function WesterosMap({ povs, selected, onSelect, showAllTrails, focusRequest, fitKey }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [vb, setVb] = useState<VB>(FULL);
  const vbRef = useRef(vb);
  useEffect(() => {
    vbRef.current = vb;
  }, [vb]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const measured = size.w > 0 && size.h > 0;
  const [hover, setHover] = useState<string | null>(null);
  const anim = useRef<number | null>(null);

  // Track container size so markers can be drawn at constant screen size.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width || 1, h: e.contentRect.height || 1 }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // map units per screen pixel (preserveAspectRatio = meet)
  const s = measured ? Math.max(vb.w / size.w, vb.h / size.h) : vb.w / 1000;

  const clampVb = useCallback((v: VB): VB => {
    const w = Math.min(MAX_W, Math.max(MIN_W, v.w));
    const h = (w * MAP_H) / MAP_W;
    const x = Math.min(MAP_W - w * 0.3, Math.max(-w * 0.7, v.x));
    const y = Math.min(MAP_H - h * 0.3, Math.max(-h * 0.7, v.y));
    return { x, y, w, h };
  }, []);

  const animateTo = useCallback(
    (target: VB) => {
      if (anim.current) cancelAnimationFrame(anim.current);
      const from = vbRef.current;
      const to = clampVb(target);
      const t0 = performance.now();
      const dur = 550;
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        setVb({
          x: from.x + (to.x - from.x) * e,
          y: from.y + (to.y - from.y) * e,
          w: from.w + (to.w - from.w) * e,
          h: from.h + (to.h - from.h) * e,
        });
        if (k < 1) anim.current = requestAnimationFrame(step);
      };
      anim.current = requestAnimationFrame(step);
    },
    [clampVb],
  );

  const fitTo = useCallback(
    (pts: { x: number; y: number }[]) => {
      if (!pts.length) return animateTo(FULL);
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      // Padding is in screen pixels: markers and names are drawn at constant screen size.
      const padL = 60, padR = 150, padY = 50;
      const upp = Math.max(
        Math.max(maxX - minX, 300) / Math.max(100, size.w - padL - padR),
        Math.max(maxY - minY, 200) / Math.max(100, size.h - 2 * padY),
      );
      const cx = (minX - padL * upp + maxX + padR * upp) / 2;
      const cy = (minY + maxY) / 2;
      // units-per-pixel needed so the box fits the container, then the viewBox (map aspect)
      // that yields that scale under preserveAspectRatio="meet".
      const A = MAP_W / MAP_H;
      const vw = upp * (A >= size.w / size.h ? size.w : A * size.h);
      const vh = vw / A;
      animateTo({ x: cx - vw / 2, y: cy - vh / 2, w: vw, h: vh });
    },
    [animateTo, size.w, size.h],
  );

  // Fit to narrators whenever a different set of places becomes occupied by a "fit key" change.
  useEffect(() => {
    if (fitKey == null || !measured) return;
    fitTo(povs.map((p) => getLocation(p.loc)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, measured]);

  useEffect(() => {
    if (!focusRequest) return;
    const { x, y, w } = focusRequest;
    const h = (w * MAP_H) / MAP_W;
    animateTo({ x: x - w / 2, y: y - h / 2, w, h });
  }, [focusRequest, animateTo]);

  const toSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current!;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  }, []);

  const zoomAt = useCallback(
    (cx: number, cy: number, factor: number) => {
      setVb((v) => {
        const w = Math.min(MAX_W, Math.max(MIN_W, v.w * factor));
        const real = w / v.w;
        const h = v.h * real;
        return clampVb({ x: cx - (cx - v.x) * real, y: cy - (cy - v.y) * real, w, h });
      });
    },
    [clampVb],
  );

  // wheel zoom (non-passive so we can preventDefault)
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (anim.current) cancelAnimationFrame(anim.current);
      const p = toSvg(e.clientX, e.clientY);
      zoomAt(p.x, p.y, Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [toSvg, zoomAt]);

  // drag-to-pan and pinch-to-zoom
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchDist = useRef<number | null>(null);
  const moved = useRef(0);

  const onPointerDown = (e: React.PointerEvent) => {
    if (anim.current) cancelAnimationFrame(anim.current);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = 0;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchDist.current = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, cur);
    if (pointers.current.size === 1) {
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      moved.current += Math.abs(dx) + Math.abs(dy);
      setVb((v) => {
        const k = Math.max(v.w / size.w, v.h / size.h);
        return clampVb({ ...v, x: v.x - dx * k, y: v.y - dy * k });
      });
    } else if (pointers.current.size === 2 && pinchDist.current) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = toSvg((a.x + b.x) / 2, (a.y + b.y) / 2);
      zoomAt(mid.x, mid.y, pinchDist.current / d);
      pinchDist.current = d;
      moved.current += 10;
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchDist.current = null;
  };

  // ---------- markers ----------
  // Group narrators by place, then merge places that would overlap on screen into one stack.
  const groups = useMemo(() => {
    const byLoc = new Map<string, PovState[]>();
    for (const p of povs) byLoc.set(p.loc, [...(byLoc.get(p.loc) ?? []), p]);
    type Cluster = { id: string; places: { id: string; loc: Location }[]; povs: PovState[] };
    const clusters: Cluster[] = [];
    const sorted = [...byLoc.entries()].sort((a, b) => b[1].length - a[1].length);
    // markers carry a name to their right, so overlap is mostly horizontal
    const overlaps = (a: Location, b: Location) =>
      Math.hypot(a.x - b.x, a.y - b.y) < 30 * s || (Math.abs(a.y - b.y) < 24 * s && Math.abs(a.x - b.x) < 95 * s);
    for (const [id, ps] of sorted) {
      const loc = getLocation(id);
      const hit = clusters.find((c) => c.places.some((pl) => overlaps(pl.loc, loc)));
      if (hit) {
        hit.places.push({ id, loc });
        hit.povs.push(...ps);
      } else clusters.push({ id, places: [{ id, loc }], povs: [...ps] });
    }
    for (const c of clusters) c.povs.sort((a, b) => getLocation(a.loc).y - getLocation(b.loc).y);
    return clusters;
  }, [povs, s]);

  const occupied = useMemo(() => new Set<string>(povs.map((p) => p.loc)), [povs]);
  const showTier2 = vb.w < 700;

  const trailsFor = povs.filter((p) => p.trail.length > 1 && (showAllTrails || p.pov === selected || p.pov === hover));

  const R = 11 * s; // marker radius in map units
  const ROW = 25 * s; // vertical spacing inside a cluster

  return (
    <div className="relative h-full w-full">
      <svg
        ref={svgRef}
        className="h-full w-full touch-none select-none cursor-grab active:cursor-grabbing"
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={() => {
          if (moved.current < 4) onSelect(null);
        }}
        role="img"
        aria-label="Map of Westeros and Essos with narrator positions"
      >
        <BaseMap />

        {/* place dots & names */}
        <g pointerEvents="none">
          {(Object.entries(LOCATIONS) as [string, Location][]).map(([id, l]) => {
            if (l.tier === 3) return null;
            const isOcc = occupied.has(id);
            const showLabel = !isOcc && (l.tier === 1 || showTier2);
            if (l.tier === 2 && !showTier2 && !isOcc) return null;
            return (
              <g key={id}>
                <circle cx={l.x} cy={l.y} r={(l.tier === 1 ? 2.6 : 1.9) * s} fill="#3b2f1e" opacity={0.85} />
                {showLabel && (
                  <text x={l.x + 4 * s} y={l.y + 3.5 * s} fontSize={(l.tier === 1 ? 11 : 10) * s} className="map-place-label" strokeWidth={3 * s}>
                    {l.name}
                  </text>
                )}
              </g>
            );
          })}
        </g>

        {/* travel trails */}
        <g pointerEvents="none">
          {trailsFor.map((p) => {
            const pts = p.trail.map((id) => getLocation(id));
            const d = pts.map((l, i) => `${i ? "L" : "M"}${l.x},${l.y}`).join(" ");
            const c = povColor(p.pov);
            return (
              <g key={`trail-${p.pov}`}>
                <path d={d} fill="none" stroke="#fffaf0" strokeWidth={4.5 * s} strokeLinejoin="round" strokeLinecap="round" opacity={0.8} />
                <path d={d} fill="none" stroke={c} strokeWidth={2.2 * s} strokeDasharray={`${6 * s} ${4 * s}`} strokeLinejoin="round" strokeLinecap="round" />
                {pts.slice(0, -1).map((l, i) => (
                  <circle key={i} cx={l.x} cy={l.y} r={3.2 * s} fill={c} stroke="#fffaf0" strokeWidth={1.2 * s} />
                ))}
              </g>
            );
          })}
        </g>

        {/* POV markers, stacked into columns when several share a place */}
        <g>
          {groups.map(({ id, places, povs: ps }) => {
            const n = ps.length;
            const loc = places[0].loc;
            const colX = n > 1 ? Math.max(...places.map((pl) => pl.loc.x)) + 20 * s : loc.x;
            const midY = places.reduce((a, pl) => a + pl.loc.y, 0) / places.length;
            const rowY = (i: number) => (n > 1 ? midY : loc.y) + (i - (n - 1) / 2) * ROW;
            return (
              <g key={id}>
                {n > 1 &&
                  ps.map((p, i) => {
                    const l = getLocation(p.loc);
                    return (
                      <path
                        key={`lead-${p.pov}`}
                        d={`M${l.x},${l.y} L${colX - R * 1.6},${rowY(i)} L${colX - R},${rowY(i)}`}
                        stroke="#3b2f1e"
                        strokeWidth={1 * s}
                        fill="none"
                        opacity={0.45}
                        pointerEvents="none"
                      />
                    );
                  })}
                {n > 1 &&
                  places.map((pl) => (
                    <g key={`pl-${pl.id}`} pointerEvents="none">
                      <circle cx={pl.loc.x} cy={pl.loc.y} r={3.2 * s} fill="#3b2f1e" />
                      <text
                        x={pl.loc.x - 6 * s}
                        y={pl.loc.y + 4 * s}
                        textAnchor="end"
                        fontSize={10.5 * s}
                        className="map-place-label map-place-occupied"
                        strokeWidth={3 * s}
                      >
                        {pl.loc.name}
                      </text>
                    </g>
                  ))}
                {ps.map((p, i) => {
                  const cx = colX;
                  const cy = rowY(i);
                  const color = povColor(p.pov);
                  const faded = p.chaptersAgo === null ? 0.5 : p.isCurrent ? 1 : Math.max(0.62, 1 - p.chaptersAgo * 0.025);
                  const isSel = selected === p.pov;
                  return (
                    <g
                      key={p.pov}
                      transform={`translate(${cx},${cy})`}
                      opacity={selected && !isSel ? Math.min(faded, 0.45) : faded}
                      className="cursor-pointer"
                      onPointerEnter={() => setHover(p.pov)}
                      onPointerLeave={() => setHover(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(isSel ? null : p.pov);
                      }}
                    >
                      <title>{`${p.pov} — ${getLocation(p.loc).name}`}</title>
                      {p.isCurrent && <circle r={R} fill="none" stroke={color} strokeWidth={2 * s} className="pulse-ring" />}
                      <circle
                        r={R}
                        fill={color}
                        stroke={isSel ? "#111" : "#fffaf0"}
                        strokeWidth={(isSel ? 2.6 : 2) * s}
                        strokeDasharray={p.chaptersAgo === null ? `${3 * s} ${2 * s}` : undefined}
                      />
                      <text textAnchor="middle" y={3.6 * s} fontSize={9.5 * s} fill="#fff" fontWeight={700} pointerEvents="none" className="font-sans">
                        {povInitials(p.pov)}
                      </text>
                      <text
                        x={R + 4 * s}
                        y={4 * s}
                        fontSize={12 * s}
                        className="map-pov-label"
                        strokeWidth={3.2 * s}
                        fontWeight={p.isCurrent || isSel ? 700 : 600}
                        pointerEvents="none"
                      >
                        {povShortName(p.pov)}
                        {n === 1 && isSel && (
                          <tspan fontSize={10 * s} fontWeight={400} className="map-place-sub">
                            {" "}· {getLocation(p.loc).name}
                          </tspan>
                        )}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
      </svg>

      <div className="absolute bottom-4 right-4 flex flex-col overflow-hidden rounded-lg border border-[#6e5a3a]/40 bg-[#f7f0dc]/95 shadow-md">
        <button className="map-btn" aria-label="Zoom in" onClick={() => zoomAt(vb.x + vb.w / 2, vb.y + vb.h / 2, 0.7)}>
          +
        </button>
        <button className="map-btn border-t border-[#6e5a3a]/30" aria-label="Zoom out" onClick={() => zoomAt(vb.x + vb.w / 2, vb.y + vb.h / 2, 1 / 0.7)}>
          −
        </button>
        <button className="map-btn border-t border-[#6e5a3a]/30 text-xs" aria-label="Fit all narrators" title="Fit all narrators" onClick={() => fitTo(povs.map((p) => getLocation(p.loc)))}>
          ⤢
        </button>
      </div>
    </div>
  );
}
