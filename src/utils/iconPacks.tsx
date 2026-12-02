import React from 'react';
import { IconPackId, IconStyleMode } from '../types/launcher';

export interface IconPackMeta {
  id: IconPackId;
  name: string;
  tagline: string;
  previewFrom: string;
  previewTo: string;
}

export const ICON_PACKS: IconPackMeta[] = [
  {
    id: 'solstice',
    name: 'Solstice Studio',
    tagline: 'Vibrant layered depth & crisp original geometry',
    previewFrom: '#38BDF8',
    previewTo: '#2563EB',
  },
  {
    id: 'aurora',
    name: 'Aurora Pastel',
    tagline: 'Luminous soft gradients with inner glow rings',
    previewFrom: '#A78BFA',
    previewTo: '#F472B6',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Edge',
    tagline: 'Deep anodized slate with precision neon accents',
    previewFrom: '#1E293B',
    previewTo: '#090D16',
  },
  {
    id: 'kanso',
    name: 'Kanso Minimal',
    tagline: 'Nordic architectural monochrome & clean strokes',
    previewFrom: '#F8FAFC',
    previewTo: '#CBD5E1',
  },
];

export interface IconCatalogEntry {
  id: string;
  label: string;
  group: 'system' | 'popular';
  gradientFrom: string;
  gradientTo: string;
  accent: string;
}

export const ICON_PACK_CATALOG: IconCatalogEntry[] = [
  // System Apps (18)
  { id: 'phone', label: 'Phone', group: 'system', gradientFrom: '#34D399', gradientTo: '#16A34A', accent: '#4ADE80' },
  { id: 'messages', label: 'Messages', group: 'system', gradientFrom: '#22C55E', gradientTo: '#15803D', accent: '#86EFAC' },
  { id: 'browser', label: 'Web Browser', group: 'system', gradientFrom: '#38BDF8', gradientTo: '#0284C7', accent: '#7DD3FC' },
  { id: 'camera', label: 'Camera', group: 'system', gradientFrom: '#475569', gradientTo: '#1E293B', accent: '#CBD5E1' },
  { id: 'photos', label: 'Photos', group: 'system', gradientFrom: '#F8FAFC', gradientTo: '#E2E8F0', accent: '#38BDF8' },
  { id: 'weather', label: 'Weather', group: 'system', gradientFrom: '#3B82F6', gradientTo: '#1D4ED8', accent: '#FBBF24' },
  { id: 'clock', label: 'Clock', group: 'system', gradientFrom: '#1E293B', gradientTo: '#0F172A', accent: '#F59E0B' },
  { id: 'notes', label: 'Notes', group: 'system', gradientFrom: '#FACC15', gradientTo: '#CA8A04', accent: '#FEF08A' },
  { id: 'calculator', label: 'Calculator', group: 'system', gradientFrom: '#334155', gradientTo: '#0F172A', accent: '#F59E0B' },
  { id: 'calendar', label: 'Calendar', group: 'system', gradientFrom: '#FFFFFF', gradientTo: '#F1F5F9', accent: '#EF4444' },
  { id: 'music', label: 'Music', group: 'system', gradientFrom: '#FB7185', gradientTo: '#E11D48', accent: '#FDA4AF' },
  { id: 'settings', label: 'Settings', group: 'system', gradientFrom: '#64748B', gradientTo: '#334155', accent: '#E2E8F0' },
  { id: 'files', label: 'Files', group: 'system', gradientFrom: '#60A5FA', gradientTo: '#1D4ED8', accent: '#BFDBFE' },
  { id: 'compass', label: 'Compass', group: 'system', gradientFrom: '#0F172A', gradientTo: '#334155', accent: '#F87171' },
  { id: 'maps', label: 'Maps', group: 'system', gradientFrom: '#34D399', gradientTo: '#0284C7', accent: '#93C5FD' },
  { id: 'wallet', label: 'Wallet', group: 'system', gradientFrom: '#1E293B', gradientTo: '#020617', accent: '#38BDF8' },
  { id: 'mail', label: 'Mail', group: 'system', gradientFrom: '#38BDF8', gradientTo: '#0369A1', accent: '#BAE6FD' },
  { id: 'store', label: 'App Hub', group: 'system', gradientFrom: '#2563EB', gradientTo: '#1E40AF', accent: '#93C5FD' },

  // Popular Apps — 100% Original Copyright-Free Geometric Emblems (14)
  { id: 'chat-pulse', label: 'Social Chat', group: 'popular', gradientFrom: '#2DD4BF', gradientTo: '#0D9488', accent: '#99F6E4' },
  { id: 'stream-reel', label: 'Video Stream', group: 'popular', gradientFrom: '#F43F5E', gradientTo: '#BE123C', accent: '#FECDD3' },
  { id: 'short-clips', label: 'Short Reels', group: 'popular', gradientFrom: '#0F172A', gradientTo: '#312E81', accent: '#22D3EE' },
  { id: 'sound-wave', label: 'Audio Flow', group: 'popular', gradientFrom: '#10B981', gradientTo: '#047857', accent: '#6EE7B7' },
  { id: 'snap-lens', label: 'Lens Feed', group: 'popular', gradientFrom: '#EC4899', gradientTo: '#8B5CF6', accent: '#FBCFE8' },
  { id: 'cloud-vault', label: 'Cloud Drive', group: 'popular', gradientFrom: '#38BDF8', gradientTo: '#6366F1', accent: '#C7D2FE' },
  { id: 'work-meet', label: 'Video Meet', group: 'popular', gradientFrom: '#0EA5E9', gradientTo: '#0369A1', accent: '#7DD3FC' },
  { id: 'code-forge', label: 'Code Studio', group: 'popular', gradientFrom: '#1E293B', gradientTo: '#0F172A', accent: '#38BDF8' },
  { id: 'game-arcade', label: 'Arcade Hub', group: 'popular', gradientFrom: '#8B5CF6', gradientTo: '#5B21B6', accent: '#DDD6FE' },
  { id: 'pod-cast', label: 'Podcasts', group: 'popular', gradientFrom: '#A855F7', gradientTo: '#6D28D9', accent: '#E9D5FF' },
  { id: 'shop-crate', label: 'Shop Bag', group: 'popular', gradientFrom: '#F97316', gradientTo: '#C2410C', accent: '#FED7AA' },
  { id: 'pay-shield', label: 'Pay Vault', group: 'popular', gradientFrom: '#0284C7', gradientTo: '#1E3A8A', accent: '#7DD3FC' },
  { id: 'ai-prism', label: 'Spark AI', group: 'popular', gradientFrom: '#6366F1', gradientTo: '#EC4899', accent: '#F5D0FE' },
  { id: 'doc-sheet', label: 'Doc Sheets', group: 'popular', gradientFrom: '#10B981', gradientTo: '#0D9488', accent: '#A7F3D0' },
];

