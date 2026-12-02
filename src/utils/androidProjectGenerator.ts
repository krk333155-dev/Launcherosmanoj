import JSZip from 'jszip';
import { LauncherConfig, PlayStoreConfig } from '../types/launcher';

export interface GeneratedFile {
  path: string;
  label: string;
  language: 'xml' | 'kotlin' | 'gradle' | 'markdown';
  content: string;
}

export interface PlayPolicyIssue {
  level: 'error' | 'warning';
  message: string;
}

export function getPlayPolicyAudit(store: PlayStoreConfig): PlayPolicyIssue[] {
  const issues: PlayPolicyIssue[] = [];
  const lowerName = store.appName.toLowerCase();
  const lowerPkg = store.packageId.toLowerCase();
  const lowerDev = store.developerName.toLowerCase();

  const bannedBrandTerms = [
    'ios',
    'iphone',
    'apple',
    'ipad',
    'macos',
    'cupertino',
    'app store',
    'dynamic island',
    'siri',
    'airdrop',
  ];
  for (const term of bannedBrandTerms) {
    if (lowerName.includes(term)) {
      issues.push({
        level: 'error',
        message: `App name contains "${term}" — Google Play Store rejects listings that reference Apple/third-party trademarks.`,
      });
    }
    if (lowerPkg.includes(term)) {
      issues.push({
        level: 'error',
        message: `Package ID contains "${term}" — use an original brand ID (e.g. com.yourstudio.solsticelauncher).`,
      });
    }
    if (lowerDev.includes(term)) {
      issues.push({
        level: 'error',
        message: `Developer name contains "${term}" — avoid third-party brand terms.`,
      });
    }
  }

  if (
    lowerPkg.startsWith('com.example') ||
    lowerPkg.startsWith('com.android') ||
    lowerPkg.startsWith('com.google')
  ) {
    issues.push({
      level: 'error',
      message:
        'Package ID cannot use reserved prefixes like com.example, com.android, or com.google on Google Play.',
    });
  }

  if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){2,}$/.test(store.packageId)) {
    issues.push({
      level: 'error',
      message:
        'Package ID must use lowercase reverse-domain format with at least 3 segments (e.g. com.company.launcher).',
    });
  }

  if (store.targetSdk < 35) {
    issues.push({
      level: 'error',
      message:
        'Google Play requires targetSdk 35+ for new app submissions. Set Target SDK to 35.',
    });
  }

  if (!/^https:\/\/.+\..+/.test(store.privacyPolicyUrl.trim())) {
    issues.push({
      level: 'error',
      message:
        'Privacy Policy URL must be a valid public HTTPS link (required by Play Console for all apps).',
    });
  } else if (store.privacyPolicyUrl.includes('solsticelauncher.app')) {
    issues.push({
      level: 'warning',
      message:
        'Replace the sample Privacy Policy URL with your own hosted HTTPS URL (e.g. GitHub Pages or your website) before Play Console submission.',
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(store.supportEmail.trim())) {
    issues.push({
      level: 'error',
      message: 'Enter a valid developer support email for Play Store listing & Privacy Policy.',
    });
  } else if (store.supportEmail.includes('solsticelauncher.app')) {
    issues.push({
      level: 'warning',
      message:
        'Replace the sample support email with your real developer contact email so Google reviewers & users can reach you.',
    });
  }

  if (store.monetizationModel !== 'paid-app') {
    if (!/^[a-z0-9_.]{3,64}$/.test(store.proProductId.trim())) {
      issues.push({
        level: 'error',
        message:
          'Play Billing Pro Product ID must be lowercase alphanumeric/underscore (e.g. solstice_pro_unlock).',
      });
    }
  }

  if (store.monetizationModel === 'iap-and-ads') {
    if (
      store.admobAppId.includes('3940256099942544') ||
      store.admobBannerUnitId.includes('3940256099942544')
    ) {
      issues.push({
        level: 'warning',
        message:
          'AdMob is currently using Google test IDs. Replace with your live AdMob App ID & Banner Unit ID before publishing to Play Store.',
      });
    }
  }

  return issues;
}

export function getTrademarkWarnings(appName: string, packageId: string): string[] {
  const dummyStore: PlayStoreConfig = {
    appName,
    packageId,
    developerName: 'Studio',
    supportEmail: 'dev@yourstudio.com',
    versionName: '1.0.0',
    versionCode: 1,
    minSdk: 26,
    targetSdk: 35,
    privacyPolicyUrl: 'https://yourstudio.com/privacy',
    monetizationModel: 'free-iap',
    proProductId: 'solstice_pro_unlock',
    proPriceLabel: '₹149',
    admobAppId: '',
    admobBannerUnitId: '',
  };
  return getPlayPolicyAudit(dummyStore)
    .filter((i) => i.level === 'error')
    .map((i) => i.message);
}

export function buildAndroidProjectFiles(
  launcher: LauncherConfig,
  store: PlayStoreConfig
): GeneratedFile[] {
  const safePkg = store.packageId.trim() || 'com.solstice.launcher';
  const pkgPath = safePkg.replace(/\./g, '/');
  const safeAppName = store.appName.trim() || 'Solstice OS Launcher';
  const radiusDp = Math.round(launcher.iconRadius * 1.1);
  const accentHex = launcher.accentColor.replace('#', '') || '0A84FF';
  const hasBilling = store.monetizationModel !== 'paid-app';
  const hasAds = store.monetizationModel === 'iap-and-ads';
  const safeProProductId = (store.proProductId || 'solstice_pro_unlock').trim();
  const safeProPrice = (store.proPriceLabel || '₹149').trim();
  const safeAdmobAppId = (store.admobAppId || 'ca-app-pub-3940256099942544~3347511713').trim();
  const safeAdmobBannerId = (store.admobBannerUnitId || 'ca-app-pub-3940256099942544/6300978111').trim();

  const billingPermissionsXml = hasBilling
    ? `    <!-- Official Google Play Billing permission (required for Play Store in-app purchases) -->
    <uses-permission android:name="com.android.vending.BILLING" />
    <uses-permission android:name="android.permission.INTERNET" />
`
    : '';
  const adIdPermissionXml = hasAds
    ? `    <!-- Required by Google Play for AdMob SDK on Android 13+ (must match Play Console Ads declaration) -->
    <uses-permission android:name="com.google.android.gms.permission.AD_ID" />
`
    : '';
  const admobMetaXml = hasAds
    ? `
        <meta-data
            android:name="com.google.android.gms.ads.APPLICATION_ID"
            android:value="${safeAdmobAppId}" />`
    : '';

  const androidManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Required ONLY for Android 11+ Home Launchers to display & launch installed user apps -->
    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES"
        tools:ignore="QueryAllPackagesPermission" />
${billingPermissionsXml}${adIdPermissionXml}
    <application
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.SolsticeLauncher">${admobMetaXml}

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:clearTaskOnLaunch="true"
            android:stateNotNeeded="true"
            android:windowSoftInputMode="adjustNothing">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;

  const monetizationDeps = `${
    hasBilling ? '    implementation("com.android.billingclient:billing-ktx:7.1.1")\n' : ''
  }${
    hasAds ? '    implementation("com.google.android.gms:play-services-ads:23.6.0")\n' : ''
  }`;

  const appBuildGradle = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "${safePkg}"
    compileSdk = ${store.targetSdk}

    defaultConfig {
        applicationId = "${safePkg}"
        minSdk = ${store.minSdk}
        targetSdk = ${store.targetSdk}
        versionCode = ${store.versionCode}
        versionName = "${store.versionName}"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2025.02.00"))
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material:material-icons-extended")
${monetizationDeps}}
`;

  const rootBuildGradle = `plugins {
    id("com.android.application") version "8.8.0" apply false
    id("org.jetbrains.kotlin.android") version "2.1.0" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.1.0" apply false
}
`;

  const settingsGradle = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "${safeAppName.replace(/"/g, '')}"
include(":app")
`;

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${safeAppName}</string>
    <string name="search_hint">Search apps</string>
    <string name="set_default_home">Set as Default Home</string>
</resources>
`;

  const themesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.SolsticeLauncher" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowShowWallpaper">true</item>
        <item name="android:windowBackground">@android:color/transparent</item>
        <item name="android:windowDrawsSystemBarBackgrounds">true</item>
        <item name="android:windowFullscreen">false</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
    </style>
</resources>
`;

  const viewModelKt = `package ${safePkg}

import android.app.Application
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class InstalledApp(
    val label: String,
    val packageName: String,
    val icon: ImageBitmap
)

class LauncherViewModel(application: Application) : AndroidViewModel(application) {
    private val prefs = application.getSharedPreferences("solstice_launcher_prefs", Context.MODE_PRIVATE)

    private val _apps = MutableStateFlow<List<InstalledApp>>(emptyList())
    val apps: StateFlow<List<InstalledApp>> = _apps.asStateFlow()

    private val _dockPackages = MutableStateFlow<List<String>>(emptyList())
    val dockPackages: StateFlow<List<String>> = _dockPackages.asStateFlow()

    init {
        loadInstalledApps()
    }

    fun loadInstalledApps() {
        viewModelScope.launch(Dispatchers.IO) {
            val pm = getApplication<Application>().packageManager
            val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
            val resolved = pm.queryIntentActivities(intent, PackageManager.MATCH_ALL)
            val selfPackage = getApplication<Application>().packageName

            val loaded = resolved
                .filter { it.activityInfo.packageName != selfPackage }
                .map { info ->
                    val label = info.loadLabel(pm).toString()
                    val pkg = info.activityInfo.packageName
                    val iconBitmap = drawableToImageBitmap(info.loadIcon(pm))
                    InstalledApp(label = label, packageName = pkg, icon = iconBitmap)
                }
                .distinctBy { it.packageName }
                .sortedBy { it.label.lowercase() }

            _apps.value = loaded

            val savedDock = prefs.getString("dock_packages", null)
            if (!savedDock.isNullOrEmpty()) {
                _dockPackages.value = savedDock.split(",").take(4)
            } else {
                _dockPackages.value = loaded.take(4).map { it.packageName }
            }
        }
    }

    fun toggleDockApp(packageName: String) {
        val current = _dockPackages.value.toMutableList()
        if (current.contains(packageName)) {
            current.remove(packageName)
        } else {
            if (current.size >= 4) current.removeAt(0)
            current.add(packageName)
        }
        _dockPackages.value = current
        prefs.edit().putString("dock_packages", current.joinToString(",")).apply()
    }

    fun launchApp(context: Context, packageName: String) {
        val launchIntent = context.packageManager.getLaunchIntentForPackage(packageName)
        if (launchIntent != null) {
            launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(launchIntent)
        }
    }

    private fun drawableToImageBitmap(drawable: Drawable): ImageBitmap {
        if (drawable is BitmapDrawable && drawable.bitmap != null) {
            return drawable.bitmap.asImageBitmap()
        }
        val width = drawable.intrinsicWidth.coerceAtLeast(120)
        val height = drawable.intrinsicHeight.coerceAtLeast(120)
        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        drawable.setBounds(0, 0, canvas.width, canvas.height)
        drawable.draw(canvas)
        return bitmap.asImageBitmap()
    }
}
`;

  const billingManagerKt = `package ${safePkg}

import android.app.Activity
import android.content.Context
import com.android.billingclient.api.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Google Play Billing Library v7+ manager for Play Store policy compliance.
 * Always acknowledges purchases within the app and supports Restore Purchases.
 */
class BillingManager(context: Context) : PurchasesUpdatedListener {
    private val appContext = context.applicationContext
    private val prefs = appContext.getSharedPreferences("solstice_billing_prefs", Context.MODE_PRIVATE)
    private val proProductId = "${safeProProductId}"

    private val _isProUnlocked = MutableStateFlow(prefs.getBoolean("pro_unlocked", false))
    val isProUnlocked: StateFlow<Boolean> = _isProUnlocked.asStateFlow()

    private val _priceLabel = MutableStateFlow("${safeProPrice}")
    val priceLabel: StateFlow<String> = _priceLabel.asStateFlow()

    private var productDetails: ProductDetails? = null

    private val billingClient: BillingClient = BillingClient.newBuilder(appContext)
        .setListener(this)
        .enablePendingPurchases(
            PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()
        )
        .build()

    fun startConnection() {
        if (billingClient.isReady) {
            queryProductAndRestore()
            return
        }
        billingClient.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(result: BillingResult) {
                if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                    queryProductAndRestore()
                }
            }

            override fun onBillingServiceDisconnected() {
                // Reconnect lazily on next user action
            }
        })
    }

    private fun queryProductAndRestore() {
        val productList = listOf(
            QueryProductDetailsParams.Product.newBuilder()
                .setProductId(proProductId)
                .setProductType(BillingClient.ProductType.INAPP)
                .build()
        )
        val params = QueryProductDetailsParams.newBuilder().setProductList(productList).build()
        billingClient.queryProductDetailsAsync(params) { result, detailsList ->
            if (result.responseCode == BillingClient.BillingResponseCode.OK && detailsList.isNotEmpty()) {
                val details = detailsList.first()
                productDetails = details
                details.oneTimePurchaseOfferDetails?.formattedPrice?.let { formatted ->
                    _priceLabel.value = formatted
                }
            }
        }
        restorePurchases()
    }

    fun restorePurchases() {
        if (!billingClient.isReady) {
            startConnection()
            return
        }
        val params = QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.INAPP)
            .build()
        billingClient.queryPurchasesAsync(params) { result, purchases ->
            if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                handlePurchases(purchases)
            }
        }
    }

    fun launchPurchase(activity: Activity) {
        val details = productDetails ?: return
        val flowParams = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(
                listOf(
                    BillingFlowParams.ProductDetailsParams.newBuilder()
                        .setProductDetails(details)
                        .build()
                )
            )
            .build()
        billingClient.launchBillingFlow(activity, flowParams)
    }

    override fun onPurchasesUpdated(result: BillingResult, purchases: MutableList<Purchase>?) {
        if (result.responseCode == BillingClient.BillingResponseCode.OK && purchases != null) {
            handlePurchases(purchases)
        }
    }

    private fun handlePurchases(purchases: List<Purchase>) {
        var unlocked = false
        for (purchase in purchases) {
            if (purchase.products.contains(proProductId) &&
                purchase.purchaseState == Purchase.PurchaseState.PURCHASED
            ) {
                unlocked = true
                if (!purchase.isAcknowledged) {
                    val ackParams = AcknowledgePurchaseParams.newBuilder()
                        .setPurchaseToken(purchase.purchaseToken)
                        .build()
                    billingClient.acknowledgePurchase(ackParams) { /* acknowledged */ }
                }
            }
        }
        if (unlocked) {
            _isProUnlocked.value = true
            prefs.edit().putBoolean("pro_unlocked", true).apply()
        }
    }

    fun destroy() {
        if (billingClient.isReady) {
            billingClient.endConnection()
        }
    }
}
`;

  const mainActivityKt = `package ${safePkg}

import android.app.Activity
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.CutCornerShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Bluetooth
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
${hasAds ? `import androidx.compose.ui.viewinterop.AndroidView
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.MobileAds
` : ''}import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

enum class IconStyleMode { DEFAULT, DARK, LIQUID_GLASS, TINTED }
enum class IconPackId { SOLSTICE, AURORA, OBSIDIAN, KANSO }
enum class GestureAction { SEARCH, NOTIFICATIONS, APP_LIBRARY, SETTINGS, EDIT_MODE, NONE }

private fun parseGestureAction(raw: String): GestureAction = when (raw) {
    "notifications" -> GestureAction.NOTIFICATIONS
    "app-library" -> GestureAction.APP_LIBRARY
    "settings" -> GestureAction.SETTINGS
    "edit-mode" -> GestureAction.EDIT_MODE
    "none" -> GestureAction.NONE
    else -> GestureAction.SEARCH
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        ensureSystemBarsVisible()
${hasAds ? '        MobileAds.initialize(this) {}\n' : ''}        setContent {
            SolsticeLauncherRoot()
        }
    }

    override fun onResume() {
        super.onResume()
        ensureSystemBarsVisible()
    }

    private fun ensureSystemBarsVisible() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        // Always keep each user's real phone status bar & navigation bar visible
        controller.show(WindowInsetsCompat.Type.systemBars())
        val lightSystemBars = ${launcher.appearance === 'light'}
        controller.isAppearanceLightStatusBars = lightSystemBars
        controller.isAppearanceLightNavigationBars = lightSystemBars
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun SolsticeLauncherRoot(vm: LauncherViewModel = viewModel()) {
    val context = LocalContext.current
    val activity = context as? Activity
    val apps by vm.apps.collectAsState()
    val dockPackages by vm.dockPackages.collectAsState()
    var searchQuery by remember { mutableStateOf("") }
    var showSearchSheet by remember { mutableStateOf(false) }
    var showNotificationPanel by remember { mutableStateOf(false) }
    var editMode by remember { mutableStateOf(false) }
    var showStyleSheet by remember { mutableStateOf(false) }
    var swipeDownAction by remember { mutableStateOf(parseGestureAction("${launcher.swipeDownAction}")) }
    var swipeUpAction by remember { mutableStateOf(parseGestureAction("${launcher.swipeUpAction}")) }
    var doubleTapAction by remember { mutableStateOf(parseGestureAction("${launcher.doubleTapAction}")) }
    var verticalDragTotal by remember { mutableFloatStateOf(0f) }
${hasBilling ? `    val billingManager = remember { BillingManager(context) }
    val isProUnlocked by billingManager.isProUnlocked.collectAsState()
    val proPriceLabel by billingManager.priceLabel.collectAsState()
    DisposableEffect(Unit) {
        billingManager.startConnection()
        onDispose { billingManager.destroy() }
    }
` : ''}    var iconPack by remember {
        mutableStateOf(
            when ("${launcher.iconPack}") {
                "aurora" -> IconPackId.AURORA
                "obsidian" -> IconPackId.OBSIDIAN
                "kanso" -> IconPackId.KANSO
                else -> IconPackId.SOLSTICE
            }
        )
    }
    var iconStyle by remember {
        mutableStateOf(
            when ("${launcher.iconStyle}") {
                "dark" -> IconStyleMode.DARK
                "liquid-glass" -> IconStyleMode.LIQUID_GLASS
                "tinted" -> IconStyleMode.TINTED
                else -> IconStyleMode.DEFAULT
            }
        )
    }
    var liquidGlassEnabled by remember { mutableStateOf(${launcher.liquidGlassEnabled}) }
    var glassOpacity by remember { mutableStateOf(${(launcher.liquidGlassOpacity / 100).toFixed(2)}f) }
    var glassHighlight by remember { mutableStateOf(${(launcher.liquidGlassHighlight / 100).toFixed(2)}f) }
    var customWallpaperBitmap by remember { mutableStateOf<ImageBitmap?>(null) }
    var wallpaperRemoved by remember { mutableStateOf(${Boolean(launcher.wallpaperRemoved)}) }
    var customGalleryIcons by remember { mutableStateOf<Map<String, ImageBitmap>>(emptyMap()) }
    var galleryTargetPkg by remember { mutableStateOf<String?>(null) }
    // Uses Android Photo Picker (zero READ_MEDIA_IMAGES permission needed — Play Store compliant)
    val galleryLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri: Uri? ->
        val pkg = galleryTargetPkg
        if (uri != null && pkg != null) {
            runCatching {
                context.contentResolver.openInputStream(uri)?.use { stream ->
                    BitmapFactory.decodeStream(stream)?.asImageBitmap()
                }
            }.getOrNull()?.let { bmp ->
                customGalleryIcons = customGalleryIcons + (pkg to bmp)
            }
        }
    }
    val wallpaperPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri: Uri? ->
        if (uri != null) {
            runCatching {
                context.contentResolver.openInputStream(uri)?.use { stream ->
                    BitmapFactory.decodeStream(stream)?.asImageBitmap()
                }
            }.getOrNull()?.let { bmp ->
                customWallpaperBitmap = bmp
                wallpaperRemoved = false
            }
        }
    }

    val todayEnabled = ${launcher.todayScreenEnabled}
    val appLibraryEnabled = ${launcher.appLibraryEnabled}
    var todayWidgets by remember {
        mutableStateOf(listOf(${(launcher.todayWidgets ?? ['weather', 'calendar', 'battery']).map((w) => `"${w}"`).join(', ')}))
    }

    val pageSize = ${launcher.gridColumns * (launcher.gridRows - 1)}
    val nonDockApps = remember(apps, dockPackages) {
        apps.filterNot { dockPackages.contains(it.packageName) }
    }
    val homePages = remember(nonDockApps) {
        nonDockApps.chunked(pageSize).ifEmpty { listOf(emptyList()) }
    }
    val dockApps = remember(apps, dockPackages) {
        dockPackages.mapNotNull { pkg -> apps.find { it.packageName == pkg } }
    }
    val totalPages = (if (todayEnabled) 1 else 0) + homePages.size + (if (appLibraryEnabled) 1 else 0)
    val initialHomeIndex = if (todayEnabled) 1 else 0
    val pagerState = rememberPagerState(initialPage = initialHomeIndex, pageCount = { totalPages })
    val coroutineScope = rememberCoroutineScope()
    var showPageIndicator by remember { mutableStateOf(false) }
    var hasInitializedPage by remember { mutableStateOf(false) }
    LaunchedEffect(pagerState.currentPage, pagerState.isScrollInProgress) {
        if (!hasInitializedPage) {
            hasInitializedPage = true
            return@LaunchedEffect
        }
        showPageIndicator = true
        if (!pagerState.isScrollInProgress) {
            delay(1800)
            showPageIndicator = false
        }
    }
    val showDotsNow = showPageIndicator || pagerState.isScrollInProgress || editMode
    val isTodayPage = todayEnabled && pagerState.currentPage == 0
    val isLibraryPage = appLibraryEnabled && pagerState.currentPage == totalPages - 1
    val showDockOnPage = !isLibraryPage && !isTodayPage

    fun runGestureAction(action: GestureAction) {
        when (action) {
            GestureAction.SEARCH -> showSearchSheet = true
            GestureAction.NOTIFICATIONS -> showNotificationPanel = true
            GestureAction.APP_LIBRARY -> if (appLibraryEnabled) {
                coroutineScope.launch { pagerState.animateScrollToPage(totalPages - 1) }
            }
            GestureAction.SETTINGS -> showStyleSheet = true
            GestureAction.EDIT_MODE -> editMode = !editMode
            GestureAction.NONE -> Unit
        }
    }

    BackHandler(enabled = showSearchSheet || showStyleSheet || showNotificationPanel || editMode) {
        when {
            showNotificationPanel -> showNotificationPanel = false
            showStyleSheet -> showStyleSheet = false
            editMode -> editMode = false
            else -> {
                showSearchSheet = false
                searchQuery = ""
            }
        }
    }

    val outerHorizontalPadding = 16.dp
    val outerVerticalPadding = 12.dp

    Box(
        modifier = Modifier
            .fillMaxSize()
            .then(
                if (wallpaperRemoved) {
                    Modifier.background(Color(0xFF${launcher.appearance === 'light' ? 'E2E8F0' : '090D16'}))
                } else {
                    Modifier
                }
            )
            .systemBarsPadding()
            .pointerInput(swipeDownAction, swipeUpAction) {
                detectVerticalDragGestures(
                    onDragStart = { verticalDragTotal = 0f },
                    onVerticalDrag = { _, dragAmount -> verticalDragTotal += dragAmount },
                    onDragEnd = {
                        if (verticalDragTotal > 90f) runGestureAction(swipeDownAction)
                        else if (verticalDragTotal < -90f) runGestureAction(swipeUpAction)
                        verticalDragTotal = 0f
                    }
                )
            }
            .combinedClickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = {
                    if (editMode) {
                        editMode = false
                        showStyleSheet = false
                    }
                },
                onDoubleClick = { runGestureAction(doubleTapAction) },
                onLongClick = { editMode = true }
            )
    ) {
        if (!wallpaperRemoved && customWallpaperBitmap != null) {
            Image(
                bitmap = customWallpaperBitmap!!,
                contentDescription = "Wallpaper",
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        }
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = outerHorizontalPadding, vertical = outerVerticalPadding),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            // Top-Left Edit & Top-Right Done controls when Home Screen is long-pressed
            if (editMode) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = Color.Black.copy(alpha = 0.55f),
                        modifier = Modifier.clickable { showStyleSheet = true }
                    ) {
                        Text(
                            text = "Edit",
                            color = Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = Color(0xFF${accentHex}),
                        modifier = Modifier.clickable {
                            editMode = false
                            showStyleSheet = false
                        }
                    ) {
                        Text(
                            text = "Done",
                            color = Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
                        )
                    }
                }
            }

            // Smooth Horizontal Pager: Today View (left) + Home Pages + App Library (right)
            HorizontalPager(
                state = pagerState,
                beyondViewportPageCount = 1,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(
                        start = ${launcher.gridPaddingHorizontal}.dp,
                        end = ${launcher.gridPaddingHorizontal}.dp,
                        top = ${launcher.gridPaddingTop}.dp,
                        bottom = ${launcher.gridPaddingBottom}.dp
                    )
            ) { pageIndex ->
                when {
                    todayEnabled && pageIndex == 0 -> {
                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            items(todayWidgets) { widgetId ->
                                Surface(
                                    shape = RoundedCornerShape(${launcher.widgetRadius}.dp),
                                    color = if (liquidGlassEnabled) Color.White.copy(alpha = glassOpacity) else Color(0xFF1E293B).copy(alpha = 0.72f),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .then(
                                            if (liquidGlassEnabled) {
                                                Modifier.border(1.dp, Color.White.copy(alpha = glassHighlight * 0.65f), RoundedCornerShape(${launcher.widgetRadius}.dp))
                                            } else Modifier
                                        )
                                ) {
                                    Row(
                                        modifier = Modifier.padding(16.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = widgetId.replaceFirstChar { it.uppercase() } + " Widget",
                                            color = Color.White,
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                        TextButton(onClick = { todayWidgets = todayWidgets - widgetId }) {
                                            Text("Remove", color = Color(0xFFFCA5A5), fontSize = 11.sp)
                                        }
                                    }
                                }
                            }
                            item {
                                val available = listOf("weather", "calendar", "battery", "music", "clock", "timer", "notes")
                                    .filterNot { todayWidgets.contains(it) }
                                if (available.isNotEmpty()) {
                                    TextButton(onClick = { todayWidgets = todayWidgets + available.first() }) {
                                        Icon(Icons.Rounded.Add, contentDescription = null, tint = Color.White)
                                        Spacer(Modifier.width(6.dp))
                                        Text("Add Widget", color = Color.White)
                                    }
                                }
                            }
                        }
                    }

                    appLibraryEnabled && pageIndex == totalPages - 1 -> {
                        Column(modifier = Modifier.fillMaxSize()) {
                            Text(
                                text = "App Library",
                                color = Color.White,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(bottom = 12.dp)
                            )
                            LazyVerticalGrid(
                                columns = GridCells.Fixed(${launcher.gridColumns}),
                                horizontalArrangement = Arrangement.spacedBy(${launcher.gridColumnGap}.dp),
                                verticalArrangement = Arrangement.spacedBy(${launcher.gridRowGap}.dp),
                                modifier = Modifier.fillMaxSize()
                            ) {
                                items(apps, key = { "lib_" + it.packageName }) { app ->
                                    AppIconCell(
                                        app = app,
                                        showLabel = true,
                                        iconSizeDp = ${launcher.iconSize},
                                        labelSizeSp = ${launcher.labelSize},
                                        radiusDp = ${radiusDp},
                                        iconShapeName = "${launcher.iconShape}",
                                        iconPack = iconPack,
                                        iconStyle = iconStyle,
                                        liquidGlassEnabled = liquidGlassEnabled,
                                        glassOpacity = glassOpacity,
                                        glassHighlight = glassHighlight,
                                        customBitmap = customGalleryIcons[app.packageName],
                                        tintColor = Color(0xFF${launcher.tintColor.replace('#', '')}),
                                        onClick = { vm.launchApp(context, app.packageName) },
                                        onLongClick = { vm.toggleDockApp(app.packageName) }
                                    )
                                }
                            }
                        }
                    }

                    else -> {
                        val homeIdx = (pageIndex - (if (todayEnabled) 1 else 0)).coerceIn(0, homePages.lastIndex)
                        val showHomeWidgets = ${launcher.showWidgets} && homeIdx == 0
                        val twoRowWidgetHeight = (${launcher.iconSize * 2 + launcher.gridRowGap + (launcher.showLabels ? Math.round(launcher.labelSize * 1.25) + 6 : 0)}).dp
                        LazyVerticalGrid(
                            columns = GridCells.Fixed(${launcher.gridColumns}),
                            horizontalArrangement = Arrangement.spacedBy(${launcher.gridColumnGap}.dp),
                            verticalArrangement = Arrangement.spacedBy(${launcher.gridRowGap}.dp),
                            modifier = Modifier.fillMaxSize()
                        ) {
                            if (showHomeWidgets && ${launcher.showWeatherWidget}) {
                                item(span = { GridItemSpan(2) }) {
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Surface(
                                            shape = RoundedCornerShape(${launcher.widgetRadius}.dp),
                                            color = if (liquidGlassEnabled) Color.White.copy(alpha = glassOpacity) else Color(0xFF0284C7).copy(alpha = 0.85f),
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .padding(horizontal = 4.dp)
                                                .height(twoRowWidgetHeight)
                                                .then(
                                                    if (liquidGlassEnabled) {
                                                        Modifier.border(1.dp, Color.White.copy(alpha = glassHighlight * 0.65f), RoundedCornerShape(${launcher.widgetRadius}.dp))
                                                    } else Modifier
                                                )
                                        ) {
                                            Column(
                                                modifier = Modifier.padding(14.dp),
                                                verticalArrangement = Arrangement.SpaceBetween
                                            ) {
                                                Text("New Delhi", color = Color.White, fontSize = 11.sp)
                                                Text("26°", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Light)
                                                Text("Clear Sky · H:28° L:15°", color = Color.White.copy(alpha = 0.85f), fontSize = 10.sp)
                                            }
                                        }
                                        if (${launcher.showLabels}) {
                                            Spacer(modifier = Modifier.height(5.dp))
                                            Text(
                                                text = "Weather",
                                                color = Color.White,
                                                fontSize = ${launcher.labelSize}.sp,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }
                            }
                            if (showHomeWidgets && ${launcher.showCalendarWidget}) {
                                item(span = { GridItemSpan(2) }) {
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Surface(
                                            shape = RoundedCornerShape(${launcher.widgetRadius}.dp),
                                            color = if (liquidGlassEnabled) Color.White.copy(alpha = glassOpacity) else Color(0xFF1E293B).copy(alpha = 0.78f),
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .padding(horizontal = 4.dp)
                                                .height(twoRowWidgetHeight)
                                                .then(
                                                    if (liquidGlassEnabled) {
                                                        Modifier.border(1.dp, Color.White.copy(alpha = glassHighlight * 0.65f), RoundedCornerShape(${launcher.widgetRadius}.dp))
                                                    } else Modifier
                                                )
                                        ) {
                                            Column(
                                                modifier = Modifier.padding(14.dp),
                                                verticalArrangement = Arrangement.SpaceBetween
                                            ) {
                                                Text("TODAY", color = Color(0xFFEF4444), fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                                Text("Calendar", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                                                Text("All schedule synced", color = Color.White.copy(alpha = 0.75f), fontSize = 10.sp)
                                            }
                                        }
                                        if (${launcher.showLabels}) {
                                            Spacer(modifier = Modifier.height(5.dp))
                                            Text(
                                                text = "Calendar",
                                                color = Color.White,
                                                fontSize = ${launcher.labelSize}.sp,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }
                            }
                            items(homePages[homeIdx], key = { it.packageName }) { app ->
                                AppIconCell(
                                    app = app,
                                    showLabel = ${launcher.showLabels},
                                    iconSizeDp = ${launcher.iconSize},
                                    labelSizeSp = ${launcher.labelSize},
                                    radiusDp = ${radiusDp},
                                    iconShapeName = "${launcher.iconShape}",
                                    iconPack = iconPack,
                                    iconStyle = iconStyle,
                                    liquidGlassEnabled = liquidGlassEnabled,
                                    glassOpacity = glassOpacity,
                                    glassHighlight = glassHighlight,
                                    customBitmap = customGalleryIcons[app.packageName],
                                    tintColor = Color(0xFF${launcher.tintColor.replace('#', '')}),
                                    onClick = { vm.launchApp(context, app.packageName) },
                                    onLongClick = { editMode = true }
                                )
                            }
                        }
                    }
                }
            }

            // iOS Search Pill <-> Dynamic Page Indicator (auto-hides in App Library)
            AnimatedVisibility(
                visible = !isLibraryPage,
                enter = fadeIn() + slideInVertically { it / 2 },
                exit = fadeOut() + slideOutVertically { it / 2 }
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 8.dp),
                    contentAlignment = Alignment.Center
                ) {
                    AnimatedContent(
                        targetState = showDotsNow,
                        transitionSpec = {
                            (fadeIn() + scaleIn(initialScale = 0.9f)) togetherWith
                                (fadeOut() + scaleOut(targetScale = 0.9f))
                        },
                        label = "searchToPageDots"
                    ) { dotsVisible ->
                        if (dotsVisible) {
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = if (liquidGlassEnabled) Color.White.copy(alpha = glassOpacity) else Color.Black.copy(alpha = 0.25f)
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    repeat(totalPages) { idx ->
                                        val isCurrent = pagerState.currentPage == idx
                                        Box(
                                            modifier = Modifier
                                                .height(6.dp)
                                                .width(if (isCurrent) 16.dp else 6.dp)
                                                .clip(CircleShape)
                                                .background(
                                                    if (isCurrent) Color.White else Color.White.copy(alpha = 0.45f)
                                                )
                                                .clickable {
                                                    coroutineScope.launch {
                                                        pagerState.animateScrollToPage(idx)
                                                    }
                                                }
                                        )
                                    }
                                }
                            }
                        } else {
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = if (liquidGlassEnabled) Color.White.copy(alpha = glassOpacity) else Color.White.copy(alpha = 0.22f),
                                modifier = Modifier
                                    .then(
                                        if (liquidGlassEnabled) {
                                            Modifier.border(1.dp, Color.White.copy(alpha = glassHighlight * 0.65f), RoundedCornerShape(50))
                                        } else Modifier
                                    )
                                    .clickable { showSearchSheet = true }
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Search,
                                        contentDescription = "Search",
                                        tint = Color.White,
                                        modifier = Modifier.size(14.dp)
                                    )
                                    Text(
                                        text = "Search",
                                        color = Color.White,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Medium
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Frosted Dock (auto-hides smoothly in App Library & Today View)
            AnimatedVisibility(
                visible = showDockOnPage,
                enter = fadeIn() + slideInVertically { it },
                exit = fadeOut() + slideOutVertically { it }
            ) {
                Surface(
                    shape = RoundedCornerShape(${launcher.dockRadius}.dp),
                    color = if (liquidGlassEnabled) Color.White.copy(alpha = glassOpacity) else Color(0xFF1E293B).copy(alpha = ${(launcher.dockGlassOpacity / 100).toFixed(2)}f),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(
                            start = ${launcher.dockMarginHorizontal}.dp,
                            end = ${launcher.dockMarginHorizontal}.dp,
                            bottom = ${launcher.dockMarginBottom}.dp
                        )
                        .then(
                            if (liquidGlassEnabled) {
                                Modifier.border(
                                    1.dp,
                                    Brush.linearGradient(
                                        listOf(
                                            Color.White.copy(alpha = glassHighlight * 0.85f),
                                            Color.White.copy(alpha = 0.18f),
                                            Color.White.copy(alpha = glassHighlight * 0.55f)
                                        )
                                    ),
                                    RoundedCornerShape(${launcher.dockRadius}.dp)
                                )
                            } else Modifier
                        )
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(
                                horizontal = ${launcher.dockPaddingHorizontal}.dp,
                                vertical = ${launcher.dockPaddingVertical}.dp
                            ),
                        horizontalArrangement = ${
                          launcher.dockStretchItems
                            ? 'Arrangement.SpaceEvenly'
                            : `Arrangement.spacedBy(${launcher.dockIconGap}.dp, Alignment.CenterHorizontally)`
                        },
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        dockApps.forEach { app ->
                            AppIconCell(
                                app = app,
                                showLabel = ${launcher.dockShowLabels},
                                iconSizeDp = ${launcher.iconSize},
                                labelSizeSp = ${launcher.labelSize},
                                radiusDp = ${radiusDp},
                                iconShapeName = "${launcher.iconShape}",
                                iconPack = iconPack,
                                iconStyle = iconStyle,
                                liquidGlassEnabled = liquidGlassEnabled,
                                glassOpacity = glassOpacity,
                                glassHighlight = glassHighlight,
                                customBitmap = customGalleryIcons[app.packageName],
                                tintColor = Color(0xFF${launcher.tintColor.replace('#', '')}),
                                onClick = { vm.launchApp(context, app.packageName) },
                                onLongClick = { vm.toggleDockApp(app.packageName) }
                            )
                        }
                    }
                }
            }
        }

        // Spotlight App Search Overlay
        if (showSearchSheet) {
            val filtered = remember(apps, searchQuery) {
                if (searchQuery.isBlank()) apps.take(16)
                else apps.filter { it.label.contains(searchQuery, ignoreCase = true) }
            }
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color(0xFF0F172A).copy(alpha = 0.92f))
                    .padding(20.dp)
            ) {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Search installed apps") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = Color(0xFF${accentHex}),
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White
                    ),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(16.dp))
                LazyVerticalGrid(
                    columns = GridCells.Fixed(${launcher.gridColumns}),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalArrangement = Arrangement.spacedBy(18.dp)
                ) {
                    items(filtered, key = { it.packageName }) { app ->
                        AppIconCell(
                            app = app,
                            showLabel = true,
                            iconSizeDp = ${launcher.iconSize},
                            labelSizeSp = ${launcher.labelSize},
                            radiusDp = ${radiusDp},
                            iconShapeName = "${launcher.iconShape}",
                            iconPack = iconPack,
                            iconStyle = iconStyle,
                            liquidGlassEnabled = liquidGlassEnabled,
                            glassOpacity = glassOpacity,
                            glassHighlight = glassHighlight,
                            customBitmap = customGalleryIcons[app.packageName],
                            tintColor = Color(0xFF${launcher.tintColor.replace('#', '')}),
                            onClick = {
                                showSearchSheet = false
                                vm.launchApp(context, app.packageName)
                            },
                            onLongClick = { vm.toggleDockApp(app.packageName) }
                        )
                    }
                }
            }
        }

        // Icon Pack, Dark/Clear Mode & Gallery Picker Sheet
        if (showStyleSheet) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = 0.45f))
                    .clickable { showStyleSheet = false },
                contentAlignment = Alignment.BottomCenter
            ) {
                Surface(
                    shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
                    color = Color(0xFF131822),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(enabled = false) {}
                ) {
                    Column(
                        modifier = Modifier
                            .padding(20.dp)
                            .verticalScroll(rememberScrollState())
                    ) {
                        Text(
                            text = "Icon Packs, Dark/Clear & Gallery",
                            color = Color.White,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Spacer(modifier = Modifier.height(10.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            listOf(
                                IconPackId.SOLSTICE to "Solstice",
                                IconPackId.AURORA to "Aurora",
                                IconPackId.OBSIDIAN to "Obsidian",
                                IconPackId.KANSO to "Kanso"
                            ).forEach { (pack, label) ->
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (iconPack == pack) Color(0xFF${accentHex}) else Color.White.copy(alpha = 0.08f),
                                    modifier = Modifier
                                        .weight(1f)
                                        .clickable { iconPack = pack }
                                ) {
                                    Text(
                                        text = label,
                                        color = Color.White,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Medium,
                                        modifier = Modifier.padding(vertical = 8.dp, horizontal = 6.dp)
                                    )
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            listOf(
                                IconStyleMode.DEFAULT to "Light",
                                IconStyleMode.DARK to "Dark",
                                IconStyleMode.LIQUID_GLASS to "Clear",
                                IconStyleMode.TINTED to "Tinted"
                            ).forEach { (mode, title) ->
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (iconStyle == mode) Color(0xFF${accentHex}) else Color.White.copy(alpha = 0.1f),
                                    modifier = Modifier
                                        .weight(1f)
                                        .clickable { iconStyle = mode }
                                ) {
                                    Text(
                                        text = title,
                                        color = Color.White,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Medium,
                                        modifier = Modifier.padding(vertical = 10.dp, horizontal = 6.dp)
                                    )
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(12.dp))
                        // Whole-Launcher Liquid Glass Controls + Sliders
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color.White.copy(alpha = 0.08f),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text("Liquid Glass Mode", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                    Switch(
                                        checked = liquidGlassEnabled,
                                        onCheckedChange = { enabled ->
                                            liquidGlassEnabled = enabled
                                            if (enabled) iconStyle = IconStyleMode.LIQUID_GLASS
                                            else if (iconStyle == IconStyleMode.LIQUID_GLASS) iconStyle = IconStyleMode.DEFAULT
                                        }
                                    )
                                }
                                if (liquidGlassEnabled) {
                                    Text("Glass Opacity: \${(glassOpacity * 100).toInt()}%", color = Color.White.copy(alpha = 0.78f), fontSize = 11.sp)
                                    Slider(value = glassOpacity, onValueChange = { glassOpacity = it }, valueRange = 0.06f..0.55f)
                                    Text("Specular Shine: \${(glassHighlight * 100).toInt()}%", color = Color.White.copy(alpha = 0.78f), fontSize = 11.sp)
                                    Slider(value = glassHighlight, onValueChange = { glassHighlight = it }, valueRange = 0.15f..1.0f)
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        // Custom Wallpaper (Android Photo Picker - zero storage permissions) & Remove Wallpaper
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            OutlinedButton(
                                onClick = {
                                    wallpaperPickerLauncher.launch(
                                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                    )
                                },
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("Add Wallpaper", color = Color.White, fontSize = 11.sp)
                            }
                            OutlinedButton(
                                onClick = {
                                    wallpaperRemoved = !wallpaperRemoved
                                    if (wallpaperRemoved) customWallpaperBitmap = null
                                },
                                modifier = Modifier.weight(1f)
                            ) {
                                Text(
                                    if (wallpaperRemoved) "Restore Wallpaper" else "Remove Wallpaper",
                                    color = if (wallpaperRemoved) Color(0xFF34D399) else Color(0xFFFCA5A5),
                                    fontSize = 11.sp
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        // Swipe Down Gesture Quick Selector
                        Text(
                            text = "Swipe Down Gesture",
                            color = Color.White.copy(alpha = 0.78f),
                            fontSize = 11.sp
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            listOf(
                                GestureAction.NOTIFICATIONS to "Notifications",
                                GestureAction.SEARCH to "Search",
                                GestureAction.EDIT_MODE to "Edit Mode"
                            ).forEach { (action, label) ->
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (swipeDownAction == action) Color(0xFF${accentHex}) else Color.White.copy(alpha = 0.08f),
                                    modifier = Modifier
                                        .weight(1f)
                                        .clickable { swipeDownAction = action }
                                ) {
                                    Text(
                                        text = label,
                                        color = Color.White,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Medium,
                                        modifier = Modifier.padding(vertical = 8.dp, horizontal = 6.dp)
                                    )
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(12.dp))
                        if (apps.isNotEmpty()) {
                            val selectedPkg = galleryTargetPkg ?: apps.first().packageName
                            LazyRow(
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                items(apps.take(16), key = { "pick_" + it.packageName }) { app ->
                                    val chosen = selectedPkg == app.packageName
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (chosen) Color(0xFF${accentHex}) else Color.White.copy(alpha = 0.08f),
                                        modifier = Modifier.clickable { galleryTargetPkg = app.packageName }
                                    ) {
                                        Text(
                                            text = app.label,
                                            color = Color.White,
                                            fontSize = 11.sp,
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                        )
                                    }
                                }
                            }
                            Spacer(modifier = Modifier.height(8.dp))
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                TextButton(
                                    onClick = {
                                        galleryTargetPkg = selectedPkg
                                        galleryLauncher.launch(
                                            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                        )
                                    }
                                ) {
                                    Text("Change Icon from Gallery", color = Color(0xFF${accentHex}))
                                }
                                TextButton(
                                    onClick = { context.startActivity(Intent(Settings.ACTION_HOME_SETTINGS)) }
                                ) {
                                    Text("Set Default Home", color = Color.White.copy(alpha = 0.8f))
                                }
                            }
                        }
${hasBilling ? `                        Spacer(modifier = Modifier.height(10.dp))
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color.White.copy(alpha = 0.07f),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = if (isProUnlocked) "${safeAppName} Pro Active" else "Unlock ${safeAppName} Pro",
                                        color = Color.White,
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                    Text(
                                        text = if (isProUnlocked) "All packs & themes unlocked" else "Support studio · One-time Play Billing",
                                        color = Color.White.copy(alpha = 0.68f),
                                        fontSize = 10.sp
                                    )
                                }
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    if (!isProUnlocked && activity != null) {
                                        Button(
                                            onClick = { billingManager.launchPurchase(activity) },
                                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF${accentHex})),
                                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                                        ) {
                                            Text(proPriceLabel, fontSize = 11.sp, color = Color.White)
                                        }
                                    }
                                    TextButton(onClick = { billingManager.restorePurchases() }) {
                                        Text("Restore", fontSize = 10.sp, color = Color.White.copy(alpha = 0.8f))
                                    }
                                }
                            }
                        }
