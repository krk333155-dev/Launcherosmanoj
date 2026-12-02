import React from 'react';
import { Droplets, RotateCcw, Trash2, Upload } from 'lucide-react';
import { WALLPAPERS } from '../data/launcherDefaults';
import { GestureAction, IconStyleMode, LauncherConfig } from '../types/launcher';
import {
  compressWallpaperImageToDataUrl,
  ICON_PACKS,
} from '../utils/iconPacks';
import { ICON_SHAPE_OPTIONS } from '../utils/iconShapes';

interface CustomizePanelProps {
  config: LauncherConfig;
  onUpdateConfig: (patch: Partial<LauncherConfig>) => void;
  jiggleMode: boolean;
  onToggleJiggle: () => void;
  onResetLayout: () => void;
}

const ACCENT_PRESETS = [
  { name: 'Sky Blue', hex: '#007AFF' },
  { name: 'Indigo', hex: '#4F46E5' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Amber', hex: '#F59E0B' },
  { name: 'Slate', hex: '#334155' },
];

const ICON_STYLES: { id: IconStyleMode; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'dark', label: 'Dark Icons' },
  { id: 'liquid-glass', label: 'Clear Glass' },
  { id: 'tinted', label: 'Tinted Icons' },
];

const TINT_PRESETS = [
  '#38BDF8',
  '#818CF8',
  '#34D399',
  '#FB7185',
  '#FBBF24',
  '#F8FAFC',
];

const GESTURE_ACTIONS: { id: GestureAction; label: string }[] = [
  { id: 'search', label: 'Spotlight Search' },
  { id: 'notifications', label: 'Notification Panel' },
  { id: 'app-library', label: 'App Library' },
  { id: 'settings', label: 'Launcher Settings' },
  { id: 'edit-mode', label: 'Home Edit Mode' },
  { id: 'toggle-dark', label: 'Toggle Dark Mode' },
  { id: 'none', label: 'None' },
];

const GLASS_TINT_PRESETS = [
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Ice Sky', hex: '#BAE6FD' },
  { name: 'Prism Lilac', hex: '#DDD6FE' },
  { name: 'Mint Glass', hex: '#A7F3D0' },
  { name: 'Warm Quartz', hex: '#FDE68A' },
  { name: 'Smoked Tint', hex: '#0F172A' },
];

