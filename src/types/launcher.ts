export type MiniAppId =
  | 'phone'
  | 'messages'
  | 'browser'
  | 'camera'
  | 'photos'
  | 'weather'
  | 'clock'
  | 'notes'
  | 'calculator'
  | 'calendar'
  | 'music'
  | 'settings'
  | 'files'
  | 'compass'
  | 'maps'
  | 'wallet'
  | 'mail'
  | 'store';

export type AppCategory =
  | 'Utilities'
  | 'Productivity'
  | 'Media'
  | 'Communication'
  | 'Navigation';

export type IconStyleMode = 'default' | 'dark' | 'liquid-glass' | 'tinted';
export type IconPackId = 'solstice' | 'aurora' | 'obsidian' | 'kanso';

export type IconShape =
  | 'squircle'
  | 'circle'
  | 'rounded-square'
  | 'teardrop'
  | 'cut-corner'
  | 'hexagon';

export type GestureAction =
  | 'search'
  | 'app-library'
  | 'settings'
  | 'edit-mode'
  | 'toggle-dark'
  | 'notifications'
  | 'none';

export type AppLibraryView = 'categories' | 'list';
export type WidgetStyle = 'glass' | 'solid' | 'accent';
export type TodayWidgetId =
  | 'weather'
  | 'calendar'
  | 'battery'
  | 'music'
  | 'clock'
  | 'timer'
  | 'notes'
  | 'photos';

export interface LauncherAppItem {
  id: string;
  appId: MiniAppId;
  name: string;
  category: AppCategory;
  gradientFrom: string;
  gradientTo: string;
  iconColor?: string;
  customIconId?: string;
  customGlyph?: string;
  customImageSrc?: string;
  badgeCount?: number;
  page: number; // 0 = Home 1, 1 = Home 2
  inDock?: boolean;
}

export interface LauncherFolder {
  id: string;
  name: string;
  page: number;
  appIds: string[];
  isBig?: boolean;
}

export interface WallpaperOption {
  id: string;
  name: string;
  type: 'image' | 'gradient';
  src?: string;
  gradient?: string;
  isDark: boolean;
}

export interface LauncherConfig {
  wallpaperId: string;
  customWallpaperSrc?: string;
  wallpaperRemoved?: boolean;
  appearance: 'light' | 'dark';
  liquidGlassEnabled: boolean;
  liquidGlassBlur: number; // 6 to 36 px
  liquidGlassOpacity: number; // 5 to 60 %
  liquidGlassHighlight: number; // 10 to 100 %
  liquidGlassSaturation: number; // 100 to 260 %
  liquidGlassTint: string;
  iconPack: IconPackId;
  iconStyle: IconStyleMode;
  tintColor: string;
  iconShape: IconShape;
  iconSize: number; // 44 to 64 px
  labelSize: number; // 9 to 15 px
  gridColumns: 4 | 5;
  gridRows: 5 | 6;
  showSystemBarsOnDevice: boolean;
  gridPaddingTop: number;
  gridPaddingBottom: number;
  gridPaddingHorizontal: number;
  gridColumnGap: number;
  gridRowGap: number;
  iconRadius: number; // 8 to 24 px
  showLabels: boolean;
  dockVisible: boolean;
  dockGlassOpacity: number; // 15 to 85
  dockRadius: number; // 16 to 34 px
  dockShowLabels: boolean;
  dockMarginHorizontal: number;
  dockMarginBottom: number;
  dockPaddingHorizontal: number;
  dockPaddingVertical: number;
  dockIconGap: number;
  dockStretchItems: boolean;
  appLibraryEnabled: boolean;
  appLibraryView: AppLibraryView;
  showWidgets: boolean;
  showWeatherWidget: boolean;
  showCalendarWidget: boolean;
  showClockWidget: boolean;
  widgetStyle: WidgetStyle;
  widgetRadius: number; // 14 to 30 px
  todayScreenEnabled: boolean;
  todayWidgets: TodayWidgetId[];
  bigFoldersEnabled: boolean;
  swipeDownAction: GestureAction;
  swipeUpAction: GestureAction;
  doubleTapAction: GestureAction;
  accentColor: string;
}

export type MonetizationModel = 'free-iap' | 'iap-and-ads' | 'paid-app';

export interface PlayStoreConfig {
  appName: string;
  packageId: string;
  developerName: string;
  supportEmail: string;
  versionName: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  privacyPolicyUrl: string;
  monetizationModel: MonetizationModel;
  proProductId: string;
  proPriceLabel: string;
  admobAppId: string;
  admobBannerUnitId: string;
}

export interface NoteEntry {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}
