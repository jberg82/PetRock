"use client";

import React from "react";
import type { OutfitItem, Background } from "@/types/content";

interface RockPreviewProps {
  equippedItems: Partial<Record<string, OutfitItem>>;
  background: Background | null;
  animate?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = { sm: 120, md: 200, lg: 280 };

export default function RockPreview({ equippedItems, background, animate = false, size = "md" }: RockPreviewProps) {
  const dim = SIZE_MAP[size];
  const cx = dim / 2;
  const cy = dim / 2 + dim * 0.05;
  const rx = dim * 0.32;
  const ry = dim * 0.27;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 border-stone-600 shadow-xl ${animate ? "animate-float" : ""}`}
      style={{ width: dim, height: dim }}
    >
      {/* Background layer */}
      <BackgroundLayer bg={background} dim={dim} />

      {/* Rock + outfit SVG */}
      <svg
        viewBox={`0 0 ${dim} ${dim}`}
        width={dim}
        height={dim}
        className="absolute inset-0"
        style={{ overflow: "visible" }}
      >
        {/* Shadow */}
        <ellipse cx={cx} cy={cy + ry + 6} rx={rx * 0.9} ry={6} fill="rgba(0,0,0,0.25)" />

        {/* Rock body */}
        <RockBody cx={cx} cy={cy} rx={rx} ry={ry} />

        {/* Rock face */}
        <RockFace cx={cx} cy={cy} rx={rx} ry={ry} />

        {/* Outfit layers — order: body, accessory, glasses, hat */}
        {equippedItems.body && <BodyLayer item={equippedItems.body} cx={cx} cy={cy} rx={rx} ry={ry} dim={dim} />}
        {equippedItems.accessory && <AccessoryLayer item={equippedItems.accessory} cx={cx} cy={cy} rx={rx} ry={ry} dim={dim} />}
        {equippedItems.glasses && <GlassesLayer item={equippedItems.glasses} cx={cx} cy={cy} rx={rx} ry={ry} dim={dim} />}
        {equippedItems.hat && <HatLayer item={equippedItems.hat} cx={cx} cy={cy} rx={rx} ry={ry} dim={dim} />}
      </svg>
    </div>
  );
}

// ---- Background ----

function BackgroundLayer({ bg, dim }: { bg: Background | null; dim: number }) {
  if (!bg) {
    return <div className="absolute inset-0 bg-gradient-to-b from-sky-300 to-green-300" />;
  }

  const { colors, direction = "to-b", stars, snow, moon, aurora } = bg.asset;
  const gradient =
    colors.length === 2
      ? `linear-gradient(${directionToCss(direction)}, ${colors[0]}, ${colors[1]})`
      : `linear-gradient(${directionToCss(direction)}, ${colors.join(", ")})`;

  return (
    <div className="absolute inset-0" style={{ background: gradient }}>
      {stars && <Stars dim={dim} />}
      {snow && <SnowFlakes dim={dim} />}
      {moon && <Moon dim={dim} />}
      {aurora && <Aurora dim={dim} />}
    </div>
  );
}

function directionToCss(d: string) {
  const map: Record<string, string> = { "to-b": "to bottom", "to-t": "to top", "to-r": "to right", "to-l": "to left" };
  return map[d] ?? "to bottom";
}

function Stars({ dim }: { dim: number }) {
  const stars = Array.from({ length: 20 }, (_, i) => ({
    x: ((i * 137.5) % dim),
    y: ((i * 97.3) % (dim * 0.6)),
    r: i % 3 === 0 ? 1.5 : 1,
  }));
  return (
    <svg className="absolute inset-0" width={dim} height={dim}>
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="white" opacity="0.9" />)}
    </svg>
  );
}

function SnowFlakes({ dim }: { dim: number }) {
  const flakes = Array.from({ length: 12 }, (_, i) => ({
    x: ((i * 57.3) % dim),
    y: ((i * 43.1) % dim),
    size: 4 + (i % 3) * 2,
  }));
  return (
    <svg className="absolute inset-0" width={dim} height={dim}>
      {flakes.map((f, i) => (
        <text key={i} x={f.x} y={f.y} fontSize={f.size} fill="white" opacity="0.7">❄</text>
      ))}
    </svg>
  );
}

function Moon({ dim }: { dim: number }) {
  return (
    <svg className="absolute inset-0" width={dim} height={dim}>
      <circle cx={dim * 0.75} cy={dim * 0.15} r={dim * 0.08} fill="#fffacd" opacity="0.9" />
      <circle cx={dim * 0.78} cy={dim * 0.13} r={dim * 0.065} fill="#1a0a2e" />
    </svg>
  );
}

function Aurora({ dim }: { dim: number }) {
  return (
    <svg className="absolute inset-0" width={dim} height={dim} opacity="0.5">
      <path d={`M 0 ${dim * 0.3} Q ${dim * 0.25} ${dim * 0.1} ${dim * 0.5} ${dim * 0.3} Q ${dim * 0.75} ${dim * 0.5} ${dim} ${dim * 0.2}`}
        stroke="#00FF87" strokeWidth="8" fill="none" />
      <path d={`M 0 ${dim * 0.4} Q ${dim * 0.3} ${dim * 0.2} ${dim * 0.6} ${dim * 0.4} Q ${dim * 0.8} ${dim * 0.55} ${dim} ${dim * 0.3}`}
        stroke="#60efff" strokeWidth="6" fill="none" />
    </svg>
  );
}

// ---- Rock ----

function RockBody({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return (
    <>
      <defs>
        <radialGradient id="rockGrad" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#b0b098" />
          <stop offset="60%" stopColor="#8a8a72" />
          <stop offset="100%" stopColor="#606050" />
        </radialGradient>
        <radialGradient id="rockHighlight" cx="35%" cy="30%" r="40%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      {/* Main rock shape — slightly irregular ellipse */}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#rockGrad)" />
      {/* Surface texture bumps */}
      <ellipse cx={cx - rx * 0.25} cy={cy - ry * 0.3} rx={rx * 0.12} ry={ry * 0.08} fill="rgba(0,0,0,0.07)" />
      <ellipse cx={cx + rx * 0.35} cy={cy + ry * 0.2} rx={rx * 0.08} ry={ry * 0.06} fill="rgba(0,0,0,0.07)" />
      {/* Highlight */}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#rockHighlight)" />
    </>
  );
}

function RockFace({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  const eyeY = cy - ry * 0.1;
  const eyeSpacing = rx * 0.32;
  const eyeRx = rx * 0.1;
  const eyeRy = ry * 0.12;
  const mouthY = cy + ry * 0.3;
  const mouthW = rx * 0.4;

  return (
    <>
      {/* Eyes */}
      <ellipse cx={cx - eyeSpacing} cy={eyeY} rx={eyeRx} ry={eyeRy} fill="#333" />
      <ellipse cx={cx + eyeSpacing} cy={eyeY} rx={eyeRx} ry={eyeRy} fill="#333" />
      {/* Eye shine */}
      <ellipse cx={cx - eyeSpacing + eyeRx * 0.3} cy={eyeY - eyeRy * 0.3} rx={eyeRx * 0.3} ry={eyeRy * 0.3} fill="white" opacity="0.8" />
      <ellipse cx={cx + eyeSpacing + eyeRx * 0.3} cy={eyeY - eyeRy * 0.3} rx={eyeRx * 0.3} ry={eyeRy * 0.3} fill="white" opacity="0.8" />
      {/* Smile */}
      <path
        d={`M ${cx - mouthW} ${mouthY} Q ${cx} ${mouthY + ry * 0.2} ${cx + mouthW} ${mouthY}`}
        stroke="#333"
        strokeWidth={Math.max(1.5, rx * 0.04)}
        fill="none"
        strokeLinecap="round"
      />
    </>
  );
}

// ---- Outfit layers ----

function HatLayer({ item, cx, cy, rx, ry, dim }: LayerProps) {
  const { shape, color, accentColor = "#888" } = item.asset;
  const hatY = cy - ry - 4;

  switch (shape) {
    case "tophat": {
      const brimW = rx * 1.1;
      const crownW = rx * 0.65;
      const crownH = ry * 0.85;
      return (
        <g>
          <rect x={cx - crownW / 2} y={hatY - crownH} width={crownW} height={crownH} rx={4} fill={color} />
          <rect x={cx - brimW / 2} y={hatY - 6} width={brimW} height={10} rx={3} fill={color} />
          <rect x={cx - crownW / 2 + 2} y={hatY - crownH + crownH * 0.35} width={crownW - 4} height={8} fill={accentColor} opacity="0.8" />
        </g>
      );
    }
    case "beanie": {
      return (
        <g>
          <ellipse cx={cx} cy={hatY} rx={rx * 0.85} ry={ry * 0.55} fill={color} />
          <ellipse cx={cx} cy={hatY - ry * 0.3} rx={rx * 0.55} ry={ry * 0.35} fill={color} />
          <circle cx={cx} cy={hatY - ry * 0.7} r={rx * 0.12} fill={accentColor} />
          <rect x={cx - rx * 0.85} y={hatY - 5} width={rx * 1.7} height={10} rx={4} fill={accentColor} opacity="0.6" />
        </g>
      );
    }
    case "crown": {
      const cw = rx * 0.85;
      const ch = ry * 0.6;
      return (
        <g>
          <rect x={cx - cw / 2} y={hatY - ch} width={cw} height={ch} fill={color} rx={2} />
          {/* Crown points */}
          {[-1, -0.33, 0.33, 1].map((t, i) => (
            <polygon
              key={i}
              points={`${cx + t * cw * 0.45},${hatY - ch} ${cx + t * cw * 0.45 - cw * 0.12},${hatY - ch - ry * 0.35} ${cx + t * cw * 0.45 + cw * 0.12},${hatY - ch - ry * 0.35}`}
              fill={color}
            />
          ))}
          {/* Gems */}
          {[-0.33, 0.33].map((t, i) => (
            <circle key={i} cx={cx + t * cw * 0.5} cy={hatY - ch * 0.5} r={4} fill={accentColor} />
          ))}
        </g>
      );
    }
    case "witchhat": {
      const bW = rx * 1.1;
      return (
        <g>
          <polygon
            points={`${cx},${hatY - ry * 1.2} ${cx - bW / 2},${hatY} ${cx + bW / 2},${hatY}`}
            fill={color}
          />
          <ellipse cx={cx} cy={hatY} rx={bW / 2} ry={8} fill={color} />
          <ellipse cx={cx} cy={hatY - ry * 0.6} rx={rx * 0.25} ry={ry * 0.08} fill={accentColor} opacity="0.8" />
        </g>
      );
    }
    case "santahat": {
      return (
        <g>
          <polygon
            points={`${cx},${hatY - ry * 1.0} ${cx - rx * 0.7},${hatY} ${cx + rx * 0.7},${hatY}`}
            fill={color}
          />
          <ellipse cx={cx} cy={hatY} rx={rx * 0.75} ry={8} fill={accentColor} />
          <circle cx={cx + rx * 0.1} cy={hatY - ry * 1.05} r={8} fill={accentColor} />
        </g>
      );
    }
    case "partyhat": {
      return (
        <g>
          <polygon
            points={`${cx},${hatY - ry * 0.9} ${cx - rx * 0.55},${hatY} ${cx + rx * 0.55},${hatY}`}
            fill={color}
          />
          {/* Polka dots */}
          {[
            [cx - 5, hatY - ry * 0.3],
            [cx + 8, hatY - ry * 0.55],
            [cx - 10, hatY - ry * 0.6],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={4} fill={accentColor} opacity="0.9" />
          ))}
          <ellipse cx={cx} cy={hatY} rx={rx * 0.6} ry={6} fill={accentColor} opacity="0.7" />
        </g>
      );
    }
    default:
      return null;
  }
  void dim;
}

function GlassesLayer({ item, cx, cy, rx, ry, dim }: LayerProps) {
  const { shape, color, accentColor = color } = item.asset;
  const glassY = cy - ry * 0.1;
  const frameW = rx * 0.28;

  switch (shape) {
    case "roundglasses": {
      return (
        <g stroke={color} strokeWidth={Math.max(2, rx * 0.05)} fill="none">
          <circle cx={cx - rx * 0.32} cy={glassY} r={frameW} />
          <circle cx={cx + rx * 0.32} cy={glassY} r={frameW} />
          <line x1={cx - rx * 0.32 + frameW} y1={glassY} x2={cx + rx * 0.32 - frameW} y2={glassY} stroke={accentColor} />
          {/* Arms */}
          <line x1={cx - rx * 0.32 - frameW} y1={glassY} x2={cx - rx * 0.85} y2={glassY - ry * 0.15} />
          <line x1={cx + rx * 0.32 + frameW} y1={glassY} x2={cx + rx * 0.85} y2={glassY - ry * 0.15} />
        </g>
      );
    }
    case "shades": {
      return (
        <g>
          <rect x={cx - rx * 0.7} y={glassY - ry * 0.12} width={rx * 0.55} height={ry * 0.22} rx={4} fill={color} opacity="0.9" />
          <rect x={cx + rx * 0.15} y={glassY - ry * 0.12} width={rx * 0.55} height={ry * 0.22} rx={4} fill={color} opacity="0.9" />
          <rect x={cx - rx * 0.15} y={glassY - ry * 0.06} width={rx * 0.3} height={ry * 0.1} fill={accentColor} opacity="0.6" />
          <line x1={cx - rx * 0.7} y1={glassY} x2={cx - rx * 0.9} y2={glassY - ry * 0.1} stroke={accentColor} strokeWidth="2" />
          <line x1={cx + rx * 0.7} y1={glassY} x2={cx + rx * 0.9} y2={glassY - ry * 0.1} stroke={accentColor} strokeWidth="2" />
        </g>
      );
    }
    case "monocle": {
      return (
        <g>
          <circle cx={cx + rx * 0.3} cy={glassY} r={frameW * 0.9} stroke={color} strokeWidth={Math.max(2, rx * 0.05)} fill="rgba(255,250,205,0.2)" />
          <line x1={cx + rx * 0.3 + frameW * 0.9} y1={glassY + frameW * 0.9} x2={cx + rx * 0.6} y2={glassY + ry * 0.5} stroke={color} strokeWidth="2" />
        </g>
      );
    }
    case "heartglasses": {
      const hx1 = cx - rx * 0.32;
      const hx2 = cx + rx * 0.32;
      return (
        <g fill={color} opacity="0.9">
          <path d={heartPath(hx1, glassY - ry * 0.02, frameW * 0.85)} />
          <path d={heartPath(hx2, glassY - ry * 0.02, frameW * 0.85)} />
          <line x1={hx1 + frameW * 0.6} y1={glassY} x2={hx2 - frameW * 0.6} y2={glassY} stroke={accentColor} strokeWidth="2" fill="none" />
        </g>
      );
    }
    case "spookyglasses": {
      return (
        <g fill={color} opacity="0.9">
          {/* Star-shaped */}
          <polygon points={starPoints(cx - rx * 0.35, glassY, frameW * 0.85, 6)} />
          <polygon points={starPoints(cx + rx * 0.35, glassY, frameW * 0.85, 6)} />
          <line x1={cx - rx * 0.35 + frameW * 0.85} y1={glassY} x2={cx + rx * 0.35 - frameW * 0.85} y2={glassY} stroke={accentColor} strokeWidth="2" fill="none" />
        </g>
      );
    }
    case "xmasglasses": {
      return (
        <g stroke={color} strokeWidth={Math.max(2, rx * 0.05)} fill="rgba(255,255,255,0.1)">
          <circle cx={cx - rx * 0.32} cy={glassY} r={frameW} />
          <circle cx={cx + rx * 0.32} cy={glassY} r={frameW} />
          <line x1={cx - rx * 0.32 + frameW} y1={glassY} x2={cx + rx * 0.32 - frameW} y2={glassY} stroke={accentColor} strokeWidth="2" />
          {/* Holly decoration */}
          <circle cx={cx} cy={glassY - 6} r={4} fill="#cc0000" />
          <ellipse cx={cx - 5} cy={glassY - 4} rx={5} ry={3} fill="#228B22" />
          <ellipse cx={cx + 5} cy={glassY - 4} rx={5} ry={3} fill="#228B22" />
        </g>
      );
    }
    default:
      return null;
  }
  void dim;
}

function BodyLayer({ item, cx, cy, rx, ry, dim }: LayerProps) {
  const { shape, color, accentColor = "#888" } = item.asset;
  const bodyY = cy + ry * 0.6;
  const bodyW = rx * 1.3;

  switch (shape) {
    case "cape": {
      return (
        <g>
          <path
            d={`M ${cx - rx * 0.5} ${cy + ry * 0.3} L ${cx - bodyW * 0.6} ${bodyY + ry * 0.8} Q ${cx} ${bodyY + ry * 1.1} ${cx + bodyW * 0.6} ${bodyY + ry * 0.8} L ${cx + rx * 0.5} ${cy + ry * 0.3}`}
            fill={color}
          />
          <path
            d={`M ${cx - rx * 0.25} ${cy + ry * 0.3} L ${cx - bodyW * 0.3} ${bodyY + ry * 0.7} Q ${cx} ${bodyY + ry * 0.85} ${cx + bodyW * 0.3} ${bodyY + ry * 0.7} L ${cx + rx * 0.25} ${cy + ry * 0.3}`}
            fill={accentColor}
            opacity="0.5"
          />
        </g>
      );
    }
    case "tuxedo": {
      return (
        <g>
          <path
            d={`M ${cx - rx * 0.7} ${cy + ry * 0.5} Q ${cx - rx * 0.8} ${bodyY + ry * 0.5} ${cx - rx * 0.5} ${bodyY + ry * 0.6} L ${cx + rx * 0.5} ${bodyY + ry * 0.6} Q ${cx + rx * 0.8} ${bodyY + ry * 0.5} ${cx + rx * 0.7} ${cy + ry * 0.5}`}
            fill={color}
          />
          {/* Lapels */}
          <polygon points={`${cx - 10},${cy + ry * 0.5} ${cx},${cy + ry * 0.7} ${cx - rx * 0.4},${cy + ry * 0.5}`} fill={accentColor} />
          <polygon points={`${cx + 10},${cy + ry * 0.5} ${cx},${cy + ry * 0.7} ${cx + rx * 0.4},${cy + ry * 0.5}`} fill={accentColor} />
          {/* Buttons */}
          {[0.55, 0.7, 0.85].map((t, i) => (
            <circle key={i} cx={cx} cy={cy + ry * t + ry * 0.1} r={3} fill={accentColor} />
          ))}
        </g>
      );
    }
    case "sweater": {
      return (
        <g>
          <path
            d={`M ${cx - rx * 0.8} ${cy + ry * 0.4} Q ${cx - rx * 0.9} ${bodyY + ry * 0.5} ${cx - rx * 0.5} ${bodyY + ry * 0.65} L ${cx + rx * 0.5} ${bodyY + ry * 0.65} Q ${cx + rx * 0.9} ${bodyY + ry * 0.5} ${cx + rx * 0.8} ${cy + ry * 0.4}`}
            fill={color}
          />
          {/* Pattern stripes */}
          {[0.5, 0.65, 0.8].map((t, i) => (
            <line key={i} x1={cx - rx * 0.85} y1={cy + ry * t + ry * 0.05} x2={cx + rx * 0.85} y2={cy + ry * t + ry * 0.05} stroke={accentColor} strokeWidth="4" strokeLinecap="round" opacity="0.5" />
          ))}
        </g>
      );
    }
    case "ghostsheet": {
      return (
        <g>
          <path
            d={`M ${cx - rx * 0.9} ${cy + ry * 0.2} Q ${cx - rx * 1.0} ${bodyY + ry * 0.3} ${cx - rx * 0.7} ${bodyY + ry * 0.6} Q ${cx - rx * 0.4} ${bodyY + ry * 0.8} ${cx} ${bodyY + ry * 0.65} Q ${cx + rx * 0.4} ${bodyY + ry * 0.8} ${cx + rx * 0.7} ${bodyY + ry * 0.6} Q ${cx + rx * 1.0} ${bodyY + ry * 0.3} ${cx + rx * 0.9} ${cy + ry * 0.2}`}
            fill={color}
            opacity="0.85"
          />
          {/* Ghost eyes */}
          <ellipse cx={cx - rx * 0.2} cy={cy + ry * 0.5} rx={rx * 0.1} ry={ry * 0.12} fill="#333" />
          <ellipse cx={cx + rx * 0.2} cy={cy + ry * 0.5} rx={rx * 0.1} ry={ry * 0.12} fill="#333" />
        </g>
      );
    }
    case "elfoutfit": {
      return (
        <g>
          <path
            d={`M ${cx - rx * 0.75} ${cy + ry * 0.35} Q ${cx - rx * 0.85} ${bodyY + ry * 0.5} ${cx - rx * 0.5} ${bodyY + ry * 0.65} L ${cx + rx * 0.5} ${bodyY + ry * 0.65} Q ${cx + rx * 0.85} ${bodyY + ry * 0.5} ${cx + rx * 0.75} ${cy + ry * 0.35}`}
            fill={color}
          />
          {/* Belt */}
          <rect x={cx - rx * 0.8} y={cy + ry * 0.75} width={rx * 1.6} height={10} fill="#333" />
          <rect x={cx - 8} y={cy + ry * 0.75 - 2} width={16} height={14} fill={accentColor} rx={2} />
          {/* Buttons */}
          <circle cx={cx} cy={cy + ry * 0.5} r={4} fill={accentColor} />
          <circle cx={cx} cy={cy + ry * 0.62} r={4} fill={accentColor} />
        </g>
      );
    }
    case "rainbowjacket": {
      const stripes = ["#FF0000", "#FF7F00", "#FFFF00", "#00FF00", "#0000FF", "#8B00FF"];
      return (
        <g>
          <path
            d={`M ${cx - rx * 0.8} ${cy + ry * 0.4} Q ${cx - rx * 0.9} ${bodyY + ry * 0.5} ${cx - rx * 0.5} ${bodyY + ry * 0.65} L ${cx + rx * 0.5} ${bodyY + ry * 0.65} Q ${cx + rx * 0.9} ${bodyY + ry * 0.5} ${cx + rx * 0.8} ${cy + ry * 0.4}`}
            fill="url(#rainbowGrad)"
          />
          <defs>
            <linearGradient id="rainbowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              {stripes.map((c, i) => (
                <stop key={i} offset={`${(i / (stripes.length - 1)) * 100}%`} stopColor={c} />
              ))}
            </linearGradient>
          </defs>
        </g>
      );
    }
    default:
      return null;
  }
  void dim;
}

function AccessoryLayer({ item, cx, cy, rx, ry, dim }: LayerProps) {
  const { shape, color, accentColor = "#888" } = item.asset;
  const accY = cy + ry * 0.45;

  switch (shape) {
    case "bowtie": {
      return (
        <g fill={color}>
          <polygon points={`${cx - 2},${accY} ${cx - rx * 0.35},${accY - ry * 0.15} ${cx - rx * 0.35},${accY + ry * 0.15}`} />
          <polygon points={`${cx + 2},${accY} ${cx + rx * 0.35},${accY - ry * 0.15} ${cx + rx * 0.35},${accY + ry * 0.15}`} />
          <ellipse cx={cx} cy={accY} rx={rx * 0.07} ry={ry * 0.07} fill={accentColor} />
        </g>
      );
    }
    case "scarf": {
      return (
        <g>
          <path
            d={`M ${cx - rx * 0.9} ${cy + ry * 0.35} Q ${cx} ${cy + ry * 0.55} ${cx + rx * 0.9} ${cy + ry * 0.35}`}
            stroke={color}
            strokeWidth={Math.max(8, ry * 0.2)}
            fill="none"
            strokeLinecap="round"
          />
          <line x1={cx + rx * 0.6} y1={cy + ry * 0.42} x2={cx + rx * 0.5} y2={cy + ry * 0.8} stroke={color} strokeWidth={Math.max(6, ry * 0.15)} strokeLinecap="round" />
          <line x1={cx + rx * 0.7} y1={cy + ry * 0.4} x2={cx + rx * 0.65} y2={cy + ry * 0.75} stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    }
    case "medal": {
      const medalY = cy + ry * 0.55;
      return (
        <g>
          <line x1={cx} y1={cy + ry * 0.3} x2={cx} y2={medalY} stroke={accentColor} strokeWidth="3" />
          <circle cx={cx} cy={medalY} r={ry * 0.2} fill={color} />
          <circle cx={cx} cy={medalY} r={ry * 0.14} fill={accentColor} opacity="0.5" />
          <text x={cx} y={medalY + 5} textAnchor="middle" fontSize={ry * 0.18} fill="#333">1</text>
        </g>
      );
    }
    case "pumpkin": {
      const pumpY = cy + ry * 0.65;
      return (
        <g>
          <ellipse cx={cx - 5} cy={pumpY} rx={rx * 0.16} ry={ry * 0.2} fill={color} />
          <ellipse cx={cx + 5} cy={pumpY} rx={rx * 0.16} ry={ry * 0.2} fill={color} />
          <ellipse cx={cx} cy={pumpY - ry * 0.03} rx={rx * 0.12} ry={ry * 0.18} fill={color} />
          <path d={`M ${cx - 5} ${pumpY - ry * 0.18} Q ${cx} ${pumpY - ry * 0.3} ${cx + 5} ${pumpY - ry * 0.18}`} stroke={accentColor} strokeWidth="2" fill="none" />
          {/* Jack face */}
          <polygon points={`${cx - 4},${pumpY - 5} ${cx - 1},${pumpY - 8} ${cx + 2},${pumpY - 5}`} fill="#1a0a2e" />
          <polygon points={`${cx + 2},${pumpY - 5} ${cx + 5},${pumpY - 8} ${cx + 7},${pumpY - 5}`} fill="#1a0a2e" />
          <path d={`M ${cx - 5} ${pumpY + 2} Q ${cx} ${pumpY + 7} ${cx + 5} ${pumpY + 2}`} stroke="#1a0a2e" strokeWidth="2" fill="none" />
        </g>
      );
    }
    case "snowflake": {
      return (
        <g stroke={color} strokeWidth="2" fill="none">
          <line x1={cx} y1={cy + ry * 0.45} x2={cx} y2={cy + ry * 0.85} />
          <line x1={cx - rx * 0.2} y1={cy + ry * 0.55} x2={cx + rx * 0.2} y2={cy + ry * 0.75} />
          <line x1={cx + rx * 0.2} y1={cy + ry * 0.55} x2={cx - rx * 0.2} y2={cy + ry * 0.75} />
          <circle cx={cx} cy={cy + ry * 0.65} r={rx * 0.07} fill={accentColor} />
        </g>
      );
    }
    case "star": {
      const starY = cy + ry * 0.6;
      return (
        <g fill={color}>
          <polygon points={starPoints(cx, starY, rx * 0.22, 5)} />
          <circle cx={cx} cy={starY} r={rx * 0.08} fill={accentColor} opacity="0.7" />
        </g>
      );
    }
    default:
      return null;
  }
  void dim;
}

// ---- Util ----

interface LayerProps {
  item: OutfitItem;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  dim: number;
}

function heartPath(cx: number, cy: number, r: number): string {
  const s = r * 0.9;
  return `M ${cx} ${cy + s * 0.35} C ${cx} ${cy + s * 0.7}, ${cx - s * 1.2} ${cy + s * 0.7}, ${cx - s * 1.2} ${cy} C ${cx - s * 1.2} ${cy - s * 0.7}, ${cx} ${cy - s * 0.7}, ${cx} ${cy - s * 0.1} C ${cx} ${cy - s * 0.7}, ${cx + s * 1.2} ${cy - s * 0.7}, ${cx + s * 1.2} ${cy} C ${cx + s * 1.2} ${cy + s * 0.7}, ${cx} ${cy + s * 0.7}, ${cx} ${cy + s * 0.35} Z`;
}

function starPoints(cx: number, cy: number, r: number, n: number): string {
  const points: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const angle = (Math.PI / n) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.45;
    points.push(`${cx + Math.cos(angle) * radius},${cy + Math.sin(angle) * radius}`);
  }
  return points.join(" ");
}