` : ''}${hasAds ? `                        if (!isProUnlocked) {
                            Spacer(modifier = Modifier.height(10.dp))
                            // Policy-safe banner: ONLY inside Settings/Customize sheet, never on Home Screen
                            AdMobSettingsBanner(adUnitId = "${safeAdmobBannerId}")
                        }
` : ''}                    }
                }
            }
        }

        // Gesture Notification Panel Overlay (Play Store Policy Safe — zero hidden API reflection)
        AnimatedVisibility(
            visible = showNotificationPanel,
            enter = fadeIn() + slideInVertically { -it / 2 },
            exit = fadeOut() + slideOutVertically { -it / 2 }
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black.copy(alpha = 0.50f))
                    .clickable { showNotificationPanel = false }
                    .padding(16.dp),
                contentAlignment = Alignment.TopCenter
            ) {
                Surface(
                    shape = RoundedCornerShape(28.dp),
                    color = if (liquidGlassEnabled) Color.White.copy(alpha = glassOpacity) else Color(0xFF131822),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(enabled = false) {}
                ) {
                    Column(modifier = Modifier.padding(18.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(Icons.Rounded.Notifications, contentDescription = null, tint = Color(0xFF${accentHex}))
                                Text("Notification Panel", color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                            }
                            IconButton(onClick = { showNotificationPanel = false }) {
                                Icon(Icons.Rounded.Close, contentDescription = "Close", tint = Color.White)
                            }
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            OutlinedButton(
                                onClick = { context.startActivity(Intent(Settings.ACTION_WIFI_SETTINGS)) },
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Rounded.Wifi, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("Wi-Fi", color = Color.White, fontSize = 11.sp)
                            }
                            OutlinedButton(
                                onClick = { context.startActivity(Intent(Settings.ACTION_BLUETOOTH_SETTINGS)) },
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Rounded.Bluetooth, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("Bluetooth", color = Color.White, fontSize = 11.sp)
                            }
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        TextButton(
                            onClick = { context.startActivity(Intent(Settings.ACTION_SETTINGS)) },
                            modifier = Modifier.align(Alignment.End)
                        ) {
                            Text("System Settings", color = Color(0xFF${accentHex}), fontSize = 11.sp)
                        }
                    }
                }
            }
        }
    }
}
${hasAds ? `
@Composable
fun AdMobSettingsBanner(adUnitId: String) {
    AndroidView(
        modifier = Modifier
            .fillMaxWidth()
            .height(52.dp),
        factory = { ctx ->
            AdView(ctx).apply {
                setAdSize(AdSize.BANNER)
                this.adUnitId = adUnitId
                loadAd(AdRequest.Builder().build())
            }
        }
    )
}
` : ''}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun AppIconCell(
    app: InstalledApp,
    showLabel: Boolean,
    iconSizeDp: Int,
    labelSizeSp: Int,
    radiusDp: Int,
    iconShapeName: String,
    iconPack: IconPackId,
    iconStyle: IconStyleMode,
    liquidGlassEnabled: Boolean = false,
    glassOpacity: Float = 0.22f,
    glassHighlight: Float = 0.65f,
    customBitmap: ImageBitmap? = null,
    tintColor: Color,
    onClick: () -> Unit,
    onLongClick: () -> Unit
) {
    val iconShape = when (iconShapeName) {
        "circle" -> CircleShape
        "cut-corner" -> CutCornerShape(12.dp)
        "teardrop" -> RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp, bottomEnd = 28.dp, bottomStart = 8.dp)
        else -> RoundedCornerShape(radiusDp.dp)
    }
    val useGlassSurface = iconStyle == IconStyleMode.LIQUID_GLASS || liquidGlassEnabled
    val containerColor = when {
        useGlassSurface -> Color.White.copy(alpha = glassOpacity)
        iconStyle == IconStyleMode.DARK -> Color(0xFF18181B)
        iconStyle == IconStyleMode.TINTED -> Color(0xFF090D16)
        else -> when (iconPack) {
            IconPackId.OBSIDIAN -> Color(0xFF111622)
            IconPackId.KANSO -> Color(0xFFF1F5F9)
            IconPackId.AURORA -> Color(0xFF4C1D95).copy(alpha = 0.28f)
            IconPackId.SOLSTICE -> Color.Transparent
        }
    }
    val borderBrush = if (useGlassSurface) {
        Brush.linearGradient(
            listOf(
                Color.White.copy(alpha = glassHighlight * 0.85f),
                Color.White.copy(alpha = 0.16f),
                Color.White.copy(alpha = glassHighlight * 0.50f)
            )
        )
    } else {
        val c = when (iconStyle) {
            IconStyleMode.TINTED -> tintColor.copy(alpha = 0.45f)
            IconStyleMode.DARK -> Color.White.copy(alpha = 0.14f)
            else -> Color.White.copy(alpha = 0.18f)
        }
        Brush.linearGradient(listOf(c, c))
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .width(68.dp)
            .combinedClickable(onClick = onClick, onLongClick = onLongClick)
    ) {
        Box(
            modifier = Modifier
                .size(iconSizeDp.dp)
                .clip(iconShape)
                .background(containerColor)
                .border(1.dp, borderBrush, iconShape),
            contentAlignment = Alignment.Center
        ) {
            // In Clear/Liquid Glass mode, colorFilter stays null so icons keep colorful foregrounds over Liquid Glass
            Image(
                bitmap = customBitmap ?: app.icon,
                contentDescription = app.label,
                contentScale = ContentScale.Crop,
                colorFilter = if (customBitmap == null && iconStyle == IconStyleMode.TINTED) ColorFilter.tint(tintColor) else null,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(if (customBitmap != null || (iconStyle == IconStyleMode.DEFAULT && !useGlassSurface)) 0.dp else 7.dp)
                    .clip(iconShape)
            )
        }
        if (showLabel) {
            Spacer(modifier = Modifier.height(5.dp))
            Text(
                text = app.label,
                color = Color.White,
                fontSize = labelSizeSp.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}
`;

  const privacyPolicyMd = `# Privacy Policy for ${safeAppName}

Effective Date: ${new Date().toISOString().slice(0, 10)}
Developer: ${store.developerName}
Contact Email: ${store.supportEmail}
Package ID: ${safePkg}

## 1. Installed Applications Access (QUERY_ALL_PACKAGES)
${safeAppName} is a Home Screen Launcher application (CATEGORY_HOME). To display and launch the applications installed on your device, ${safeAppName} queries the local list of launchable activities via Android PackageManager.

- Your installed app list is processed strictly on-device in memory.
- ${safeAppName} does NOT upload, transmit, sell, or share your installed app inventory with any external server.

## 2. Custom Gallery Icons & Wallpapers (Android Photo Picker)
When you choose a custom icon image or wallpaper from your gallery, ${safeAppName} uses the Android system Photo Picker. Only the single image you explicitly select is read into memory — no broad storage or media library permission is requested or stored externally.

## 3. Local Preferences
Dock pinning, icon pack, and theme preferences are stored locally on your device using Android SharedPreferences.
${hasBilling ? `
## 4. In-App Purchases (Google Play Billing)
Optional Pro upgrades (\`${safeProProductId}\`) are processed securely by Google Play Billing. ${safeAppName} does not collect or store your payment card or banking details; only your non-personal entitlement status is cached locally and verified via Google Play.
` : ''}${hasAds ? `
## ${hasBilling ? '5' : '4'}. Advertising (Google AdMob)
The free version may show a small banner ad strictly inside the Launcher Customization sheet using Google AdMob. Google AdMob may collect the device Advertising ID and coarse diagnostic data to serve and measure ads in accordance with Google's Privacy Policy (https://policies.google.com/privacy). Upgrading to Pro disables ads completely.
` : ''}
## Contact & Data Deletion
All launcher data lives locally on your device and is automatically deleted when you uninstall the app or clear app storage. For any privacy questions, contact ${store.supportEmail}.
`;

  const playStoreGuideMd = `# Google Play Store Policy & Monetization Guide — ${safeAppName}