export function getPackSurfaceColors(
  pack: IconPackId,
  entry: IconCatalogEntry | undefined,
  fallbackFrom: string,
  fallbackTo: string
): { from: string; to: string; glyph: string } {
  const baseFrom = entry?.gradientFrom ?? fallbackFrom;
  const baseTo = entry?.gradientTo ?? fallbackTo;
  const accent = entry?.accent ?? '#38BDF8';

  switch (pack) {
    case 'aurora':
      return {
        from: mixHex(baseFrom, '#F8FAFC', 0.25),
        to: mixHex(baseTo, '#8B5CF6', 0.28),
        glyph: '#FFFFFF',
      };
    case 'obsidian':
      return {
        from: '#1E2430',
        to: '#0B0F17',
        glyph: accent,
      };
    case 'kanso':
      return {
        from: '#F8FAFC',
        to: '#E2E8F0',
        glyph: '#0F172A',
      };
    case 'solstice':
    default:
      return {
        from: baseFrom,
        to: baseTo,
        glyph: baseFrom.toUpperCase() === '#FFFFFF' || baseFrom.toUpperCase() === '#F8FAFC'
          ? '#0F172A'
          : '#FFFFFF',
      };
  }
}

function mixHex(hexA: string, hexB: string, ratio: number): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  if (!a || !b) return hexA;
  const r = Math.round(a.r + (b.r - a.r) * ratio);
  const g = Math.round(a.g + (b.g - a.g) * ratio);
  const bl = Math.round(a.b + (b.b - a.b) * ratio);
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return null;
  const num = Number.parseInt(clean, 16);
  if (Number.isNaN(num)) return null;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function toHex(n: number): string {
  return Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
}

