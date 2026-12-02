import React from 'react';
import {
  Bell,
  BookOpen,
  Cpu,
  Flame,
  Gamepad2,
  Globe,
  Headphones,
  Heart,
  Palette,
  Rocket,
  Shield,
  Sparkles,
  Star,
  Terminal,
  Video,
  X,
  Zap,
} from 'lucide-react';
import {
  IconPackId,
  IconShape,
  IconStyleMode,
  LauncherAppItem,
} from '../types/launcher';
import {
  getPackSurfaceColors,
  ICON_PACK_CATALOG,
  renderBespokePackVector,
} from '../utils/iconPacks';
import { getIconShapeStyle } from '../utils/iconShapes';
import { getLiquidGlassSurface, LiquidGlassSettings } from '../utils/liquidGlass';

interface AppIconVisualProps {
  app: LauncherAppItem;
  size?: number;
  labelSize?: number;
  radius: number;
  iconShape?: IconShape;
  iconPack?: IconPackId;
  iconStyle?: IconStyleMode;
  appearance?: 'light' | 'dark';
  tintColor?: string;
  liquidGlassConfig?: LiquidGlassSettings;
  jiggleMode?: boolean;
  jiggleAlt?: boolean;
  onClick?: () => void;
  onLongPress?: () => void;
  onRemove?: (e: React.MouseEvent) => void;
  showLabel?: boolean;
  labelColorClass?: string;
}