## 1. Monetization Model Configured: ${store.monetizationModel}
${
  store.monetizationModel === 'free-iap'
    ? `- **Free Download + Pro In-App Unlock (\`${safeProProductId}\` at ${safeProPrice})** via official Google Play Billing v7.1.1.\n- Zero ads on your Home Screen for clean 5-star reviews and effortless Play review approval.\n- Setup in Play Console: **Monetize -> Products -> In-app products -> Create product** with exact ID \`${safeProProductId}\`.`
    : store.monetizationModel === 'iap-and-ads'
      ? `- **Freemium (Pro Unlock \`${safeProProductId}\` + Settings-Only Banner Ad)**.\n- **CRITICAL POLICY SAFETY**: Ads are ONLY rendered inside the Customize sheet (never on the Home Screen, never when pressing the Home button, and never on app launch) so your account is safe from Play Store "Disruptive Ads" rejection.\n- Replace test AdMob App ID & Banner Unit ID with your live AdMob IDs before releasing.`
      : `- **Paid App on Google Play**: Zero billing/ad SDKs bundled. Set your app price under **Play Console -> App pricing**.`
}

## 2. Mandatory Play Console Declarations
- **App Access**: All core launcher features work immediately without login.
- **Ads Declaration**: ${hasAds ? 'Select **Yes, my app contains ads** (and declare Advertising ID for Advertising/Marketing).' : 'Select **No, my app does not contain ads**.'}
- **QUERY_ALL_PACKAGES (Sensitive Permission)**:
  - Category: **Device Automation / Core Launcher Functionality (CATEGORY_HOME)**.
  - Video Proof: Upload a 20-second unlisted screen recording showing the app launching installed apps and setting as Default Home.