export const CustomizePanel: React.FC<CustomizePanelProps> = ({
  config,
  onUpdateConfig,
  jiggleMode,
  onToggleJiggle,
  onResetLayout,
}) => {
  const handleWallpaperUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressWallpaperImageToDataUrl(file, 1280);
      onUpdateConfig({
        customWallpaperSrc: dataUrl,
        wallpaperRemoved: false,
      });
    } catch {
      // Ignore unreadable image
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Whole-Launcher Liquid Glass Mode + Advanced Controls */}
      <div className="rounded-2xl border border-sky-500/30 bg-sky-500/5 p-4 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
              <Droplets size={16} />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Full Liquid Glass Mode
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Transforms Dock, Widgets, Folders, Search Pill &amp; Clear Icons (colorful foreground + liquid glass base)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateConfig(
                config.liquidGlassEnabled
                  ? {
                      liquidGlassEnabled: false,
                      iconStyle:
                        config.iconStyle === 'liquid-glass'
                          ? 'default'
                          : config.iconStyle,
                    }
                  : {
                      liquidGlassEnabled: true,
                      iconStyle: 'liquid-glass',
                      widgetStyle: 'glass',
                    }
              )
            }
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors ${
              config.liquidGlassEnabled
                ? 'bg-[#007AFF] text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            {config.liquidGlassEnabled ? 'Enabled' : 'Enable Glass'}
          </button>
        </div>

        {/* Advanced Liquid Glass Sliders */}
        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/70 dark:border-slate-800">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Refraction Blur
              </span>
              <span className="font-mono tabular-nums text-slate-500">
                {config.liquidGlassBlur}px
              </span>
            </div>
            <input
              type="range"
              min={6}
              max={36}
              value={config.liquidGlassBlur}
              onChange={(e) =>
                onUpdateConfig({ liquidGlassBlur: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF] cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Glass Fill Opacity
              </span>
              <span className="font-mono tabular-nums text-slate-500">
                {config.liquidGlassOpacity}%
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              value={config.liquidGlassOpacity}
              onChange={(e) =>
                onUpdateConfig({ liquidGlassOpacity: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF] cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Specular Edge Shine
              </span>
              <span className="font-mono tabular-nums text-slate-500">
                {config.liquidGlassHighlight}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={config.liquidGlassHighlight}
              onChange={(e) =>
                onUpdateConfig({ liquidGlassHighlight: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF] cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Backdrop Vibrancy
              </span>
              <span className="font-mono tabular-nums text-slate-500">
                {config.liquidGlassSaturation}%
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={260}
              value={config.liquidGlassSaturation}
              onChange={(e) =>
                onUpdateConfig({ liquidGlassSaturation: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF] cursor-pointer"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Glass Prism Tint
            </span>
            {GLASS_TINT_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                onClick={() => onUpdateConfig({ liquidGlassTint: preset.hex })}
                title={preset.name}
                aria-label={preset.name}
                style={{ backgroundColor: preset.hex }}
                className={`w-5 h-5 rounded-full border border-slate-300 dark:border-slate-700 transition-transform ${
                  config.liquidGlassTint.toLowerCase() === preset.hex.toLowerCase()
                    ? 'scale-110 ring-2 ring-[#007AFF]'
                    : 'opacity-85 hover:opacity-100'
                }`}
              />
            ))}
            <input
              type="color"
              value={config.liquidGlassTint}
              onChange={(e) => onUpdateConfig({ liquidGlassTint: e.target.value })}
              aria-label="Custom liquid glass tint"
              className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateConfig({
                liquidGlassBlur: 20,
                liquidGlassOpacity: 22,
                liquidGlassHighlight: 65,
                liquidGlassSaturation: 180,
                liquidGlassTint: '#FFFFFF',
              })
            }
            className="text-xs font-medium text-[#007AFF] hover:underline"
          >
            Reset Glass Tuning
          </button>
        </div>
      </div>

      {/* Icon Style Mode (Default, Dark, Liquid Glass, Tinted) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Icon Appearance &amp; Shapes
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clear Glass pairs colorful app symbols with a pure Liquid Glass tile
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          {ICON_PACKS.map((pack) => {
            const active = config.iconPack === pack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => onUpdateConfig({ iconPack: pack.id })}
                className={`p-2.5 rounded-xl text-left border transition-colors ${
                  active
                    ? 'border-[#007AFF] bg-[#007AFF]/10 text-slate-900 dark:text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      background: `linear-gradient(145deg, ${pack.previewFrom}, ${pack.previewTo})`,
                    }}
                    className="w-4 h-4 rounded-md shrink-0 border border-white/25"
                  />
                  <span className="text-xs font-semibold truncate">{pack.name}</span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-1">
                  {pack.tagline}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ICON_STYLES.map((styleOpt) => {
            const active = config.iconStyle === styleOpt.id;
            return (
              <button
                key={styleOpt.id}
                type="button"
                onClick={() => onUpdateConfig({ iconStyle: styleOpt.id })}
                className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-[#007AFF] text-white border-[#007AFF]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {styleOpt.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
          {ICON_SHAPE_OPTIONS.map((shapeOpt) => {
            const active = config.iconShape === shapeOpt.id;
            return (
              <button
                key={shapeOpt.id}
                type="button"
                onClick={() => onUpdateConfig({ iconShape: shapeOpt.id })}
                className={`px-2.5 py-2 rounded-lg text-[11px] font-medium border transition-colors ${
                  active
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {shapeOpt.label}
              </button>
            );
          })}
        </div>

        {config.iconStyle === 'tinted' && (
          <div className="mt-3 flex flex-wrap items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Icon Tint Color
            </span>
            <div className="flex items-center gap-2">
              {TINT_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onUpdateConfig({ tintColor: hex })}
                  aria-label={`Tint ${hex}`}
                  style={{ backgroundColor: hex }}
                  className={`w-6 h-6 rounded-full border border-slate-300 dark:border-slate-700 transition-transform ${
                    config.tintColor.toLowerCase() === hex.toLowerCase()
                      ? 'scale-110 ring-2 ring-[#007AFF]'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                />
              ))}
              <input
                type="color"
                value={config.tintColor}
                onChange={(e) => onUpdateConfig({ tintColor: e.target.value })}
                aria-label="Custom icon tint color"
                className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
              />
            </div>
          </div>
        )}
      </div>

      <div className="h-px bg-slate-200 dark:bg-slate-800" />

      {/* Wallpaper Picker + Add / Remove Custom Wallpaper */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Wallpaper Surface
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose a preset, upload your own photo (Android Photo Picker), or remove wallpaper
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold cursor-pointer transition-colors">
              <Upload size={12} />
              Add Wallpaper
              <input
                type="file"
                accept="image/*"
                onChange={handleWallpaperUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() =>
                onUpdateConfig({
                  wallpaperRemoved: !config.wallpaperRemoved,
                  customWallpaperSrc: config.wallpaperRemoved
                    ? config.customWallpaperSrc
                    : undefined,
                })
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                config.wallpaperRemoved
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/15'
              }`}
            >
              <Trash2 size={12} />
              {config.wallpaperRemoved ? 'Restore Wallpaper' : 'Remove Wallpaper'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2.5">
          {config.customWallpaperSrc && !config.wallpaperRemoved && (
            <div className="relative aspect-[9/14] rounded-xl overflow-hidden border-2 border-[#007AFF] ring-2 ring-[#007AFF]/25">
              <img
                src={config.customWallpaperSrc}
                alt="Custom Wallpaper"
                className="w-full h-full object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 bg-black/60 px-1.5 py-1 text-[10px] font-medium text-white truncate">
                Custom Photo
              </span>
            </div>
          )}

          {WALLPAPERS.map((wp) => {
            const active =
              !config.wallpaperRemoved &&
              !config.customWallpaperSrc &&
              wp.id === config.wallpaperId;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() =>
                  onUpdateConfig({
                    wallpaperId: wp.id,
                    wallpaperRemoved: false,
                    customWallpaperSrc: undefined,
                  })
                }
                className={`group relative aspect-[9/14] rounded-xl overflow-hidden border-2 transition-all ${
                  active
                    ? 'border-[#007AFF] ring-2 ring-[#007AFF]/25'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                }`}
              >
                {wp.type === 'image' && wp.src ? (
                  <img
                    src={wp.src}
                    alt={wp.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full" style={{ background: wp.gradient }} />
                )}
                <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1.5 py-1 text-[10px] font-medium text-white truncate">
                  {wp.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-slate-200 dark:bg-slate-800" />

      {/* Sizes & Dock Sliders */}
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Icon Size
            </span>
            <span className="font-mono tabular-nums text-slate-500">
              {config.iconSize}px
            </span>
          </div>
          <input
            type="range"
            min={42}
            max={64}
            value={config.iconSize}
            onChange={(e) => onUpdateConfig({ iconSize: Number(e.target.value) })}
            className="w-full accent-[#007AFF] cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              App Text Size
            </span>
            <span className="font-mono tabular-nums text-slate-500">
              {config.labelSize}px
            </span>
          </div>
          <input
            type="range"
            min={9}
            max={15}
            value={config.labelSize}
            onChange={(e) => onUpdateConfig({ labelSize: Number(e.target.value) })}
            className="w-full accent-[#007AFF] cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Squircle Corner Radius
            </span>
            <span className="font-mono tabular-nums text-slate-500">
              {config.iconRadius}px
            </span>
          </div>
          <input
            type="range"
            min={8}
            max={24}
            value={config.iconRadius}
            onChange={(e) => onUpdateConfig({ iconRadius: Number(e.target.value) })}
            className="w-full accent-[#007AFF] cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Dock Glass Opacity
            </span>
            <span className="font-mono tabular-nums text-slate-500">
              {config.dockGlassOpacity}%
            </span>
          </div>
          <input
            type="range"
            min={15}
            max={85}
            value={config.dockGlassOpacity}
            onChange={(e) =>
              onUpdateConfig({ dockGlassOpacity: Number(e.target.value) })
            }
            className="w-full accent-[#007AFF] cursor-pointer"
          />
        </div>
      </div>

      {/* Gestures Quick Controls */}
      <div className="grid sm:grid-cols-3 gap-3">
        <label className="flex flex-col gap-1.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Swipe Down
          </span>
          <select
            value={config.swipeDownAction}
            onChange={(e) =>
              onUpdateConfig({
                swipeDownAction: e.target.value as GestureAction,
              })
            }
            className="text-xs font-semibold bg-transparent focus:outline-none"
          >
            {GESTURE_ACTIONS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Swipe Up
          </span>
          <select
            value={config.swipeUpAction}
            onChange={(e) =>
              onUpdateConfig({
                swipeUpAction: e.target.value as GestureAction,
              })
            }
            className="text-xs font-semibold bg-transparent focus:outline-none"
          >
            {GESTURE_ACTIONS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Double Tap
          </span>
          <select
            value={config.doubleTapAction}
            onChange={(e) =>
              onUpdateConfig({
                doubleTapAction: e.target.value as GestureAction,
              })
            }
            className="text-xs font-semibold bg-transparent focus:outline-none"
          >
            {GESTURE_ACTIONS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Device System Bars (Always Active for Installed Users) */}
      <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div>
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Show Real Phone System Bars
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Always enabled — every user&apos;s own status bar &amp; navigation bar stay visible when installed on Android
          </div>
        </div>
        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
          Always On
        </span>
      </div>

      {/* Feature Switches */}
      <div className="grid sm:grid-cols-3 gap-3">
        <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer">
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            Big Folders
          </span>
          <input
            type="checkbox"
            checked={config.bigFoldersEnabled}
            onChange={(e) =>
              onUpdateConfig({ bigFoldersEnabled: e.target.checked })
            }
            className="accent-[#007AFF] w-4 h-4"
          />
        </label>

        <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer">
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            Home Widgets
          </span>
          <input
            type="checkbox"
            checked={config.showWidgets}
            onChange={(e) => onUpdateConfig({ showWidgets: e.target.checked })}
            className="accent-[#007AFF] w-4 h-4"
          />
        </label>

        <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer">
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            App Labels
          </span>
          <input
            type="checkbox"
            checked={config.showLabels}
            onChange={(e) => onUpdateConfig({ showLabels: e.target.checked })}
            className="accent-[#007AFF] w-4 h-4"
          />
        </label>
      </div>

      {/* Accent Color + Layout Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 mr-1">
            Brand Accent
          </span>
          {ACCENT_PRESETS.map((preset) => (
            <button
              key={preset.hex}
              type="button"
              onClick={() => onUpdateConfig({ accentColor: preset.hex })}
              aria-label={preset.name}
              style={{ backgroundColor: preset.hex }}
              className={`w-6 h-6 rounded-full transition-transform ${
                config.accentColor === preset.hex
                  ? 'scale-110 ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-950'
                  : 'opacity-80 hover:opacity-100'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleJiggle}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
              jiggleMode
                ? 'bg-[#007AFF] text-white border-[#007AFF]'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
            }`}
          >
            {jiggleMode ? 'Finish Editing Icons' : 'Edit Home Screen'}
          </button>
          <button
            type="button"
            onClick={onResetLayout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50"
          >
            <RotateCcw size={13} /> Reset Defaults
          </button>
        </div>
      </div>
    </div>
  );
};