export const AppIconVisual: React.FC<AppIconVisualProps> = ({
  app,
  size = 54,
  labelSize = 11,
  radius,
  iconShape = 'squircle',
  iconPack = 'solstice',
  iconStyle = 'default',
  appearance = 'light',
  tintColor = '#38BDF8',
  liquidGlassConfig,
  jiggleMode = false,
  jiggleAlt = false,
  onClick,
  onLongPress,
  onRemove,
  showLabel = true,
  labelColorClass = 'text-white',
}) => {
  const pressTimerRef = React.useRef<number | null>(null);
  const longPressedRef = React.useRef(false);
  const pressStartRef = React.useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    longPressedRef.current = false;
    pressStartRef.current = { x: e.clientX, y: e.clientY };
    if (!onLongPress) return;
    pressTimerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      onLongPress();
    }, 500);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pressStartRef.current || pressTimerRef.current === null) return;
    const dx = Math.abs(e.clientX - pressStartRef.current.x);
    const dy = Math.abs(e.clientY - pressStartRef.current.y);
    if (dx > 8 || dy > 8) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  const handlePointerUpOrLeave = () => {
    if (pressTimerRef.current !== null) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    pressStartRef.current = null;
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (longPressedRef.current) {
      longPressedRef.current = false;
      return;
    }
    onClick?.();
  };

  const activeVectorId = app.customIconId || app.appId;
  const catalogEntry = ICON_PACK_CATALOG.find((c) => c.id === activeVectorId);
  const packSurface = getPackSurfaceColors(
    iconPack,
    catalogEntry,
    app.gradientFrom,
    app.gradientTo
  );

  // Automatic Kanso dark transformation when launcher is in Dark appearance
  const effectiveDarkPack =
    iconPack === 'kanso' && appearance === 'dark' && iconStyle === 'default';

  const getDarkAccentGlyphColor = () => {
    if (catalogEntry?.accent) return catalogEntry.accent;
    if (
      activeVectorId === 'camera' ||
      activeVectorId === 'calculator' ||
      activeVectorId === 'wallet' ||
      activeVectorId === 'compass' ||
      activeVectorId === 'settings'
    ) {
      return '#E2E8F0';
    }
    if (activeVectorId === 'photos') return '#38BDF8';
    return app.gradientFrom;
  };

  const getClearColorfulForeground = () => {
    const candidate = catalogEntry?.gradientFrom || app.gradientFrom;
    const darkHexes = new Set([
      '#0F172A',
      '#1E293B',
      '#334155',
      '#475569',
      '#020617',
      '#FFFFFF',
      '#F8FAFC',
    ]);
    if (darkHexes.has(candidate.toUpperCase())) {
      return catalogEntry?.accent || '#38BDF8';
    }
    return candidate;
  };

  const getGlyphColor = () => {
    if (iconStyle === 'dark') return getDarkAccentGlyphColor();
    if (iconStyle === 'liquid-glass') return getClearColorfulForeground();
    if (iconStyle === 'tinted') return tintColor;
    if (effectiveDarkPack) return '#F8FAFC';
    if (iconPack === 'obsidian') return catalogEntry?.accent || '#38BDF8';
    if (iconPack === 'kanso') return '#0F172A';
    return app.customIconId ? packSurface.glyph : app.iconColor || packSurface.glyph;
  };

  const shapeStyle = getIconShapeStyle(iconShape, radius, size);

  const effectiveGlassSettings: LiquidGlassSettings = liquidGlassConfig ?? {
    liquidGlassEnabled: true,
    liquidGlassBlur: 20,
    liquidGlassOpacity: 22,
    liquidGlassHighlight: 72,
    liquidGlassSaturation: 190,
    liquidGlassTint: '#FFFFFF',
  };

  const getSurfaceStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      width: `${size}px`,
      height: `${size}px`,
      ...shapeStyle,
    };

    if (iconStyle === 'dark') {
      return {
        ...base,
        background:
          iconPack === 'obsidian'
            ? 'linear-gradient(160deg, #181A22 0%, #090A0F 100%)'
            : 'linear-gradient(160deg, #27272D 0%, #141418 100%)',
        boxShadow:
          '0 8px 18px rgba(0, 0, 0, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
      };
    }

    if (iconStyle === 'liquid-glass') {
      const glassSurface = getLiquidGlassSurface(effectiveGlassSettings, 'icon');
      return {
        ...base,
        ...glassSurface,
      };
    }

    if (iconStyle === 'tinted') {
      return {
        ...base,
        background: `linear-gradient(155deg, color-mix(in srgb, ${tintColor} 24%, #0F172A) 0%, #090D16 100%)`,
        boxShadow: `0 8px 18px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px ${tintColor}55`,
      };
    }

    if (effectiveDarkPack) {
      return {
        ...base,
        background: 'linear-gradient(160deg, #1E293B 0%, #0F172A 100%)',
        boxShadow:
          '0 6px 16px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
      };
    }

    const fromColor =
      iconPack === 'solstice' && !app.customIconId
        ? app.gradientFrom
        : packSurface.from;
    const toColor =
      iconPack === 'solstice' && !app.customIconId
        ? app.gradientTo
        : packSurface.to;

    return {
      ...base,
      background: `linear-gradient(155deg, ${fromColor} 0%, ${toColor} 100%)`,
      boxShadow:
        iconPack === 'obsidian'
          ? `0 8px 18px rgba(0, 0, 0, 0.42), inset 0 0 0 1px ${catalogEntry?.accent || '#38BDF8'}33`
          : '0 6px 16px rgba(15, 23, 42, 0.22)',
    };
  };

  const renderGlyph = () => {
    const iconSize = Math.round(size * 0.48);
    const color = getGlyphColor();

    if (app.customImageSrc) {
      return (
        <img
          src={app.customImageSrc}
          alt={app.name}
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none pointer-events-none"
          style={shapeStyle}
        />
      );
    }

    if (app.customGlyph && app.customGlyph !== 'default' && !app.customIconId) {
      switch (app.customGlyph) {
        case 'sparkles':
          return <Sparkles size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'star':
          return <Star size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'heart':
          return <Heart size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'zap':
          return <Zap size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'terminal':
          return <Terminal size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'gamepad':
          return <Gamepad2 size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'book':
          return <BookOpen size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'shield':
          return <Shield size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'bell':
          return <Bell size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'video':
          return <Video size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'flame':
          return <Flame size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'rocket':
          return <Rocket size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'cpu':
          return <Cpu size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'headphones':
          return <Headphones size={iconSize} style={{ color }} strokeWidth={2.1} />;
        case 'palette':
          return <Palette size={iconSize} style={{ color }} strokeWidth={2.1} />;
      }
    }

    if (activeVectorId === 'calendar') {
      const now = new Date();
      const weekday = now
        .toLocaleDateString('en-US', { weekday: 'short' })
        .toUpperCase();
      const day = now.getDate();
      const dayColor =
        iconStyle === 'default' && !effectiveDarkPack && iconPack !== 'obsidian'
          ? 'text-slate-900'
          : iconStyle === 'tinted'
            ? ''
            : 'text-white';
      const weekColor =
        iconStyle === 'liquid-glass'
          ? 'text-white/80'
          : iconStyle === 'tinted'
            ? ''
            : iconPack === 'kanso'
              ? 'text-slate-500'
              : 'text-red-500';
      return (
        <div className="flex flex-col items-center justify-center leading-none select-none">
          <span
            style={
              iconStyle === 'tinted'
                ? { color: tintColor, opacity: 0.85 }
                : undefined
            }
            className={`text-[9px] font-bold tracking-wider ${weekColor}`}
          >
            {weekday}
          </span>
          <span
            style={iconStyle === 'tinted' ? { color: tintColor } : undefined}
            className={`font-bold tabular-nums mt-0.5 ${dayColor}`}
            data-calendar-day
          >
            <span style={{ fontSize: `${Math.round(size * 0.36)}px` }}>
              {day}
            </span>
          </span>
        </div>
      );
    }

    if (activeVectorId === 'clock') {
      const dialBg =
        iconStyle === 'liquid-glass'
          ? 'bg-sky-500/20 border border-sky-300/60'
          : iconStyle === 'dark' || iconPack === 'obsidian' || effectiveDarkPack
            ? 'bg-slate-800/90 border border-white/15'
            : iconStyle === 'tinted'
              ? 'bg-slate-900/80 border border-white/15'
              : 'bg-white';
      const handBg =
        iconStyle === 'liquid-glass'
          ? 'bg-sky-200'
          : iconStyle === 'default' && !effectiveDarkPack && iconPack !== 'obsidian'
            ? 'bg-slate-900'
            : iconStyle === 'tinted'
              ? ''
              : 'bg-white';
      return (
        <div
          className={`relative w-[76%] h-[76%] rounded-full flex items-center justify-center shadow-inner ${dialBg}`}
        >
          <div
            style={
              iconStyle === 'tinted' ? { backgroundColor: tintColor } : undefined
            }
            className={`w-0.5 h-3 rounded-full origin-bottom -translate-y-1.5 rotate-45 ${handBg}`}
          />
          <div
            style={
              iconStyle === 'tinted' ? { backgroundColor: tintColor } : undefined
            }
            className={`w-0.5 h-4 rounded-full origin-bottom -translate-y-2 -rotate-12 absolute ${handBg}`}
          />
          <div
            style={
              iconStyle === 'tinted' ? { backgroundColor: tintColor } : undefined
            }
            className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute"
          />
        </div>
      );
    }

    if (activeVectorId === 'calculator') {
      const cellStyle =
        iconStyle === 'liquid-glass'
          ? 'bg-sky-400/25 text-sky-100 border border-white/25'
          : iconStyle === 'tinted'
            ? 'bg-white/10'
            : iconPack === 'kanso' && !effectiveDarkPack
              ? 'bg-slate-900/10 text-slate-900'
              : 'bg-slate-300/90 text-slate-900';
      const eqStyle =
        iconStyle === 'liquid-glass'
          ? 'bg-amber-500 text-white shadow-sm'
          : iconStyle === 'tinted'
            ? ''
            : iconPack === 'kanso'
              ? 'bg-slate-900 text-white'
              : 'bg-amber-500 text-white';
      return (
        <div className="grid grid-cols-2 gap-1 w-[56%] h-[56%]">
          <div
            style={iconStyle === 'tinted' ? { color: tintColor } : undefined}
            className={`rounded-[3px] flex items-center justify-center text-[9px] font-bold ${cellStyle}`}
          >
            +
          </div>
          <div
            style={iconStyle === 'tinted' ? { color: tintColor } : undefined}
            className={`rounded-[3px] flex items-center justify-center text-[9px] font-bold ${cellStyle}`}
          >
            -
          </div>
          <div
            style={iconStyle === 'tinted' ? { color: tintColor } : undefined}
            className={`rounded-[3px] flex items-center justify-center text-[9px] font-bold ${cellStyle}`}
          >
            ×
          </div>
          <div
            style={
              iconStyle === 'tinted'
                ? { backgroundColor: tintColor, color: '#090D16' }
                : undefined
            }
            className={`rounded-[3px] flex items-center justify-center text-[9px] font-bold ${eqStyle}`}
          >
            =
          </div>
        </div>
      );
    }

    const customSvg = renderBespokePackVector(
      activeVectorId,
      size,
      color,
      catalogEntry?.accent || '#38BDF8',
      iconStyle,
      iconPack
    );
    if (customSvg) {
      return iconStyle === 'liquid-glass' ? (
        <div className="drop-shadow-[0_2px_4px_rgba(15,23,42,0.45)] flex items-center justify-center">
          {customSvg}
        </div>
      ) : (
        customSvg
      );
    }

    return <Globe size={iconSize} style={{ color }} />;
  };

  return (
    <div
      className={`flex flex-col items-center select-none ${
        jiggleMode ? (jiggleAlt ? 'animate-jiggle-alt' : 'animate-jiggle') : ''
      }`}
    >
      <div className="relative group">
        <button
          type="button"
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrLeave}
          onPointerLeave={handlePointerUpOrLeave}
          onPointerCancel={handlePointerUpOrLeave}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onLongPress?.();
          }}
          aria-label={app.name}
          style={getSurfaceStyle()}
          className={`relative flex items-center justify-center overflow-hidden transition-transform duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] ${
            iconShape === 'hexagon' || iconShape === 'cut-corner'
              ? ''
              : iconStyle === 'liquid-glass'
                ? 'ring-1 ring-white/45'
                : 'ring-1 ring-white/20'
          }`}
        >
          {iconStyle === 'default' && !app.customImageSrc && (
            <div
              style={shapeStyle}
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/10"
            />
          )}
          {iconStyle === 'liquid-glass' && !app.customImageSrc && (
            <div
              style={shapeStyle}
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/35 via-transparent to-white/10"
            />
          )}
          {renderGlyph()}
        </button>

        {!jiggleMode && app.badgeCount && app.badgeCount > 0 && (
          <span
            style={
              iconStyle === 'tinted'
                ? { backgroundColor: tintColor, color: '#090D16' }
                : undefined
            }
            className={`pointer-events-none absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm tabular-nums ${
              iconStyle === 'tinted' ? '' : 'bg-red-500 text-white'
            }`}
          >
            {app.badgeCount}
          </span>
        )}

        {jiggleMode && onRemove && !app.inDock && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(e);
            }}
            aria-label={`Hide ${app.name}`}
            className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-slate-200/95 text-slate-800 flex items-center justify-center shadow-md hover:bg-red-500 hover:text-white transition-colors"
          >
            <X size={11} strokeWidth={2.8} />
          </button>
        )}
      </div>

      {showLabel && (
        <span
          style={{ fontSize: `${labelSize}px` }}
          className={`mt-1.5 font-medium leading-tight tracking-tight truncate max-w-[66px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${labelColorClass}`}
        >
          {app.name}
        </span>
      )}
    </div>
  );
};