- **Data Safety Form**:
  - Installed apps: Processed strictly on-device (not collected/shared externally).
  - ${hasBilling ? 'Financial info -> Purchase history: Collected via Google Play Billing (App functionality, encrypted in transit, user-optional).' : 'No financial data collected in-app.'}
  - ${hasAds ? 'Device or other IDs (Advertising ID): Collected & shared with Google AdMob for Advertising.' : 'No Advertising ID collected.'}

## 3. Build Signed Release Bundle (.aab)
1. Open this folder in Android Studio (Meerkat or newer).
2. Ensure \`targetSdk = ${store.targetSdk}\` in \`app/build.gradle.kts\`.
3. Click **Build -> Generate Signed Bundle / APK -> Android App Bundle (.aab)** using a new \`.jks\` upload keystore.
4. For new personal Play Console accounts, run a 14-day closed test with 12+ opted-in testers before applying for Production access.
`;

  const generated: GeneratedFile[] = [
    {
      path: 'app/src/main/AndroidManifest.xml',
      label: 'AndroidManifest.xml',
      language: 'xml',
      content: androidManifest,
    },
    {
      path: `app/src/main/java/${pkgPath}/MainActivity.kt`,
      label: 'MainActivity.kt',
      language: 'kotlin',
      content: mainActivityKt,
    },
    {
      path: `app/src/main/java/${pkgPath}/LauncherViewModel.kt`,
      label: 'LauncherViewModel.kt',
      language: 'kotlin',
      content: viewModelKt,
    },
    ...(hasBilling
      ? [
          {
            path: `app/src/main/java/${pkgPath}/BillingManager.kt`,
            label: 'BillingManager.kt',
            language: 'kotlin' as const,
            content: billingManagerKt,
          },
        ]
      : []),
    {
      path: 'app/build.gradle.kts',
      label: 'app/build.gradle.kts',
      language: 'gradle',
      content: appBuildGradle,
    },
    {
      path: 'build.gradle.kts',
      label: 'build.gradle.kts',
      language: 'gradle',
      content: rootBuildGradle,
    },
    {
      path: 'settings.gradle.kts',
      label: 'settings.gradle.kts',
      language: 'gradle',
      content: settingsGradle,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      label: 'strings.xml',
      language: 'xml',
      content: stringsXml,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      label: 'themes.xml',
      language: 'xml',
      content: themesXml,
    },
    {
      path: 'PRIVACY_POLICY.md',
      label: 'PRIVACY_POLICY.md',
      language: 'markdown',
      content: privacyPolicyMd,
    },
    {
      path: 'PLAY_STORE_GUIDE.md',
      label: 'PLAY_STORE_GUIDE.md',
      language: 'markdown',
      content: playStoreGuideMd,
    },
  ];
  return generated;
}

