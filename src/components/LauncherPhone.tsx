import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Bluetooth,
  Calendar,
  Check,
  ChevronLeft,
  Clock,
  CloudSun,
  Droplets,
  HardDrive,
  Image as ImageIcon,
  MessageCircle,
  Moon,
  Music,
  Palette,
  RotateCcw,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Sun,
  Timer,
  Trash2,
  Upload,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { WALLPAPERS } from '../data/launcherDefaults';
import {
  AppCategory,
  GestureAction,
  IconStyleMode,
  LauncherAppItem,
  LauncherConfig,
  LauncherFolder,
  MiniAppId,
  NoteEntry,
  TodayWidgetId,
} from '../types/launcher';
import {
  compressWallpaperImageToDataUrl,
  ICON_PACKS,
} from '../utils/iconPacks';
import { ICON_SHAPE_OPTIONS } from '../utils/iconShapes';
import { getLiquidGlassSurface } from '../utils/liquidGlass';
import { AppIconVisual } from './AppIconVisual';
import { MUSIC_TRACKS, MiniAppContainer } from './MiniApps';
import { TODAY_WIDGET_CATALOG, TodayViewPage } from './TodayViewPage';

type LauncherPageKey = 'today' | 'home-0' | 'home-1' | 'library';

interface LauncherPhoneProps {
  config: LauncherConfig;
  onUpdateConfig: (patch: Partial<LauncherConfig>) => void;
  apps: LauncherAppItem[];
  onChangeApps: (apps: LauncherAppItem[]) => void;
  folders: LauncherFolder[];
  onChangeFolders: (folders: LauncherFolder[]) => void;
  notes: NoteEntry[];
  onSaveNotes: (notes: NoteEntry[]) => void;
  jiggleMode: boolean;
  onSetJiggleMode: (jiggle: boolean) => void;
  onResetLayout: () => void;
}

const TINT_PRESETS = [
  '#38BDF8',
  '#818CF8',
  '#34D399',
  '#FB7185',
  '#FBBF24',
  '#F8FAFC',
];

const ICON_STYLE_OPTIONS: {
  id: IconStyleMode;
  label: string;
}[] = [
  { id: 'default', label: 'Default' },
  { id: 'dark', label: 'Dark' },
  { id: 'liquid-glass', label: 'Clear Glass' },
  { id: 'tinted', label: 'Tinted' },
];

