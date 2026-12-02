import React, { useState } from 'react';
import {
  ChevronLeft,
  Compass as CompassIcon,
  Delete,
  Folder,
  Pause,
  Play,
  Plus,
  Search,
  Send,
  SkipBack,
  SkipForward,
  Sun,
  Trash2,
} from 'lucide-react';
import { WALLPAPERS } from '../data/launcherDefaults';
import {
  LauncherAppItem,
  LauncherConfig,
  LauncherFolder,
  MiniAppId,
  NoteEntry,
} from '../types/launcher';
import { LauncherSettingsApp } from './LauncherSettingsApp';

interface MiniAppsProps {
  appId: MiniAppId;
  onClose: () => void;
  config: LauncherConfig;
  onUpdateConfig: (patch: Partial<LauncherConfig>) => void;
  apps: LauncherAppItem[];
  onChangeApps: (apps: LauncherAppItem[]) => void;
  folders: LauncherFolder[];
  onChangeFolders: (folders: LauncherFolder[]) => void;
  hiddenAppIds: string[];
  onRestoreHiddenApp: (id: string) => void;
  onResetLayout: () => void;
  initialSettingsSection?: 'root' | 'icons';
  notes: NoteEntry[];
  onSaveNotes: (notes: NoteEntry[]) => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  musicTrackIndex: number;
  onChangeTrack: (dir: 1 | -1) => void;
  timerSeconds: number;
  timerRunning: boolean;
  onSetTimer: (seconds: number, running: boolean) => void;
}

export const MUSIC_TRACKS = [
  { title: 'Solstice Horizon', artist: 'Kanso Soundworks', duration: '3:42' },
  { title: 'Alpine Morning', artist: 'Nordic Glass', duration: '4:15' },
  { title: 'Quiet Focus', artist: 'Studio Drift', duration: '2:58' },
];

export const MiniAppContainer: React.FC<MiniAppsProps> = ({
  appId,
  onClose,
  config,
  onUpdateConfig,
  apps,
  onChangeApps,
  folders,
  onChangeFolders,
  hiddenAppIds,
  onRestoreHiddenApp,
  onResetLayout,
  initialSettingsSection,
  notes,
  onSaveNotes,
  musicPlaying,
  onToggleMusic,
  musicTrackIndex,
  onChangeTrack,
  timerSeconds,
  timerRunning,
  onSetTimer,
}) => {
  const isDark = config.appearance === 'dark';

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      <div className="pt-4 px-4 pb-2 flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF] min-h-[36px] pr-2"
        >
          <ChevronLeft size={16} />
          Home
        </button>
        <span className="text-xs font-semibold capitalize tracking-tight">
          {appId === 'browser' ? 'Compass Web' : appId === 'store' ? 'App Hub' : appId}
        </span>
        <div className="w-12" />
      </div>

      <div className="flex-1 overflow-y-auto studio-scroll">
        {appId === 'calculator' && <CalculatorView />}
        {appId === 'notes' && (
          <NotesView notes={notes} onSaveNotes={onSaveNotes} isDark={isDark} />
        )}
        {appId === 'clock' && (
          <ClockTimerView
            timerSeconds={timerSeconds}
            timerRunning={timerRunning}
            onSetTimer={onSetTimer}
            isDark={isDark}
          />
        )}
        {appId === 'music' && (
          <MusicView
            playing={musicPlaying}
            onToggle={onToggleMusic}
            trackIndex={musicTrackIndex}
            onChangeTrack={onChangeTrack}
            isDark={isDark}
          />
        )}
        {appId === 'weather' && <WeatherView isDark={isDark} />}
        {appId === 'photos' && (
          <PhotosView
            activeWallpaperId={config.wallpaperId}
            onSelectWallpaper={(id) => onUpdateConfig({ wallpaperId: id })}
            isDark={isDark}
          />
        )}
        {appId === 'phone' && <PhoneView isDark={isDark} />}
        {appId === 'messages' && <MessagesView isDark={isDark} />}
        {appId === 'settings' && (
          <LauncherSettingsApp
            config={config}
            onUpdateConfig={onUpdateConfig}
            apps={apps}
            onChangeApps={onChangeApps}
            folders={folders}
            onChangeFolders={onChangeFolders}
            hiddenAppIds={hiddenAppIds}
            onRestoreHiddenApp={onRestoreHiddenApp}
            onResetLayout={onResetLayout}
            initialSection={initialSettingsSection}
          />
        )}
        {!['calculator', 'notes', 'clock', 'music', 'weather', 'photos', 'phone', 'messages', 'settings'].includes(
          appId
        ) && <UtilityMiniView appId={appId} isDark={isDark} />}
      </div>

      {/* Home Indicator Bar */}
      <div className="py-2 flex justify-center shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Return to Home Screen"
          className="w-28 h-1.5 rounded-full bg-slate-400/60 hover:bg-slate-400 transition-colors"
        />
      </div>
    </div>
  );
};

