import React, { useState } from 'react';
import {
  BatteryCharging,
  Calendar,
  Clock,
  CloudSun,
  HardDrive,
  Headphones,
  Image as ImageIcon,
  Minus,
  Music,
  Pause,
  Play,
  Plus,
  Search,
  SkipBack,
  SkipForward,
  StickyNote,
  Timer,
  Watch,
} from 'lucide-react';
import { WALLPAPERS } from '../data/launcherDefaults';
import {
  LauncherConfig,
  MiniAppId,
  NoteEntry,
  TodayWidgetId,
} from '../types/launcher';
import { MUSIC_TRACKS } from './MiniApps';
import { getLiquidGlassSurface } from '../utils/liquidGlass';

export interface TodayWidgetCatalogItem {
  id: TodayWidgetId;
  title: string;
  subtitle: string;
  accent: string;
}

export const TODAY_WIDGET_CATALOG: TodayWidgetCatalogItem[] = [
  {
    id: 'weather',
    title: 'Weather',
    subtitle: 'Local forecast & hourly temperatures',
    accent: '#0EA5E9',
  },
  {
    id: 'calendar',
    title: 'Calendar',
    subtitle: 'Today date & next reminder',
    accent: '#EF4444',
  },
  {
    id: 'battery',
    title: 'Batteries',
    subtitle: 'Phone, audio & watch charge levels',
    accent: '#22C55E',
  },
  {
    id: 'music',
    title: 'Music Now Playing',
    subtitle: 'Live playback & track switcher',
    accent: '#F43F5E',
  },
  {
    id: 'clock',
    title: 'World Clock',
    subtitle: 'Multi-city live time overview',
    accent: '#6366F1',
  },
  {
    id: 'timer',
    title: 'Focus Timer',
    subtitle: 'Quick countdown right from Today View',
    accent: '#F59E0B',
  },
  {
    id: 'notes',
    title: 'Quick Notes',
    subtitle: 'Recent pinned notes preview',
    accent: '#EAB308',
  },
  {
    id: 'photos',
    title: 'Photos Memory',
    subtitle: 'Featured gallery & wallpaper card',
    accent: '#8B5CF6',
  },
];

interface TodayViewPageProps {
  config: LauncherConfig;
  now: Date;
  notes: NoteEntry[];
  jiggleMode: boolean;
  musicPlaying: boolean;
  musicTrackIndex: number;
  onToggleMusic: () => void;
  onChangeTrack: (dir: 1 | -1) => void;
  timerSeconds: number;
  timerRunning: boolean;
  onSetTimer: (seconds: number, running: boolean) => void;
  onOpenMiniApp: (appId: MiniAppId) => void;
  onOpenSpotlight: () => void;
  onOpenWidgetGallery: () => void;
  onUpdateConfig: (patch: Partial<LauncherConfig>) => void;
  getSurfaceStyle: (kind: 'weather' | 'calendar' | 'clock') => {
    className: string;
    style: React.CSSProperties;
  };
}

