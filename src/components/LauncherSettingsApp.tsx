import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  FolderPlus,
  Grid,
  Hand,
  Home,
  LayoutGrid,
  Layers,
  Palette,
  PanelBottom,
  RotateCcw,
  Shapes,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { WALLPAPERS } from '../data/launcherDefaults';
import {
  GestureAction,
  IconPackId,
  IconStyleMode,
  LauncherAppItem,
  LauncherConfig,
  LauncherFolder,
  TodayWidgetId,
} from '../types/launcher';
import {
  compressGalleryImageToDataUrl,
  compressWallpaperImageToDataUrl,
  ICON_PACK_CATALOG,
  ICON_PACKS,
} from '../utils/iconPacks';
import { ICON_SHAPE_OPTIONS } from '../utils/iconShapes';
import { AppIconVisual } from './AppIconVisual';
import { TODAY_WIDGET_CATALOG } from './TodayViewPage';

type SettingsSection =
  | 'root'
  | 'home'
  | 'liquid-glass'
  | 'dock'
  | 'library'
  | 'icons'
  | 'shapes'
  | 'gestures'
  | 'widgets'
  | 'folders';

interface LauncherSettingsAppProps {
  config: LauncherConfig;
  onUpdateConfig: (patch: Partial<LauncherConfig>) => void;
  apps: LauncherAppItem[];
  onChangeApps: (apps: LauncherAppItem[]) => void;
  folders: LauncherFolder[];
  onChangeFolders: (folders: LauncherFolder[]) => void;
  hiddenAppIds: string[];
  onRestoreHiddenApp: (id: string) => void;
  onResetLayout: () => void;
  initialSection?: SettingsSection;
}

const GESTURE_OPTIONS: { id: GestureAction; label: string }[] = [
  { id: 'search', label: 'Spotlight Search' },
  { id: 'notifications', label: 'Open Notification Panel' },
  { id: 'app-library', label: 'Open App Library' },
  { id: 'settings', label: 'Open Launcher Settings' },
  { id: 'edit-mode', label: 'Home Edit Mode' },
  { id: 'toggle-dark', label: 'Toggle Light / Dark' },
  { id: 'none', label: 'None' },
];

const GRADIENT_SWATCHES = [
  { name: 'Sky', from: '#38BDF8', to: '#0284C7' },
  { name: 'Emerald', from: '#34C759', to: '#16A34A' },
  { name: 'Rose', from: '#FB7185', to: '#E11D48' },
  { name: 'Amber', from: '#FACC15', to: '#D97706' },
  { name: 'Indigo', from: '#818CF8', to: '#4F46E5' },
  { name: 'Obsidian', from: '#334155', to: '#0F172A' },
];

