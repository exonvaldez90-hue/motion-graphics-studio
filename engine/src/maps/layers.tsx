import React from "react";
import type { GeoProjection } from "d3-geo";
import { useStyle } from "../style/StyleProvider";
import { useAnim } from "../primitives";
import type { LonLat } from "./MapCanvas";

/** Čárkovaná trasa s šipkou; kreslí se podle průběhu `k` (0–1). Barva = strana (sideA/sideB) nebo akcent. */
export const RouteLayer: React.FC<{ proj: GeoProjection; path: LonLat[]; k: number; tone?: string; width?: number; label?: string }> = ({ proj, path, k, tone, width = 6, label }) => {
  const s = useStyle(); const col = tone ?? (s.palette as Record<string, string>).accent!;
  const pts = path.map((p) => proj(p)!).filter(Boolean);
  if (pts.length < 2) return null;
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  const total = segs.reduce((a, b) => a + b, 0); let remain = total * k;
  const drawn: [number, number][] = [pts[0]!];
  for (let i = 0; i < segs.length; i++) {
    if (remain >= segs[i]!) { drawn.push(pts[i + 1]!); remain -= segs[i]!; }
    else { const t = remain / segs[i]!; drawn.push([pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * t, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * t]); break; }
  }
  const d = drawn.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const last = drawn[drawn.length - 1]!, prev = drawn[drawn.length - 2] ?? drawn[0]!;
  const ang = (Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180) / Math.PI;
  return (
    <g>
      <path d={d} fill="none" stroke={col} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${width * 2.4} ${width * 1.6}`} />
      {k > 0.02 && <g transform={`translate(${last[0]} ${last[1]}) rotate(${ang})`}><path d={`M0 0 L${-width * 3.4} ${-width * 2} L${-width * 3.4} ${width * 2} Z`} fill={col} /></g>}
      {label && k > 0.5 && <text x={pts[0]![0]} y={pts[0]![1] - 24} fontSize={28} fontWeight={700} fill={col} style={{ fontFamily: s.type.label.family, letterSpacing: "0.1em" }}>{label}</text>}
    </g>
  );
};

export const MarkerLayer: React.FC<{ proj: GeoProjection; markers: { at: LonLat; label?: string; tone?: string }[]; delay?: number }> = ({ proj, markers, delay = 0 }) => {
  const s = useStyle(); const { pop } = useAnim();
  return (
    <g>
      {markers.map((m, i) => {
        const p = proj(m.at); if (!p) return null;
        const k = Math.max(0, Math.min(1.1, pop(delay + i * 6)));
        const col = m.tone ?? (s.palette as Record<string, string>).accent!;
        return (
          <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${k})`}>
            <circle r={28} fill={col} opacity={0.2} /><circle r={11} fill={col} stroke={(s.palette as Record<string, string>).bg} strokeWidth={3} />
            {m.label && <text x={20} y={-18} fontSize={28} fontWeight={700} fill={(s.palette as Record<string, string>).ink} style={{ fontFamily: s.type.label.family, letterSpacing: "0.08em", paintOrder: "stroke", stroke: (s.palette as Record<string, string>).bg, strokeWidth: 6 }}>{m.label}</text>}
          </g>
        );
      })}
    </g>
  );
};
