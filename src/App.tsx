import React, { useEffect, useState } from 'react';
import {
  Download,
  Moon,
  Sliders,
  Sun,
} from 'lucide-react';
import { CustomizePanel } from './components/CustomizePanel';
import { LauncherPhone } from './components/LauncherPhone';
import { PlayStoreKit } from './components/PlayStoreKit';
import {
  DEFAULT_LAUNCHER_CONFIG,
  DEFAULT_PLAYSTORE_CONFIG,
  INITIAL_FOLDERS,
  INITIAL_LAUNCHER_APPS,
  INITIAL_NOTES,
} from './data/launcherDefaults';
import {
  LauncherAppItem,
  LauncherConfig,
  LauncherFolder,
  NoteEntry,
  PlayStoreConfig,
} from './types/launcher';
import { downloadAndroidStudioZip } from './utils/androidProjectGenerator';

type StudioTab = 'customize' | 'playstore' | 'policy';

export default function App() {
  const [studioDark, setStudioDark] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>('customize');
  const [jiggleMode, setJiggleMode] = useState(false);

  const [launcherConfig, setLauncherConfig] = useState<LauncherConfig>(() => {
    try {
      const saved = localStorage.getItem('solstice_launcher_config');
      return saved
        ? { ...DEFAULT_LAUNCHER_CONFIG, ...JSON.parse(saved), showSystemBarsOnDevice: true }
        : DEFAULT_LAUNCHER_CONFIG;
    } catch {
      return DEFAULT_LAUNCHER_CONFIG;
    }
  });

  const [storeConfig, setStoreConfig] = useState<PlayStoreConfig>(() => {
    try {
      const saved = localStorage.getItem('solstice_playstore_config');
      return saved ? { ...DEFAULT_PLAYSTORE_CONFIG, ...JSON.parse(saved) } : DEFAULT_PLAYSTORE_CONFIG;
    } catch {
      return DEFAULT_PLAYSTORE_CONFIG;
    }
  });

  const [apps, setApps] = useState<LauncherAppItem[]>(() => {
    try {
      const saved = localStorage.getItem('solstice_launcher_apps');
      return saved ? JSON.parse(saved) : INITIAL_LAUNCHER_APPS;
    } catch {
      return INITIAL_LAUNCHER_APPS;
    }
  });
  const [folders, setFolders] = useState<LauncherFolder[]>(() => {
    try {
      const saved = localStorage.getItem('solstice_launcher_folders');
      return saved ? JSON.parse(saved) : INITIAL_FOLDERS;
    } catch {
      return INITIAL_FOLDERS;
    }
  });
  const [notes, setNotes] = useState<NoteEntry[]>(() => {
    try {
      const saved = localStorage.getItem('solstice_launcher_notes');
      return saved ? JSON.parse(saved) : INITIAL_NOTES;
    } catch {
      return INITIAL_NOTES;
    }
  });

  useEffect(() => {
    if (studioDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [studioDark]);

  useEffect(() => {
    try {
      localStorage.setItem('solstice_launcher_config', JSON.stringify(launcherConfig));
    } catch {
      // Storage unavailable
    }
  }, [launcherConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('solstice_playstore_config', JSON.stringify(storeConfig));
    } catch {
      // Storage unavailable
    }
  }, [storeConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('solstice_launcher_notes', JSON.stringify(notes));
    } catch {
      // Storage unavailable
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem('solstice_launcher_apps', JSON.stringify(apps));
    } catch {
      // Storage unavailable
    }
  }, [apps]);

  useEffect(() => {
    try {
      localStorage.setItem('solstice_launcher_folders', JSON.stringify(folders));
    } catch {
      // Storage unavailable
    }
  }, [folders]);

  const updateLauncherConfig = (patch: Partial<LauncherConfig>) => {
    setLauncherConfig((prev) => ({ ...prev, ...patch }));
  };

  const updateStoreConfig = (patch: Partial<PlayStoreConfig>) => {
    setStoreConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleResetLayout = () => {
    setApps(INITIAL_LAUNCHER_APPS);
    setFolders(INITIAL_FOLDERS);
    setLauncherConfig(DEFAULT_LAUNCHER_CONFIG);
    setJiggleMode(false);
  };

  const scrollToWorkspace = (tab: StudioTab) => {
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] dark:bg-[#0B0E14] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0F141D]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            Solstice Launcher
          </a>

          {/* Zone 2: 3 single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => scrollToWorkspace('customize')}
              className={`hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'customize' ? 'text-slate-950 dark:text-white font-semibold' : ''
              }`}
            >
              Customize
            </button>
            <button
              type="button"
              onClick={() => scrollToWorkspace('playstore')}
              className={`hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'playstore' ? 'text-slate-950 dark:text-white font-semibold' : ''
              }`}
            >
              Play Store Kit
            </button>
            <button
              type="button"
              onClick={() => scrollToWorkspace('policy')}
              className={`hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'policy' ? 'text-slate-950 dark:text-white font-semibold' : ''
              }`}
            >
              Policy Guide
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => downloadAndroidStudioZip(launcherConfig, storeConfig)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#007AFF] hover:bg-[#0066D6] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Download size={14} />
              Export Android ZIP
            </button>
          </div>
        </div>
      </header>

      {/* Main Workbench */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Focal Interactive iOS-style Phone Preview */}
          <section className="lg:col-span-5 flex flex-col items-center gap-4">
            <div className="w-full max-w-[376px] flex items-center justify-between text-xs">
              <div className="text-slate-500 dark:text-slate-400">
                Long-press home screen → top-left Edit
              </div>
            </div>

            <LauncherPhone
              config={launcherConfig}
              onUpdateConfig={updateLauncherConfig}
              apps={apps}
              onChangeApps={setApps}
              folders={folders}
              onChangeFolders={setFolders}
              notes={notes}
              onSaveNotes={setNotes}
              jiggleMode={jiggleMode}
              onSetJiggleMode={setJiggleMode}
              onResetLayout={handleResetLayout}
            />
          </section>

          {/* Right Column: Studio Controls + Play Store Builder */}
          <section className="lg:col-span-7 flex flex-col gap-6">
            {/* Hero Intro + Studio Toolbar */}
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                    Build and publish your iOS-style Android Launcher
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed max-w-2xl">
                    Open the built-in Settings app inside the launcher—or long-press the Home Screen and tap Edit—to customize icon styles, shapes, icon/text sizes, per-app icons &amp; labels, gestures, Dock, App Library, widgets, and Big Folders.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setStudioDark((d) => !d)}
                  aria-label="Toggle studio theme"
                  className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white shrink-0"
                >
                  {studioDark ? <Sun size={16} /> : <Moon size={16} />}
                </button>
              </div>

              {/* Quiet metadata summary (Zero-Pill) */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>Package: {storeConfig.packageId}</span>
                <span aria-hidden="true">·</span>
                <span>Target SDK {storeConfig.targetSdk}</span>
                <span aria-hidden="true">·</span>
                <span>Grid {launcherConfig.gridColumns}×{launcherConfig.gridRows}</span>
                <span aria-hidden="true">·</span>
                <span>Jetpack Compose + CATEGORY_HOME</span>
              </div>
            </div>

            {/* Segmented Workspace Tabs */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => setActiveTab('customize')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    activeTab === 'customize'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Sliders size={13} />
                  Customize Launcher
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('playstore')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    activeTab === 'playstore'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Android &amp; Play Store Kit
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('policy')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    activeTab === 'policy'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Policy Checklist
                </button>
              </div>
            </div>

            {/* Active Workspace Surface */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] p-5 sm:p-6">
              {activeTab === 'customize' && (
                <CustomizePanel
                  config={launcherConfig}
                  onUpdateConfig={updateLauncherConfig}
                  jiggleMode={jiggleMode}
                  onToggleJiggle={() => setJiggleMode((v) => !v)}
                  onResetLayout={handleResetLayout}
                />
              )}

              {activeTab === 'playstore' && (
                <PlayStoreKit
                  launcherConfig={launcherConfig}
                  storeConfig={storeConfig}
                  onUpdateStoreConfig={updateStoreConfig}
                  activeSection="kit"
                />
              )}

              {activeTab === 'policy' && (
                <PlayStoreKit
                  launcherConfig={launcherConfig}
                  storeConfig={storeConfig}
                  onUpdateStoreConfig={updateStoreConfig}
                  activeSection="policy"
                />
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
