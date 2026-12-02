import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Check,
  Copy,
  Download,
  FileCode2,
  Image as ImageIcon,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { PLAY_STORE_FEATURE_GRAPHIC } from '../data/launcherDefaults';
import {
  LauncherConfig,
  MonetizationModel,
  PlayStoreConfig,
} from '../types/launcher';
import {
  buildAndroidProjectFiles,
  downloadAndroidStudioZip,
  exportPlayStoreFeatureGraphicPng,
  exportPlayStoreIconPng,
  getPlayPolicyAudit,
} from '../utils/androidProjectGenerator';

interface PlayStoreKitProps {
  launcherConfig: LauncherConfig;
  storeConfig: PlayStoreConfig;
  onUpdateStoreConfig: (patch: Partial<PlayStoreConfig>) => void;
  activeSection?: 'kit' | 'policy';
}

const READINESS_TASKS = [
  {
    id: 'trademark',
    title: 'Keep Store Listing & Package ID 100% Trademark-Free',
    detail:
      'Use an original name like Solstice OS Launcher. Never mention "iOS", "iPhone", "Apple", "App Store", or "Dynamic Island" in your Play Store title, description, package ID, or screenshots.',
  },
  {
    id: 'home-intent',
    title: 'Verify Android Home Launcher Role (CATEGORY_HOME)',
    detail:
      'Install on a real phone, press the Home button, and confirm Android prompts to set your launcher as the Default Home App.',
  },
  {
    id: 'query-packages',
    title: 'Submit QUERY_ALL_PACKAGES Core Launcher Declaration + Video',
    detail:
      'In Play Console -> App Content -> Sensitive Permissions, choose "Device Automation / Core Launcher Functionality" and link a 20-second unlisted screen recording showing app launching.',
  },
  {
    id: 'photo-picker',
    title: 'Zero Unnecessary Storage Permissions (Android Photo Picker)',
    detail:
      'Custom gallery icon picking uses Android Photo Picker (PickVisualMedia) with zero READ_MEDIA_IMAGES permission, preventing Play Store media-permission rejections.',
  },
  {
    id: 'monetization',
    title: 'Configure Official Google Play Billing / Policy-Safe Ads',
    detail:
      'Digital themes & Pro unlocks use Google Play Billing v7.1.1 with purchase acknowledgement + Restore button. If AdMob is enabled, banners appear ONLY inside Settings (never on the Home Screen).',
  },
  {
    id: 'data-safety',
    title: 'Host HTTPS Privacy Policy & Match Data Safety + Ads Declarations',
    detail:
      'Host the generated PRIVACY_POLICY.md on an HTTPS URL (e.g. GitHub Pages), paste it in Play Console, and match your Data Safety & Ads declaration to your chosen monetization mode.',
  },
  {
    id: 'aab-signing',
    title: 'Generate Signed App Bundle (.aab) Targeting SDK 35',
    detail:
      'In Android Studio, run Build -> Generate Signed Bundle / APK -> Android App Bundle (.aab) with your upload keystore (.jks). Keep targetSdk = 35.',
  },
  {
    id: 'closed-test',
    title: 'Complete 14-Day Closed Test (New Personal Play Accounts)',
    detail:
      'If using a personal Play Console account created after Nov 2023, run a 14-day closed test with at least 12 opted-in testers before applying for Production access.',
  },
];

const MONETIZATION_OPTIONS: {
  id: MonetizationModel;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'free-iap',
    title: 'Free + Pro Unlock (Play Billing)',
    subtitle: 'Recommended · Clean zero-ad UX + one-time Pro upgrade',
  },
  {
    id: 'iap-and-ads',
    title: 'Pro Unlock + Settings Banner Ad',
    subtitle: 'AdMob banner ONLY inside Customize sheet (Home stays ad-free)',
  },
  {
    id: 'paid-app',
    title: 'Paid App (Upfront Price)',
    subtitle: 'Users pay once on Play Store · Zero in-app billing/ads SDK',
  },
];