export function renderBespokePackVector(
  iconId: string,
  size: number,
  color: string,
  accent: string,
  iconStyle: IconStyleMode,
  pack: IconPackId
): React.ReactNode | null {
  const s = Math.round(size * 0.56);
  const sw = pack === 'kanso' ? 1.85 : 2.1;
  const isClear = iconStyle === 'liquid-glass';
  const isDark = iconStyle === 'dark';
  const isTinted = iconStyle === 'tinted';
  const secondary = isClear
    ? accent
    : isTinted
      ? color
      : isDark
        ? accent
        : pack === 'kanso'
          ? '#64748B'
          : 'rgba(255,255,255,0.42)';

  const svgProps = {
    width: s,
    height: s,
    viewBox: '0 0 32 32',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
  };

  switch (iconId) {
    case 'phone':
      return (
        <svg {...svgProps}>
          <path
            d="M9.2 6.5C10.1 6.5 11.1 7.1 11.6 8.2L12.7 10.6C13.1 11.5 12.9 12.6 12.2 13.3L10.9 14.5C12.2 17.2 14.4 19.4 17.1 20.7L18.3 19.4C19 18.7 20.1 18.5 21 18.9L23.4 20C24.5 20.5 25.1 21.5 25.1 22.4C25.1 24.4 23.4 25.9 21.4 25.7C13.3 25 6.9 18.6 6.2 10.5C6 8.5 7.5 6.5 9.2 6.5Z"
            fill={isDark || isTinted ? 'none' : color}
            fillOpacity={isClear ? 0.92 : 1}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d="M17.5 7.5C21.1 8 24 10.9 24.5 14.5"
            stroke={secondary}
            strokeWidth={sw}
            strokeLinecap="round"
          />
          <path
            d="M17.5 11.3C19.3 11.7 20.7 13.1 21.1 14.9"
            stroke={secondary}
            strokeWidth={sw}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'messages':
      return (
        <svg {...svgProps}>
          <path
            d="M6.5 14.5C6.5 9.8 10.8 6.2 16 6.2C21.2 6.2 25.5 9.8 25.5 14.5C25.5 19.2 21.2 22.8 16 22.8C14.3 22.8 12.7 22.4 11.3 21.7L7 23.8L8.3 19.8C7.2 18.3 6.5 16.5 6.5 14.5Z"
            fill={isDark || isTinted ? 'none' : color}
            fillOpacity={isClear ? 0.92 : 1}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <circle cx="12" cy="14.5" r="1.4" fill={isClear ? '#FFFFFF' : isDark || isTinted ? color : accent} />
          <circle cx="16" cy="14.5" r="1.4" fill={isClear ? '#FFFFFF' : isDark || isTinted ? color : accent} />
          <circle cx="20" cy="14.5" r="1.4" fill={isClear ? '#FFFFFF' : isDark || isTinted ? color : accent} />
        </svg>
      );

    case 'browser':
      return (
        <svg {...svgProps}>
          <circle cx="16" cy="16" r="10.2" stroke={color} strokeWidth={sw} />
          <ellipse cx="16" cy="16" rx="4.8" ry="10.2" stroke={secondary} strokeWidth={1.6} />
          <path d="M6.3 16H25.7" stroke={secondary} strokeWidth={1.6} />
          <path
            d="M16 10.6L18.2 15.2L22 16L18.2 16.8L16 21.4L13.8 16.8L10 16L13.8 15.2L16 10.6Z"
            fill={color}
          />
        </svg>
      );

    case 'camera':
      return (
        <svg {...svgProps}>
          <rect x="4.8" y="9" width="22.4" height="16.2" rx="4.5" stroke={color} strokeWidth={sw} />
          <path d="M11 9L12.6 6.2H19.4L21 9" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
          <circle cx="16" cy="17.1" r="4.6" stroke={color} strokeWidth={sw} />
          <circle cx="16" cy="17.1" r="1.9" fill={secondary} />
          <circle cx="22.6" cy="12.6" r="1.2" fill={isClear ? '#FBBF24' : color} />
        </svg>
      );

    case 'photos':
      return (
        <svg {...svgProps}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
            const palette = ['#F43F5E', '#FB923C', '#FACC15', '#4ADE80', '#2DD4BF', '#38BDF8', '#818CF8', '#E879F9'];
            const fill = isTinted
              ? color
              : pack === 'kanso' && !isClear
                ? (idx % 2 === 0 ? '#0F172A' : '#64748B')
                : palette[idx];
            return (
              <ellipse
                key={deg}
                cx="16"
                cy="9.2"
                rx="2.6"
                ry="4.7"
                fill={fill}
                fillOpacity={isTinted ? (idx % 2 === 0 ? 0.92 : 0.55) : 0.95}
                transform={`rotate(${deg} 16 16)`}
              />
            );
          })}
          <circle cx="16" cy="16" r="2.2" fill={isTinted ? '#090D16' : '#FFFFFF'} />
        </svg>
      );

    case 'weather':
      return (
        <svg {...svgProps}>
          <circle cx="12.5" cy="12" r="4.5" fill={isTinted ? color : '#FBBF24'} />
          <path
            d="M11 23.2H22.2C24.6 23.2 26.5 21.4 26.5 19.1C26.5 17 24.9 15.3 22.8 15C22.1 12.1 19.5 10 16.4 10C13 10 10.3 12.6 10 15.9C7.8 16.3 6.2 18.1 6.2 20.2C6.2 22 8.2 23.2 11 23.2Z"
            fill={isDark || isTinted ? 'none' : isClear ? '#E0F2FE' : color}
            stroke={isClear ? '#38BDF8' : color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'music':
      return (
        <svg {...svgProps}>
          <path d="M12.5 21V9.2L23.5 6.8V18.5" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12.5 13L23.5 10.6" stroke={secondary} strokeWidth={1.8} strokeLinecap="round" />
          <circle cx="9.8" cy="21.8" r="3.1" fill={isClear || isDark || isTinted ? 'none' : color} stroke={color} strokeWidth={sw} />
          <circle cx="20.8" cy="19.3" r="3.1" fill={isClear || isDark || isTinted ? 'none' : color} stroke={color} strokeWidth={sw} />
        </svg>
      );

    case 'notes':
      return (
        <svg {...svgProps}>
          <rect x="6.5" y="5.5" width="19" height="21" rx="4" stroke={color} strokeWidth={sw} />
          <path d="M6.5 11H25.5" stroke={color} strokeWidth={sw} />
          <path d="M10.5 15.5H21.5M10.5 19.5H18" stroke={secondary} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );

    case 'settings':
      return (
        <svg {...svgProps}>
          <circle cx="16" cy="16" r="4.2" stroke={color} strokeWidth={sw} />
          <path
            d="M16 5.5V8M16 24V26.5M5.5 16H8M24 16H26.5M8.6 8.6L10.4 10.4M21.6 21.6L23.4 23.4M23.4 8.6L21.6 10.4M10.4 21.6L8.6 23.4"
            stroke={color}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <circle cx="16" cy="16" r="8.8" stroke={secondary} strokeWidth={1.5} strokeDasharray="3 2.5" />
        </svg>
      );

    case 'files':
      return (
        <svg {...svgProps}>
          <path
            d="M5.5 10.5C5.5 8.8 6.8 7.5 8.5 7.5H13.2L15.4 10H23.5C25.2 10 26.5 11.3 26.5 13V22C26.5 23.7 25.2 25 23.5 25H8.5C6.8 25 5.5 23.7 5.5 22V10.5Z"
            fill={isClear || isDark || isTinted ? 'none' : color}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M9.5 14.2H22.5" stroke={secondary} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      );

    case 'compass':
      return (
        <svg {...svgProps}>
          <circle cx="16" cy="16" r="10.2" stroke={color} strokeWidth={sw} />
          <path d="M19.8 12.2L17.4 17.4L12.2 19.8L14.6 14.6L19.8 12.2Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
          <path d="M19.8 12.2L17.4 17.4L14.6 14.6L19.8 12.2Z" fill={isTinted ? color : '#EF4444'} />
        </svg>
      );

    case 'maps':
      return (
        <svg {...svgProps}>
          <path d="M5.8 9.2L12.5 6.8L19.5 9.6L26.2 7.2V22.8L19.5 25.2L12.5 22.4L5.8 24.8V9.2Z" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M12.5 6.8V22.4M19.5 9.6V25.2" stroke={secondary} strokeWidth={1.7} />
          <circle cx="16" cy="14" r="2.5" fill={isTinted ? color : '#EF4444'} />
        </svg>
      );

    case 'wallet':
      return (
        <svg {...svgProps}>
          <rect x="5.5" y="8" width="21" height="16.5" rx="3.8" stroke={color} strokeWidth={sw} />
          <path d="M5.5 12.5H26.5" stroke={secondary} strokeWidth={sw} />
          <rect x="19" y="15.2" width="7.5" height="4.8" rx="2.2" fill={isClear || isDark || isTinted ? 'none' : color} stroke={color} strokeWidth={1.8} />
        </svg>
      );

    case 'mail':
      return (
        <svg {...svgProps}>
          <rect x="5.2" y="8.2" width="21.6" height="15.6" rx="3.5" stroke={color} strokeWidth={sw} />
          <path d="M6.2 9.5L16 17.2L25.8 9.5" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'store':
      return (
        <svg {...svgProps}>
          <path d="M7.5 11.5H24.5L23.2 25.2H8.8L7.5 11.5Z" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M11.8 11.5V9.5C11.8 7.2 13.7 5.5 16 5.5C18.3 5.5 20.2 7.2 20.2 9.5V11.5" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <path d="M16 15.2L17.4 18L20.2 19.2L17.4 20.4L16 23.2L14.6 20.4L11.8 19.2L14.6 18L16 15.2Z" fill={secondary} />
        </svg>
      );

    // Popular Apps — Original Copyright-Free Geometric Emblems
    case 'chat-pulse':
      return (
        <svg {...svgProps}>
          <path
            d="M16 6C21.5 6 26 10.1 26 15.2C26 20.3 21.5 24.4 16 24.4C14.1 24.4 12.3 23.9 10.8 23L6.6 24.6L7.9 20.8C6.7 19.2 6 17.3 6 15.2C6 10.1 10.5 6 16 6Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M12.5 15.5C12.5 13.6 14 12 16 12C18 12 19.5 13.6 19.5 15.5" stroke={secondary} strokeWidth={sw} strokeLinecap="round" />
          <circle cx="16" cy="17.2" r="1.7" fill={color} />
        </svg>
      );

    case 'stream-reel':
      return (
        <svg {...svgProps}>
          <rect x="5" y="7.5" width="22" height="17" rx="5" stroke={color} strokeWidth={sw} />
          <path d="M13.5 12L20.5 16L13.5 20V12Z" fill={color} />
        </svg>
      );

    case 'short-clips':
      return (
        <svg {...svgProps}>
          <rect x="8.5" y="5" width="15" height="22" rx="4" stroke={color} strokeWidth={sw} />
          <path d="M14 12.2L19.5 15.5L14 18.8V12.2Z" fill={color} />
          <path d="M11.5 23H20.5" stroke={secondary} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      );

    case 'sound-wave':
      return (
        <svg {...svgProps}>
          <circle cx="16" cy="16" r="10.2" stroke={color} strokeWidth={sw} />
          <path d="M10.5 12.8C14 11.4 18.2 11.7 21.5 13.5" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M11.5 16.4C14.3 15.3 17.7 15.5 20.5 17" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <path d="M12.6 19.8C14.7 19 17.1 19.2 19.2 20.2" stroke={secondary} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
      );

    case 'snap-lens':
      return (
        <svg {...svgProps}>
          <rect x="6" y="6" width="20" height="20" rx="6" stroke={color} strokeWidth={sw} />
          <circle cx="16" cy="16" r="4.8" stroke={color} strokeWidth={sw} />
          <circle cx="21.8" cy="10.4" r="1.4" fill={color} />
        </svg>
      );

    case 'cloud-vault':
      return (
        <svg {...svgProps}>
          <path
            d="M10 22.8H22.2C24.6 22.8 26.5 21 26.5 18.7C26.5 16.5 24.8 14.8 22.6 14.5C21.8 11.5 19.2 9.4 16 9.4C12.4 9.4 9.5 12.1 9.2 15.6C7 16 5.5 17.9 5.5 20C5.5 21.6 7.5 22.8 10 22.8Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M16 14V19.5M13.6 16.4L16 14L18.4 16.4" stroke={secondary} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'work-meet':
      return (
        <svg {...svgProps}>
          <rect x="5" y="9.2" width="15" height="13.6" rx="3.4" stroke={color} strokeWidth={sw} />
          <path d="M20 13.4L26.5 9.8V22.2L20 18.6V13.4Z" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
        </svg>
      );

    case 'code-forge':
      return (
        <svg {...svgProps}>
          <rect x="5" y="6.5" width="22" height="19" rx="4" stroke={color} strokeWidth={sw} />
          <path d="M11.5 12.5L8.5 16L11.5 19.5" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20.5 12.5L23.5 16L20.5 19.5" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17.2 11.5L14.8 20.5" stroke={secondary} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );

    case 'game-arcade':
      return (
        <svg {...svgProps}>
          <path
            d="M8.5 10.5H23.5C25.5 10.5 27 12.2 26.8 14.3L26 21C25.7 23.2 23.7 24.4 21.8 23.3L18.8 21.5H13.2L10.2 23.3C8.3 24.4 6.3 23.2 6 21L5.2 14.3C5 12.2 6.5 10.5 8.5 10.5Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M10.5 14V18M8.5 16H12.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
          <circle cx="20.5" cy="14.6" r="1.2" fill={secondary} />
          <circle cx="22.8" cy="16.8" r="1.2" fill={color} />
        </svg>
      );

    case 'pod-cast':
      return (
        <svg {...svgProps}>
          <rect x="13" y="6.5" width="6" height="10.5" rx="3" stroke={color} strokeWidth={sw} />
          <path d="M9.5 14.5C9.5 18.1 12.4 21 16 21C19.6 21 22.5 18.1 22.5 14.5" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <path d="M16 21V25.5M12.5 25.5H19.5" stroke={secondary} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );

    case 'shop-crate':
      return (
        <svg {...svgProps}>
          <path d="M7.2 11H24.8L23.5 24.8H8.5L7.2 11Z" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M12 11V8.8C12 6.7 13.8 5.2 16 5.2C18.2 5.2 20 6.7 20 8.8V11" stroke={color} strokeWidth={sw} strokeLinecap="round" />
          <circle cx="16" cy="17.8" r="2.6" stroke={secondary} strokeWidth={1.9} />
        </svg>
      );

    case 'pay-shield':
      return (
        <svg {...svgProps}>
          <path
            d="M16 5.5L24.8 9.2V15.8C24.8 21.1 21 25 16 26.8C11 25 7.2 21.1 7.2 15.8V9.2L16 5.5Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M12.2 16L15 18.8L20.4 13.2" stroke={secondary} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'ai-prism':
      return (
        <svg {...svgProps}>
          <path
            d="M16 5.2L18.8 13.2L26.8 16L18.8 18.8L16 26.8L13.2 18.8L5.2 16L13.2 13.2L16 5.2Z"
            fill={isClear || isDark || isTinted ? 'none' : color}
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <circle cx="23.5" cy="8.5" r="1.6" fill={secondary} />
        </svg>
      );

    case 'doc-sheet':
      return (
        <svg {...svgProps}>
          <rect x="6.5" y="5.5" width="19" height="21" rx="3.8" stroke={color} strokeWidth={sw} />
          <path d="M11 11.5H21M11 16H21M11 20.5H17" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
          <path d="M15.5 11.5V20.5" stroke={secondary} strokeWidth={1.6} />
        </svg>
      );

    default:
      return null;
  }
}

export async function compressGalleryImageToDataUrl(
  file: File,
  maxSize = 256
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read gallery image'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        reject(new Error('Empty gallery image'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        const scale = Math.max(maxSize / img.width, maxSize / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = (maxSize - drawW) / 2;
        const dy = (maxSize - drawH) / 2;
        ctx.drawImage(img, dx, dy, drawW, drawH);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function compressWallpaperImageToDataUrl(
  file: File,
  maxDim = 1280
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read wallpaper image'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        reject(new Error('Empty wallpaper image'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