export const LauncherPhone: React.FC<LauncherPhoneProps> = ({
  config,
  onUpdateConfig,
  apps,
  onChangeApps,
  folders,
  onChangeFolders,
  notes,
  onSaveNotes,
  jiggleMode,
  onSetJiggleMode,
  onResetLayout,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [currentPageKey, setCurrentPageKey] =
    useState<LauncherPageKey>('home-0');
  const [openMiniApp, setOpenMiniApp] = useState<MiniAppId | null>(null);
  const [initialSettingsSection, setInitialSettingsSection] = useState<'root' | 'icons'>('root');
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState('');
  const [librarySearch, setLibrarySearch] = useState('');
  const [editMenuOpen, setEditMenuOpen] = useState(false);
  const [widgetGalleryOpen, setWidgetGalleryOpen] = useState(false);
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [quickToggles, setQuickToggles] = useState({
    wifi: true,
    bluetooth: true,
    dnd: false,
    sound: true,
  });
  const [dismissedNotifIds, setDismissedNotifIds] = useState<string[]>([]);
  const [swapSourceId, setSwapSourceId] = useState<string | null>(null);
  const [hiddenAppIds, setHiddenAppIds] = useState<string[]>([]);

  // Smooth interactive horizontal drag tracking
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDraggingX, setIsDraggingX] = useState(false);
  const [showPageIndicator, setShowPageIndicator] = useState(false);

  // Live Media & Timer state for Music & Clock mini-apps
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicTrackIndex, setMusicTrackIndex] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);

  // Gesture & long-press tracking
  const phoneRootRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const swipeOrigin = useRef<{ x: number; y: number; time: number } | null>(null);
  const lastSwipeSampleRef = useRef<{ dx: number; time: number }>({ dx: 0, time: 0 });
  const prevSwipeSampleRef = useRef<{ dx: number; time: number }>({ dx: 0, time: 0 });
  const gestureAxisRef = useRef<'none' | 'x' | 'y'>('none');
  const dragMovedRef = useRef(false);
  const dragResetTimerRef = useRef<number | null>(null);
  const homePressTimer = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const pressOrigin = useRef<{ x: number; y: number } | null>(null);
  const pageIndicatorTimerRef = useRef<number | null>(null);
  const prevPageKeyRef = useRef<LauncherPageKey>('home-0');

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const pagesList = useMemo<LauncherPageKey[]>(() => {
    const list: LauncherPageKey[] = [];
    if (config.todayScreenEnabled) list.push('today');
    list.push('home-0', 'home-1');
    if (config.appLibraryEnabled) list.push('library');
    return list;
  }, [config.todayScreenEnabled, config.appLibraryEnabled]);

  useEffect(() => {
    if (!pagesList.includes(currentPageKey)) {
      setCurrentPageKey('home-0');
    }
  }, [pagesList, currentPageKey]);

  const triggerPageIndicator = (holdMs = 1800) => {
    setShowPageIndicator(true);
    if (pageIndicatorTimerRef.current !== null) {
      clearTimeout(pageIndicatorTimerRef.current);
    }
    pageIndicatorTimerRef.current = window.setTimeout(() => {
      setShowPageIndicator(false);
      pageIndicatorTimerRef.current = null;
    }, holdMs);
  };

  useEffect(() => {
    if (prevPageKeyRef.current !== currentPageKey) {
      prevPageKeyRef.current = currentPageKey;
      triggerPageIndicator(1800);
    }
  }, [currentPageKey]);

  useEffect(() => {
    const el = phoneRootRef.current;
    if (!el) return;
    const onTouchMove = (ev: TouchEvent) => {
      if (gestureAxisRef.current === 'x' && ev.cancelable) {
        ev.preventDefault();
      }
    };
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      el.removeEventListener('touchmove', onTouchMove);
      if (pageIndicatorTimerRef.current !== null) {
        clearTimeout(pageIndicatorTimerRef.current);
      }
      if (dragResetTimerRef.current !== null) {
        clearTimeout(dragResetTimerRef.current);
      }
    };
  }, []);

  const activePageIndex = Math.max(0, pagesList.indexOf(currentPageKey));

  const activeWallpaper = useMemo(
    () => WALLPAPERS.find((w) => w.id === config.wallpaperId) ?? WALLPAPERS[0],
    [config.wallpaperId]
  );

  const dockApps = useMemo(() => apps.filter((a) => a.inDock), [apps]);
  const page0Apps = useMemo(
    () =>
      apps.filter(
        (a) => !a.inDock && a.page === 0 && !hiddenAppIds.includes(a.id)
      ),
    [apps, hiddenAppIds]
  );
  const page1Apps = useMemo(
    () =>
      apps.filter(
        (a) => !a.inDock && a.page === 1 && !hiddenAppIds.includes(a.id)
      ),
    [apps, hiddenAppIds]
  );

  const groupedLibrary = useMemo(() => {
    const categories: AppCategory[] = [
      'Utilities',
      'Productivity',
      'Media',
      'Communication',
      'Navigation',
    ];
    const q = librarySearch.trim().toLowerCase();
    return categories
      .map((cat) => ({
        category: cat,
        items: apps.filter(
          (a) =>
            a.category === cat &&
            (!q || a.name.toLowerCase().includes(q))
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [apps, librarySearch]);

  const sortedLibraryList = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    return [...apps]
      .filter((a) => !q || a.name.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [apps, librarySearch]);

  const filteredSpotlightApps = useMemo(() => {
    const q = spotlightQuery.trim().toLowerCase();
    if (!q) return apps.slice(0, 8);
    return apps.filter(
      (a) =>
        a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
    );
  }, [apps, spotlightQuery]);

  const activeFolder = useMemo(
    () => folders.find((f) => f.id === openFolderId) ?? null,
    [folders, openFolderId]
  );

  const enterEditMode = () => {
    onSetJiggleMode(true);
  };

  const exitEditMode = () => {
    onSetJiggleMode(false);
    setEditMenuOpen(false);
    setSwapSourceId(null);
  };

  const executeGestureAction = (action: GestureAction) => {
    switch (action) {
      case 'search':
        setSpotlightOpen(true);
        break;
      case 'app-library':
        if (!config.appLibraryEnabled) {
          onUpdateConfig({ appLibraryEnabled: true });
        }
        setCurrentPageKey('library');
        break;
      case 'settings':
        setOpenMiniApp('settings');
        break;
      case 'edit-mode':
        onSetJiggleMode(!jiggleMode);
        break;
      case 'toggle-dark':
        onUpdateConfig({
          appearance: config.appearance === 'dark' ? 'light' : 'dark',
        });
        break;
      case 'notifications':
        setNotificationPanelOpen(true);
        break;
      case 'none':
      default:
        break;
    }
  };

  const scheduleDragMovedReset = () => {
    if (dragResetTimerRef.current !== null) {
      clearTimeout(dragResetTimerRef.current);
    }
    dragResetTimerRef.current = window.setTimeout(() => {
      dragMovedRef.current = false;
      dragResetTimerRef.current = null;
    }, 60);
  };

  const handleHomePointerDown = (e: React.PointerEvent) => {
    if (
      openMiniApp ||
      spotlightOpen ||
      openFolderId ||
      editMenuOpen ||
      widgetGalleryOpen ||
      notificationPanelOpen
    ) {
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) {
      return;
    }
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select')) {
      return;
    }
    if (dragResetTimerRef.current !== null) {
      clearTimeout(dragResetTimerRef.current);
      dragResetTimerRef.current = null;
    }
    dragMovedRef.current = false;
    longPressTriggeredRef.current = false;
    gestureAxisRef.current = 'none';
    const nowTime = performance.now();
    pressOrigin.current = { x: e.clientX, y: e.clientY };
    swipeOrigin.current = { x: e.clientX, y: e.clientY, time: nowTime };
    lastSwipeSampleRef.current = { dx: 0, time: nowTime };
    prevSwipeSampleRef.current = { dx: 0, time: nowTime };
    homePressTimer.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      enterEditMode();
    }, 520);
  };

  const handleHomePointerMove = (e: React.PointerEvent) => {
    if (!swipeOrigin.current) return;
    const dx = e.clientX - swipeOrigin.current.x;
    const dy = e.clientY - swipeOrigin.current.y;

    if (
      (Math.abs(dx) > 5 || Math.abs(dy) > 5) &&
      homePressTimer.current !== null
    ) {
      clearTimeout(homePressTimer.current);
      homePressTimer.current = null;
    }

    if (gestureAxisRef.current === 'none') {
      if (Math.abs(dx) > 5 && Math.abs(dx) >= Math.abs(dy) * 0.85) {
        gestureAxisRef.current = 'x';
        dragMovedRef.current = true;
        setIsDraggingX(true);
        triggerPageIndicator(1800);
        try {
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        } catch {
          // Pointer capture not supported on synthetic target
        }
      } else if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx) * 1.35) {
        gestureAxisRef.current = 'y';
      }
    }

    if (gestureAxisRef.current === 'x') {
      const nowTime = performance.now();
      if (nowTime - lastSwipeSampleRef.current.time >= 12) {
        prevSwipeSampleRef.current = lastSwipeSampleRef.current;
        lastSwipeSampleRef.current = { dx, time: nowTime };
      } else {
        lastSwipeSampleRef.current = { dx, time: nowTime };
      }

      let nextOffset = dx;
      if (
        (activePageIndex === 0 && dx > 0) ||
        (activePageIndex === pagesList.length - 1 && dx < 0)
      ) {
        nextOffset = dx * 0.28;
      }
      setDragOffsetX(nextOffset);
    }
  };

  const commitHorizontalSwipe = (dx: number, velocityX: number) => {
    const width = viewportRef.current?.clientWidth || 344;
    const threshold = width * 0.14;
    if (
      (dx < -threshold || (dx < -14 && velocityX < -0.2)) &&
      activePageIndex < pagesList.length - 1
    ) {
      setCurrentPageKey(pagesList[activePageIndex + 1]);
    } else if (
      (dx > threshold || (dx > 14 && velocityX > 0.2)) &&
      activePageIndex > 0
    ) {
      setCurrentPageKey(pagesList[activePageIndex - 1]);
    }
    setIsDraggingX(false);
    setDragOffsetX(0);
    scheduleDragMovedReset();
  };

  const computeSwipeVelocity = (dx: number, nowTime: number) => {
    const recentDt = nowTime - prevSwipeSampleRef.current.time;
    if (recentDt >= 10 && recentDt < 180) {
      return (dx - prevSwipeSampleRef.current.dx) / recentDt;
    }
    const startTime = swipeOrigin.current?.time ?? nowTime;
    return dx / Math.max(16, nowTime - startTime);
  };

  const handleHomePointerUp = (e: React.PointerEvent) => {
    if (homePressTimer.current !== null) {
      clearTimeout(homePressTimer.current);
      homePressTimer.current = null;
    }
    pressOrigin.current = null;
    try {
      if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    if (
      !swipeOrigin.current ||
      openMiniApp ||
      spotlightOpen ||
      openFolderId ||
      editMenuOpen ||
      widgetGalleryOpen ||
      notificationPanelOpen
    ) {
      swipeOrigin.current = null;
      setIsDraggingX(false);
      setDragOffsetX(0);
      return;
    }

    const dx = e.clientX - swipeOrigin.current.x;
    const dy = e.clientY - swipeOrigin.current.y;
    const velocityX = computeSwipeVelocity(dx, performance.now());
    const axis = gestureAxisRef.current;

    swipeOrigin.current = null;
    gestureAxisRef.current = 'none';

    const wasLongPress = longPressTriggeredRef.current;
    longPressTriggeredRef.current = false;

    if (axis === 'x') {
      commitHorizontalSwipe(dx, velocityX);
    } else {
      setIsDraggingX(false);
      setDragOffsetX(0);
      if (Math.abs(dy) > Math.abs(dx)) {
        if (dy > 62) {
          dragMovedRef.current = true;
          scheduleDragMovedReset();
          executeGestureAction(config.swipeDownAction);
          return;
        }
        if (dy < -62) {
          dragMovedRef.current = true;
          scheduleDragMovedReset();
          executeGestureAction(config.swipeUpAction);
          return;
        }
      }

      if (
        jiggleMode &&
        !wasLongPress &&
        !dragMovedRef.current &&
        Math.abs(dx) < 8 &&
        Math.abs(dy) < 8 &&
        (e.button === 0 || e.pointerType !== 'mouse')
      ) {
        const target = e.target as HTMLElement | null;
        const isInteractiveTarget = Boolean(
          target?.closest(
            'button, a, input, select, textarea, [role="button"], [data-launcher-interactive="true"]'
          )
        );
        if (!isInteractiveTarget) {
          exitEditMode();
        }
      }
    }
  };

  const handleHomePointerCancel = (e: React.PointerEvent) => {
    if (homePressTimer.current !== null) {
      clearTimeout(homePressTimer.current);
      homePressTimer.current = null;
    }
    try {
      if ((e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (gestureAxisRef.current === 'x' && swipeOrigin.current) {
      const dx = lastSwipeSampleRef.current.dx;
      const velocityX = computeSwipeVelocity(dx, lastSwipeSampleRef.current.time);
      swipeOrigin.current = null;
      gestureAxisRef.current = 'none';
      commitHorizontalSwipe(dx, velocityX);
      return;
    }

    pressOrigin.current = null;
    swipeOrigin.current = null;
    longPressTriggeredRef.current = false;
    gestureAxisRef.current = 'none';
    setIsDraggingX(false);
    setDragOffsetX(0);
    scheduleDragMovedReset();
  };

  const handleIconClick = (app: LauncherAppItem) => {
    if (jiggleMode) {
      if (!swapSourceId) {
        setSwapSourceId(app.id);
      } else if (swapSourceId === app.id) {
        setSwapSourceId(null);
      } else {
        const idxA = apps.findIndex((x) => x.id === swapSourceId);
        const idxB = apps.findIndex((x) => x.id === app.id);
        if (idxA !== -1 && idxB !== -1) {
          const next = [...apps];
          const tempPage = next[idxA].page;
          const tempDock = next[idxA].inDock;
          next[idxA] = {
            ...next[idxA],
            page: next[idxB].page,
            inDock: next[idxB].inDock,
          };
          next[idxB] = {
            ...next[idxB],
            page: tempPage,
            inDock: tempDock,
          };
          const swapHolder = next[idxA];
          next[idxA] = next[idxB];
          next[idxB] = swapHolder;
          onChangeApps(next);
        }
        setSwapSourceId(null);
      }
      return;
    }

    setOpenFolderId(null);
    setSpotlightOpen(false);
    setInitialSettingsSection('root');
    setOpenMiniApp(app.appId);
  };

  const handlePhoneWallpaperUpload = async (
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

  const isLightWallpaper = config.wallpaperRemoved
    ? config.appearance === 'light'
    : !config.customWallpaperSrc &&
      !activeWallpaper.isDark &&
      config.appearance === 'light';
  const labelColorClass = isLightWallpaper ? 'text-slate-900' : 'text-white';
  const liquidGlassActive = Boolean(config.liquidGlassEnabled);
  const glassTextClass = isLightWallpaper ? 'text-slate-900' : 'text-white';

  const getWidgetSurfaceStyle = (kind: 'weather' | 'calendar' | 'clock') => {
    if (liquidGlassActive) {
      return {
        className: glassTextClass,
        style: {
          borderRadius: `${config.widgetRadius}px`,
          ...getLiquidGlassSurface(config, 'widget'),
        },
      };
    }

    if (config.widgetStyle === 'accent') {
      return {
        className: 'backdrop-blur-md border border-white/25 text-white shadow-md',
        style: {
          borderRadius: `${config.widgetRadius}px`,
          background: `linear-gradient(145deg, ${config.accentColor}, #0F172A)`,
        },
      };
    }

    if (config.widgetStyle === 'solid') {
      return {
        className:
          config.appearance === 'dark'
            ? 'bg-slate-900 border border-slate-800 text-white shadow-md'
            : 'bg-white border border-slate-200 text-slate-900 shadow-md',
        style: { borderRadius: `${config.widgetRadius}px` },
      };
    }

    if (config.iconStyle === 'liquid-glass') {
      return {
        className: glassTextClass,
        style: {
          borderRadius: `${config.widgetRadius}px`,
          ...getLiquidGlassSurface(config, 'widget'),
        },
      };
    }
    if (config.iconStyle === 'dark') {
      return {
        className:
          'bg-[#16171C]/92 backdrop-blur-md border border-white/15 text-white shadow-md',
        style: { borderRadius: `${config.widgetRadius}px` },
      };
    }
    if (config.iconStyle === 'tinted') {
      return {
        className: 'backdrop-blur-md border text-white shadow-md',
        style: {
          borderRadius: `${config.widgetRadius}px`,
          background: `linear-gradient(155deg, color-mix(in srgb, ${config.tintColor} 20%, #0F172A) 0%, #090D16 100%)`,
          borderColor: `${config.tintColor}55`,
          color: config.tintColor,
        },
      };
    }

    if (kind === 'weather') {
      return {
        className:
          'bg-gradient-to-br from-sky-500/85 to-blue-700/90 backdrop-blur-md border border-white/20 text-white shadow-md',
        style: { borderRadius: `${config.widgetRadius}px` },
      };
    }

    return {
      className:
        config.appearance === 'dark'
          ? 'bg-slate-900/80 border border-white/10 text-white backdrop-blur-md shadow-md'
          : 'bg-white/85 border border-white/60 text-slate-900 backdrop-blur-md shadow-md',
      style: { borderRadius: `${config.widgetRadius}px` },
    };
  };

  const weatherCardLook = getWidgetSurfaceStyle('weather');
  const calendarCardLook = getWidgetSurfaceStyle('calendar');
  const clockCardLook = getWidgetSurfaceStyle('clock');

  const labelBlockHeight = config.showLabels
    ? Math.round(config.labelSize * 1.25) + 6
    : 0;
  const twoRowAlignedHeight =
    config.iconSize * 2 + config.gridRowGap + labelBlockHeight;
  const twoColAlignedWidth = `min(100%, calc(50% + ${
    config.gridColumnGap / 2 + config.iconSize
  }px))`;
  const fullRowAlignedWidth = `min(100%, calc(${
    ((config.gridColumns - 1) / config.gridColumns) * 100
  }% + ${
    ((config.gridColumns - 1) / config.gridColumns) * config.gridColumnGap +
    config.iconSize
  }px))`;

  const renderFolderItem = (folder: LauncherFolder) => {
    const folderApps = apps.filter((a) => folder.appIds.includes(a.id));
    const showAsBig = config.bigFoldersEnabled && folder.isBig;

    if (showAsBig) {
      const folderGlassStyle = liquidGlassActive
        ? getLiquidGlassSurface(config, 'folder')
        : undefined;
      return (
        <div
          key={folder.id}
          className="col-span-2 row-span-2 flex flex-col items-center w-full"
        >
          <div
            data-launcher-interactive="true"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: twoColAlignedWidth,
              height: `${twoRowAlignedHeight}px`,
              borderRadius: `${Math.max(18, config.iconRadius + 6)}px`,
              ...(folderGlassStyle ?? {
                borderColor:
                  config.iconStyle === 'tinted'
                    ? `${config.tintColor}55`
                    : 'rgba(255,255,255,0.28)',
              }),
            }}
            className={`p-2.5 backdrop-blur-xl border shadow-lg grid grid-cols-2 gap-2 place-items-center content-center ${
              liquidGlassActive
                ? ''
                : config.iconStyle === 'dark'
                  ? 'bg-zinc-900/85'
                  : config.iconStyle === 'tinted'
                    ? 'bg-slate-950/85'
                    : 'bg-white/22'
            }`}
          >
            {folderApps.slice(0, 3).map((fa) => (
              <AppIconVisual
                key={fa.id}
                app={fa}
                size={Math.max(38, Math.round(config.iconSize * 0.78))}
                radius={config.iconRadius}
                iconShape={config.iconShape}
                iconPack={config.iconPack}
                iconStyle={config.iconStyle}
                appearance={config.appearance}
                tintColor={config.tintColor}
                liquidGlassConfig={config}
                showLabel={false}
                jiggleMode={jiggleMode}
                onClick={() => handleIconClick(fa)}
                onLongPress={enterEditMode}
              />
            ))}

            {/* 4th slot: mini 2x2 preview opening full folder */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenFolderId(folder.id);
              }}
              aria-label={`Open ${folder.name} folder`}
              style={{
                width: `${Math.max(38, Math.round(config.iconSize * 0.78))}px`,
                height: `${Math.max(38, Math.round(config.iconSize * 0.78))}px`,
                borderRadius: `${Math.max(10, config.iconRadius - 3)}px`,
                ...(liquidGlassActive ? getLiquidGlassSurface(config, 'icon') : {}),
              }}
              className={`p-1.5 grid grid-cols-2 gap-1 transition-colors ${
                liquidGlassActive ? '' : 'bg-white/25 hover:bg-white/35'
              }`}
            >
              {folderApps.slice(3, 7).map((extra) => (
                <div
                  key={extra.id}
                  className="rounded-[3px]"
                  style={{
                    background:
                      config.iconStyle === 'tinted'
                        ? config.tintColor
                        : `linear-gradient(155deg, ${extra.gradientFrom}, ${extra.gradientTo})`,
                  }}
                />
              ))}
            </button>
          </div>
          {config.showLabels && (
            <span
              style={{ fontSize: `${config.labelSize}px` }}
              className={`mt-1.5 font-medium leading-tight tracking-tight truncate max-w-[120px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${labelColorClass}`}
            >
              {folder.name}
            </span>
          )}
        </div>
      );
    }

    const smallFolderGlass = liquidGlassActive
      ? getLiquidGlassSurface(config, 'folder')
      : undefined;

    return (
      <div key={folder.id} className="flex flex-col items-center">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpenFolderId(folder.id);
          }}
          style={{
            width: `${config.iconSize}px`,
            height: `${config.iconSize}px`,
            borderRadius: `${config.iconRadius}px`,
            ...(smallFolderGlass ?? {
              borderColor:
                config.iconStyle === 'tinted'
                  ? `${config.tintColor}55`
                  : 'rgba(255,255,255,0.3)',
            }),
          }}
          className={`p-1.5 backdrop-blur-md border grid grid-cols-2 gap-1 shadow-md transition-transform active:scale-90 ${
            liquidGlassActive
              ? ''
              : config.iconStyle === 'dark'
                ? 'bg-zinc-900/85'
                : config.iconStyle === 'tinted'
                  ? 'bg-slate-950/85'
                  : 'bg-white/30'
          }`}
        >
          {folderApps.slice(0, 4).map((fa) => (
            <div
              key={fa.id}
              className="rounded-[4px]"
              style={{
                background:
                  config.iconStyle === 'tinted'
                    ? config.tintColor
                    : config.iconStyle === 'liquid-glass'
                      ? `linear-gradient(155deg, ${fa.gradientFrom}, ${fa.gradientTo})`
                      : config.iconStyle === 'dark'
                        ? '#27272A'
                        : `linear-gradient(155deg, ${fa.gradientFrom}, ${fa.gradientTo})`,
              }}
            />
          ))}
        </button>
        {config.showLabels && (
          <span
            style={{ fontSize: `${config.labelSize}px` }}
            className={`mt-1.5 font-medium truncate max-w-[66px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${labelColorClass}`}
          >
            {folder.name}
          </span>
        )}
      </div>
    );
  };

  const page0Folders = folders.filter((f) => f.page === 0);
  const page1Folders = folders.filter((f) => f.page === 1);
  const gridColsClass =
    config.gridColumns === 5 ? 'grid-cols-5' : 'grid-cols-4';
  const visiblePage0Apps =
    config.gridRows === 5 ? page0Apps.slice(0, 4) : page0Apps;

  const isBlurBackdropPage =
    currentPageKey === 'today' || currentPageKey === 'library';
  const hideDockForCurrentPage =
    currentPageKey === 'library' || currentPageKey === 'today';
  const showDockNow = config.dockVisible && !hideDockForCurrentPage;

  const toggleTodayWidget = (widgetId: TodayWidgetId) => {
    const existing = config.todayWidgets ?? [];
    if (existing.includes(widgetId)) {
      onUpdateConfig({
        todayWidgets: existing.filter((w) => w !== widgetId),
      });
    } else {
      onUpdateConfig({
        todayWidgets: [...existing, widgetId],
      });
    }
  };

  return (
    <div
      ref={phoneRootRef}
      style={{
        touchAction: openMiniApp ? 'auto' : isBlurBackdropPage ? 'pan-y' : 'none',
        overscrollBehaviorX: 'contain',
      }}
      className="relative overflow-hidden select-none transition-all duration-300 w-[360px] sm:w-[376px] h-[740px] rounded-[44px] border-[8px] border-slate-900 shadow-[0_28px_70px_rgba(15,23,42,0.32)]"
      onPointerDown={handleHomePointerDown}
      onPointerMove={handleHomePointerMove}
      onPointerUp={handleHomePointerUp}
      onPointerCancel={handleHomePointerCancel}
      onClickCapture={(e) => {
        if (dragMovedRef.current) {
          e.stopPropagation();
          e.preventDefault();
          dragMovedRef.current = false;
          if (dragResetTimerRef.current !== null) {
            clearTimeout(dragResetTimerRef.current);
            dragResetTimerRef.current = null;
          }
        }
      }}
      onDoubleClick={(e) => {
        if (e.target === e.currentTarget || !openMiniApp) {
          executeGestureAction(config.doubleTapAction);
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        enterEditMode();
      }}
    >
      {/* Wallpaper Canvas */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {config.wallpaperRemoved ? (
          <div
            className="w-full h-full"
            style={{
              background:
                config.appearance === 'dark'
                  ? 'linear-gradient(170deg, #050810 0%, #0F172A 100%)'
                  : 'linear-gradient(170deg, #E2E8F0 0%, #F8FAFC 100%)',
            }}
          />
        ) : config.customWallpaperSrc ? (
          <img
            src={config.customWallpaperSrc}
            alt="Custom Wallpaper"
            draggable={false}
            className="w-full h-full object-cover"
          />
        ) : activeWallpaper.type === 'image' && activeWallpaper.src ? (
          <img
            src={activeWallpaper.src}
            alt={activeWallpaper.name}
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className="w-full h-full"
            style={{ background: activeWallpaper.gradient }}
          />
        )}
        {!config.wallpaperRemoved &&
          (config.appearance === 'dark' || config.iconStyle === 'dark') && (
            <div className="absolute inset-0 bg-slate-950/35" />
          )}
        {/* Smooth iOS frosted backdrop on Today View & App Library */}
        <div
          className={`absolute inset-0 backdrop-blur-xl bg-slate-950/25 transition-opacity duration-400 ${
            isBlurBackdropPage ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* PURE HOME SCREEN + DOCK */}
      <div className="relative z-10 flex flex-col justify-between h-full px-4 pt-5 pb-4">
        {/* Top Corner Edit & Done Bar (shown on long-press / jiggle mode) */}
        {jiggleMode && (
          <div className="flex items-center justify-between px-1 pb-2 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEditMenuOpen(true);
              }}
              style={liquidGlassActive ? getLiquidGlassSurface(config, 'pill') : undefined}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-sm transition-colors ${
                liquidGlassActive
                  ? glassTextClass
                  : 'bg-black/50 hover:bg-black/65 backdrop-blur-xl border border-white/25 text-white'
              }`}
            >
              <SlidersHorizontal size={12} />
              Edit
            </button>

            <span
              style={liquidGlassActive ? getLiquidGlassSurface(config, 'pill') : undefined}
              className={`text-[10px] px-2.5 py-1 rounded-full ${
                liquidGlassActive
                  ? glassTextClass
                  : 'text-white/90 bg-black/40 backdrop-blur-md'
              }`}
            >
              {swapSourceId ? 'Tap 2nd icon' : 'Tap 2 to swap'}
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                exitEditMode();
              }}
              className="px-3.5 py-1.5 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white text-xs font-semibold shadow-sm transition-colors"
            >
              Done
            </button>
          </div>
        )}

        {/* Smooth Horizontal Sliding Pages Viewport */}
        <div
          ref={viewportRef}
          style={{ touchAction: isBlurBackdropPage ? 'pan-y' : 'none' }}
          className="flex-1 overflow-hidden relative"
        >
          <div
            style={{
              transform: `translate3d(calc(-${activePageIndex * 100}% + ${dragOffsetX}px), 0, 0)`,
              transition: isDraggingX
                ? 'none'
                : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="flex h-full w-full will-change-transform"
          >
            {pagesList.map((pageKey) => {
              if (pageKey === 'today') {
                return (
                  <div
                    key="today"
                    style={{
                      paddingTop: `${config.gridPaddingTop}px`,
                      paddingBottom: `${config.gridPaddingBottom}px`,
                      paddingLeft: `${config.gridPaddingHorizontal}px`,
                      paddingRight: `${config.gridPaddingHorizontal}px`,
                      touchAction: 'pan-y',
                      overscrollBehaviorX: 'contain',
                    }}
                    className="w-full h-full shrink-0 overflow-y-auto studio-scroll"
                  >
                    <TodayViewPage
                      config={config}
                      now={now}
                      notes={notes}
                      jiggleMode={jiggleMode}
                      musicPlaying={musicPlaying}
                      musicTrackIndex={musicTrackIndex}
                      onToggleMusic={() => setMusicPlaying((v) => !v)}
                      onChangeTrack={(dir) =>
                        setMusicTrackIndex(
                          (idx) =>
                            (idx + dir + MUSIC_TRACKS.length) %
                            MUSIC_TRACKS.length
                        )
                      }
                      timerSeconds={timerSeconds}
                      timerRunning={timerRunning}
                      onSetTimer={(sec, run) => {
                        setTimerSeconds(sec);
                        setTimerRunning(run);
                      }}
                      onOpenMiniApp={(id) => setOpenMiniApp(id)}
                      onOpenSpotlight={() => setSpotlightOpen(true)}
                      onOpenWidgetGallery={() => setWidgetGalleryOpen(true)}
                      onUpdateConfig={onUpdateConfig}
                      getSurfaceStyle={getWidgetSurfaceStyle}
                    />
                  </div>
                );
              }

              if (pageKey === 'home-0') {
                return (
                  <div
                    key="home-0"
                    style={{
                      paddingTop: `${config.gridPaddingTop}px`,
                      paddingBottom: `${config.gridPaddingBottom}px`,
                      paddingLeft: `${config.gridPaddingHorizontal}px`,
                      paddingRight: `${config.gridPaddingHorizontal}px`,
                      touchAction: 'none',
                      overscrollBehavior: 'none',
                    }}
                    className="w-full h-full shrink-0 overflow-y-auto studio-scroll flex flex-col justify-start"
                  >
                    <div
                      style={{
                        columnGap: `${config.gridColumnGap}px`,
                        rowGap: `${config.gridRowGap}px`,
                      }}
                      className={`grid ${gridColsClass} items-start`}
                    >
                      {config.showWidgets && config.showWeatherWidget && (
                        <div className="col-span-2 row-span-2 flex flex-col items-center w-full">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!jiggleMode) setOpenMiniApp('weather');
                            }}
                            style={{
                              ...weatherCardLook.style,
                              width: twoColAlignedWidth,
                              height: `${twoRowAlignedHeight}px`,
                            }}
                            className={`p-3.5 text-left flex flex-col justify-between transition-transform active:scale-95 ${weatherCardLook.className}`}
                          >
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-medium opacity-90 truncate">
                                  New Delhi
                                </span>
                                <CloudSun size={15} className="shrink-0" />
                              </div>
                              <div className="text-3xl font-light tabular-nums leading-none mt-1">
                                26°
                              </div>
                            </div>
                            <div className="text-[10px] opacity-85 truncate">
                              Clear Sky · H:28° L:15°
                            </div>
                          </button>
                          {config.showLabels && (
                            <span
                              style={{ fontSize: `${config.labelSize}px` }}
                              className={`mt-1.5 font-medium leading-tight tracking-tight truncate max-w-[120px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${labelColorClass}`}
                            >
                              Weather
                            </span>
                          )}
                        </div>
                      )}

                      {config.showWidgets && config.showCalendarWidget && (
                        <div className="col-span-2 row-span-2 flex flex-col items-center w-full">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!jiggleMode) setOpenMiniApp('notes');
                            }}
                            style={{
                              ...calendarCardLook.style,
                              width: twoColAlignedWidth,
                              height: `${twoRowAlignedHeight}px`,
                            }}
                            className={`p-3.5 text-left flex flex-col justify-between transition-transform active:scale-95 ${calendarCardLook.className}`}
                          >
                            <div>
                              <div
                                className={`text-[10px] font-bold uppercase tracking-wider ${
                                  config.iconStyle === 'tinted'
                                    ? 'opacity-80'
                                    : config.iconStyle === 'liquid-glass'
                                      ? 'text-white/80'
                                      : 'text-red-500'
                                }`}
                              >
                                {now.toLocaleDateString('en-US', {
                                  weekday: 'short',
                                })}
                              </div>
                              <div className="text-2xl font-bold tabular-nums leading-tight mt-0.5">
                                {now.getDate()}
                              </div>
                            </div>
                            <div className="text-[10px] opacity-75 truncate">
                              {notes[0]?.title || 'No upcoming notes'}
                            </div>
                          </button>
                          {config.showLabels && (
                            <span
                              style={{ fontSize: `${config.labelSize}px` }}
                              className={`mt-1.5 font-medium leading-tight tracking-tight truncate max-w-[120px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${labelColorClass}`}
                            >
                              Calendar
                            </span>
                          )}
                        </div>
                      )}

                      {config.showWidgets && config.showClockWidget && (
                        <div className="col-span-full flex flex-col items-center w-full">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!jiggleMode) setOpenMiniApp('clock');
                            }}
                            style={{
                              ...clockCardLook.style,
                              width: fullRowAlignedWidth,
                              height: `${Math.max(54, config.iconSize)}px`,
                            }}
                            className={`px-4 flex items-center justify-between transition-transform active:scale-95 ${clockCardLook.className}`}
                          >
                            <div className="flex items-center gap-2 text-xs font-medium opacity-85">
                              <Clock size={14} />
                              <span>
                                {now.toLocaleDateString('en-US', {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                            </div>
                            <span className="text-xl font-semibold tabular-nums">
                              {now.toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                              })}
                            </span>
                          </button>
                          {config.showLabels && (
                            <span
                              style={{ fontSize: `${config.labelSize}px` }}
                              className={`mt-1.5 font-medium leading-tight tracking-tight truncate max-w-[120px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${labelColorClass}`}
                            >
                              Clock
                            </span>
                          )}
                        </div>
                      )}

                      {page0Folders.map((folder) => renderFolderItem(folder))}

                      {visiblePage0Apps.map((app, idx) => (
                        <div
                          key={app.id}
                          className={
                            swapSourceId === app.id
                              ? 'ring-2 ring-[#007AFF] rounded-2xl p-0.5'
                              : ''
                          }
                        >
                          <AppIconVisual
                            app={app}
                            size={config.iconSize}
                            labelSize={config.labelSize}
                            radius={config.iconRadius}
                            iconShape={config.iconShape}
                            iconPack={config.iconPack}
                            iconStyle={config.iconStyle}
                            appearance={config.appearance}
                            tintColor={config.tintColor}
                            liquidGlassConfig={config}
                            showLabel={config.showLabels}
                            labelColorClass={labelColorClass}
                            jiggleMode={jiggleMode}
                            jiggleAlt={idx % 2 === 1}
                            onClick={() => handleIconClick(app)}
                            onLongPress={enterEditMode}
                            onRemove={() =>
                              setHiddenAppIds((prev) => [...prev, app.id])
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              if (pageKey === 'home-1') {
                return (
                  <div
                    key="home-1"
                    style={{
                      paddingTop: `${config.gridPaddingTop}px`,
                      paddingBottom: `${config.gridPaddingBottom}px`,
                      paddingLeft: `${config.gridPaddingHorizontal}px`,
                      paddingRight: `${config.gridPaddingHorizontal}px`,
                      touchAction: 'none',
                      overscrollBehavior: 'none',
                    }}
                    className="w-full h-full shrink-0 overflow-y-auto studio-scroll flex flex-col justify-start"
                  >
                    <div
                      style={{
                        columnGap: `${config.gridColumnGap}px`,
                        rowGap: `${config.gridRowGap}px`,
                      }}
                      className={`grid ${gridColsClass} pt-1`}
                    >
                      {page1Apps.map((app, idx) => (
                        <div
                          key={app.id}
                          className={
                            swapSourceId === app.id
                              ? 'ring-2 ring-[#007AFF] rounded-2xl p-0.5'
                              : ''
                          }
                        >
                          <AppIconVisual
                            app={app}
                            size={config.iconSize}
                            labelSize={config.labelSize}
                            radius={config.iconRadius}
                            iconShape={config.iconShape}
                            iconPack={config.iconPack}
                            iconStyle={config.iconStyle}
                            appearance={config.appearance}
                            tintColor={config.tintColor}
                            liquidGlassConfig={config}
                            showLabel={config.showLabels}
                            labelColorClass={labelColorClass}
                            jiggleMode={jiggleMode}
                            jiggleAlt={idx % 2 === 1}
                            onClick={() => handleIconClick(app)}
                            onLongPress={enterEditMode}
                            onRemove={() =>
                              setHiddenAppIds((prev) => [...prev, app.id])
                            }
                          />
                        </div>
                      ))}

                      {page1Folders.map((folder) => renderFolderItem(folder))}
                    </div>
                  </div>
                );
              }

              // App Library Page
              return (
                <div
                  key="library"
                  style={{
                    paddingTop: `${config.gridPaddingTop}px`,
                    paddingBottom: `${config.gridPaddingBottom}px`,
                    paddingLeft: `${config.gridPaddingHorizontal}px`,
                    paddingRight: `${config.gridPaddingHorizontal}px`,
                    touchAction: 'pan-y',
                    overscrollBehaviorX: 'contain',
                  }}
                  className="w-full h-full shrink-0 overflow-y-auto studio-scroll"
                >
                  <div className="flex flex-col gap-3 px-1 pt-1 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentPageKey('home-1');
                        }}
                        className="inline-flex items-center gap-1 text-sm font-bold text-white"
                      >
                        <ChevronLeft size={16} />
                        App Library
                      </button>
                      <div
                        style={liquidGlassActive ? getLiquidGlassSurface(config, 'pill') : undefined}
                        className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1 ${
                          liquidGlassActive
                            ? ''
                            : 'bg-white/20 backdrop-blur-md border border-white/25'
                        }`}
                      >
                        <Search size={12} className="text-white/80" />
                        <input
                          type="text"
                          value={librarySearch}
                          onChange={(e) => setLibrarySearch(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          placeholder="Filter"
                          className="w-24 bg-transparent text-[11px] text-white placeholder:text-white/65 focus:outline-none"
                        />
                      </div>
                    </div>

                    {config.appLibraryView === 'list' ? (
                      <div
                        style={liquidGlassActive ? getLiquidGlassSurface(config, 'card') : undefined}
                        className={`rounded-3xl divide-y divide-white/15 overflow-hidden ${
                          liquidGlassActive
                            ? ''
                            : 'bg-white/20 backdrop-blur-xl border border-white/25'
                        }`}
                      >
                        {sortedLibraryList.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMiniApp(item.appId);
                            }}
                            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-white/15 transition-colors"
                          >
                            <AppIconVisual
                              app={item}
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
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">
                                {item.name}
                              </div>
                              <div className="text-[10px] text-white/70">
                                {item.category}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5 pb-4">
                        {groupedLibrary.map((group) => (
                          <div
                            key={group.category}
                            style={liquidGlassActive ? getLiquidGlassSurface(config, 'card') : undefined}
                            className={`rounded-3xl p-3 flex flex-col gap-2 ${
                              liquidGlassActive
                                ? ''
                                : 'bg-white/20 backdrop-blur-xl border border-white/25'
                            }`}
                          >
                            <div className="text-[11px] font-semibold text-white">
                              {group.category}
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {group.items.slice(0, 4).map((item) => (
                                <AppIconVisual
                                  key={item.id}
                                  app={item}
                                  size={40}
                                  radius={config.iconRadius}
                                  iconShape={config.iconShape}
                                  iconPack={config.iconPack}
                                  iconStyle={config.iconStyle}
                                  appearance={config.appearance}
                                  tintColor={config.tintColor}
                                  liquidGlassConfig={config}
                                  showLabel={false}
                                  onClick={() => setOpenMiniApp(item.appId)}
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* iOS-style Search Pill <-> Dynamic Page Indicator (auto-hides in App Library) */}
        {(() => {
          const showDotsNow =
            isDraggingX || showPageIndicator || jiggleMode;
          const pillGlassStyle = liquidGlassActive
            ? getLiquidGlassSurface(config, 'pill')
            : undefined;
          return (
            <div
              className={`relative flex items-center justify-center shrink-0 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                currentPageKey === 'library'
                  ? 'max-h-0 opacity-0 translate-y-4 overflow-hidden py-0 pointer-events-none'
                  : 'h-10 opacity-100 translate-y-0 my-1'
              }`}
            >
              {/* Default resting state: Centered Search Pill */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSpotlightOpen(true);
                }}
                tabIndex={showDotsNow ? -1 : 0}
                style={pillGlassStyle}
                className={`absolute inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-medium shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  liquidGlassActive
                    ? glassTextClass
                    : 'bg-white/25 hover:bg-white/35 backdrop-blur-md text-white'
                } ${
                  showDotsNow
                    ? 'opacity-0 scale-90 pointer-events-none'
                    : 'opacity-100 scale-100'
                }`}
              >
                <Search size={11} />
                Search
              </button>

              {/* Active swiping / edit state: Centered iOS Page Indicator Dots */}
              <div
                data-launcher-interactive="true"
                style={pillGlassStyle}
                className={`absolute inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  liquidGlassActive
                    ? ''
                    : 'bg-black/25 backdrop-blur-md border border-white/15'
                } ${
                  showDotsNow
                    ? 'opacity-100 scale-100'
                    : 'opacity-0 scale-90 pointer-events-none'
                }`}
              >
                {pagesList.map((key) => (
                  <button
                    key={key}
                    type="button"
                    tabIndex={showDotsNow ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentPageKey(key);
                      triggerPageIndicator(1800);
                    }}
                    aria-label={`Go to ${key}`}
                    className={`h-1.5 rounded-full transition-all duration-250 ${
                      currentPageKey === key
                        ? isLightWallpaper
                          ? 'w-4 bg-slate-900'
                          : 'w-4 bg-white'
                        : isLightWallpaper
                          ? 'w-1.5 bg-slate-900/40 hover:bg-slate-900/75'
                          : 'w-1.5 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                ))}
              </div>
            </div>
          );
        })()}

        {/* Frosted Glass Dock — smoothly hides when in App Library or Today View like iOS */}
        {config.dockVisible && (
          <div
            style={{ touchAction: 'none' }}
            className={`shrink-0 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              showDockNow
                ? 'max-h-32 opacity-100 translate-y-0'
                : 'max-h-0 opacity-0 translate-y-6 pointer-events-none overflow-hidden'
            }`}
          >
            <div
              style={{
                touchAction: 'none',
                borderRadius: `${config.dockRadius}px`,
                ...(liquidGlassActive
                  ? getLiquidGlassSurface(config, 'dock')
                  : {
                      backgroundColor:
                        config.iconStyle === 'liquid-glass'
                          ? 'rgba(255, 255, 255, 0.22)'
                          : config.appearance === 'dark' ||
                              config.iconStyle === 'dark'
                            ? `rgba(15, 23, 42, ${config.dockGlassOpacity / 100})`
                            : `rgba(255, 255, 255, ${config.dockGlassOpacity / 100})`,
                    }),
                marginLeft: `${config.dockMarginHorizontal}px`,
                marginRight: `${config.dockMarginHorizontal}px`,
                marginBottom: `${config.dockMarginBottom}px`,
                paddingLeft: `${config.dockPaddingHorizontal}px`,
                paddingRight: `${config.dockPaddingHorizontal}px`,
                paddingTop: `${config.dockPaddingVertical}px`,
                paddingBottom: `${config.dockPaddingVertical}px`,
                gap: `${config.dockIconGap}px`,
                ...(config.dockStretchItems
                  ? {
                      display: 'grid',
                      gridTemplateColumns: `repeat(${Math.max(1, dockApps.length)}, minmax(0, 1fr))`,
                    }
                  : {
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }),
              }}
              className="backdrop-blur-xl border border-white/30 shadow-lg"
            >
              {dockApps.map((app, idx) => (
                <AppIconVisual
                  key={app.id}
                  app={app}
                  size={Math.min(config.iconSize, 56)}
                  labelSize={config.labelSize}
                  radius={config.iconRadius}
                  iconShape={config.iconShape}
                  iconPack={config.iconPack}
                  iconStyle={config.iconStyle}
                  appearance={config.appearance}
                  tintColor={config.tintColor}
                  liquidGlassConfig={config}
                  showLabel={config.dockShowLabels}
                  labelColorClass={labelColorClass}
                  jiggleMode={jiggleMode}
                  jiggleAlt={idx % 2 === 1}
                  onClick={() => handleIconClick(app)}
                  onLongPress={enterEditMode}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* TOP-LEFT "EDIT" CUSTOMIZE SHEET */}
      {editMenuOpen && (
        <div
          onClick={() => setEditMenuOpen(false)}
          className="absolute inset-0 z-30 bg-black/35 backdrop-blur-[2px] flex flex-col justify-end p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-[30px] bg-slate-900/92 backdrop-blur-2xl border border-white/20 p-4 text-white shadow-2xl flex flex-col gap-3.5 max-h-[82%] overflow-y-auto studio-scroll"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Palette size={14} className="text-[#007AFF]" />
                Customize Home Screen
              </div>
              <button
                type="button"
                onClick={() => setEditMenuOpen(false)}
                className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-semibold"
              >
                Done
              </button>
            </div>

            {/* 4 Icon Style Modes */}
            <div className="grid grid-cols-4 gap-2">
              {ICON_STYLE_OPTIONS.map((opt) => {
                const active = config.iconStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateConfig({ iconStyle: opt.id })}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl border transition-all ${
                      active
                        ? 'border-[#007AFF] bg-[#007AFF]/20'
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div
                      style={
                        opt.id === 'default'
                          ? {
                              background:
                                'linear-gradient(155deg, #38BDF8 0%, #0284C7 100%)',
                            }
                          : opt.id === 'dark'
                            ? {
                                background:
                                  'linear-gradient(155deg, #27272D 0%, #141418 100%)',
                              }
                            : opt.id === 'liquid-glass'
                              ? {
                                  background:
                                    'linear-gradient(145deg, rgba(255,255,255,0.42), rgba(255,255,255,0.12))',
                                  boxShadow:
                                    'inset 0 1px 1px rgba(255,255,255,0.7)',
                                }
                              : {
                                  background: '#090D16',
                                  border: `1px solid ${config.tintColor}88`,
                                }
                      }
                      className="w-9 h-9 rounded-xl flex items-center justify-center"
                    >
                      {opt.id === 'liquid-glass' && (
                        <Sparkles size={14} className="text-white" />
                      )}
                      {opt.id === 'dark' && (
                        <Moon size={14} className="text-sky-400" />
                      )}
                      {opt.id === 'default' && (
                        <Sun size={14} className="text-white" />
                      )}
                      {opt.id === 'tinted' && (
                        <span
                          style={{ backgroundColor: config.tintColor }}
                          className="w-3.5 h-3.5 rounded-full"
                        />
                      )}
                    </div>
                    <span className="text-[10px] font-medium leading-tight text-center">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tint Color Picker when Tinted is active */}
            {config.iconStyle === 'tinted' && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                <span className="text-[11px] text-white/75">Tint Color</span>
                <div className="flex items-center gap-1.5">
                  {TINT_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onUpdateConfig({ tintColor: hex })}
                      aria-label={`Tint ${hex}`}
                      style={{ backgroundColor: hex }}
                      className="w-6 h-6 rounded-full flex items-center justify-center ring-1 ring-white/30"
                    >
                      {config.tintColor.toLowerCase() === hex.toLowerCase() && (
                        <Check size={12} className="text-slate-950" />
                      )}
                    </button>
                  ))}
                  <input
                    type="color"
                    value={config.tintColor}
                    onChange={(e) => onUpdateConfig({ tintColor: e.target.value })}
                    aria-label="Custom tint color"
                    className="w-6 h-6 rounded-full bg-transparent border-0 cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* 4 Original Copyright-Free Icon Packs */}
            <div className="pt-1 border-t border-white/10">
              <div className="text-[10px] text-white/70 mb-1.5">Icon Pack</div>
              <div className="grid grid-cols-4 gap-1.5">
                {ICON_PACKS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onUpdateConfig({ iconPack: p.id })}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-medium truncate ${
                      config.iconPack === p.id
                        ? 'bg-[#007AFF] text-white'
                        : 'bg-white/10 hover:bg-white/15 text-white/85'
                    }`}
                  >
                    {p.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Icon Shape Selector */}
            <div className="pt-1 border-t border-white/10">
              <div className="text-[10px] text-white/70 mb-1.5">Icon Shape</div>
              <div className="grid grid-cols-3 gap-1.5">
                {ICON_SHAPE_OPTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onUpdateConfig({ iconShape: s.id })}
                    className={`py-1.5 rounded-lg text-[10px] font-medium ${
                      config.iconShape === s.id
                        ? 'bg-[#007AFF] text-white'
                        : 'bg-white/10 hover:bg-white/15 text-white/85'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Size Controls */}
            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-white/10 text-[10px]">
              <div>
                <div className="flex justify-between text-white/75 mb-1">
                  <span>Icon Size</span>
                  <span className="tabular-nums">{config.iconSize}px</span>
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
                <div className="flex justify-between text-white/75 mb-1">
                  <span>Text Size</span>
                  <span className="tabular-nums">{config.labelSize}px</span>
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
            </div>

            {/* Full-Launcher Liquid Glass Quick Toggle & Sliders */}
            <div className="p-3 rounded-2xl bg-white/10 border border-white/15 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Droplets size={14} className="text-sky-400 shrink-0" />
                  <div>
                    <div className="text-[11px] font-semibold">Liquid Glass Mode</div>
                    <div className="text-[9px] text-white/65">
                      Refractive glass Dock, Widgets, Folders &amp; Clear Icons
                    </div>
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
                  className={`px-3 py-1 rounded-full text-[10px] font-semibold transition-colors ${
                    config.liquidGlassEnabled
                      ? 'bg-sky-500 text-white'
                      : 'bg-white/15 text-white/80'
                  }`}
                >
                  {config.liquidGlassEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {config.liquidGlassEnabled && (
                <div className="grid grid-cols-2 gap-3 text-[10px] pt-1 border-t border-white/10">
                  <div>
                    <div className="flex justify-between text-white/75 mb-1">
                      <span>Glass Blur</span>
                      <span className="tabular-nums">{config.liquidGlassBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={36}
                      value={config.liquidGlassBlur}
                      onChange={(e) =>
                        onUpdateConfig({ liquidGlassBlur: Number(e.target.value) })
                      }
                      className="w-full accent-sky-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-white/75 mb-1">
                      <span>Opacity</span>
                      <span className="tabular-nums">{config.liquidGlassOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={60}
                      value={config.liquidGlassOpacity}
                      onChange={(e) =>
                        onUpdateConfig({ liquidGlassOpacity: Number(e.target.value) })
                      }
                      className="w-full accent-sky-400"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Wallpaper Add / Remove Quick Row */}
            <div className="flex items-center gap-2 pt-1 border-t border-white/10 text-[11px]">
              <label className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-white/12 hover:bg-white/20 cursor-pointer font-medium">
                <Upload size={11} />
                Set Wallpaper
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhoneWallpaperUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  onUpdateConfig(
                    config.wallpaperRemoved
                      ? { wallpaperRemoved: false }
                      : { wallpaperRemoved: true, customWallpaperSrc: undefined }
                  )
                }
                className={`inline-flex items-center gap-1 py-1.5 px-2.5 rounded-xl font-medium ${
                  config.wallpaperRemoved
                    ? 'bg-emerald-500/25 text-emerald-300'
                    : 'bg-red-500/20 text-red-300 hover:bg-red-500/30'
                }`}
              >
                <Trash2 size={11} />
                {config.wallpaperRemoved ? 'Restore Wallpaper' : 'Remove Wallpaper'}
              </button>
            </div>

            {/* Quick Home Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setEditMenuOpen(false);
                  onSetJiggleMode(false);
                  setInitialSettingsSection('icons');
                  setOpenMiniApp('settings');
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#007AFF] hover:bg-[#0066D6] text-[11px] font-semibold"
              >
                <ImageIcon size={11} /> Icon Packs &amp; Gallery
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditMenuOpen(false);
                  onSetJiggleMode(false);
                  setInitialSettingsSection('root');
                  setOpenMiniApp('settings');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-medium"
              >
                <Settings size={11} /> Settings
              </button>

              <button
                type="button"
                onClick={() => {
                  setHiddenAppIds([]);
                  onResetLayout();
                  setEditMenuOpen(false);
                }}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-medium"
              >
                <RotateCcw size={11} /> Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOLDER MODAL */}
      {activeFolder && (
        <div
          onClick={() => setOpenFolderId(null)}
          className="absolute inset-0 z-30 bg-black/45 backdrop-blur-md flex flex-col items-center justify-center p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={liquidGlassActive ? getLiquidGlassSurface(config, 'card') : undefined}
            className={`w-full rounded-[32px] p-5 shadow-2xl ${
              liquidGlassActive
                ? ''
                : 'bg-white/25 backdrop-blur-2xl border border-white/35'
            }`}
          >
            <div className="text-center text-base font-semibold text-white mb-4">
              {activeFolder.name}
            </div>
            <div className="grid grid-cols-3 gap-4">
              {apps
                .filter((a) => activeFolder.appIds.includes(a.id))
                .map((app) => (
                  <AppIconVisual
                    key={app.id}
                    app={app}
                    size={config.iconSize}
                    labelSize={config.labelSize}
                    radius={config.iconRadius}
                    iconShape={config.iconShape}
                    iconPack={config.iconPack}
                    iconStyle={config.iconStyle}
                    appearance={config.appearance}
                    tintColor={config.tintColor}
                    liquidGlassConfig={config}
                    showLabel={true}
                    labelColorClass="text-white"
                    onClick={() => handleIconClick(app)}
                  />
                ))}
            </div>
          </div>
        </div>
      )}

      {/* SPOTLIGHT SEARCH OVERLAY */}
      {spotlightOpen && (
        <div
          onClick={() => setSpotlightOpen(false)}
          className="absolute inset-0 z-30 bg-slate-950/75 backdrop-blur-xl pt-8 px-4 pb-6 flex flex-col gap-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={liquidGlassActive ? getLiquidGlassSurface(config, 'pill') : undefined}
            className={`flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-white ${
              liquidGlassActive
                ? ''
                : 'bg-white/15 border border-white/20'
            }`}
          >
            <Search size={16} className="text-white/70" />
            <input
              type="text"
              autoFocus
              value={spotlightQuery}
              onChange={(e) => setSpotlightQuery(e.target.value)}
              placeholder="Search apps, tools, or settings"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/55 focus:outline-none"
            />
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="grid grid-cols-4 gap-y-4 gap-x-2 pt-2"
          >
            {filteredSpotlightApps.map((app) => (
              <AppIconVisual
                key={app.id}
                app={app}
                size={config.iconSize}
                labelSize={config.labelSize}
                radius={config.iconRadius}
                iconShape={config.iconShape}
                iconPack={config.iconPack}
                iconStyle={config.iconStyle}
                appearance={config.appearance}
                tintColor={config.tintColor}
                liquidGlassConfig={config}
                showLabel={true}
                labelColorClass="text-white"
                onClick={() => handleIconClick(app)}
              />
            ))}
          </div>

          {filteredSpotlightApps.length === 0 && (
            <div className="text-center text-xs text-white/60 pt-8">
              No matching apps found for &ldquo;{spotlightQuery}&rdquo;
            </div>
          )}
        </div>
      )}

      {/* IN-PHONE TODAY WIDGET GALLERY */}
      {widgetGalleryOpen && (
        <div
          onClick={() => setWidgetGalleryOpen(false)}
          className="absolute inset-0 z-30 bg-black/45 backdrop-blur-sm flex flex-col justify-end p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-[30px] bg-slate-900/95 backdrop-blur-2xl border border-white/20 p-4 text-white shadow-2xl max-h-[78%] overflow-y-auto studio-scroll flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold">Add Today Widget</div>
                <div className="text-[10px] text-white/65">
                  Customize your iOS-style left widget screen
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWidgetGalleryOpen(false)}
                className="p-1.5 rounded-full bg-white/15 hover:bg-white/25"
              >
                <X size={14} />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {TODAY_WIDGET_CATALOG.map((item) => {
                const active = (config.todayWidgets ?? []).includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white/10 border border-white/10"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{ backgroundColor: item.accent }}
                        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white"
                      >
                        {item.id === 'weather' && <CloudSun size={15} />}
                        {item.id === 'calendar' && <Calendar size={15} />}
                        {item.id === 'battery' && <HardDrive size={15} />}
                        {item.id === 'music' && <Music size={15} />}
                        {item.id === 'clock' && <Clock size={15} />}
                        {item.id === 'timer' && <Timer size={15} />}
                        {item.id === 'notes' && <StickyNote size={15} />}
                        {item.id === 'photos' && <ImageIcon size={15} />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-white/65 truncate">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleTodayWidget(item.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold shrink-0 ${
                        active
                          ? 'bg-red-500/20 text-red-300'
                          : 'bg-[#007AFF] hover:bg-[#0066D6] text-white'
                      }`}
                    >
                      {active ? 'Remove' : '+ Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION PANEL GESTURE OVERLAY */}
      {notificationPanelOpen && (
        <div
          onClick={() => setNotificationPanelOpen(false)}
          className="absolute inset-0 z-30 bg-black/45 backdrop-blur-md flex flex-col justify-start p-3 pt-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={
              liquidGlassActive
                ? getLiquidGlassSurface(config, 'card')
                : undefined
            }
            className={`w-full rounded-[28px] p-4 text-white shadow-2xl max-h-[84%] overflow-y-auto studio-scroll flex flex-col gap-3 ${
              liquidGlassActive
                ? ''
                : 'bg-slate-900/92 backdrop-blur-2xl border border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-[#007AFF]/25 text-sky-400 flex items-center justify-center">
                  <Bell size={14} />
                </span>
                <div>
                  <div className="text-xs font-bold">Notification Panel</div>
                  <div className="text-[10px] text-white/65">
                    {now.toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {dismissedNotifIds.length < 3 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDismissedNotifIds(['notif-msg', 'notif-note', 'notif-weather'])
                    }
                    className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 text-[10px] font-medium"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotificationPanelOpen(false)}
                  aria-label="Close notification panel"
                  className="p-1.5 rounded-full bg-white/12 hover:bg-white/22"
                >
                  <X size={13} />
                </button>
              </div>
            </div>

            {/* Quick Action Tiles */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { key: 'wifi' as const, label: 'Wi-Fi', icon: <Wifi size={14} /> },
                {
                  key: 'bluetooth' as const,
                  label: 'Bluetooth',
                  icon: <Bluetooth size={14} />,
                },
                { key: 'dnd' as const, label: 'DND', icon: <Moon size={14} /> },
                { key: 'sound' as const, label: 'Sound', icon: <Volume2 size={14} /> },
              ].map((tile) => {
                const active = quickToggles[tile.key];
                return (
                  <button
                    key={tile.key}
                    type="button"
                    onClick={() =>
                      setQuickToggles((prev) => ({
                        ...prev,
                        [tile.key]: !prev[tile.key],
                      }))
                    }
                    className={`flex flex-col items-center gap-1 p-2 rounded-2xl border text-[10px] font-medium transition-colors ${
                      active
                        ? 'bg-[#007AFF] border-[#007AFF] text-white'
                        : 'bg-white/10 border-white/15 text-white/75'
                    }`}
                  >
                    {tile.icon}
                    <span className="truncate">{tile.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Notifications Feed */}
            <div className="flex flex-col gap-2">
              {[
                {
                  id: 'notif-msg',
                  app: 'Messages',
                  time: '2m ago',
                  title: 'Aarav',
                  body: 'New Liquid Glass home setup looks super clean!',
                  miniApp: 'messages' as MiniAppId,
                  accent: '#22C55E',
                  icon: <MessageCircle size={13} />,
                },
                {
                  id: 'notif-note',
                  app: 'Notes',
                  time: '18m ago',
                  title: notes[0]?.title || 'Launcher Reminder',
                  body: notes[0]?.body || 'Tap to view your pinned notes.',
                  miniApp: 'notes' as MiniAppId,
                  accent: '#F59E0B',
                  icon: <StickyNote size={13} />,
                },
                {
                  id: 'notif-weather',
                  app: 'Weather',
                  time: 'Now',
                  title: 'New Delhi · 26° Clear Sky',
                  body: 'High 28° · Low 15° · UV Index Low',
                  miniApp: 'weather' as MiniAppId,
                  accent: '#0EA5E9',
                  icon: <CloudSun size={13} />,
                },
              ]
                .filter((item) => !dismissedNotifIds.includes(item.id))
                .map((notif) => (
                  <div
                    key={notif.id}
                    className="flex items-start gap-2.5 p-2.5 rounded-2xl bg-white/10 border border-white/12 hover:bg-white/15 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setNotificationPanelOpen(false);
                        setOpenMiniApp(notif.miniApp);
                      }}
                      className="flex-1 flex items-start gap-2.5 text-left min-w-0"
                    >
                      <span
                        style={{ backgroundColor: notif.accent }}
                        className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-white mt-0.5"
                      >
                        {notif.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-[10px] text-white/65">
                          <span className="font-semibold text-white/85">{notif.app}</span>
                          <span>{notif.time}</span>
                        </div>
                        <div className="text-xs font-semibold truncate">{notif.title}</div>
                        <div className="text-[10px] text-white/75 line-clamp-2">
                          {notif.body}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDismissedNotifIds((prev) => [...prev, notif.id])
                      }
                      aria-label={`Dismiss ${notif.app}`}
                      className="p-1 rounded-full hover:bg-white/15 text-white/60 shrink-0"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}

              {dismissedNotifIds.length >= 3 && (
                <div className="py-5 text-center text-[11px] text-white/65 flex flex-col items-center gap-1.5">
                  <Bell size={16} className="opacity-60" />
                  <span>No new notifications</span>
                  <button
                    type="button"
                    onClick={() => setDismissedNotifIds([])}
                    className="text-[10px] text-sky-400 hover:underline"
                  >
                    Restore sample notifications
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* OPEN MINI-APP */}
      {openMiniApp && (
        <MiniAppContainer
          appId={openMiniApp}
          onClose={() => setOpenMiniApp(null)}
          config={config}
          onUpdateConfig={onUpdateConfig}
          apps={apps}
          onChangeApps={onChangeApps}
          folders={folders}
          onChangeFolders={onChangeFolders}
          hiddenAppIds={hiddenAppIds}
          onRestoreHiddenApp={(id) =>
            setHiddenAppIds((prev) => prev.filter((x) => x !== id))
          }
          onResetLayout={() => {
            setHiddenAppIds([]);
            onResetLayout();
          }}
          initialSettingsSection={initialSettingsSection}
          notes={notes}
          onSaveNotes={onSaveNotes}
          musicPlaying={musicPlaying}
          onToggleMusic={() => setMusicPlaying((v) => !v)}
          musicTrackIndex={musicTrackIndex}
          onChangeTrack={(dir) =>
            setMusicTrackIndex(
              (idx) => (idx + dir + MUSIC_TRACKS.length) % MUSIC_TRACKS.length
            )
          }
          timerSeconds={timerSeconds}
          timerRunning={timerRunning}
          onSetTimer={(sec, run) => {
            setTimerSeconds(sec);
            setTimerRunning(run);
          }}
        />
      )}
    </div>
  );
};