export async function downloadAndroidStudioZip(
  launcher: LauncherConfig,
  store: PlayStoreConfig
): Promise<void> {
  const files = buildAndroidProjectFiles(launcher, store);
  const accentHex = launcher.accentColor.replace('#', '') || '0A84FF';
  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  zip.file(
    'app/proguard-rules.pro',
    `# Keep Launcher ViewModel, Compose, and Google Play Billing classes
-keepclassmembers class * extends androidx.lifecycle.AndroidViewModel { *; }
-keep class com.android.billingclient.api.** { *; }
`
  );

  zip.file(
    'app/src/main/res/xml/backup_rules.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <include domain="sharedpref" path="solstice_launcher_prefs.xml" />
    <exclude domain="sharedpref" path="solstice_billing_prefs.xml" />
</full-backup-content>
`
  );

  zip.file(
    'app/src/main/res/xml/data_extraction_rules.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <include domain="sharedpref" path="solstice_launcher_prefs.xml" />
        <exclude domain="sharedpref" path="solstice_billing_prefs.xml" />
    </cloud-backup>
</data-extraction-rules>
`
  );

  zip.file(
    'gradle.properties',
    'org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8\nandroid.useAndroidX=true\nkotlin.code.style=official\nandroid.nonTransitiveRClass=true\n'
  );

  zip.file(
    'app/src/main/res/drawable/ic_launcher_background.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#0F172A"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`
  );

  zip.file(
    'app/src/main/res/drawable/ic_launcher_foreground.xml',
    `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#${accentHex}"
        android:pathData="M30,30h20v20h-20z" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M58,30h20v20h-20z" />
    <path
        android:fillColor="#94A3B8"
        android:pathData="M30,58h20v20h-20z" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M58,58h20v20h-20z" />
</vector>
`
  );

  const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;
  zip.file('app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', adaptiveIconXml);
  zip.file('app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml', adaptiveIconXml);

  zip.file(
    '.github/workflows/build-apk.yml',
    `name: Build Android APK

on:
  push:
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: 8.11.1
      - name: Build Debug APK
        run: gradle assembleDebug
      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: launcher-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const slug = (store.appName || 'solstice-launcher')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}-android-studio-project.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportPlayStoreIconPng(appName: string, accentColor: string): void {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#0F172A');
  grad.addColorStop(1, '#1E293B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle accent glow in corner
  const rad = ctx.createRadialGradient(390, 120, 20, 390, 120, 320);
  rad.addColorStop(0, `${accentColor}66`);
  rad.addColorStop(1, 'transparent');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 512);

  // 2x2 Squircle grid motif representing a clean OS launcher
  const tileCoords = [
    { x: 118, y: 118, color: accentColor },
    { x: 266, y: 118, color: 'rgba(255,255,255,0.92)' },
    { x: 118, y: 266, color: 'rgba(255,255,255,0.22)' },
    { x: 266, y: 266, color: 'rgba(255,255,255,0.85)' },
  ];

  tileCoords.forEach((tile) => {
    ctx.fillStyle = tile.color;
    roundRect(ctx, tile.x, tile.y, 128, 128, 34);
    ctx.fill();
  });

  // Subtle dock bar below
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 136, 424, 240, 24, 12);
  ctx.fill();

  const link = document.createElement('a');
  const slug = (appName || 'launcher').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `${slug}-playstore-icon-512x512.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function exportPlayStoreFeatureGraphicPng(
  appName: string,
  accentColor: string
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1024, 500);
  grad.addColorStop(0, '#0B1120');
  grad.addColorStop(0.55, '#131C31');
  grad.addColorStop(1, '#1E293B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 500);

  // Soft accent radial highlight
  const rad = ctx.createRadialGradient(820, 250, 30, 820, 250, 360);
  rad.addColorStop(0, `${accentColor}55`);
  rad.addColorStop(1, 'transparent');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 1024, 500);

  // Left Typography
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 54px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(appName || 'Solstice Launcher', 72, 224);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 24px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Smooth Grid · Quick Search · Glass Dock', 72, 276);

  // Right Phone Mockup silhouette
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3;
  roundRect(ctx, 680, 62, 248, 460, 42);
  ctx.fill();
  ctx.stroke();

  // Dynamic Island pill inside mockup
  ctx.fillStyle = '#020617';
  roundRect(ctx, 760, 84, 88, 22, 11);
  ctx.fill();

  // App tiles inside mockup
  const colors = [accentColor, '#38BDF8', '#34C759', '#FACC15', '#FB7185', '#94A3B8'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillStyle = colors[(row * 3 + col) % colors.length];
      roundRect(ctx, 712 + col * 64, 146 + row * 68, 48, 48, 13);
      ctx.fill();
    }
  }

  const link = document.createElement('a');
  const slug = (appName || 'launcher').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `${slug}-feature-graphic-1024x500.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