const CalculatorView: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(false);

  const inputDigit = (digit: string) => {
    if (resetNext) {
      setDisplay(digit === '.' ? '0.' : digit);
      setResetNext(false);
      return;
    }
    if (digit === '.' && display.includes('.')) return;
    setDisplay(display === '0' && digit !== '.' ? digit : display + digit);
  };

  const applyOp = (nextOp: string) => {
    const current = parseFloat(display);
    if (prevValue !== null && op && !resetNext) {
      const result = compute(prevValue, current, op);
      setDisplay(String(result));
      setPrevValue(result);
    } else {
      setPrevValue(current);
    }
    setOp(nextOp);
    setResetNext(true);
  };

  const compute = (a: number, b: number, operator: string): number => {
    switch (operator) {
      case '+':
        return Number((a + b).toFixed(6));
      case '-':
        return Number((a - b).toFixed(6));
      case '×':
        return Number((a * b).toFixed(6));
      case '÷':
        return b === 0 ? 0 : Number((a / b).toFixed(6));
      default:
        return b;
    }
  };

  const handleEqual = () => {
    if (prevValue === null || !op) return;
    const result = compute(prevValue, parseFloat(display), op);
    setDisplay(String(result));
    setPrevValue(null);
    setOp(null);
    setResetNext(true);
  };

  const clearAll = () => {
    setDisplay('0');
    setPrevValue(null);
    setOp(null);
    setResetNext(false);
  };

  const buttons = [
    ['AC', '+/-', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '='],
  ];

  return (
    <div className="h-full bg-slate-950 text-white flex flex-col justify-end p-4 gap-3">
      <div className="text-right px-2 pb-2">
        <div className="text-xs text-slate-400 h-4 tabular-nums">
          {prevValue !== null && op ? `${prevValue} ${op}` : ''}
        </div>
        <div className="text-4xl font-light tracking-tight tabular-nums truncate">
          {display}
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        {buttons.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-4 gap-2.5">
            {row.map((btn) => {
              const isZero = btn === '0';
              const isOperator = ['÷', '×', '-', '+', '='].includes(btn);
              const isUtility = ['AC', '+/-', '%'].includes(btn);
              return (
                <button
                  key={btn}
                  type="button"
                  onClick={() => {
                    if (btn === 'AC') clearAll();
                    else if (btn === '+/-') setDisplay(String(-parseFloat(display)));
                    else if (btn === '%') setDisplay(String(parseFloat(display) / 100));
                    else if (btn === '=') handleEqual();
                    else if (isOperator) applyOp(btn);
                    else inputDigit(btn);
                  }}
                  className={`${isZero ? 'col-span-2 text-left pl-6' : ''} h-14 rounded-full text-lg font-medium transition-transform active:scale-95 ${
                    isOperator
                      ? 'bg-amber-500 text-white'
                      : isUtility
                        ? 'bg-slate-400 text-slate-950'
                        : 'bg-slate-800 text-white'
                  }`}
                >
                  {btn}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

const NotesView: React.FC<{
  notes: NoteEntry[];
  onSaveNotes: (notes: NoteEntry[]) => void;
  isDark: boolean;
}> = ({ notes, onSaveNotes, isDark }) => {
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const active = notes.find((n) => n.id === selectedId) ?? null;

  const createNote = () => {
    const newNote: NoteEntry = {
      id: `note-${Date.now()}`,
      title: 'Untitled Note',
      body: '',
      updatedAt: 'Just now',
    };
    onSaveNotes([newNote, ...notes]);
    setSelectedId(newNote.id);
  };

  const updateActive = (field: 'title' | 'body', value: string) => {
    if (!active) return;
    onSaveNotes(
      notes.map((n) =>
        n.id === active.id ? { ...n, [field]: value, updatedAt: 'Just now' } : n
      )
    );
  };

  const deleteNote = (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    onSaveNotes(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? null);
  };

  return (
    <div className="p-4 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {notes.length} notes
        </span>
        <button
          type="button"
          onClick={createNote}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#007AFF] px-2.5 py-1.5 rounded-lg hover:bg-[#007AFF]/10"
        >
          <Plus size={14} /> New Note
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {notes.map((note) => (
          <button
            key={note.id}
            type="button"
            onClick={() => setSelectedId(note.id)}
            className={`shrink-0 max-w-[140px] truncate px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              note.id === active?.id
                ? 'bg-[#007AFF] text-white border-[#007AFF]'
                : isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-300'
                  : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            {note.title || 'Untitled'}
          </button>
        ))}
      </div>

      {active ? (
        <div
          className={`flex-1 rounded-2xl border p-3.5 flex flex-col gap-2 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={active.title}
              onChange={(e) => updateActive('title', e.target.value)}
              className="w-full text-sm font-semibold bg-transparent focus:outline-none"
              placeholder="Note title"
            />
            <button
              type="button"
              onClick={() => deleteNote(active.id)}
              aria-label="Delete note"
              className="text-slate-400 hover:text-red-500 p-1"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <textarea
            value={active.body}
            onChange={(e) => updateActive('body', e.target.value)}
            placeholder="Start typing..."
            className="flex-1 w-full resize-none bg-transparent text-xs leading-relaxed focus:outline-none text-slate-600 dark:text-slate-300"
          />
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-xs text-slate-400">
          Tap New Note to start writing.
        </div>
      )}
    </div>
  );
};

const ClockTimerView: React.FC<{
  timerSeconds: number;
  timerRunning: boolean;
  onSetTimer: (seconds: number, running: boolean) => void;
  isDark: boolean;
}> = ({ timerSeconds, timerRunning, onSetTimer, isDark }) => {
  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="p-5 flex flex-col items-center gap-6">
      <div className="text-center">
        <div className="text-xs text-slate-500 dark:text-slate-400">Focus Timer</div>
        <div className="text-5xl font-light tracking-tight tabular-nums mt-3">{formatted}</div>
      </div>

      <div className="flex items-center gap-2">
        {[60, 300, 900].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onSetTimer(preset, false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-200'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            {preset / 60}m
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onSetTimer(timerSeconds > 0 ? timerSeconds : 300, !timerRunning)}
          className="px-6 py-2.5 rounded-xl bg-[#007AFF] text-white text-xs font-semibold"
        >
          {timerRunning ? 'Pause' : 'Start Timer'}
        </button>
        <button
          type="button"
          onClick={() => onSetTimer(300, false)}
          className={`px-4 py-2.5 rounded-xl text-xs font-medium border ${
            isDark
              ? 'border-slate-800 text-slate-300'
              : 'border-slate-200 text-slate-700 bg-white'
          }`}
        >
          Reset
        </button>
      </div>
    </div>
  );
};

const MusicView: React.FC<{
  playing: boolean;
  onToggle: () => void;
  trackIndex: number;
  onChangeTrack: (dir: 1 | -1) => void;
  isDark: boolean;
}> = ({ playing, onToggle, trackIndex, onChangeTrack, isDark }) => {
  const track = MUSIC_TRACKS[trackIndex % MUSIC_TRACKS.length];

  return (
    <div className="p-5 flex flex-col items-center justify-center gap-5 h-full">
      <div className="w-44 h-44 rounded-3xl bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500 shadow-lg flex items-center justify-center text-white">
        <span className="font-display text-xl font-bold tracking-tight">Solstice FM</span>
      </div>
      <div className="text-center">
        <div className="text-base font-semibold">{track.title}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {track.artist} · {track.duration}
        </div>
      </div>
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => onChangeTrack(-1)}
          aria-label="Previous track"
          className={`p-3 rounded-full ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'}`}
        >
          <SkipBack size={20} />
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-label={playing ? 'Pause' : 'Play'}
          className="w-14 h-14 rounded-full bg-[#007AFF] text-white flex items-center justify-center shadow-md"
        >
          {playing ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={() => onChangeTrack(1)}
          aria-label="Next track"
          className={`p-3 rounded-full ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'}`}
        >
          <SkipForward size={20} />
        </button>
      </div>
    </div>
  );
};

const WeatherView: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const cities = [
    { name: 'New Delhi', temp: 26, cond: 'Clear Sky', high: 28, low: 15 },
    { name: 'Mumbai', temp: 30, cond: 'Coastal Breeze', high: 32, low: 24 },
    { name: 'Bengaluru', temp: 24, cond: 'Partly Cloudy', high: 27, low: 17 },
  ];
  const [idx, setIdx] = useState(0);
  const city = cities[idx];

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex gap-1.5">
        {cities.map((c, i) => (
          <button
            key={c.name}
            type="button"
            onClick={() => setIdx(i)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium ${
              i === idx
                ? 'bg-[#007AFF] text-white'
                : isDark
                  ? 'bg-slate-900 text-slate-300'
                  : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 text-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium opacity-90">{city.name}</div>
            <div className="text-5xl font-light tabular-nums mt-1">{city.temp}°</div>
            <div className="text-xs opacity-90 mt-1">
              {city.cond} · H:{city.high}° L:{city.low}°
            </div>
          </div>
          <Sun size={42} className="text-amber-300" />
        </div>
      </div>

      <div
        className={`rounded-2xl border p-3.5 ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="text-xs font-semibold mb-2.5">Hourly Outlook</div>
        <div className="grid grid-cols-4 gap-2 text-center text-xs tabular-nums">
          {['Now', '14:00', '17:00', '20:00'].map((hr, i) => (
            <div key={hr} className="py-1.5">
              <div className="text-slate-400">{hr}</div>
              <div className="font-semibold mt-1">{city.temp - i}°</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const PhotosView: React.FC<{
  activeWallpaperId: string;
  onSelectWallpaper: (id: string) => void;
  isDark: boolean;
}> = ({ activeWallpaperId, onSelectWallpaper, isDark }) => (
  <div className="p-4 flex flex-col gap-3">
    <div className="text-xs text-slate-500 dark:text-slate-400">
      Tap any wallpaper below to apply it immediately to your launcher.
    </div>
    <div className="grid grid-cols-2 gap-2.5">
      {WALLPAPERS.map((wp) => {
        const active = wp.id === activeWallpaperId;
        return (
          <button
            key={wp.id}
            type="button"
            onClick={() => onSelectWallpaper(wp.id)}
            className={`relative aspect-[9/14] rounded-xl overflow-hidden border-2 transition-all ${
              active
                ? 'border-[#007AFF]'
                : isDark
                  ? 'border-slate-800'
                  : 'border-slate-200'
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
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2 text-left">
              <div className="text-[11px] font-medium text-white">{wp.name}</div>
            </div>
          </button>
        );
      })}
    </div>
  </div>
);

const PhoneView: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [digits, setDigits] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  return (
    <div className="p-4 flex flex-col items-center justify-between h-full">
      <div className="text-center pt-3">
        <div className="text-2xl font-medium tracking-wider tabular-nums h-8">
          {digits || 'Enter Number'}
        </div>
        {statusMsg && (
          <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">{statusMsg}</div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 w-full max-w-[230px]">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setStatusMsg(null);
              setDigits((d) => (d.length < 14 ? d + k : d));
            }}
            className={`h-14 rounded-full text-xl font-medium transition-transform active:scale-95 ${
              isDark ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-900'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4 pb-2">
        <button
          type="button"
          onClick={() => {
            if (digits) setStatusMsg(`Dialing ${digits} via Android Telecom...`);
          }}
          className="px-7 py-3 rounded-full bg-emerald-500 text-white text-xs font-semibold"
        >
          Call
        </button>
        {digits && (
          <button
            type="button"
            onClick={() => setDigits((d) => d.slice(0, -1))}
            aria-label="Delete digit"
            className="p-3 rounded-full text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <Delete size={18} />
          </button>
        )}
      </div>
    </div>
  );
};

const MessagesView: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [msgs, setMsgs] = useState([
    { id: 1, from: 'them', text: 'Hey! Did you test the new Solstice Launcher build?' },
    { id: 2, from: 'me', text: 'Yes, smooth 60fps grid and ready for Play Store.' },
  ]);
  const [draft, setDraft] = useState('');

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setMsgs((prev) => [...prev, { id: Date.now(), from: 'me', text: draft.trim() }]);
    setDraft('');
  };

  return (
    <div className="flex flex-col h-full p-3 gap-2">
      <div className="flex-1 overflow-y-auto flex flex-col gap-2">
        {msgs.map((m) => (
          <div
            key={m.id}
            className={`max-w-[82%] px-3 py-2 rounded-2xl text-xs leading-relaxed ${
              m.from === 'me'
                ? 'self-end bg-[#007AFF] text-white'
                : isDark
                  ? 'self-start bg-slate-800 text-slate-100'
                  : 'self-start bg-slate-200 text-slate-900'
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>
      <form onSubmit={send} className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message"
          className={`flex-1 px-3 py-2 rounded-full text-xs border focus:outline-none ${
            isDark
              ? 'bg-slate-900 border-slate-800 text-white'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        />
        <button
          type="submit"
          aria-label="Send message"
          className="w-8 h-8 rounded-full bg-[#007AFF] text-white flex items-center justify-center shrink-0"
        >
          <Send size={13} />
        </button>
      </form>
    </div>
  );
};

const UtilityMiniView: React.FC<{ appId: MiniAppId; isDark: boolean }> = ({
  appId,
  isDark,
}) => {
  const [query, setQuery] = useState('');
  const [heading, setHeading] = useState(34);

  if (appId === 'compass') {
    return (
      <div className="p-6 flex flex-col items-center justify-center gap-5 h-full">
        <button
          type="button"
          onClick={() => setHeading((h) => (h + 45) % 360)}
          className="w-40 h-40 rounded-full border-2 border-slate-400/50 flex items-center justify-center relative"
        >
          <CompassIcon
            size={64}
            className="text-red-500 transition-transform duration-300"
            style={{ transform: `rotate(${heading}deg)` }}
          />
        </button>
        <div className="text-2xl font-light tabular-nums">{heading}° NE</div>
        <div className="text-xs text-slate-400">Tap compass dial to calibrate</div>
      </div>
    );
  }

  if (appId === 'files') {
    const items = ['PlayStore_Release.aab', 'Launcher_Backup.json', 'Wallpapers', 'Screenshots'];
    return (
      <div className="p-4 flex flex-col gap-2">
        <div className="text-xs font-semibold text-slate-500 mb-1">On My Device</div>
        {items.map((item) => (
          <div
            key={item}
            className={`flex items-center gap-3 p-3 rounded-xl border text-xs ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <Folder size={16} className="text-[#007AFF]" />
            <span className="truncate">{item}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 flex flex-col gap-3">
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <Search size={14} className="text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search inside ${appId}...`}
          className="w-full bg-transparent text-xs focus:outline-none"
        />
      </div>
      <div
        className={`rounded-2xl border p-4 text-xs leading-relaxed ${
          isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
        }`}
      >
        In the exported Android APK/AAB, tapping this icon launches the user&apos;s installed{' '}
        <span className="font-semibold capitalize">{appId}</span> package directly via{' '}
        <code className="font-mono text-[11px]">PackageManager.getLaunchIntentForPackage()</code>.
      </div>
    </div>
  );
};