export const TodayViewPage: React.FC<TodayViewPageProps> = ({
  config,
  now,
  notes,
  jiggleMode,
  musicPlaying,
  musicTrackIndex,
  onToggleMusic,
  onChangeTrack,
  timerSeconds,
  timerRunning,
  onSetTimer,
  onOpenMiniApp,
  onOpenSpotlight,
  onOpenWidgetGallery,
  onUpdateConfig,
  getSurfaceStyle,
}) => {
  const [todayEditMode, setTodayEditMode] = useState(false);

  const isEditing = jiggleMode || todayEditMode;
  const activeWidgets = config.todayWidgets ?? [];
  const track = MUSIC_TRACKS[musicTrackIndex % MUSIC_TRACKS.length];
  const activeWallpaper =
    WALLPAPERS.find((w) => w.id === config.wallpaperId) ?? WALLPAPERS[0];

  const weatherLook = getSurfaceStyle('weather');
  const calendarLook = getSurfaceStyle('calendar');
  const clockLook = getSurfaceStyle('clock');

  const removeWidget = (id: TodayWidgetId) => {
    onUpdateConfig({
      todayWidgets: activeWidgets.filter((w) => w !== id),
    });
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const renderWidgetCard = (widgetId: TodayWidgetId) => {
    const wrap = (content: React.ReactNode, key: string) => (
      <div
        key={key}
        data-launcher-interactive="true"
        className={`relative ${isEditing ? 'animate-jiggle' : ''}`}
      >
        {content}
        {isEditing && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeWidget(widgetId);
            }}
            aria-label={`Remove ${widgetId} widget`}
            className="absolute -top-1.5 -left-1.5 z-10 w-5 h-5 rounded-full bg-slate-200 text-slate-900 hover:bg-red-500 hover:text-white flex items-center justify-center shadow-md transition-colors"
          >
            <Minus size={12} strokeWidth={2.8} />
          </button>
        )}
      </div>
    );

    switch (widgetId) {
      case 'weather':
        return wrap(
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isEditing) onOpenMiniApp('weather');
            }}
            style={weatherLook.style}
            className={`w-full p-3.5 text-left transition-transform active:scale-[0.98] ${weatherLook.className}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] font-semibold opacity-90">
                  New Delhi
                </div>
                <div className="text-3xl font-light tabular-nums leading-tight mt-0.5">
                  26°
                </div>
              </div>
              <div className="text-right">
                <CloudSun size={20} className="ml-auto" />
                <div className="text-[10px] opacity-90 mt-1">Clear Sky</div>
                <div className="text-[10px] opacity-75">H:28° L:15°</div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 pt-2.5 mt-2.5 border-t border-white/15 text-center text-[10px] tabular-nums">
              {[
                ['12PM', '26°'],
                ['3PM', '28°'],
                ['6PM', '24°'],
                ['9PM', '19°'],
              ].map(([hr, tmp]) => (
                <div key={hr}>
                  <div className="opacity-70">{hr}</div>
                  <div className="font-semibold mt-0.5">{tmp}</div>
                </div>
              ))}
            </div>
          </button>,
          'weather'
        );

      case 'calendar':
        return wrap(
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isEditing) onOpenMiniApp('notes');
            }}
            style={calendarLook.style}
            className={`w-full p-3.5 text-left flex items-center justify-between gap-3 transition-transform active:scale-[0.98] ${calendarLook.className}`}
          >
            <div className="shrink-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-red-500">
                {now.toLocaleDateString('en-US', { weekday: 'long' })}
              </div>
              <div className="text-3xl font-bold tabular-nums leading-none mt-0.5">
                {now.getDate()}
              </div>
              <div className="text-[10px] opacity-70 mt-1">
                {now.toLocaleDateString('en-US', { month: 'short' })}
              </div>
            </div>
            <div className="flex-1 min-w-0 border-l border-current/15 pl-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide opacity-65">
                Up Next
              </div>
              <div className="text-xs font-semibold truncate mt-0.5">
                {notes[0]?.title || 'Launcher Sprint Review'}
              </div>
              <div className="text-[10px] opacity-75 truncate mt-0.5">
                {notes[0]?.updatedAt || 'Today · 10:30 AM'}
              </div>
            </div>
          </button>,
          'calendar'
        );

      case 'battery':
        return wrap(
          <div
            onClick={(e) => e.stopPropagation()}
            style={clockLook.style}
            className={`w-full p-3.5 ${clockLook.className}`}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-semibold flex items-center gap-1.5">
                <BatteryCharging size={14} className="text-emerald-400" />
                Batteries &amp; Storage
              </span>
              <span className="text-[10px] opacity-70 tabular-nums">
                128 GB free
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Phone', pct: 92, icon: <BatteryCharging size={13} />, color: '#22C55E' },
                { label: 'Audio', pct: 84, icon: <Headphones size={13} />, color: '#38BDF8' },
                { label: 'Watch', pct: 76, icon: <Watch size={13} />, color: '#A855F7' },
              ].map((dev) => (
                <div
                  key={dev.label}
                  className="rounded-xl bg-black/15 dark:bg-white/10 p-2 flex flex-col items-center gap-1"
                >
                  <div
                    style={{ borderColor: dev.color }}
                    className="w-8 h-8 rounded-full border-2 flex items-center justify-center"
                  >
                    {dev.icon}
                  </div>
                  <div className="text-[11px] font-bold tabular-nums">
                    {dev.pct}%
                  </div>
                  <div className="text-[9px] opacity-75">{dev.label}</div>
                </div>
              ))}
            </div>
          </div>,
          'battery'
        );

      case 'music':
        return wrap(
          <div
            onClick={(e) => e.stopPropagation()}
            style={clockLook.style}
            className={`w-full p-3.5 flex items-center gap-3 ${clockLook.className}`}
          >
            <button
              type="button"
              onClick={() => !isEditing && onOpenMiniApp('music')}
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center text-white shrink-0 shadow-sm"
            >
              <Music size={18} />
            </button>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate">{track.title}</div>
              <div className="text-[10px] opacity-75 truncate">{track.artist}</div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onChangeTrack(-1)}
                aria-label="Previous track"
                className="p-1.5 rounded-full hover:bg-white/15"
              >
                <SkipBack size={13} />
              </button>
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label={musicPlaying ? 'Pause music' : 'Play music'}
                className="w-7 h-7 rounded-full bg-[#007AFF] text-white flex items-center justify-center"
              >
                {musicPlaying ? (
                  <Pause size={12} />
                ) : (
                  <Play size={12} className="ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onChangeTrack(1)}
                aria-label="Next track"
                className="p-1.5 rounded-full hover:bg-white/15"
              >
                <SkipForward size={13} />
              </button>
            </div>
          </div>,
          'music'
        );

      case 'clock':
        return wrap(
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isEditing) onOpenMiniApp('clock');
            }}
            style={clockLook.style}
            className={`w-full p-3.5 text-left ${clockLook.className}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold flex items-center gap-1.5">
                <Clock size={13} /> World Clock
              </span>
              <span className="text-[10px] opacity-70">Live</span>
            </div>
            <div className="grid grid-cols-3 gap-2 tabular-nums">
              {[
                {
                  city: 'Local',
                  time: now.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  }),
                },
                {
                  city: 'London',
                  time: new Date(now.getTime() - 5.5 * 3600000).toLocaleTimeString(
                    'en-US',
                    { hour: '2-digit', minute: '2-digit', hour12: false }
                  ),
                },
                {
                  city: 'Tokyo',
                  time: new Date(now.getTime() + 3.5 * 3600000).toLocaleTimeString(
                    'en-US',
                    { hour: '2-digit', minute: '2-digit', hour12: false }
                  ),
                },
              ].map((c) => (
                <div key={c.city}>
                  <div className="text-[10px] opacity-70">{c.city}</div>
                  <div className="text-sm font-semibold">{c.time}</div>
                </div>
              ))}
            </div>
          </button>,
          'clock'
        );

      case 'timer':
        return wrap(
          <div
            onClick={(e) => e.stopPropagation()}
            style={clockLook.style}
            className={`w-full p-3.5 flex items-center justify-between gap-2 ${clockLook.className}`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Timer size={16} />
              </div>
              <div>
                <div className="text-[10px] opacity-70">Focus Timer</div>
                <div className="text-base font-bold tabular-nums">
                  {formatTimer(timerSeconds)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onSetTimer(timerSeconds > 0 ? timerSeconds : 300, !timerRunning)
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#007AFF] text-white text-[10px] font-semibold"
              >
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => onSetTimer(300, false)}
                className="px-2 py-1.5 rounded-lg bg-white/15 text-[10px] font-medium"
              >
                5m
              </button>
            </div>
          </div>,
          'timer'
        );

      case 'notes':
        return wrap(
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isEditing) onOpenMiniApp('notes');
            }}
            style={calendarLook.style}
            className={`w-full p-3.5 text-left ${calendarLook.className}`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold flex items-center gap-1.5">
                <StickyNote size={13} className="text-amber-400" />
                Quick Notes
              </span>
              <span className="text-[10px] opacity-70 tabular-nums">
                {notes.length} notes
              </span>
            </div>
            <div className="text-xs font-medium truncate">
              {notes[0]?.title || 'New Quick Note'}
            </div>
            <div className="text-[10px] opacity-75 line-clamp-2 mt-0.5">
              {notes[0]?.body || 'Tap to write notes and reminders.'}
            </div>
          </button>,
          'notes'
        );

      case 'photos':
        return wrap(
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isEditing) onOpenMiniApp('photos');
            }}
            style={{ borderRadius: `${config.widgetRadius}px` }}
            className="w-full h-28 overflow-hidden relative border border-white/25 shadow-md text-left group"
          >
            {config.wallpaperRemoved ? (
              <div
                className="w-full h-full"
                style={{
                  background:
                    config.appearance === 'dark'
                      ? 'linear-gradient(160deg, #090D16 0%, #1E293B 100%)'
                      : 'linear-gradient(160deg, #94A3B8 0%, #CBD5E1 100%)',
                }}
              />
            ) : config.customWallpaperSrc ? (
              <img
                src={config.customWallpaperSrc}
                alt="Custom Wallpaper"
                draggable={false}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 select-none pointer-events-none"
              />
            ) : activeWallpaper.type === 'image' && activeWallpaper.src ? (
              <img
                src={activeWallpaper.src}
                alt={activeWallpaper.name}
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 select-none pointer-events-none"
              />
            ) : (
              <div
                className="w-full h-full"
                style={{ background: activeWallpaper.gradient }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent p-3 flex flex-col justify-end text-white">
              <div className="text-[10px] opacity-80 flex items-center gap-1">
                <ImageIcon size={11} /> Featured Wallpaper
              </div>
              <div className="text-xs font-semibold">
                {config.wallpaperRemoved
                  ? 'Wallpaper Removed'
                  : config.customWallpaperSrc
                    ? 'Custom Gallery Wallpaper'
                    : activeWallpaper.name}
              </div>
            </div>
          </button>,
          'photos'
        );
    }
  };

  const liquidGlassActive = config.liquidGlassEnabled;
  const pillGlassStyle = liquidGlassActive
    ? getLiquidGlassSurface(config, 'pill')
    : undefined;

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Top iOS Today View Search Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenSpotlight();
          }}
          style={pillGlassStyle}
          className={`flex-1 flex items-center gap-2 px-3.5 py-2 rounded-2xl text-white/95 text-xs transition-colors ${
            liquidGlassActive
              ? ''
              : 'bg-white/20 hover:bg-white/28 backdrop-blur-xl border border-white/25'
          }`}
        >
          <Search size={13} />
          <span>Search widgets &amp; apps</span>
        </button>

        {isEditing && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenWidgetGallery();
            }}
            aria-label="Add Widget"
            className="w-8 h-8 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white flex items-center justify-center shadow-md shrink-0"
          >
            <Plus size={16} />
          </button>
        )}
      </div>

      {/* Active Widgets Stack */}
      {activeWidgets.length > 0 ? (
        <div className="flex flex-col gap-3">
          {activeWidgets.map((wid) => renderWidgetCard(wid))}
        </div>
      ) : (
        <div
          style={liquidGlassActive ? getLiquidGlassSurface(config, 'card') : undefined}
          className="rounded-2xl border border-dashed border-white/30 bg-white/10 backdrop-blur-md p-6 text-center text-white/80 text-xs"
        >
          No widgets on your Today View yet. Tap Add Widget below.
        </div>
      )}

      {/* Bottom iOS Edit / Add Widget Controls */}
      <div className="flex items-center justify-center gap-2 pt-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenWidgetGallery();
          }}
          style={pillGlassStyle}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white text-[11px] font-semibold transition-colors ${
            liquidGlassActive
              ? ''
              : 'bg-white/20 hover:bg-white/30 backdrop-blur-xl border border-white/25'
          }`}
        >
          <Plus size={12} /> Add Widget
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setTodayEditMode((v) => !v);
          }}
          style={todayEditMode ? undefined : pillGlassStyle}
          className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors ${
            todayEditMode
              ? 'bg-[#007AFF] border border-[#007AFF] text-white'
              : liquidGlassActive
                ? 'text-white'
                : 'bg-white/20 hover:bg-white/30 backdrop-blur-xl border border-white/25 text-white'
          }`}
        >
          {todayEditMode ? 'Done' : 'Edit'}
        </button>
      </div>
    </div>
  );
};