export const PlayStoreKit: React.FC<PlayStoreKitProps> = ({
  launcherConfig,
  storeConfig,
  onUpdateStoreConfig,
  activeSection = 'kit',
}) => {
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>([
    'home-intent',
    'photo-picker',
  ]);

  const files = useMemo(
    () => buildAndroidProjectFiles(launcherConfig, storeConfig),
    [launcherConfig, storeConfig]
  );

  const activeFile = files[selectedFileIndex] ?? files[0];
  const auditIssues = useMemo(
    () => getPlayPolicyAudit(storeConfig),
    [storeConfig]
  );
  const blockingErrors = auditIssues.filter((i) => i.level === 'error');
  const advisoryWarnings = auditIssues.filter((i) => i.level === 'warning');

  const queryDeclarationText = `${storeConfig.appName} is a Home Screen replacement launcher (CATEGORY_HOME). The QUERY_ALL_PACKAGES permission is strictly required for core launcher functionality to query and display the user's installed launchable applications on the home grid, App Library, and search drawer. Installed app inventory is processed strictly on-device and is never uploaded or shared externally.`;

  const dataSafetySummary =
    storeConfig.monetizationModel === 'paid-app'
      ? `Ads Declaration: No, my app does not contain ads.\nData Safety: Select "No user data collected or shared" (installed apps and layout preferences stay strictly on-device).`
      : storeConfig.monetizationModel === 'free-iap'
        ? `Ads Declaration: No, my app does not contain ads.\nData Safety: Collects "Financial info -> Purchase history" (processed by Google Play Billing for app functionality, encrypted in transit, optional). Installed apps are NOT collected or shared.`
        : `Ads Declaration: Yes, my app contains ads (Google AdMob).\nData Safety: Collects & shares "Device or other IDs (Advertising ID)" for Advertising, plus "Purchase history" via Google Play Billing for Pro unlock. Installed apps stay strictly on-device.`;

  const storeListingDraft = `Title: ${storeConfig.appName}\nShort Description (max 80 chars): Fast glassmorphic Android home launcher with custom icon packs & clean widgets.\n\nFull Description:\nTransform your Android home screen with ${storeConfig.appName} — a smooth, privacy-first home replacement launcher built with Jetpack Compose.\n\nKey Features:\n• Smooth horizontal pages with Today View widgets, Home grid, and categorized App Library\n• Bespoke copyright-free icon packs with Light, Dark, Clear Glass, and Tinted modes\n• Custom icon picker using the Android Photo Picker (no broad storage access)\n• Frosted dock, dynamic search pill, and instant app search\n\nPrivacy First:\nYour installed app list stays strictly on your device and is never uploaded or sold.`;

  const handleCopy = async (text: string, path: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPath(path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadAndroidStudioZip(launcherConfig, storeConfig);
    } finally {
      setDownloadingZip(false);
    }
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (activeSection === 'policy') {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Google Play Store Policy &amp; Review Readiness
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Pre-submission checklist for approval &amp; Play-compliant monetization ·{' '}
              {checkedIds.length}/{READINESS_TASKS.length} completed
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
              blockingErrors.length === 0
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                : 'bg-red-500/12 text-red-700 dark:text-red-300'
            }`}
          >
            <BadgeCheck size={14} />
            {blockingErrors.length === 0
              ? 'Zero Policy Blockers'
              : `${blockingErrors.length} Blocker(s) Detected`}
          </span>
        </div>

        {/* Live Automated Audit Alerts */}
        {auditIssues.length > 0 && (
          <div className="flex flex-col gap-2">
            {blockingErrors.map((issue, idx) => (
              <div
                key={`err-${idx}`}
                className="rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 flex items-start gap-2 text-xs text-red-800 dark:text-red-300"
              >
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>{issue.message}</span>
              </div>
            ))}
            {advisoryWarnings.map((issue, idx) => (
              <div
                key={`warn-${idx}`}
                className="rounded-xl border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/30 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300"
              >
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>{issue.message}</span>
              </div>
            ))}
          </div>
        )}

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
          {READINESS_TASKS.map((task) => {
            const done = checkedIds.includes(task.id);
            return (
              <label
                key={task.id}
                className="flex items-start gap-3.5 p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => toggleCheck(task.id)}
                  className="mt-0.5 w-4 h-4 accent-[#007AFF] shrink-0"
                />
                <div className="flex flex-col gap-1">
                  <span
                    className={`text-sm font-medium ${
                      done
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {task.title}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {task.detail}
                  </span>
                </div>
              </label>
            );
          })}
        </div>

        {/* Copyable Play Console Forms */}
        <div className="grid gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-[#007AFF]" />
                1. QUERY_ALL_PACKAGES Reviewer Explanation
              </span>
              <button
                type="button"
                onClick={() => handleCopy(queryDeclarationText, 'reviewer-note')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#007AFF] hover:bg-[#007AFF]/10 shrink-0"
              >
                {copiedPath === 'reviewer-note' ? (
                  <>
                    <Check size={13} /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={13} /> Copy
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-mono bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200/80 dark:border-slate-800">
              {queryDeclarationText}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                <Wallet size={15} className="text-emerald-600" />
                2. Data Safety &amp; Ads Declaration ({storeConfig.monetizationModel})
              </span>
              <button
                type="button"
                onClick={() => handleCopy(dataSafetySummary, 'data-safety')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#007AFF] hover:bg-[#007AFF]/10 shrink-0"
              >
                {copiedPath === 'data-safety' ? (
                  <>
                    <Check size={13} /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={13} /> Copy
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-mono whitespace-pre-wrap bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200/80 dark:border-slate-800">
              {dataSafetySummary}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                3. Trademark-Free Play Store Listing Copy
              </span>
              <button
                type="button"
                onClick={() => handleCopy(storeListingDraft, 'listing-copy')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#007AFF] hover:bg-[#007AFF]/10 shrink-0"
              >
                {copiedPath === 'listing-copy' ? (
                  <>
                    <Check size={13} /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={13} /> Copy
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-mono whitespace-pre-wrap bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200/80 dark:border-slate-800">
              {storeListingDraft}
            </pre>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* App Identity Form */}
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Play Store App Name
          </span>
          <input
            type="text"
            value={storeConfig.appName}
            onChange={(e) => onUpdateStoreConfig({ appName: e.target.value })}
            placeholder="Solstice OS Launcher"
            className="px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30 focus:border-[#007AFF]"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Android Package ID
          </span>
          <input
            type="text"
            value={storeConfig.packageId}
            onChange={(e) => onUpdateStoreConfig({ packageId: e.target.value })}
            placeholder="com.solstice.launcher"
            className="px-3 py-2 rounded-lg text-sm font-mono border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30 focus:border-[#007AFF]"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Developer / Studio Name
          </span>
          <input
            type="text"
            value={storeConfig.developerName}
            onChange={(e) =>
              onUpdateStoreConfig({ developerName: e.target.value })
            }
            className="px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30 focus:border-[#007AFF]"
          />
        </label>

        <div className="grid grid-cols-3 gap-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Version
            </span>
            <input
              type="text"
              value={storeConfig.versionName}
              onChange={(e) =>
                onUpdateStoreConfig({ versionName: e.target.value })
              }
              className="px-3 py-2 rounded-lg text-sm font-mono tabular-nums border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Code
            </span>
            <input
              type="number"
              min={1}
              value={storeConfig.versionCode}
              onChange={(e) =>
                onUpdateStoreConfig({
                  versionCode: Math.max(1, Number(e.target.value)),
                })
              }
              className="px-3 py-2 rounded-lg text-sm font-mono tabular-nums border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Target SDK
            </span>
            <input
              type="number"
              min={34}
              max={36}
              value={storeConfig.targetSdk}
              onChange={(e) =>
                onUpdateStoreConfig({
                  targetSdk: Number(e.target.value) || 35,
                })
              }
              className="px-3 py-2 rounded-lg text-sm font-mono tabular-nums border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Support Email (Play Store Listing)
          </span>
          <input
            type="email"
            value={storeConfig.supportEmail}
            onChange={(e) =>
              onUpdateStoreConfig({ supportEmail: e.target.value })
            }
            placeholder="you@yourdomain.com"
            className="px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30 focus:border-[#007AFF]"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Privacy Policy HTTPS URL
          </span>
          <input
            type="url"
            value={storeConfig.privacyPolicyUrl}
            onChange={(e) =>
              onUpdateStoreConfig({ privacyPolicyUrl: e.target.value })
            }
            placeholder="https://yourusername.github.io/privacy"
            className="px-3 py-2 rounded-lg text-sm font-mono border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30 focus:border-[#007AFF]"
          />
        </label>
      </div>

      {/* Monetization & Play Billing Configuration */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Wallet size={14} className="text-emerald-600" />
              Monetization &amp; Google Play Billing
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Policy-compliant earning options baked directly into your exported Android code.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-2.5">
          {MONETIZATION_OPTIONS.map((opt) => {
            const active = storeConfig.monetizationModel === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onUpdateStoreConfig({ monetizationModel: opt.id })
                }
                className={`p-3 rounded-xl border text-left transition-colors ${
                  active
                    ? 'border-[#007AFF] bg-[#007AFF]/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {opt.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                  {opt.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {storeConfig.monetizationModel !== 'paid-app' && (
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Play Console In-App Product ID
              </span>
              <input
                type="text"
                value={storeConfig.proProductId}
                onChange={(e) =>
                  onUpdateStoreConfig({ proProductId: e.target.value })
                }
                placeholder="solstice_pro_unlock"
                className="px-3 py-1.5 rounded-lg text-xs font-mono border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                Fallback Price Label
              </span>
              <input
                type="text"
                value={storeConfig.proPriceLabel}
                onChange={(e) =>
                  onUpdateStoreConfig({ proPriceLabel: e.target.value })
                }
                placeholder="₹149"
                className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
              />
            </label>
          </div>
        )}

        {storeConfig.monetizationModel === 'iap-and-ads' && (
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                AdMob App ID
              </span>
              <input
                type="text"
                value={storeConfig.admobAppId}
                onChange={(e) =>
                  onUpdateStoreConfig({ admobAppId: e.target.value })
                }
                className="px-3 py-1.5 rounded-lg text-xs font-mono border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                AdMob Banner Unit ID (Settings Sheet Only)
              </span>
              <input
                type="text"
                value={storeConfig.admobBannerUnitId}
                onChange={(e) =>
                  onUpdateStoreConfig({ admobBannerUnitId: e.target.value })
                }
                className="px-3 py-1.5 rounded-lg text-xs font-mono border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#007AFF]"
              />
            </label>
          </div>
        )}
      </div>

      {/* Play Policy Audit Warnings & Errors */}
      {auditIssues.length > 0 && (
        <div className="flex flex-col gap-2">
          {auditIssues.map((issue, i) => (
            <div
              key={i}
              className={`rounded-xl border p-3 flex items-start gap-2 text-xs ${
                issue.level === 'error'
                  ? 'border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300'
                  : 'border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
              }`}
            >
              <AlertTriangle size={14} className="shrink-0 mt-0.5" />
              <span>{issue.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Store Graphic Assets Exporter */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src={PLAY_STORE_FEATURE_GRAPHIC}
            alt="Play Store graphic showcase"
            referrerPolicy="no-referrer"
            className="w-20 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div>
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Play Store PNG Listing Assets
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Generated with {storeConfig.appName} &amp; active accent color
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              exportPlayStoreIconPng(
                storeConfig.appName,
                launcherConfig.accentColor
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            <ImageIcon size={13} /> 512×512 Icon PNG
          </button>
          <button
            type="button"
            onClick={() =>
              exportPlayStoreFeatureGraphicPng(
                storeConfig.appName,
                launcherConfig.accentColor
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            <ImageIcon size={13} /> 1024×500 Banner PNG
          </button>
        </div>
      </div>

      {/* Direct APK & Signed AAB Build Guide */}
      <div className="rounded-xl border border-[#007AFF]/25 bg-[#007AFF]/[0.04] dark:bg-[#007AFF]/[0.08] p-4 flex flex-col gap-2">
        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
          How to build APK (testing) &amp; Signed .aab (Google Play upload)
        </div>
        <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-decimal list-inside leading-relaxed">
          <li>
            Tap <strong>Download Android ZIP</strong> below to save the complete Kotlin project, Play Billing integration, Privacy Policy, and Play Console guide.
          </li>
          <li>
            <strong>Without PC (APK test on phone):</strong> Upload the unzipped files to GitHub and open the <strong>Actions</strong> tab to download <code>app-debug.apk</code> straight to your File Manager.
          </li>
          <li>
            <strong>For Play Store (.aab upload):</strong> Open the project in Android Studio → <strong>Build → Generate Signed Bundle / APK → Android App Bundle</strong> and upload <code>app-release.aab</code> to Play Console.
          </li>
        </ol>
      </div>

      {/* Android Studio Source Code Inspector */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <FileCode2 size={15} className="text-[#007AFF]" />
            <span>Android Studio Kotlin + Jetpack Compose Project</span>
            <span className="text-slate-400 font-normal">·</span>
            <span className="text-slate-500 font-normal tabular-nums">
              {files.length} files
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(activeFile.content, activeFile.path)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 whitespace-nowrap"
            >
              {copiedPath === activeFile.path ? (
                <>
                  <Check size={13} className="text-emerald-600" /> Copied
                </>
              ) : (
                <>
                  <Copy size={13} /> Copy File
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloadingZip}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#007AFF] hover:bg-[#0066D6] text-white transition-colors whitespace-nowrap"
            >
              <Download size={13} />
              {downloadingZip ? 'Packaging...' : 'Download Android ZIP'}
            </button>
          </div>
        </div>

        {/* File Tabs */}
        <div className="flex items-center gap-1 px-3 py-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800 studio-scroll">
          {files.map((file, idx) => (
            <button
              key={file.path}
              type="button"
              onClick={() => setSelectedFileIndex(idx)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-mono whitespace-nowrap shrink-0 transition-colors ${
                idx === selectedFileIndex
                  ? 'bg-[#007AFF]/10 text-[#007AFF] font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {file.label}
            </button>
          ))}
        </div>

        {/* Code Viewer */}
        <div className="bg-slate-950 text-slate-100 p-4 max-h-[340px] overflow-auto studio-scroll">
          <div className="text-[11px] font-mono text-slate-400 mb-2">
            {activeFile.path}
          </div>
          <pre className="text-xs font-mono leading-relaxed whitespace-pre">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
