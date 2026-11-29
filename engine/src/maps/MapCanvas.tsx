import React, { useMemo } from "react";
import { geoMercator, geoPath, geoGraticule10, type GeoProjection } from "d3-geo";
import { feature, mesh } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import countries110 from "world-atlas/countries-110m.json";
import countries50 from "world-atlas/countries-50m.json";
import { useVideoConfig } from "remotion";
import { useStyle } from "../style/StyleProvider";

export type LonLat = [number, number];
export type MapView = { center: LonLat; zoom: number }; // zoom 1 = celý svět na šířku snímku

type Detail = "110m" | "50m";
const topo = (d: Detail) => (d === "50m" ? countries50 : countries110) as unknown as Topology<{ countries: GeometryCollection }>;
const cache = new Map<Detail, { fc: FeatureCollection<Geometry, { name: string }>; borders: ReturnType<typeof mesh> }>();
const load = (d: Detail) => {
  if (!cache.has(d)) {
    const t = topo(d);
    cache.set(d, { fc: feature(t, t.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>, borders: mesh(t, t.objects.countries, (a, b) => a !== b) });
  }
  return cache.get(d)!;
};

export const makeProjection = (view: MapView, w: number, h: number): GeoProjection =>
  geoMercator().scale((w / (2 * Math.PI)) * view.zoom).center(view.center).translate([w / 2, h / 2]);

export type MapTheme = { water: string; land: string; border: string; highlight: string; grid?: string; label: string };
export const useMapTheme = (): MapTheme => {
  const s = useStyle(); const p = s.palette as Record<string, string>;
  return { water: p.bg!, land: p.land ?? p.surface ?? p.bgAlt!, border: p.line ?? p.inkMuted!, highlight: p.accent!, grid: p.line, label: p.ink! };
};

/** Mapa světa pro daný pohled; potomci dostanou projekci a kreslí markery/trasy v souřadnicích snímku. */
export const MapCanvas: React.FC<{ view: MapView; highlight?: string[]; detail?: Detail; grid?: boolean; labels?: boolean; children?: (proj: GeoProjection) => React.ReactNode; landOpacity?: number }> = ({ view, highlight = [], detail, grid = true, labels = false, children, landOpacity = 1 }) => {
  const { width: w, height: h } = useVideoConfig(); const th = useMapTheme(); const s = useStyle();
  const d: Detail = detail ?? (view.zoom > 3 ? "50m" : "110m");
  const proj = useMemo(() => makeProjection(view, w, h), [view.center[0], view.center[1], view.zoom, w, h]);
  const path = useMemo(() => geoPath(proj), [proj]);
  const { fc, borders } = load(d);
  const hi = new Set(highlight);
  const gratD = useMemo(() => path(geoGraticule10()) ?? "", [path]);
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <rect width={w} height={h} fill={th.water} />
      {grid && <path d={gratD} fill="none" stroke={th.grid} strokeWidth={1.5} strokeDasharray="2 6" opacity={0.35} />}
      <g opacity={landOpacity}>
        {fc.features.map((f: Feature<Geometry, { name: string }>, i) => <path key={i} d={path(f) ?? ""} fill={hi.has(f.properties.name) ? th.highlight : th.land} fillOpacity={hi.has(f.properties.name) ? 0.55 : 1} />)}
        <path d={path(borders) ?? ""} fill="none" stroke={th.border} strokeWidth={view.zoom > 3 ? 1.5 : 1} />
      </g>
      {labels && fc.features.filter((f) => hi.has(f.properties.name)).map((f, i) => { const c = path.centroid(f); return <text key={i} x={c[0]} y={c[1]} textAnchor="middle" fontSize={30} fontWeight={700} fill={th.label} style={{ fontFamily: s.type.label.family, textTransform: "uppercase", letterSpacing: "0.12em" }}>{f.properties.name}</text>; })}
      {children?.(proj)}
    </svg>
  );
};
