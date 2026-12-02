import React from 'react';
import { LauncherConfig } from '../types/launcher';

export type LiquidGlassRole =
  | 'dock'
  | 'widget'
  | 'folder'
  | 'icon'
  | 'pill'
  | 'card';

export type LiquidGlassSettings = Pick<
  LauncherConfig,
  | 'liquidGlassEnabled'
  | 'liquidGlassBlur'
  | 'liquidGlassOpacity'
  | 'liquidGlassHighlight'
  | 'liquidGlassSaturation'
  | 'liquidGlassTint'
>;

function parseHexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = (hex || '#FFFFFF').replace('#', '').trim();
  if (clean.length !== 6) return { r: 255, g: 255, b: 255 };
  const num = Number.parseInt(clean, 16);
  if (Number.isNaN(num)) return { r: 255, g: 255, b: 255 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function isLiquidGlassActive(config: Pick<LauncherConfig, 'liquidGlassEnabled' | 'iconStyle'>): boolean {
  return Boolean(config.liquidGlassEnabled);
}

export function getLiquidGlassSurface(
  settings: LiquidGlassSettings,
  role: LiquidGlassRole = 'widget'
): React.CSSProperties {
  const blur = Math.max(4, Math.min(36, settings.liquidGlassBlur ?? 20));
  const opacityPct = Math.max(5, Math.min(65, settings.liquidGlassOpacity ?? 22));
  const highlightPct = Math.max(10, Math.min(100, settings.liquidGlassHighlight ?? 65));
  const saturation = Math.max(100, Math.min(260, settings.liquidGlassSaturation ?? 180));
  const { r, g, b } = parseHexToRgb(settings.liquidGlassTint || '#FFFFFF');

  const baseAlpha = opacityPct / 100;
  const spec = highlightPct / 100;

  const roleBoost =
    role === 'dock'
      ? 1.05
      : role === 'icon'
        ? 0.92
        : role === 'pill'
          ? 0.95
          : role === 'card'
            ? 0.88
            : 1;

  const topAlpha = Math.min(0.68, baseAlpha * 1.38 * roleBoost);
  const midAlpha = Math.min(0.45, baseAlpha * 0.56 * roleBoost);
  const bottomAlpha = Math.min(0.58, baseAlpha * 1.08 * roleBoost);

  const borderAlpha = Math.min(0.85, 0.18 + spec * 0.42);
  const topRimAlpha = Math.min(0.95, 0.25 + spec * 0.62);
  const sideRimAlpha = Math.min(0.7, 0.14 + spec * 0.38);
  const bottomCausticAlpha = Math.min(0.45, 0.08 + spec * 0.26);

  const blurPx =
    role === 'icon'
      ? Math.max(8, Math.round(blur * 0.85))
      : role === 'pill'
        ? Math.max(8, Math.round(blur * 0.78))
        : blur;

  return {
    background: `linear-gradient(138deg, rgba(${r}, ${g}, ${b}, ${topAlpha.toFixed(3)}) 0%, rgba(${r}, ${g}, ${b}, ${midAlpha.toFixed(3)}) 48%, rgba(${r}, ${g}, ${b}, ${bottomAlpha.toFixed(3)}) 100%)`,
    backdropFilter: `blur(${blurPx}px) saturate(${saturation}%) brightness(1.06)`,
    WebkitBackdropFilter: `blur(${blurPx}px) saturate(${saturation}%) brightness(1.06)`,
    border: `1px solid rgba(255, 255, 255, ${borderAlpha.toFixed(3)})`,
    boxShadow: [
      `0 10px 28px rgba(15, 23, 42, ${role === 'icon' ? '0.22' : '0.26'})`,
      `inset 0 1.5px 1px rgba(255, 255, 255, ${topRimAlpha.toFixed(3)})`,
      `inset 1px 0 1px rgba(255, 255, 255, ${sideRimAlpha.toFixed(3)})`,
      `inset 0 -1.5px 2px rgba(255, 255, 255, ${bottomCausticAlpha.toFixed(3)})`,
    ].join(', '),
  };
}