export const LauncherSettingsApp: React.FC<LauncherSettingsAppProps> = ({
  config,
  onUpdateConfig,
  apps,
  onChangeApps,
  folders,
  onChangeFolders,
  hiddenAppIds,
  onRestoreHiddenApp,
  onResetLayout,
  initialSection = 'root',
}) => {
  const [section, setSection] = useState<SettingsSection>(initialSection);
  const [editingAppId, setEditingAppId] = useState<string>(apps[0]?.id ?? '');
  const [iconGroupFilter, setIconGroupFilter] = useState<'all' | 'system' | 'popular'>('all');
  const isDark = config.appearance === 'dark';

  const cardClass = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const rowBorder = isDark ? 'border-slate-800' : 'border-slate-100';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';

  const editingApp = apps.find((a) => a.id === editingAppId) ?? apps[0];

  const updateApp = (id: string, patch: Partial<LauncherAppItem>) => {
    onChangeApps(apps.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    appId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressGalleryImageToDataUrl(file, 256);
      updateApp(appId, { customImageSrc: compressed });
    } catch {
      // Fallback ignored if unreadable
    }
    e.target.value = '';
  };

  const handleWallpaperUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressWallpaperImageToDataUrl(file, 1280);
      onUpdateConfig({
        customWallpaperSrc: compressed,
        wallpaperRemoved: false,
      });
    } catch {
      // Fallback ignored if unreadable
    }
    e.target.value = '';
  };

  const renderSectionHeader = (title: string) => (
    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70 dark:border-slate-800">
      <button
        type="button"
        onClick={() => setSection('root')}
        className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF]"
      >
        <ChevronLeft size={15} />
        Launcher Settings
      </button>
      <span className="text-xs font-bold">{title}</span>
      <div className="w-16" />
    </div>
  );

  if (section === 'root') {
    const menuItems: {
      id: SettingsSection;
      title: string;
      subtitle: string;
      icon: React.ReactNode;
      color: string;
    }[] = [
      {
        id: 'home',
        title: 'Home Screen & Wallpaper',
        subtitle: `Grid ${config.gridColumns}×${config.gridRows} · Add/Remove Wallpaper`,
        icon: <Home size={15} className="text-white" />,
        color: '#007AFF',
      },
      {
        id: 'liquid-glass',
        title: 'Liquid Glass Mode',
        subtitle: `${config.liquidGlassEnabled ? 'Active' : 'Off'} · Blur ${config.liquidGlassBlur}px · Opacity ${config.liquidGlassOpacity}%`,
        icon: <Droplets size={15} className="text-white" />,
        color: '#0EA5E9',
      },
      {
        id: 'icons',
        title: 'Icon Packs, Style & Gallery',
        subtitle: `${ICON_PACKS.find((p) => p.id === config.iconPack)?.name ?? 'Solstice'} · ${config.iconStyle === 'liquid-glass' ? 'Clear Glass' : config.iconStyle} · Gallery`,
        icon: <Palette size={15} className="text-white" />,
        color: '#AF52DE',
      },
      {
        id: 'shapes',
        title: 'Icon Shapes',
        subtitle: `Shape: ${config.iconShape} · Radius ${config.iconRadius}px`,
        icon: <Shapes size={15} className="text-white" />,
        color: '#FF9500',
      },
      {
        id: 'dock',
        title: 'Dock',
        subtitle: `${config.dockVisible ? 'Visible' : 'Hidden'} · Margin ${config.dockMarginHorizontal}/${config.dockMarginBottom}px · Pad ${config.dockPaddingHorizontal}px`,
        icon: <PanelBottom size={15} className="text-white" />,
        color: '#34C759',
      },
      {
        id: 'folders',
        title: 'Big Folders',
        subtitle: `${config.bigFoldersEnabled ? 'Expanded 2×2' : 'Compact'} · ${folders.length} folders`,
        icon: <Layers size={15} className="text-white" />,
        color: '#5856D6',
      },
      {
        id: 'widgets',
        title: 'Widgets Customization',
        subtitle: `${config.showWidgets ? config.widgetStyle : 'Off'} · Radius ${config.widgetRadius}px`,
        icon: <LayoutGrid size={15} className="text-white" />,
        color: '#0EA5E9',
      },
      {
        id: 'gestures',
        title: 'Gestures',
        subtitle: 'Swipe up, swipe down, double tap',
        icon: <Hand size={15} className="text-white" />,
        color: '#FF2D55',
      },
      {
        id: 'library',
        title: 'App Library',
        subtitle: `${config.appLibraryEnabled ? config.appLibraryView : 'Disabled'}`,
        icon: <Grid size={15} className="text-white" />,
        color: '#64748B',
      },
    ];

    return (
      <div className="p-4 flex flex-col gap-3 text-xs">
        <div>
          <div className="text-base font-bold">Launcher Settings</div>
          <div className={`text-[11px] mt-0.5 ${mutedText}`}>
            Customize every part of your home screen
          </div>
        </div>

        <div className={`rounded-2xl border divide-y overflow-hidden ${cardClass} ${rowBorder}`}>
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors ${
                isDark ? 'hover:bg-slate-800/70' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  style={{ backgroundColor: item.color }}
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                >
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">
                    {item.title}
                  </div>
                  <div className={`text-[10px] truncate ${mutedText}`}>
                    {item.subtitle}
                  </div>
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-400 shrink-0" />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onResetLayout}
          className={`inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-medium ${cardClass}`}
        >
          <RotateCcw size={13} /> Reset All Launcher Defaults
        </button>
      </div>
    );
  }

  if (section === 'liquid-glass') {
    return (
      <div className="p-4 flex flex-col gap-3 text-xs">
        {renderSectionHeader('Liquid Glass Mode')}

        <div className={`rounded-2xl border p-3.5 flex items-center justify-between gap-3 ${cardClass}`}>
          <div>
            <div className="font-semibold">Whole-Launcher Liquid Glass</div>
            <div className={`text-[10px] mt-0.5 ${mutedText}`}>
              Turns Dock, Widgets, Folders, Search Pill &amp; Clear Icons into refractive glass
            </div>
          </div>
          <input
            type="checkbox"
            checked={config.liquidGlassEnabled}
            onChange={(e) =>
              onUpdateConfig(
                e.target.checked
                  ? {
                      liquidGlassEnabled: true,
                      iconStyle: 'liquid-glass',
                      widgetStyle: 'glass',
                    }
                  : {
                      liquidGlassEnabled: false,
                      iconStyle:
                        config.iconStyle === 'liquid-glass'
                          ? 'default'
                          : config.iconStyle,
                    }
              )
            }
            className="accent-[#007AFF] w-4 h-4 shrink-0"
          />
        </div>

        {/* Presets */}
        <div className={`rounded-2xl border p-3.5 flex flex-col gap-2 ${cardClass}`}>
          <div className="font-semibold">Quick Glass Presets</div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              {
                label: 'Crystal Clear',
                patch: {
                  liquidGlassEnabled: true,
                  iconStyle: 'liquid-glass' as IconStyleMode,
                  liquidGlassBlur: 18,
                  liquidGlassOpacity: 16,
                  liquidGlassHighlight: 80,
                  liquidGlassSaturation: 200,
                  liquidGlassTint: '#FFFFFF',
                },
              },
              {
                label: 'Frosted Mist',
                patch: {
                  liquidGlassEnabled: true,
                  iconStyle: 'liquid-glass' as IconStyleMode,
                  liquidGlassBlur: 30,
                  liquidGlassOpacity: 32,
                  liquidGlassHighlight: 60,
                  liquidGlassSaturation: 170,
                  liquidGlassTint: '#FFFFFF',
                },
              },
              {
                label: 'Ice Prism',
                patch: {
                  liquidGlassEnabled: true,
                  iconStyle: 'liquid-glass' as IconStyleMode,
                  liquidGlassBlur: 22,
                  liquidGlassOpacity: 24,
                  liquidGlassHighlight: 75,
                  liquidGlassSaturation: 210,
                  liquidGlassTint: '#BAE6FD',
                },
              },
              {
                label: 'Smoked Glass',
                patch: {
                  liquidGlassEnabled: true,
                  iconStyle: 'liquid-glass' as IconStyleMode,
                  liquidGlassBlur: 24,
                  liquidGlassOpacity: 36,
                  liquidGlassHighlight: 55,
                  liquidGlassSaturation: 160,
                  liquidGlassTint: '#0F172A',
                },
              },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onUpdateConfig(preset.patch)}
                className="py-2 px-2.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 hover:bg-[#007AFF] hover:text-white font-medium text-[11px] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Advanced Sliders */}
        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className="font-semibold">Advanced Refraction Controls</span>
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
              className="text-[10px] font-semibold text-[#007AFF]"
            >
              Reset
            </button>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Refraction Blur</span>
              <span className="font-mono tabular-nums">{config.liquidGlassBlur}px</span>
            </div>
            <input
              type="range"
              min={6}
              max={36}
              value={config.liquidGlassBlur}
              onChange={(e) =>
                onUpdateConfig({ liquidGlassBlur: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Glass Opacity</span>
              <span className="font-mono tabular-nums">{config.liquidGlassOpacity}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              value={config.liquidGlassOpacity}
              onChange={(e) =>
                onUpdateConfig({ liquidGlassOpacity: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Specular Edge Shine</span>
              <span className="font-mono tabular-nums">{config.liquidGlassHighlight}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={config.liquidGlassHighlight}
              onChange={(e) =>
                onUpdateConfig({ liquidGlassHighlight: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Color Vibrancy</span>
              <span className="font-mono tabular-nums">{config.liquidGlassSaturation}%</span>
            </div>
            <input
              type="range"
              min={100}
              max={260}
              value={config.liquidGlassSaturation}
              onChange={(e) =>
                onUpdateConfig({ liquidGlassSaturation: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="font-medium">Glass Prism Tint</span>
            <input
              type="color"
              value={config.liquidGlassTint}
              onChange={(e) =>
                onUpdateConfig({ liquidGlassTint: e.target.value })
              }
              className="w-8 h-6 rounded cursor-pointer"
            />
          </div>
        </div>
      </div>
    );
  }

  if (section === 'home') {
    return (
      <div className="p-4 flex flex-col gap-3 text-xs">
        {renderSectionHeader('Home Screen')}

        <div className={`rounded-2xl border p-3.5 flex items-start justify-between gap-3 ${cardClass}`}>
          <div>
            <div className="font-medium">Device Status &amp; Nav Bars</div>
            <div className={`text-[10px] leading-snug mt-0.5 ${mutedText}`}>
              Always visible — users always see their own phone status bar and navigation bar when installed
            </div>
          </div>
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
            Always On
          </span>
        </div>

        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className="font-medium">Columns</span>
            <div className="flex gap-1">
              {([4, 5] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => onUpdateConfig({ gridColumns: cols })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    config.gridColumns === cols
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-slate-200/60 dark:bg-slate-800'
                  }`}
                >
                  {cols}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-medium">Rows</span>
            <div className="flex gap-1">
              {([5, 6] as const).map((rows) => (
                <button
                  key={rows}
                  type="button"
                  onClick={() => onUpdateConfig({ gridRows: rows })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    config.gridRows === rows
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-slate-200/60 dark:bg-slate-800'
                  }`}
                >
                  {rows}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between pt-1">
            <span className="font-medium">Show App Labels</span>
            <input
              type="checkbox"
              checked={config.showLabels}
              onChange={(e) => onUpdateConfig({ showLabels: e.target.checked })}
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="font-medium">Dark Appearance</span>
            <input
              type="checkbox"
              checked={config.appearance === 'dark'}
              onChange={(e) =>
                onUpdateConfig({
                  appearance: e.target.checked ? 'dark' : 'light',
                })
              }
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>
        </div>

        {/* Advanced Grid Padding Controls */}
        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className="font-semibold">Advanced Grid Padding</span>
            <button
              type="button"
              onClick={() =>
                onUpdateConfig({
                  gridPaddingTop: 6,
                  gridPaddingBottom: 6,
                  gridPaddingHorizontal: 4,
                  gridColumnGap: 8,
                  gridRowGap: 14,
                })
              }
              className="text-[10px] font-semibold text-[#007AFF]"
            >
              Reset
            </button>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Top Padding</span>
              <span className="font-mono tabular-nums">{config.gridPaddingTop}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              value={config.gridPaddingTop}
              onChange={(e) =>
                onUpdateConfig({ gridPaddingTop: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Bottom Padding</span>
              <span className="font-mono tabular-nums">{config.gridPaddingBottom}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              value={config.gridPaddingBottom}
              onChange={(e) =>
                onUpdateConfig({ gridPaddingBottom: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Horizontal Side Padding</span>
              <span className="font-mono tabular-nums">{config.gridPaddingHorizontal}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={32}
              value={config.gridPaddingHorizontal}
              onChange={(e) =>
                onUpdateConfig({ gridPaddingHorizontal: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Column Gap</span>
              <span className="font-mono tabular-nums">{config.gridColumnGap}px</span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              value={config.gridColumnGap}
              onChange={(e) =>
                onUpdateConfig({ gridColumnGap: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Row Gap</span>
              <span className="font-mono tabular-nums">{config.gridRowGap}px</span>
            </div>
            <input
              type="range"
              min={4}
              max={32}
              value={config.gridRowGap}
              onChange={(e) =>
                onUpdateConfig({ gridRowGap: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>
        </div>

        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="font-semibold">Wallpaper</div>
            <div className="flex items-center gap-1.5">
              <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#007AFF] text-white text-[10px] font-semibold cursor-pointer">
                <Upload size={11} />
                Add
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
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${
                  config.wallpaperRemoved
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'bg-red-500/15 text-red-500'
                }`}
              >
                <Trash2 size={11} />
                {config.wallpaperRemoved ? 'Restore' : 'Remove'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {config.customWallpaperSrc && !config.wallpaperRemoved && (
              <div className="aspect-[9/14] rounded-lg overflow-hidden border-2 border-[#007AFF]">
                <img
                  src={config.customWallpaperSrc}
                  alt="Custom"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            {WALLPAPERS.map((wp) => (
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
                className={`aspect-[9/14] rounded-lg overflow-hidden border-2 ${
                  !config.wallpaperRemoved &&
                  !config.customWallpaperSrc &&
                  config.wallpaperId === wp.id
                    ? 'border-[#007AFF]'
                    : 'border-transparent'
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
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (section === 'icons') {
    const filteredPackIcons = ICON_PACK_CATALOG.filter((entry) =>
      iconGroupFilter === 'all' ? true : entry.group === iconGroupFilter
    );

    return (
      <div className="p-4 flex flex-col gap-3 text-xs">
        {renderSectionHeader('Icon Packs & Gallery')}

        {/* 4 Original Copyright-Free Icon Packs */}
        <div className={`rounded-2xl border p-3.5 flex flex-col gap-2.5 ${cardClass}`}>
          <div>
            <div className="font-semibold">Unique Icon Packs (Copyright-Free)</div>
            <div className={`text-[10px] mt-0.5 ${mutedText}`}>
              Auto-transforms for Light, Dark &amp; Clear Glass modes
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {ICON_PACKS.map((pack) => {
              const active = config.iconPack === pack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => onUpdateConfig({ iconPack: pack.id })}
                  className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${
                    active
                      ? 'border-[#007AFF] bg-[#007AFF]/10'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {(['phone', 'photos', 'chat-pulse'] as const).map((sampleId) => (
                      <AppIconVisual
                        key={sampleId}
                        app={{
                          id: `preview-${pack.id}-${sampleId}`,
                          appId: sampleId === 'chat-pulse' ? 'messages' : sampleId,
                          customIconId: sampleId,
                          name: sampleId,
                          category: 'Utilities',
                          gradientFrom: pack.previewFrom,
                          gradientTo: pack.previewTo,
                          page: 0,
                        }}
                        size={24}
                        radius={7}
                        iconPack={pack.id}
                        iconStyle={config.iconStyle}
                        appearance={config.appearance}
                        tintColor={config.tintColor}
                        liquidGlassConfig={config}
                        showLabel={false}
                      />
                    ))}
                  </div>
                  <div className="font-semibold text-[11px] truncate">{pack.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Icon Size, Text Size & Dark/Clear Mode */}
        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Icon Size</span>
              <span className="font-mono tabular-nums">{config.iconSize}px</span>
            </div>
            <input
              type="range"
              min={42}
              max={64}
              value={config.iconSize}
              onChange={(e) =>
                onUpdateConfig({ iconSize: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Text Size</span>
              <span className="font-mono tabular-nums">{config.labelSize}px</span>
            </div>
            <input
              type="range"
              min={9}
              max={15}
              value={config.labelSize}
              onChange={(e) =>
                onUpdateConfig({ labelSize: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="font-medium mb-1.5">Dark &amp; Clear Mode</div>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['default', 'Light'],
                  ['dark', 'Dark'],
                  ['liquid-glass', 'Clear'],
                  ['tinted', 'Tinted'],
                ] as [IconStyleMode, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateConfig({ iconStyle: id })}
                  className={`py-1.5 rounded-lg text-[11px] font-medium ${
                    config.iconStyle === id
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-slate-200/70 dark:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {config.iconStyle === 'tinted' && (
            <div className="flex items-center justify-between pt-1">
              <span className="font-medium">Tint Color</span>
              <input
                type="color"
                value={config.tintColor}
                onChange={(e) => onUpdateConfig({ tintColor: e.target.value })}
                className="w-8 h-6 rounded cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Per-App Icon, Gallery Photo & Label Changer */}
        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <div className="font-semibold flex items-center gap-1.5">
            <Sparkles size={13} className="text-[#007AFF]" />
            Change App Icon, Pack Icon &amp; Gallery
          </div>

          <select
            value={editingApp?.id}
            onChange={(e) => setEditingAppId(e.target.value)}
            className={`px-2.5 py-2 rounded-lg border text-xs ${cardClass}`}
          >
            {apps.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          {editingApp && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <AppIconVisual
                  app={editingApp}
                  size={52}
                  radius={config.iconRadius}
                  iconShape={config.iconShape}
                  iconPack={config.iconPack}
                  iconStyle={config.iconStyle}
                  appearance={config.appearance}
                  tintColor={config.tintColor}
                  liquidGlassConfig={config}
                  showLabel={false}
                />
                <div className="flex-1 flex flex-col gap-1.5">
                  <span className={`text-[10px] ${mutedText}`}>App Text Label</span>
                  <input
                    type="text"
                    value={editingApp.name}
                    onChange={(e) =>
                      updateApp(editingApp.id, { name: e.target.value })
                    }
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${cardClass}`}
                  />
                </div>
              </div>

              {/* Gallery Upload & Reset */}
              <div className="flex items-center gap-2">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#007AFF] hover:bg-[#0066D6] text-white cursor-pointer text-[11px] font-semibold transition-colors">
                  <Upload size={12} />
                  Choose from Gallery
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, editingApp.id)}
                    className="hidden"
                  />
                </label>

                {(editingApp.customImageSrc || editingApp.customIconId || editingApp.customGlyph) && (
                  <button
                    type="button"
                    onClick={() =>
                      updateApp(editingApp.id, {
                        customImageSrc: undefined,
                        customIconId: undefined,
                        customGlyph: undefined,
                      })
                    }
                    className="py-2 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-medium"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* System + Popular App Icon Pack Picker */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-semibold ${mutedText}`}>
                    System &amp; Popular Icons ({filteredPackIcons.length})
                  </span>
                  <div className="flex gap-1">
                    {(
                      [
                        ['all', 'All'],
                        ['system', 'System'],
                        ['popular', 'Popular'],
                      ] as const
                    ).map(([gKey, gLabel]) => (
                      <button
                        key={gKey}
                        type="button"
                        onClick={() => setIconGroupFilter(gKey)}
                        className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                          iconGroupFilter === gKey
                            ? 'bg-[#007AFF] text-white'
                            : 'bg-slate-200/70 dark:bg-slate-800'
                        }`}
                      >
                        {gLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 max-h-56 overflow-y-auto studio-scroll pr-1">
                  {filteredPackIcons.map((entry) => {
                    const isSelected =
                      !editingApp.customImageSrc &&
                      (editingApp.customIconId || editingApp.appId) === entry.id;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() =>
                          updateApp(editingApp.id, {
                            customIconId: entry.id,
                            customGlyph: undefined,
                            customImageSrc: undefined,
                            gradientFrom: entry.gradientFrom,
                            gradientTo: entry.gradientTo,
                          })
                        }
                        className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                          isSelected
                            ? 'border-[#007AFF] bg-[#007AFF]/12'
                            : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <AppIconVisual
                          app={{
                            ...editingApp,
                            customImageSrc: undefined,
                            customGlyph: undefined,
                            customIconId: entry.id,
                            gradientFrom: entry.gradientFrom,
                            gradientTo: entry.gradientTo,
                          }}
                          size={34}
                          radius={config.iconRadius}
                          iconShape={config.iconShape}
                          iconPack={config.iconPack}
                          iconStyle={config.iconStyle}
                          appearance={config.appearance}
                          tintColor={config.tintColor}
                          liquidGlassConfig={config}
                          showLabel={false}
                        />
                        <span className="text-[9px] leading-tight truncate w-full text-center">
                          {entry.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className={`text-[10px] mb-1.5 ${mutedText}`}>
                  Custom Background Color
                </div>
                <div className="flex items-center gap-2">
                  {GRADIENT_SWATCHES.map((sw) => (
                    <button
                      key={sw.name}
                      type="button"
                      onClick={() =>
                        updateApp(editingApp.id, {
                          gradientFrom: sw.from,
                          gradientTo: sw.to,
                          customImageSrc: undefined,
                        })
                      }
                      style={{
                        background: `linear-gradient(145deg, ${sw.from}, ${sw.to})`,
                      }}
                      aria-label={sw.name}
                      className="w-6 h-6 rounded-full ring-1 ring-white/25"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (section === 'shapes') {
    return (
      <div className="p-4 flex flex-col gap-3 text-xs">
        {renderSectionHeader('Icon Shapes')}

        <div className="grid grid-cols-2 gap-2.5">
          {ICON_SHAPE_OPTIONS.map((shapeOpt) => {
            const active = config.iconShape === shapeOpt.id;
            return (
              <button
                key={shapeOpt.id}
                type="button"
                onClick={() => onUpdateConfig({ iconShape: shapeOpt.id })}
                className={`p-3 rounded-2xl border flex items-center gap-3 transition-colors ${
                  active
                    ? 'border-[#007AFF] bg-[#007AFF]/10'
                    : cardClass
                }`}
              >
                <AppIconVisual
                  app={apps[0]}
                  size={36}
                  radius={config.iconRadius}
                  iconShape={shapeOpt.id}
                  iconStyle={config.iconStyle}
                  tintColor={config.tintColor}
                  liquidGlassConfig={config}
                  showLabel={false}
                />
                <span className="font-semibold">{shapeOpt.label}</span>
              </button>
            );
          })}
        </div>

        <div className={`rounded-2xl border p-3.5 ${cardClass}`}>
          <div className="flex justify-between mb-1">
            <span className="font-medium">Corner Radius</span>
            <span className="font-mono tabular-nums">{config.iconRadius}px</span>
          </div>
          <input
            type="range"
            min={6}
            max={24}
            value={config.iconRadius}
            onChange={(e) =>
              onUpdateConfig({ iconRadius: Number(e.target.value) })
            }
            className="w-full accent-[#007AFF]"
          />
        </div>
      </div>
    );
  }

  if (section === 'dock') {
    const dockApps = apps.filter((a) => a.inDock);
    return (
      <div className="p-4 flex flex-col gap-3 text-xs">
        {renderSectionHeader('Dock Settings')}

        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <label className="flex items-center justify-between">
            <span className="font-medium">Show Dock</span>
            <input
              type="checkbox"
              checked={config.dockVisible}
              onChange={(e) =>
                onUpdateConfig({ dockVisible: e.target.checked })
              }
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="font-medium">Show Dock Labels</span>
            <input
              type="checkbox"
              checked={config.dockShowLabels}
              onChange={(e) =>
                onUpdateConfig({ dockShowLabels: e.target.checked })
              }
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Dock Glass Opacity</span>
              <span className="font-mono tabular-nums">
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
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Dock Corner Radius</span>
              <span className="font-mono tabular-nums">{config.dockRadius}px</span>
            </div>
            <input
              type="range"
              min={14}
              max={34}
              value={config.dockRadius}
              onChange={(e) =>
                onUpdateConfig({ dockRadius: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>
        </div>

        {/* Advanced Dock Padding Controls */}
        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className="font-semibold">Advanced Dock Padding</span>
            <button
              type="button"
              onClick={() =>
                onUpdateConfig({
                  dockMarginHorizontal: 0,
                  dockMarginBottom: 0,
                  dockPaddingHorizontal: 12,
                  dockPaddingVertical: 12,
                  dockIconGap: 8,
                  dockStretchItems: true,
                })
              }
              className="text-[10px] font-semibold text-[#007AFF]"
            >
              Reset
            </button>
          </div>

          <label className="flex items-center justify-between">
            <span className="font-medium">Stretch Icons Evenly</span>
            <input
              type="checkbox"
              checked={config.dockStretchItems}
              onChange={(e) =>
                onUpdateConfig({ dockStretchItems: e.target.checked })
              }
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Outer Side Margin</span>
              <span className="font-mono tabular-nums">
                {config.dockMarginHorizontal}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={32}
              value={config.dockMarginHorizontal}
              onChange={(e) =>
                onUpdateConfig({ dockMarginHorizontal: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Bottom Lift Margin</span>
              <span className="font-mono tabular-nums">
                {config.dockMarginBottom}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={28}
              value={config.dockMarginBottom}
              onChange={(e) =>
                onUpdateConfig({ dockMarginBottom: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Inner Horizontal Padding</span>
              <span className="font-mono tabular-nums">
                {config.dockPaddingHorizontal}px
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={28}
              value={config.dockPaddingHorizontal}
              onChange={(e) =>
                onUpdateConfig({ dockPaddingHorizontal: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Inner Vertical Padding</span>
              <span className="font-mono tabular-nums">
                {config.dockPaddingVertical}px
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={24}
              value={config.dockPaddingVertical}
              onChange={(e) =>
                onUpdateConfig({ dockPaddingVertical: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Dock Icon Gap</span>
              <span className="font-mono tabular-nums">
                {config.dockIconGap}px
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              value={config.dockIconGap}
              onChange={(e) =>
                onUpdateConfig({ dockIconGap: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>
        </div>

        <div className={`rounded-2xl border p-3.5 flex flex-col gap-2 ${cardClass}`}>
          <div className="font-semibold">
            Pinned Dock Apps ({dockApps.length}/5)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {apps.map((app) => {
              const pinned = Boolean(app.inDock);
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    if (!pinned && dockApps.length >= 5) return;
                    updateApp(app.id, { inDock: !pinned });
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                    pinned
                      ? 'bg-[#007AFF] text-white border-[#007AFF]'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {app.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (section === 'gestures') {
    return (
      <div className="p-4 flex flex-col gap-3 text-xs">
        {renderSectionHeader('Gestures')}

        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3.5 ${cardClass}`}>
          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">Swipe Down on Home Screen</span>
            <select
              value={config.swipeDownAction}
              onChange={(e) =>
                onUpdateConfig({
                  swipeDownAction: e.target.value as GestureAction,
                })
              }
              className={`px-2.5 py-2 rounded-lg border text-xs ${cardClass}`}
            >
              {GESTURE_OPTIONS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">Swipe Up on Home Screen</span>
            <select
              value={config.swipeUpAction}
              onChange={(e) =>
                onUpdateConfig({
                  swipeUpAction: e.target.value as GestureAction,
                })
              }
              className={`px-2.5 py-2 rounded-lg border text-xs ${cardClass}`}
            >
              {GESTURE_OPTIONS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-semibold">Double Tap on Home Screen</span>
            <select
              value={config.doubleTapAction}
              onChange={(e) =>
                onUpdateConfig({
                  doubleTapAction: e.target.value as GestureAction,
                })
              }
              className={`px-2.5 py-2 rounded-lg border text-xs ${cardClass}`}
            >
              {GESTURE_OPTIONS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    );
  }

  if (section === 'widgets') {
    const activeTodayWidgets = config.todayWidgets ?? [];
    const toggleTodayWidget = (id: TodayWidgetId) => {
      if (activeTodayWidgets.includes(id)) {
        onUpdateConfig({
          todayWidgets: activeTodayWidgets.filter((w) => w !== id),
        });
      } else {
        onUpdateConfig({
          todayWidgets: [...activeTodayWidgets, id],
        });
      }
    };

    return (
      <div className="p-4 flex flex-col gap-3 text-xs">
        {renderSectionHeader('Widgets Customization')}

        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <label className="flex items-center justify-between">
            <div>
              <div className="font-semibold">Left Screen (Today View)</div>
              <div className={`text-[10px] ${mutedText}`}>
                Swipe right from Home Page 1 for iOS-style widgets screen
              </div>
            </div>
            <input
              type="checkbox"
              checked={config.todayScreenEnabled}
              onChange={(e) =>
                onUpdateConfig({ todayScreenEnabled: e.target.checked })
              }
              className="accent-[#007AFF] w-4 h-4 shrink-0"
            />
          </label>

          {config.todayScreenEnabled && (
            <div>
              <div className={`text-[10px] mb-1.5 ${mutedText}`}>
                Today View Widgets ({activeTodayWidgets.length} active)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TODAY_WIDGET_CATALOG.map((item) => {
                  const enabled = activeTodayWidgets.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleTodayWidget(item.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                        enabled
                          ? 'bg-[#007AFF] text-white border-[#007AFF]'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {enabled ? '✓ ' : '+ '}
                      {item.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <label className="flex items-center justify-between">
            <span className="font-medium">Show Home Widgets</span>
            <input
              type="checkbox"
              checked={config.showWidgets}
              onChange={(e) =>
                onUpdateConfig({ showWidgets: e.target.checked })
              }
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="font-medium">Weather Widget</span>
            <input
              type="checkbox"
              checked={config.showWeatherWidget}
              onChange={(e) =>
                onUpdateConfig({ showWeatherWidget: e.target.checked })
              }
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="font-medium">Calendar &amp; Notes Widget</span>
            <input
              type="checkbox"
              checked={config.showCalendarWidget}
              onChange={(e) =>
                onUpdateConfig({ showCalendarWidget: e.target.checked })
              }
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="font-medium">Digital Clock Widget</span>
            <input
              type="checkbox"
              checked={config.showClockWidget}
              onChange={(e) =>
                onUpdateConfig({ showClockWidget: e.target.checked })
              }
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>

          <div>
            <div className="font-medium mb-1.5">Widget Surface Style</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['glass', 'solid', 'accent'] as const).map((ws) => (
                <button
                  key={ws}
                  type="button"
                  onClick={() => onUpdateConfig({ widgetStyle: ws })}
                  className={`py-1.5 rounded-lg capitalize font-medium ${
                    config.widgetStyle === ws
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-slate-200/70 dark:bg-slate-800'
                  }`}
                >
                  {ws}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="font-medium">Widget Radius</span>
              <span className="font-mono tabular-nums">
                {config.widgetRadius}px
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={30}
              value={config.widgetRadius}
              onChange={(e) =>
                onUpdateConfig({ widgetRadius: Number(e.target.value) })
              }
              className="w-full accent-[#007AFF]"
            />
          </div>
        </div>
      </div>
    );
  }

  if (section === 'folders') {
    const createBigFolder = () => {
      const next: LauncherFolder = {
        id: `folder-${Date.now()}`,
        name: 'Media Hub',
        page: 1,
        isBig: true,
        appIds: ['app-camera', 'app-photos', 'app-music', 'app-maps'],
      };
      onChangeFolders([...folders, next]);
    };

    return (
      <div className="p-4 flex flex-col gap-3 text-xs">
        {renderSectionHeader('Big Folders')}

        <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
          <label className="flex items-center justify-between">
            <span className="font-medium">Enable Big Folders (2×2 Direct Tap)</span>
            <input
              type="checkbox"
              checked={config.bigFoldersEnabled}
              onChange={(e) =>
                onUpdateConfig({ bigFoldersEnabled: e.target.checked })
              }
              className="accent-[#007AFF] w-4 h-4"
            />
          </label>

          <button
            type="button"
            onClick={createBigFolder}
            className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#007AFF] text-white font-semibold"
          >
            <FolderPlus size={14} /> Add New Big Folder on Page 2
          </button>
        </div>

        {folders.map((folder) => (
          <div
            key={folder.id}
            className={`rounded-2xl border p-3.5 flex flex-col gap-2.5 ${cardClass}`}
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={folder.name}
                onChange={(e) =>
                  onChangeFolders(
                    folders.map((f) =>
                      f.id === folder.id ? { ...f, name: e.target.value } : f
                    )
                  )
                }
                className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${cardClass}`}
              />
              <button
                type="button"
                onClick={() =>
                  onChangeFolders(
                    folders.map((f) =>
                      f.id === folder.id ? { ...f, isBig: !f.isBig } : f
                    )
                  )
                }
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium ${
                  folder.isBig
                    ? 'bg-[#007AFF] text-white'
                    : 'bg-slate-200 dark:bg-slate-800'
                }`}
              >
                {folder.isBig ? 'Big 2×2' : 'Small 1×1'}
              </button>
            </div>
            <div className={`text-[10px] ${mutedText}`}>
              Page {folder.page + 1} · {folder.appIds.length} apps inside
            </div>
          </div>
        ))}
      </div>
    );
  }

  // App Library section
  return (
    <div className="p-4 flex flex-col gap-3 text-xs">
      {renderSectionHeader('App Library')}

      <div className={`rounded-2xl border p-3.5 flex flex-col gap-3 ${cardClass}`}>
        <label className="flex items-center justify-between">
          <span className="font-medium">Show App Library Page</span>
          <input
            type="checkbox"
            checked={config.appLibraryEnabled}
            onChange={(e) =>
              onUpdateConfig({ appLibraryEnabled: e.target.checked })
            }
            className="accent-[#007AFF] w-4 h-4"
          />
        </label>

        <div>
          <div className="font-medium mb-1.5">Library Layout</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ['categories', 'Category Cards'],
                ['list', 'Alphabetical List'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateConfig({ appLibraryView: id })}
                className={`py-1.5 rounded-lg font-medium ${
                  config.appLibraryView === id
                    ? 'bg-[#007AFF] text-white'
                    : 'bg-slate-200/70 dark:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {hiddenAppIds.length > 0 && (
        <div className={`rounded-2xl border p-3.5 flex flex-col gap-2 ${cardClass}`}>
          <div className="font-semibold">Hidden Apps ({hiddenAppIds.length})</div>
          <div className="flex flex-wrap gap-1.5">
            {hiddenAppIds.map((hid) => {
              const found = apps.find((a) => a.id === hid);
              if (!found) return null;
              return (
                <button
                  key={hid}
                  type="button"
                  onClick={() => onRestoreHiddenApp(hid)}
                  className="px-2.5 py-1 rounded-lg bg-[#007AFF]/10 text-[#007AFF] font-medium"
                >
                  + Restore {found.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
