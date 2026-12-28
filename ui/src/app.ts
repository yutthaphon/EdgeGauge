interface TauriApi {
  core: { invoke: <T = any>(cmd: string, args?: Record<string, any>) => Promise<T> };
  event: { listen: <T = any>(event: string, cb: (e: { payload: T }) => void) => Promise<() => void> };
  window: {
    getCurrentWindow: () => {
      label: string;
      minimize: () => Promise<void>;
      hide: () => Promise<void>;
    };
  };
}

declare global {
  interface Window {
    __TAURI__?: TauriApi;
  }
}

type ProfileKey = "desktop" | "fullscreen";
type DockEdge = "left" | "right" | "top" | "bottom";
type OrbStyle = "orb" | "chip" | "liquid";
type ProfileAction = "show" | "hide";
type AppRuleBehavior = "hide_all" | "force_fullscreen" | "force_desktop";

interface AppRule {
  exe: string;
  behavior: AppRuleBehavior;
}

interface ProfileConfig {
  action: ProfileAction;
  style: OrbStyle;
  size_px: number;
  opacity: number;
  dock: DockEdge;
  edge_offset_ratio: number;
  monitor_index: number;
  lock_position: boolean;
  peek: boolean;
  auto_ghost: boolean;
  eco_poll: boolean;
  widgets: string[];
  widgets_b: string[];
  dock_b: DockEdge;
  edge_offset_ratio_b: number;
  monitor_index_b: number;
}

interface MonitorInfoDto {
  index: number;
  name: string;
  width: number;
  height: number;
  scale_factor: number;
}

interface AlertThresholds {
  gpu_temp_c: number;
  cpu_temp_c: number;
  battery_low_pct: number;
  disk_used_pct: number;
  ping_ms: number;
}

interface AppConfig {
  auto_switch_fullscreen: boolean;
  active_profile_override: "auto" | "desktop" | "fullscreen";
  fullscreen_hide_apps: string[];
  app_rules: AppRule[];
  alerts: AlertThresholds;
  desktop: ProfileConfig;
  fullscreen: ProfileConfig;
  autostart: boolean;
  auto_check_updates?: boolean;
  skipped_update_version?: string | null;
}

interface AppAboutInfo {
  product_name: string;
  version: string;
  author: string;
  copyright: string;
  license: string;
  license_text: string;
  third_party_notices: string;
  repository_url: string;
  website_url: string;
  releases_url: string;
  author_url: string;
  tauri_version: string;
  arch: string;
}

interface UpdateCheckResult {
  current_version: string;
  latest_version: string | null;
  release_name: string | null;
  update_available: boolean;
  release_url: string;
  download_url: string | null;
  sha256_url: string | null;
  asset_name: string | null;
  asset_size_bytes: number | null;
  release_notes: string | null;
  published_at: string | null;
  checked_at_unix: number;
  error: string | null;
}

interface UpdateInstallProgress {
  stage: string;
  percent: number;
  downloaded_bytes: number;
  total_bytes: number;
  sha256_verified: boolean;
  message: string;
}

interface ProcessMem {
  name: string;
  ram_mb: number;
}

interface GpuMetric {
  id: string;
  index: number;
  name: string;
  short_name: string;
  is_discrete: boolean;
  load_pct: number;
  temp_c: number | null;
  vram_used_mb: number;
  vram_total_mb: number;
  power_w: number | null;
  power_limit_w: number | null;
  clock_mhz: number | null;
  max_clock_mhz: number | null;
}

interface ForegroundAppMetric {
  pid: number;
  name: string;
  short_name: string;
  cpu_pct: number;
  ram_mb: number;
}

interface WifiMetric {
  ssid: string;
  signal_pct: number;
  rssi_dbm: number;
  rx_mbps: number;
  tx_mbps: number;
}

interface AudioMetric {
  volume_pct: number;
  muted: boolean;
  mic_pct: number | null;
  mic_muted: boolean | null;
}

interface DiskMetric {
  id: string;
  mount: string;
  label: string;
  free_bytes: number;
  total_bytes: number;
  used_pct: number;
  temp_c: number | null;
  read_bps: number;
  write_bps: number;
}

interface NetMetric {
  id: string;
  name: string;
  short_name: string;
  is_virtual: boolean;
  down_bps: number;
  up_bps: number;
}

interface BatteryMetric {
  pct: number;
  charging: boolean;
  ac_online: boolean;
  rate_w: number | null;
}

interface WidgetCatalogItem {
  id: string;
  category: string;
  label: string;
  tag: string;
  orb_val: string;
  chip_val: string;
  mgr_val: string;
  pct: number;
  color: string;
  alert: boolean;
}

interface TelemetrySnapshot {
  timestamp_ms: number;
  cpu_load_pct: number;
  cpu_temp_c: number | null;
  cpu_clock_ghz: number | null;
  cpu_avg_clock_ghz: number | null;
  cpu_power_w: number | null;
  ram_used_gb: number;
  ram_total_gb: number;
  ram_pct: number;
  swap_used_gb: number;
  swap_total_gb: number;
  swap_pct: number;
  self_cpu_pct: number;
  self_ram_mb: number;
  foreground_app: ForegroundAppMetric | null;
  top_processes: ProcessMem[];
  gpus: GpuMetric[];
  disks: DiskMetric[];
  disk_read_bps: number;
  disk_write_bps: number;
  nets: NetMetric[];
  net_history_down_bps: number[];
  net_history_up_bps: number[];
  session_down_bytes: number;
  session_up_bytes: number;
  wifi: WifiMetric | null;
  battery: BatteryMetric | null;
  ping_ms: number | null;
  ping_jitter_ms: number | null;
  packet_loss_pct: number;
  fps: number | null;
  frametime_ms: number | null;
  fps_1pct_low: number | null;
  frametime_p99_ms: number | null;
  etw_active: boolean;
  audio: AudioMetric | null;
  uptime_secs: number;
  local_time_hhmm: string;
  local_time_full: string;
  pawnio_detected: boolean;
  tier2_connected: boolean;
  tier2_source: string | null;
  tier2_task_installed: boolean;
  catalog: WidgetCatalogItem[];
}

interface RuntimeState {
  effective_profile: ProfileKey;
  is_fullscreen_detected: boolean;
  foreground_exe: string | null;
  hidden_by_rule: boolean;
  ghost_effective: boolean;
  ghost_manual_override: boolean | null;
  alt_interacting: boolean;
  flyout_visible: boolean;
  flyout_pinned: boolean;
  is_dragging_rail: boolean;
  rail_b_visible: boolean;
  config_path: string;
}

interface AppSnapshot {
  config: AppConfig;
  telemetry: TelemetrySnapshot;
  runtime: RuntimeState;
}

const tauri = window.__TAURI__;
const invoke = async <T = any>(cmd: string, args?: Record<string, any>): Promise<T> => {
  if (!tauri) throw new Error(`Tauri API unavailable for ${cmd}`);
  return tauri.core.invoke<T>(cmd, args);
};

const params = new URLSearchParams(window.location.search);
const windowRole = tauri?.window.getCurrentWindow().label || params.get("window") || "settings";
document.body.dataset.window = windowRole;

const appRoot = document.getElementById("app")!;

let config: AppConfig | null = null;
let telemetry: TelemetrySnapshot | null = null;
let runtime: RuntimeState | null = null;
let monitors: MonitorInfoDto[] = [];
let runningApps: string[] = [];

// UI state & structural cache keys (zero-flicker in-place patching)
let editingProfile: ProfileKey = "desktop";
let activeNav: "profiles" | "overview" | "alerts" | "sensors" | "startup" | "about" = "profiles";
let aboutInfo: AppAboutInfo | null = null;
let updateStatus: UpdateCheckResult | null = null;
let isCheckingUpdate = false;
let isInstallingUpdate = false;
let installProgress: UpdateInstallProgress | null = null;
let aboutCopiedKey: "version" | "license" | null = null;
let aboutDocTab: "license" | "notices" = "license";
let aboutCopyTimer: number | null = null;
let statusMessage = "";
let pendingTier2Action: "start" | "install" | null = null;
let flyDrawerOpen = false;
let flyoutRenderedOnce = false;
let settingsShellMounted = false;
let lastRailStructKey = "";
let lastFlyoutStructKey = "";
let lastSettingsStructKey = "";
let resizeObserver: ResizeObserver | null = null;
let lastSentW = 0;
let lastSentH = 0;

const EDGE_NAMES: Record<DockEdge, string> = { left: "Left Rail", right: "Right Rail", top: "Top Bar", bottom: "Bottom Bar" };
const STYLE_NAMES: Record<OrbStyle, string> = { orb: "Micro Orb", chip: "Game Chip", liquid: "Liquid Mini" };
const ORB_CIRC = 2 * Math.PI * 13;
const MINI_RING_CIRC = 119.38;

function fmtUptimeShort(secs: number): string {
  const d = Math.floor(secs / 86400);
  const h = Math.floor((secs % 86400) / 3600);
  const m = Math.floor((secs % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function fmtBytesSession(bytes: number): string {
  const gb = 1024 ** 3;
  const mb = 1024 ** 2;
  const kb = 1024;
  if (bytes >= gb) return `${(bytes / gb).toFixed(2)} GB`;
  if (bytes >= mb) return `${(bytes / mb).toFixed(1)} MB`;
  if (bytes >= kb) return `${Math.round(bytes / kb)} KB`;
  return `${Math.round(bytes)} B`;
}

function syncLegacyHideApps(cfg: AppConfig): void {
  cfg.fullscreen_hide_apps = cfg.app_rules.filter((r) => r.behavior === "hide_all").map((r) => r.exe);
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]!));
}

function fmtBytesShort(bytes: number): string {
  const tb = 1024 ** 4;
  const gb = 1024 ** 3;
  const mb = 1024 ** 2;
  if (bytes >= tb) return `${(bytes / tb).toFixed(1)}T`;
  if (bytes >= gb) return `${Math.round(bytes / gb)}G`;
  return `${Math.round(bytes / mb)}M`;
}

function fmtRate(bps: number): string {
  if (bps >= 1024 * 1024) return `${(bps / (1024 * 1024)).toFixed(1)} MB/s`;
  if (bps >= 1024) return `${(bps / 1024).toFixed(0)} KB/s`;
  return `${Math.round(bps)} B/s`;
}

function buildSpark(arr: number[], w: number, h: number): { line: string; area: string } {
  if (!arr.length) return { line: "", area: "" };
  const maxVal = Math.max(1024 * 128, ...arr) * 1.15;
  const step = arr.length > 1 ? w / (arr.length - 1) : w;
  const pts = arr.map((v, i) => [i * step, h - (v / maxVal) * (h - 6) - 3]);
  const line = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  return { line, area: `${line} L${w},${h} L0,${h} Z` };
}

function setText(el: Element | null | undefined, val: string): void {
  if (el && el.textContent !== val) el.textContent = val;
}

const LOCK_CLOSED_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
const LOCK_OPEN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>';

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let inFlightSaves = 0;
let activeSliderId: string | null = null;

function activeEditProf(): ProfileConfig | null {
  return config ? config[editingProfile] : null;
}

function flushSaveConfig(): void {
  if (saveTimer !== null) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  if (!config) return;
  const snapshot = JSON.parse(JSON.stringify(config)) as AppConfig;
  inFlightSaves++;
  invoke("save_config", { config: snapshot })
    .catch((e) => console.error("save_config failed", e))
    .finally(() => {
      inFlightSaves = Math.max(0, inFlightSaves - 1);
    });
}

function saveConfigImmediate(): void {
  flushSaveConfig();
}

function saveConfigDebounced(delayMs = 45): void {
  if (saveTimer !== null) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    flushSaveConfig();
  }, delayMs);
}

function profileSummary(p: ProfileConfig): string {
  if (p.action === "hide") return "Hidden Completely (Movie / Fullscreen)";
  const sz = `${p.size_px}px`;
  const railB = p.widgets_b && p.widgets_b.length ? ` (+${p.widgets_b.length} B)` : "";
  return `${EDGE_NAMES[p.dock]} · ${STYLE_NAMES[p.style]} ${sz} · ${p.widgets.length}${railB} Active${p.auto_ghost ? " · Ghost" : ""}`;
}

function activeProfileEntries(prof: ProfileConfig, catalogMap: Map<string, WidgetCatalogItem>): Array<{ item: WidgetCatalogItem; rail: "A" | "B" }> {
  const out: Array<{ item: WidgetCatalogItem; rail: "A" | "B" }> = [];
  for (const id of prof.widgets) {
    const it = catalogMap.get(id);
    if (it) out.push({ item: it, rail: "A" });
  }
  for (const id of prof.widgets_b || []) {
    const it = catalogMap.get(id);
    if (it) out.push({ item: it, rail: "B" });
  }
  return out;
}

/* =========================================================
   WINDOW 1: FLOATING RAIL (IN-PLACE PATCHING + POINTER 1-CLICK)
   ========================================================= */
function patchRailValues(fallback: WidgetCatalogItem[], prof: ProfileConfig, isHoriz: boolean): void {
  if (!runtime) return;
  document.documentElement.style.setProperty("--orb-size", `${prof.size_px}px`);
  document.documentElement.style.setProperty("--orb-idle-opacity", String(prof.opacity));

  const box = document.getElementById("railBox");
  if (box) {
    box.className = `widget-rail ${isHoriz ? "dir-horizontal" : "dir-vertical"} style-${prof.style}${runtime.ghost_effective ? " is-ghost" : ""}${runtime.alt_interacting ? " alt-unlocked" : ""}`;
  }

  for (const w of fallback) {
    const btn = appRoot.querySelector(`button[data-wid="${CSS.escape(w.id)}"]`) as HTMLButtonElement | null;
    if (!btn) continue;
    const color = w.alert ? "#ef4444" : w.color;
    const tip = `${w.label}: ${w.mgr_val}`;
    if (btn.title !== tip) btn.title = tip;
    btn.classList.toggle("is-alert", w.alert);

    if (prof.style === "chip") {
      const dot = btn.querySelector(".m-chip-dot") as HTMLElement | null;
      if (dot && dot.style.background !== color) dot.style.background = color;
      setText(btn.querySelector(".m-chip-tag"), w.tag);
      setText(btn.querySelector(".m-chip-val"), w.chip_val);
    } else if (activeNav === "about") {
    singleCol = true;
    const info: AppAboutInfo = aboutInfo || {
      product_name: "EdgeGauge",
      version: "0.5.0",
      author: "Yutthaphon Inchaiya",
      copyright: "Copyright (c) 2026 Yutthaphon Inchaiya",
      license: "MIT License",
      license_text: "MIT License — see LICENSE in repository.",
      third_party_notices: "See THIRD_PARTY_NOTICES.md in repository.",
      repository_url: "https://github.com/yutthaphon/EdgeGauge",
      website_url: "https://yutthaphon.github.io/EdgeGauge/",
      releases_url: "https://github.com/yutthaphon/EdgeGauge/releases",
      author_url: "https://github.com/yutthaphon",
      tauri_version: "2",
      arch: "x86_64",
    };
    const autoOn = config.auto_check_updates !== false;
    const isSkipped = Boolean(
      updateStatus?.update_available &&
      updateStatus?.latest_version &&
      config.skipped_update_version === updateStatus.latest_version
    );
    const checkedLabel = updateStatus?.checked_at_unix
      ? new Date(updateStatus.checked_at_unix * 1000).toLocaleString()
      : null;
    const sizeLabel = updateStatus?.asset_size_bytes
      ? ` (${(updateStatus.asset_size_bytes / (1024 * 1024)).toFixed(2)} MB)`
      : "";

    let statusBadgeHtml = `<span class="about-pill">v${esc(info.version)} — Click Check Now to query GitHub</span>`;
    if (isCheckingUpdate) {
      statusBadgeHtml = `<span class="about-pill cyan">Checking GitHub Releases…</span>`;
    } else if (updateStatus?.error) {
      statusBadgeHtml = `<span class="about-pill amber">${esc(updateStatus.error)}</span>`;
    } else if (updateStatus?.update_available && updateStatus.latest_version) {
      statusBadgeHtml = `<span class="about-pill emerald">Update Available · v${esc(updateStatus.latest_version)}${isSkipped ? " (Skipped)" : ""}</span>`;
    } else if (updateStatus) {
      statusBadgeHtml = `<span class="about-pill emerald">Up to date · v${esc(info.version)}</span>`;
    }

    const updateDetailsHtml = updateStatus?.update_available
      ? `
        <div class="about-update-details">
          <div class="inline-hdr-row" style="flex-wrap:wrap;">
            <div>
              <div style="font-size:12.5px;font-weight:700;">${esc(updateStatus.release_name || `EdgeGauge v${updateStatus.latest_version}`)}</div>
              ${updateStatus.published_at ? `<div style="font-size:10px;font-family:var(--font-mono);color:var(--text-muted);">Published: ${esc(updateStatus.published_at.slice(0, 10))}</div>` : ""}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:7px;">
              ${updateStatus.download_url ? `<button type="button" class="primary-btn" id="btnInstallUpdate" ${isInstallingUpdate ? "disabled" : ""}>${isInstallingUpdate ? "Installing Update…" : "Install &amp; Restart (SHA-256 /S)"}</button>` : ""}
              ${updateStatus.download_url ? `<button type="button" class="secondary-btn" id="btnDownloadUpdate">Download Setup${esc(sizeLabel)}</button>` : ""}
              <button type="button" class="secondary-btn" id="btnOpenRelease">Release Page &#8599;</button>
              ${updateStatus.latest_version ? `<button type="button" class="secondary-btn" id="btnSkipUpdate">${isSkipped ? `Unskip v${esc(updateStatus.latest_version)}` : `Skip v${esc(updateStatus.latest_version)}`}</button>` : ""}
            </div>
          </div>
          <div class="about-prog-box" id="aboutInstallBox" style="display:${installProgress ? "" : "none"};">
            <div class="inline-hdr-row">
              <span id="aboutProgMsg" style="font-size:11px;color:#bbf7d0;font-weight:600;">${esc(installProgress?.message || "")}</span>
              <span id="aboutProgPct" style="font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);">${installProgress ? `${Math.round(installProgress.percent)}%` : ""}</span>
            </div>
            <div class="about-prog-track"><div class="about-prog-fill" id="aboutProgFill" style="width:${installProgress ? Math.max(2, Math.min(100, installProgress.percent)) : 2}%;"></div></div>
          </div>
          ${updateStatus.release_notes ? `<pre class="about-pre" style="max-height:165px;">${esc(updateStatus.release_notes.trim())}</pre>` : ""}
        </div>`
      : "";

    const credits = [
      { name: "Tauri v2", license: "MIT / Apache-2.0", role: "Multi-window WebView2 shell, tray icon & standalone bundle" },
      { name: "windows-rs", license: "MIT / Apache-2.0", role: "Win32, DXGI, PDH, WinHTTP, ICMP, Core Audio, ETW & Named Pipes" },
      { name: "PawnIO IntelMSR.bin", license: "LGPL-2.1-or-later", role: "Replaceable signed Intel MSR temperature & RAPL wattage module" },
      { name: "nvml-wrapper & sysinfo", license: "MIT / Apache-2.0", role: "Multi-NVIDIA NVML telemetry, CPU, memory & process inspection" },
      { name: "parking_lot & serde", license: "MIT / Apache-2.0", role: "Thread-safe state locking, atomic config & IPC serialization" },
      { name: "sha2", license: "MIT / Apache-2.0", role: "SHA-256 verification for GitHub Release Setup installers" },
    ];
    const creditsHtml = credits
      .map(
        (c) => `<div class="about-credit-row">
          <div style="min-width:0;">
            <div style="font-size:11.5px;font-weight:600;color:var(--text-primary);">${esc(c.name)}</div>
            <div style="font-size:9.8px;color:var(--text-secondary);">${esc(c.role)}</div>
          </div>
          <span class="about-pill" style="flex-shrink:0;">${esc(c.license)}</span>
        </div>`
      )
      .join("");

    const docContent = aboutDocTab === "license" ? info.license_text : info.third_party_notices;

    contentHtml = `
      <div class="panel-card">
        <div class="about-hero">
          <div style="display:flex;align-items:flex-start;gap:14px;min-width:0;">
            <div class="about-emblem" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="20" stroke="rgba(255,255,255,0.14)" stroke-width="5.5"/>
                <circle cx="32" cy="32" r="20" stroke="url(#egAboutArc)" stroke-width="5.5" stroke-dasharray="94 126" stroke-linecap="round" transform="rotate(-90 32 32)"/>
                <circle cx="32" cy="32" r="6" fill="#22d7a5"/>
                <defs><linearGradient id="egAboutArc" x1="10" y1="54" x2="54" y2="10" gradientUnits="userSpaceOnUse"><stop stop-color="#22c55e"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs>
              </svg>
            </div>
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                <h2 style="margin:0;font-size:17px;font-weight:800;">${esc(info.product_name)}</h2>
                <span class="about-pill emerald">v${esc(info.version)}</span>
                <span class="about-pill cyan">${esc(info.license)}</span>
                <span class="about-pill">${esc(info.arch.toUpperCase())}</span>
              </div>
              <div style="font-size:11px;color:var(--text-secondary);margin-top:5px;line-height:1.45;">
                Zero-Admin floating multi-widget system monitor &amp; auto-switching fullscreen game HUD for Windows 10/11 — Dual-Rail Micro Orbs, signed PawnIO IntelMSR/RAPL, and zero-injection ETW DxgKrnl FPS.
              </div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:7px;flex-shrink:0;">
            <button type="button" class="primary-btn" id="btnAboutGithub">GitHub Repo &#8599;</button>
            <button type="button" class="secondary-btn" id="btnAboutWebsite">Website &#8599;</button>
            <button type="button" class="secondary-btn" id="btnAboutReleases">Releases &#8599;</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row" style="flex-wrap:wrap;margin-bottom:10px;">
          <h2 class="panel-heading" style="margin:0;">Software Updates (GitHub Releases)</h2>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:10.5px;color:var(--text-secondary);cursor:pointer;">
              <span>Auto-check on startup</span>
              <button type="button" class="switch${autoOn ? " on" : ""}" id="swAutoUpdate" role="switch" aria-label="Auto-check updates on startup" aria-checked="${autoOn}"></button>
            </label>
            <button type="button" class="primary-btn" id="btnCheckUpdate" ${isCheckingUpdate ? "disabled" : ""}>
              <svg class="${isCheckingUpdate ? "spin" : ""}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
              <span>${isCheckingUpdate ? "Checking…" : "Check Now"}</span>
            </button>
          </div>
        </div>

        <div class="about-kv-list">
          <div class="about-kv-row">
            <span class="about-kv-k">Version Status</span>
            <span class="about-kv-v">${statusBadgeHtml}</span>
          </div>
          ${updateStatus ? `
          <div class="about-kv-row">
            <span class="about-kv-k">Installed → Latest</span>
            <span class="about-kv-v" style="font-family:var(--font-mono);font-size:11px;">
              v${esc(updateStatus.current_version)} → ${updateStatus.latest_version ? `<strong style="color:${updateStatus.update_available ? "#86efac" : "var(--text-primary)"};">v${esc(updateStatus.latest_version)}</strong>` : "—"}
              ${checkedLabel ? `<span style="color:var(--text-muted);font-size:9.5px;margin-left:6px;">(${esc(checkedLabel)})</span>` : ""}
            </span>
          </div>` : ""}
        </div>
        ${updateDetailsHtml}
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>

      <div class="about-grid-2">
        <div class="panel-card">
          <h2 class="panel-heading">Application &amp; Author</h2>
          <div class="about-kv-list">
            <div class="about-kv-row">
              <span class="about-kv-k">Version</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);">
                v${esc(info.version)}
                <button type="button" class="mini-link-btn" id="btnCopyVersion">${aboutCopiedKey === "version" ? "Copied ✓" : "Copy"}</button>
              </span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Author</span>
              <span class="about-kv-v">
                ${esc(info.author)}
                <button type="button" class="mini-link-btn" id="btnAboutAuthor">@yutthaphon &#8599;</button>
              </span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">License</span>
              <span class="about-kv-v"><span class="about-pill emerald">${esc(info.license)}</span></span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Copyright</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);font-size:10px;">${esc(info.copyright)}</span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Runtime Stack</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);font-size:10px;">Rust · Tauri v${esc(info.tauri_version)} · WebView2 · WinHTTP</span>
            </div>
          </div>
          <div style="font-size:10px;color:var(--text-secondary);margin-top:10px;line-height:1.45;">
            Released as open-source software under the MIT License. Optional PawnIO IntelMSR module remains replaceable under LGPL-2.1-or-later.
          </div>
        </div>

        <div class="panel-card">
          <h2 class="panel-heading">Open-Source Credits</h2>
          <div class="about-kv-list">${creditsHtml}</div>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row" style="flex-wrap:wrap;margin-bottom:9px;">
          <div class="seg-pills" style="margin:0;">
            <button type="button" class="seg-pill${aboutDocTab === "license" ? " active" : ""}" id="btnTabLicense" style="padding:4px 10px;">MIT License</button>
            <button type="button" class="seg-pill${aboutDocTab === "notices" ? " active" : ""}" id="btnTabNotices" style="padding:4px 10px;">Third-Party Notices</button>
          </div>
          <button type="button" class="mini-link-btn" id="btnCopyLicense">${aboutCopiedKey === "license" ? "Copied ✓" : "Copy Text"}</button>
        </div>
        <pre class="about-pre">${esc(docContent.trim())}</pre>
      </div>
    `;
  } else {
      const waveLvl = btn.querySelector(".wave-lvl") as HTMLElement | null;
      if (waveLvl) waveLvl.style.top = `${100 - Math.max(5, Math.min(98, w.pct))}%`;
      const waveFill = btn.querySelector(".wave-fill") as HTMLElement | null;
      if (waveFill && waveFill.style.background !== color) waveFill.style.background = color;
      const fg = btn.querySelector("circle.ring-fg");
      if (fg) {
        const dash = (ORB_CIRC * (1 - Math.max(0, Math.min(100, w.pct)) / 100)).toFixed(2);
        fg.setAttribute("stroke", color);
        fg.setAttribute("stroke-dashoffset", dash);
      }
      setText(btn.querySelector(".m-orb-val"), w.orb_val);
      setText(btn.querySelector(".m-orb-tag"), w.tag);
    }
  }
}

function renderRail(): void {
  if (!config || !telemetry || !runtime) return;
  const prof = config[runtime.effective_profile];
  const isRailB = windowRole === "rail_b";
  const railLabel = isRailB ? "rail_b" : "rail";
  const dock = isRailB ? prof.dock_b : prof.dock;
  const widgetIds = isRailB ? prof.widgets_b || [] : prof.widgets;
  const isHoriz = dock === "top" || dock === "bottom";

  const catalogMap = new Map(telemetry.catalog.map((w) => [w.id, w]));
  const items = widgetIds.map((id) => catalogMap.get(id)).filter((x): x is WidgetCatalogItem => Boolean(x));
  const fallback = isRailB ? items : items.length ? items : telemetry.catalog.slice(0, 1);

  if (isRailB && fallback.length === 0) {
    lastRailStructKey = "__empty__";
    appRoot.innerHTML = "";
    return;
  }

  const structKey = `${prof.style}|${isHoriz ? "H" : "V"}|${prof.lock_position ? "L" : "U"}|${fallback.map((w) => w.id).join(",")}`;
  if (structKey === lastRailStructKey && document.getElementById("railBox")) {
    patchRailValues(fallback, prof, isHoriz);
    return;
  }
  lastRailStructKey = structKey;

  const buttonsHtml = fallback
    .map((w) => {
      const color = w.alert ? "#ef4444" : w.color;
      if (prof.style === "chip") {
        return `<button type="button" class="m-chip${w.alert ? " is-alert" : ""}" data-wid="${esc(w.id)}" title="${esc(w.label)}: ${esc(w.mgr_val)}">
          <span class="m-chip-left">
            <span class="m-chip-dot" style="background:${color};"></span>
            <span class="m-chip-tag">${esc(w.tag)}</span>
          </span>
          <span class="m-chip-val">${esc(w.chip_val)}</span>
        </button>`;
      }
      const dash = (ORB_CIRC * (1 - Math.max(0, Math.min(100, w.pct)) / 100)).toFixed(2);
      return `<button type="button" class="m-orb${w.alert ? " is-alert" : ""}" data-wid="${esc(w.id)}" title="${esc(w.label)}: ${esc(w.mgr_val)}">
        <div class="wave-clip"><div class="wave-lvl" style="top:${100 - Math.max(5, Math.min(98, w.pct))}%;"><div class="wave-fill" style="background:${color};"></div></div></div>
        <svg class="ring" viewBox="0 0 30 30" aria-hidden="true">
          <circle cx="15" cy="15" r="13" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2.2" />
          <circle class="ring-fg" cx="15" cy="15" r="13" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="${ORB_CIRC.toFixed(2)}" stroke-dashoffset="${dash}" />
        </svg>
        <div class="m-orb-text">
          <span class="m-orb-val">${esc(w.orb_val)}</span>
          <span class="m-orb-tag">${esc(w.tag)}</span>
        </div>
      </button>`;
    })
    .join("");

  const gripHtml = prof.lock_position
    ? ""
    : `<div class="rail-grip" id="railGrip" title="Drag ${isRailB ? "Rail B" : "Rail A"} to snap to any edge or monitor"></div>`;

  appRoot.innerHTML = `<div class="rail-shell" id="railShell">
    <div class="widget-rail ${isHoriz ? "dir-horizontal" : "dir-vertical"} style-${prof.style}${runtime.ghost_effective ? " is-ghost" : ""}${runtime.alt_interacting ? " alt-unlocked" : ""}" id="railBox">
      ${gripHtml}
      ${buttonsHtml}
    </div>
  </div>`;

  document.documentElement.style.setProperty("--orb-size", `${prof.size_px}px`);
  document.documentElement.style.setProperty("--orb-idle-opacity", String(prof.opacity));

  const shell = document.getElementById("railShell")!;
  shell.onmouseenter = () => invoke("set_rail_hovered", { hovered: true, railLabel }).catch(() => {});
  shell.onmouseleave = () => invoke("set_rail_hovered", { hovered: false, railLabel }).catch(() => {});

  const grip = document.getElementById("railGrip");
  grip?.addEventListener("pointerdown", (e) => {
    const pe = e as PointerEvent;
    if (pe.button !== 0) return;
    pe.preventDefault();
    const dpr = window.devicePixelRatio || 1;
    invoke("begin_rail_drag", {
      railLabel,
      grabOffsetX: Math.round(pe.clientX * dpr),
      grabOffsetY: Math.round(pe.clientY * dpr),
    }).catch(() => {});
  });

  const railBox = document.getElementById("railBox");
  railBox?.addEventListener("pointerdown", (e) => {
    const pe = e as PointerEvent;
    if (pe.button !== 0 || !config || !runtime) return;
    const target = pe.target as HTMLElement | null;
    if (target && target.closest("button[data-wid], #railGrip")) return;
    const curProf = config[runtime.effective_profile];
    if (curProf.lock_position || (runtime.ghost_effective && !runtime.alt_interacting)) return;
    pe.preventDefault();
    const dpr = window.devicePixelRatio || 1;
    invoke("begin_rail_drag", {
      railLabel,
      grabOffsetX: Math.round(pe.clientX * dpr),
      grabOffsetY: Math.round(pe.clientY * dpr),
    }).catch(() => {});
  });

  // Unified Win32 press/drag/click handler: Rust tracks VK_LBUTTON + GetCursorPos globally
  // so fast flick drags never drop pointermove when leaving the narrow non-activating rail HWND.
  shell.querySelectorAll("button[data-wid]").forEach((btn) => {
    let lastPointerDownAt = 0;

    btn.addEventListener("pointerdown", (e) => {
      const pe = e as PointerEvent;
      if (pe.button !== 0) return;
      lastPointerDownAt = performance.now();
      const dpr = window.devicePixelRatio || 1;
      invoke("on_rail_orb_press", {
        railLabel,
        grabOffsetX: Math.round(pe.clientX * dpr),
        grabOffsetY: Math.round(pe.clientY * dpr),
      }).catch(() => {});
    });

    btn.addEventListener("click", (e) => {
      // Keyboard Enter/Space or pure UIA Invoke that did not fire pointerdown
      if ((e as MouseEvent).detail === 0 && performance.now() - lastPointerDownAt > 180) {
        invoke("toggle_flyout", { railLabel }).catch(() => {});
      }
    });

    btn.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      invoke("open_settings").catch(() => {});
    });
  });

  if (resizeObserver) resizeObserver.disconnect();
  const reportSize = () => {
    const r = shell.getBoundingClientRect();
    const w = Math.max(40, Math.ceil(r.width));
    const h = Math.max(36, Math.ceil(r.height));
    if (w !== lastSentW || h !== lastSentH) {
      lastSentW = w;
      lastSentH = h;
      invoke("sync_rail_bounds", { width: w, height: h, railLabel }).catch(() => {});
    }
  };
  resizeObserver = new ResizeObserver(reportSize);
  resizeObserver.observe(shell);
  requestAnimationFrame(reportSize);
}

/* =========================================================
   WINDOW 2: FULL WIDGET FLYOUT (1:1 SYNCED + ZERO-FLICKER PATCH)
   ========================================================= */
function patchFlyoutValues(): void {
  if (!config || !telemetry || !runtime) return;
  const prof = config[runtime.effective_profile];
  const catalogMap = new Map(telemetry.catalog.map((w) => [w.id, w]));
  const activeEntries = activeProfileEntries(prof, catalogMap);
  const pinnedSet = new Set(activeEntries.map((e) => e.item.id));
  const totalActive = activeEntries.length;

  const profLabel =
    config.active_profile_override === "auto"
      ? `${runtime.effective_profile === "fullscreen" ? "Fullscreen" : "Desktop"} (Auto)`
      : `${runtime.effective_profile === "fullscreen" ? "Fullscreen" : "Desktop"} (Manual)`;
  const profPill = document.getElementById("flyProfPill");
  if (profPill) {
    profPill.className = `hdr-pill ${runtime.effective_profile === "fullscreen" ? "prof-fullscreen" : "prof-desktop"}`;
    setText(profPill, profLabel);
  }
  setText(document.getElementById("flyClkPill"), telemetry.local_time_hhmm);

  const batPill = document.getElementById("flyBatPill") as HTMLElement | null;
  if (batPill) {
    if (telemetry.battery) {
      batPill.style.display = "";
      setText(
        batPill,
        `BAT ${Math.round(telemetry.battery.pct)}%${telemetry.battery.rate_w != null ? ` · ${telemetry.battery.rate_w >= 0 ? "+" : ""}${telemetry.battery.rate_w.toFixed(0)}W` : ""}`
      );
    } else batPill.style.display = "none";
  }

  const pingPill = document.getElementById("flyPingPill") as HTMLElement | null;
  if (pingPill) {
    if (telemetry.ping_ms != null) {
      pingPill.style.display = "";
      setText(pingPill, `${telemetry.ping_ms}ms`);
    } else pingPill.style.display = "none";
  }

  const fpsPill = document.getElementById("flyFpsPill") as HTMLElement | null;
  if (fpsPill) {
    if (telemetry.fps != null) {
      fpsPill.style.display = "";
      setText(fpsPill, `${telemetry.fps} FPS${telemetry.fps_1pct_low != null ? ` · 1%L ${telemetry.fps_1pct_low}` : ""}`);
    } else fpsPill.style.display = "none";
  }

  // Synced Pinned Widgets Card (1:1 with Floating Widget)
  setText(document.getElementById("flySyncCount"), `${totalActive} Active`);
  for (const { item: w } of activeEntries) {
    const tile = appRoot.querySelector(`[data-sync-tile="${CSS.escape(w.id)}"]`) as HTMLElement | null;
    if (!tile) continue;
    const col = w.alert ? "#ef4444" : w.color;
    tile.classList.toggle("is-alert", w.alert);
    const dot = tile.querySelector(".drv-dot") as HTMLElement | null;
    if (dot && dot.style.background !== col) dot.style.background = col;
    const tip = `${w.label}: ${w.mgr_val}`;
    if (tile.getAttribute("title") !== tip) tile.setAttribute("title", tip);
    setText(tile.querySelector(".sync-tile-val"), w.mgr_val);
    const fill = tile.querySelector(".sync-mini-fill") as HTMLElement | null;
    if (fill) {
      fill.style.width = `${Math.max(2, Math.min(100, w.pct)).toFixed(1)}%`;
      fill.style.background = col;
    }
    const unpin = tile.querySelector(".sync-unpin-btn") as HTMLButtonElement | null;
    if (unpin) unpin.disabled = totalActive <= 1;
  }

  if (flyDrawerOpen) {
    for (const w of telemetry.catalog) {
      if (pinnedSet.has(w.id)) continue;
      const addVal = appRoot.querySelector(`[data-add-val="${CSS.escape(w.id)}"]`);
      setText(addVal, w.mgr_val);
    }
  }

  // CPU & GPUs
  const cpuArc = (MINI_RING_CIRC * (1 - telemetry.cpu_load_pct / 100)).toFixed(1);
  const cpuFg = document.getElementById("flyCpuFg");
  if (cpuFg) cpuFg.setAttribute("stroke-dashoffset", cpuArc);
  setText(document.getElementById("flyCpuVal"), `${Math.round(telemetry.cpu_load_pct)}%`);
  const cpuSubParts: string[] = [];
  if (telemetry.cpu_temp_c != null) cpuSubParts.push(`${Math.round(telemetry.cpu_temp_c)}°C`);
  if (telemetry.cpu_clock_ghz != null) cpuSubParts.push(`${telemetry.cpu_clock_ghz.toFixed(1)}G`);
  if (telemetry.cpu_power_w != null) cpuSubParts.push(`${telemetry.cpu_power_w.toFixed(0)}W`);
  setText(document.getElementById("flyCpuSub"), cpuSubParts.join(" · ") || "Tier 1");

  for (const g of telemetry.gpus) {
    const col = g.temp_c && g.temp_c >= config.alerts.gpu_temp_c ? "#ef4444" : g.is_discrete ? "#f59e0b" : "#a78bfa";
    const arc = (MINI_RING_CIRC * (1 - Math.min(100, g.load_pct) / 100)).toFixed(1);
    const fg = appRoot.querySelector(`[data-gpu-fg="${CSS.escape(g.id)}"]`);
    if (fg) {
      fg.setAttribute("stroke", col);
      fg.setAttribute("stroke-dashoffset", arc);
    }
    setText(appRoot.querySelector(`[data-gpu-val="${CSS.escape(g.id)}"]`), `${Math.round(g.load_pct)}%`);
    const subParts: string[] = [];
    if (g.temp_c != null) subParts.push(`${Math.round(g.temp_c)}°`);
    if (g.clock_mhz != null) subParts.push(`${(g.clock_mhz / 1000).toFixed(1)}G`);
    if (g.vram_total_mb > 0) subParts.push(`${Math.round(g.vram_used_mb)}M`);
    if (g.power_w != null) subParts.push(`${g.power_w.toFixed(0)}W`);
    const subStr = subParts.length === 1 && g.temp_c != null ? `${Math.round(g.temp_c)}°C` : subParts.join(" · ");
    setText(appRoot.querySelector(`[data-gpu-sub="${CSS.escape(g.id)}"]`), subStr || (g.is_discrete ? "dGPU" : "iGPU"));
  }

  // RAM & Swap & Foreground App
  setText(document.getElementById("flyRamMetric"), `${telemetry.ram_used_gb.toFixed(1)} / ${telemetry.ram_total_gb.toFixed(1)} GB · ${Math.round(telemetry.ram_pct)}%`);
  const ramFill = document.getElementById("flyRamFill") as HTMLElement | null;
  if (ramFill) ramFill.style.width = `${Math.min(100, telemetry.ram_pct).toFixed(1)}%`;
  setText(document.getElementById("flySwapText"), `Swap: ${telemetry.swap_used_gb.toFixed(1)} / ${telemetry.swap_total_gb.toFixed(1)} GB (${Math.round(telemetry.swap_pct)}%)`);
  setText(
    document.getElementById("flyFgText"),
    telemetry.foreground_app ? `Active: ${telemetry.foreground_app.short_name} (${telemetry.foreground_app.cpu_pct.toFixed(1)}% · ${Math.round(telemetry.foreground_app.ram_mb)}M)` : "Active: —"
  );
  telemetry.top_processes.slice(0, 3).forEach((p, idx) => {
    setText(document.getElementById(`flyProcName${idx}`), p.name);
    setText(document.getElementById(`flyProcMem${idx}`), p.ram_mb >= 1024 ? `${(p.ram_mb / 1024).toFixed(1)}G` : `${Math.round(p.ram_mb)}M`);
  });

  // Network
  const totalDown = telemetry.nets.filter((n) => !n.is_virtual).reduce((a, b) => a + b.down_bps, 0);
  const totalUp = telemetry.nets.filter((n) => !n.is_virtual).reduce((a, b) => a + b.up_bps, 0);
  setText(document.getElementById("flyNetTotal"), `↓ ${fmtRate(totalDown)} · ↑ ${fmtRate(totalUp)}`);
  setText(document.getElementById("flyNetSess"), `Session ↓ ${fmtBytesSession(telemetry.session_down_bytes)} · ↑ ${fmtBytesSession(telemetry.session_up_bytes)}`);
  setText(
    document.getElementById("flyNetJit"),
    telemetry.ping_jitter_ms != null ? `Jitter ±${telemetry.ping_jitter_ms.toFixed(1)}ms · Loss ${Math.round(telemetry.packet_loss_pct)}%` : "Physical NICs"
  );
  const wifiLine = document.getElementById("flyWifiLine") as HTMLElement | null;
  if (wifiLine) {
    if (telemetry.wifi) {
      wifiLine.style.display = "";
      setText(document.getElementById("flyWifiLeft"), `Wi-Fi: ${telemetry.wifi.ssid} · ${telemetry.wifi.signal_pct}% (${telemetry.wifi.rssi_dbm} dBm)`);
      setText(document.getElementById("flyWifiRight"), `${Math.round(telemetry.wifi.rx_mbps)} / ${Math.round(telemetry.wifi.tx_mbps)} Mbps`);
    } else wifiLine.style.display = "none";
  }

  const dSpark = buildSpark(telemetry.net_history_down_bps, 380, 52);
  const uSpark = buildSpark(telemetry.net_history_up_bps, 380, 52);
  document.getElementById("flyDownArea")?.setAttribute("d", dSpark.area);
  document.getElementById("flyDownLine")?.setAttribute("d", dSpark.line);
  document.getElementById("flyUpArea")?.setAttribute("d", uSpark.area);
  document.getElementById("flyUpLine")?.setAttribute("d", uSpark.line);

  for (const n of telemetry.nets.slice(0, 5)) {
    const wid = `net_${n.id}`;
    const row = appRoot.querySelector(`[data-net-row="${CSS.escape(wid)}"]`);
    if (!row) continue;
    setText(row.querySelector(".drv-down"), `↓ ${fmtRate(n.down_bps)}`);
    setText(row.querySelector(".drv-up"), `↑ ${fmtRate(n.up_bps)}`);
  }

  // Storage
  for (const d of telemetry.disks) {
    const row = appRoot.querySelector(`[data-disk-row="${CSS.escape(d.id)}"]`);
    if (!row) continue;
    setText(row.querySelector(".val"), `${fmtBytesShort(d.free_bytes)} Free / ${fmtBytesShort(d.total_bytes)}${d.temp_c != null ? ` · ${Math.round(d.temp_c)}°C` : ""}`);
    const fill = row.querySelector(".bar-fill") as HTMLElement | null;
    if (fill) {
      fill.style.width = `${Math.min(100, d.used_pct).toFixed(1)}%`;
      fill.className = `bar-fill ${d.used_pct >= config.alerts.disk_used_pct ? "bar-amber" : d.mount.startsWith("C") ? "bar-cyan" : "bar-emerald"}`;
    }
    setText(row.querySelector(".disk-io-line"), `R: ${fmtRate(d.read_bps)} · W: ${fmtRate(d.write_bps)}`);
  }

  // Quick Utilities
  setText(document.getElementById("flyUtilHdr"), `${telemetry.local_time_full} · Up ${fmtUptimeShort(telemetry.uptime_secs)}`);
  setText(document.getElementById("flyUtilVol"), `VOL ${telemetry.audio ? (telemetry.audio.muted ? "Muted" : `${Math.round(telemetry.audio.volume_pct)}%`) : "—"}`);
  setText(document.getElementById("flyUtilMic"), `MIC ${telemetry.audio && telemetry.audio.mic_muted != null ? (telemetry.audio.mic_muted ? "OFF" : "ON") : "—"}`);
  setText(document.getElementById("flyUtilUp"), `UP ${fmtUptimeShort(telemetry.uptime_secs)}`);
  setText(document.getElementById("flyUtilClk"), `CLK ${telemetry.local_time_hhmm}`);

  // Footer active states + explicit lock/unlock icons & labels
  const ghostBtn = document.getElementById("flyGhost");
  if (ghostBtn) {
    ghostBtn.classList.toggle("active", runtime.ghost_effective);
    ghostBtn.setAttribute("aria-pressed", String(runtime.ghost_effective));
    setText(ghostBtn.querySelector(".fly-act-lbl"), runtime.ghost_effective ? "Ghost On" : "Ghost");
  }
  const peekBtn = document.getElementById("flyPeek");
  if (peekBtn) {
    peekBtn.classList.toggle("active", prof.peek);
    peekBtn.setAttribute("aria-pressed", String(prof.peek));
    setText(peekBtn.querySelector(".fly-act-lbl"), prof.peek ? "Peek On" : "Peek");
  }
  const lockBtn = document.getElementById("flyLock");
  if (lockBtn) {
    lockBtn.classList.toggle("active", prof.lock_position);
    lockBtn.setAttribute("aria-pressed", String(prof.lock_position));
    lockBtn.setAttribute("aria-label", prof.lock_position ? "Unlock Rail Position" : "Lock Rail Position");
    setText(lockBtn.querySelector(".fly-act-lbl"), prof.lock_position ? "Locked" : "Unlocked");
    const iconEl = lockBtn.querySelector(".fly-act-icon");
    const wantSvg = prof.lock_position ? LOCK_CLOSED_SVG : LOCK_OPEN_SVG;
    if (iconEl && iconEl.getAttribute("data-lock-state") !== String(prof.lock_position)) {
      iconEl.setAttribute("data-lock-state", String(prof.lock_position));
      iconEl.innerHTML = wantSvg;
    }
  }
  const pinBtn = document.getElementById("flyPin");
  if (pinBtn) {
    pinBtn.classList.toggle("active", runtime.flyout_pinned);
    pinBtn.setAttribute("aria-pressed", String(runtime.flyout_pinned));
    pinBtn.setAttribute("aria-label", runtime.flyout_pinned ? "Unpin Full Widget" : "Pin Full Widget");
    setText(pinBtn.querySelector(".fly-act-lbl"), runtime.flyout_pinned ? "Pinned" : "Pin");
  }
}

function renderFlyout(): void {
  if (!config || !telemetry || !runtime) return;
  const prof = config[runtime.effective_profile];
  const catalogMap = new Map(telemetry.catalog.map((w) => [w.id, w]));
  const activeEntries = activeProfileEntries(prof, catalogMap);
  const pinnedSet = new Set(activeEntries.map((e) => e.item.id));
  const unpinnedItems = telemetry.catalog.filter((w) => !pinnedSet.has(w.id));

  const structKey = [
    runtime.effective_profile,
    activeEntries.map((e) => `${e.item.id}:${e.rail}`).join(","),
    flyDrawerOpen ? "1" : "0",
    telemetry.gpus.map((g) => g.id).join(","),
    telemetry.disks.map((d) => d.id).join(","),
    telemetry.nets.slice(0, 5).map((n) => n.id).join(","),
    unpinnedItems.map((w) => w.id).join(","),
  ].join("|");

  if (structKey === lastFlyoutStructKey && document.getElementById("flyoutPanel")) {
    patchFlyoutValues();
    return;
  }
  lastFlyoutStructKey = structKey;

  const prevFlyScroll = document.querySelector(".fly-scroll")?.scrollTop ?? 0;

  const syncTilesHtml = activeEntries
    .map(({ item: w, rail }) => {
      const col = w.alert ? "#ef4444" : w.color;
      return `<div class="sync-tile${w.alert ? " is-alert" : ""}" data-sync-tile="${esc(w.id)}" title="${esc(w.label)}: ${esc(w.mgr_val)}">
        <div class="sync-tile-top">
          <span class="sync-tile-left">
            <span class="drv-dot" style="background:${col};"></span>
            <span class="sync-tile-tag">${esc(w.tag)}</span>${rail === "B" ? '<span class="rail-tag-b">B</span>' : ""}
            <span class="sync-tile-label">${esc(w.label)}</span>
          </span>
          <button type="button" class="sync-unpin-btn" data-pin="${esc(w.id)}" ${activeEntries.length <= 1 ? "disabled" : ""} aria-label="Remove ${esc(w.label)}" title="Remove from Floating Widget">&#215;</button>
        </div>
        <div class="sync-tile-val">${esc(w.mgr_val)}</div>
        <div class="sync-mini-bar"><div class="sync-mini-fill" style="width:${Math.max(2, Math.min(100, w.pct)).toFixed(1)}%;background:${col};"></div></div>
      </div>`;
    })
    .join("");

  const drawerHtml = flyDrawerOpen
    ? `<div class="fly-drawer">${
        unpinnedItems.length
          ? unpinnedItems
              .map(
                (w) => `<button type="button" class="fly-add-btn" data-pin="${esc(w.id)}" title="Add ${esc(w.label)} to Floating Widget">
                  <span>+ ${esc(w.label)}</span>
                  <span class="fly-add-val" data-add-val="${esc(w.id)}">${esc(w.mgr_val)}</span>
                </button>`
              )
              .join("")
          : '<span style="grid-column:1/-1;font-size:9.5px;color:var(--text-muted);">All available widgets are pinned!</span>'
      }</div>`
    : "";

  const gpuCards = telemetry.gpus
    .map(
      (g) => `<div class="mini-gauge">
        <div class="mini-ring">
          <svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="3.5"/><circle class="ring-fg" data-gpu-fg="${esc(g.id)}" cx="23" cy="23" r="19" fill="none" stroke="${g.is_discrete ? "#f59e0b" : "#a78bfa"}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${MINI_RING_CIRC}" stroke-dashoffset="${MINI_RING_CIRC}"/></svg>
          <span class="mini-ring-val" data-gpu-val="${esc(g.id)}">0%</span>
        </div>
        <span class="mini-label">${esc(g.short_name)}</span>
        <span class="mini-sub" data-gpu-sub="${esc(g.id)}">—</span>
      </div>`
    )
    .join("");

  const netRows = telemetry.nets
    .slice(0, 5)
    .map((n) => {
      const wid = `net_${n.id}`;
      const isPinned = pinnedSet.has(wid);
      const dotCol = n.is_virtual ? "#64748b" : "#06b6d4";
      return `<div class="driver-row" data-net-row="${esc(wid)}">
        <span class="drv-name" title="${esc(n.name)}"><span class="drv-dot" style="background:${dotCol};"></span>${esc(n.short_name)}</span>
        <span class="drv-spd drv-down" style="color:#86efac;">↓ 0 B/s</span>
        <span class="drv-spd drv-up" style="color:#67e8f9;">↑ 0 B/s</span>
        <button type="button" class="pin-btn${isPinned ? " on" : ""}" data-pin="${esc(wid)}">${isPinned ? "Pinned" : "Hidden"}</button>
      </div>`;
    })
    .join("");

  const diskRows = telemetry.disks
    .map((d) => {
      const wid = `disk_${d.id}`;
      const isPinned = pinnedSet.has(wid);
      return `<div class="drive-row" data-disk-row="${esc(d.id)}">
        <div class="drive-meta">
          <strong>${esc(d.mount)} ${esc(d.label || "Drive")} <button type="button" class="pin-btn${isPinned ? " on" : ""}" data-pin="${esc(wid)}">${isPinned ? "Pinned" : "Hidden"}</button></strong>
          <span class="val">—</span>
        </div>
        <div class="bar-track"><div class="bar-fill bar-cyan" style="width:0%;"></div></div>
        <div class="disk-io-line">R: 0 B/s · W: 0 B/s</div>
      </div>`;
    })
    .join("");

  appRoot.innerHTML = `<div class="flyout-shell">
    <div class="flyout-panel" id="flyoutPanel">
      <div class="fly-header">
        <div class="fly-brand"><span class="proto-dot"></span><span>EdgeGauge</span><span class="live-badge">LIVE</span></div>
        <div class="fly-badges">
          <span class="hdr-pill prof-desktop" id="flyProfPill">Desktop</span>
          <span class="hdr-pill" id="flyClkPill">--:--</span>
          <span class="hdr-pill bat" id="flyBatPill" style="display:none;"></span>
          <span class="hdr-pill" id="flyPingPill" style="display:none;"></span>
          <span class="hdr-pill" id="flyFpsPill" style="display:none;color:#fde68a;border-color:rgba(245,158,11,0.4);"></span>
        </div>
      </div>

      <div class="fly-scroll">
        <div class="fly-card">
          <div class="card-top">
            <span class="card-title">Pinned on Floating Widget</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="card-metric" id="flySyncCount">${activeEntries.length} Active</span>
              <button type="button" class="mini-link-btn" id="flyToggleDrawer">${flyDrawerOpen ? "Done" : `+ Pin (${unpinnedItems.length})`}</button>
            </div>
          </div>
          <div class="sync-grid">${syncTilesHtml}</div>
          ${drawerHtml}
        </div>

        <div class="thermals-row">
          <div class="mini-gauge">
            <div class="mini-ring">
              <svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="3.5"/><circle class="ring-fg" id="flyCpuFg" cx="23" cy="23" r="19" fill="none" stroke="#22c55e" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${MINI_RING_CIRC}" stroke-dashoffset="${MINI_RING_CIRC}"/></svg>
              <span class="mini-ring-val" id="flyCpuVal">0%</span>
            </div>
            <span class="mini-label">CPU</span>
            <span class="mini-sub" id="flyCpuSub">—</span>
          </div>
          ${gpuCards}
        </div>

        <div class="fly-card">
          <div class="card-top">
            <span class="card-title">Memory · RAM</span>
            <span class="card-metric" id="flyRamMetric">—</span>
          </div>
          <div class="bar-track"><div class="bar-fill bar-emerald" id="flyRamFill" style="width:0%;"></div></div>
          <div class="meta-inline-row">
            <span id="flySwapText">Swap: —</span>
            <span id="flyFgText">Active: —</span>
          </div>
          <div class="proc-list">
            <div class="proc-pill"><span id="flyProcName0">—</span><span id="flyProcMem0">—</span></div>
            <div class="proc-pill"><span id="flyProcName1">—</span><span id="flyProcMem1">—</span></div>
            <div class="proc-pill"><span id="flyProcName2">—</span><span id="flyProcMem2">—</span></div>
          </div>
        </div>

        <div class="fly-card">
          <div class="card-top">
            <span class="card-title">Network · All Adapters</span>
            <span class="card-metric" id="flyNetTotal" style="color:#67e8f9;">—</span>
          </div>
          <div class="session-line"><span id="flyNetSess">Session —</span><span id="flyNetJit">Physical NICs</span></div>
          <div class="session-line" id="flyWifiLine" style="color:#a5f3fc;display:none;"><span id="flyWifiLeft"></span><span id="flyWifiRight"></span></div>
          <svg class="sparkline-svg" viewBox="0 0 380 52" preserveAspectRatio="none">
            <defs>
              <linearGradient id="downArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22c55e" stop-opacity="0.34"/><stop offset="100%" stop-color="#22c55e" stop-opacity="0"/></linearGradient>
              <linearGradient id="upArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#06b6d4" stop-opacity="0.28"/><stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/></linearGradient>
            </defs>
            <path id="flyDownArea" fill="url(#downArea)" d=""/>
            <path id="flyDownLine" fill="none" stroke="#22c55e" stroke-width="2" stroke-linejoin="round" d=""/>
            <path id="flyUpArea" fill="url(#upArea)" d=""/>
            <path id="flyUpLine" fill="none" stroke="#06b6d4" stroke-width="1.8" stroke-linejoin="round" d=""/>
          </svg>
          <div class="driver-list">${netRows || '<div style="font-size:10px;color:#64748b;">No active adapters</div>'}</div>
        </div>

        <div class="fly-card">
          <div class="card-top">
            <span class="card-title">Storage · Per-Drive Free</span>
            <span class="card-metric">${telemetry.disks.length} Drives</span>
          </div>
          ${diskRows}
        </div>

        <div class="fly-card">
          <div class="card-top" style="margin-bottom:5px;">
            <span class="card-title">Quick Utilities</span>
            <span class="card-metric" id="flyUtilHdr">—</span>
          </div>
          <div class="util-pill-grid">
            <div class="util-pill"><span id="flyUtilVol">VOL —</span><button type="button" class="pin-btn${pinnedSet.has("volume") ? " on" : ""}" data-pin="volume">${pinnedSet.has("volume") ? "Pin" : "+"}</button></div>
            <div class="util-pill"><span id="flyUtilMic">MIC —</span><button type="button" class="pin-btn${pinnedSet.has("mic") ? " on" : ""}" data-pin="mic">${pinnedSet.has("mic") ? "Pin" : "+"}</button></div>
            <div class="util-pill"><span id="flyUtilUp">UP —</span><button type="button" class="pin-btn${pinnedSet.has("uptime") ? " on" : ""}" data-pin="uptime">${pinnedSet.has("uptime") ? "Pin" : "+"}</button></div>
            <div class="util-pill"><span id="flyUtilClk">CLK —</span><button type="button" class="pin-btn${pinnedSet.has("clock") ? " on" : ""}" data-pin="clock">${pinnedSet.has("clock") ? "Pin" : "+"}</button></div>
          </div>
        </div>
      </div>

      <div class="fly-footer">
        <button type="button" class="fly-action" id="flyGhost" aria-pressed="false" aria-label="Toggle Ghost Mode">
          <span class="fly-act-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/></svg></span>
          <span class="fly-act-lbl">Ghost</span>
        </button>
        <button type="button" class="fly-action" id="flyPeek" aria-pressed="false" aria-label="Toggle Peek Half-Hide">
          <span class="fly-act-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/></svg></span>
          <span class="fly-act-lbl">Peek</span>
        </button>
        <button type="button" class="fly-action" id="flyLock" aria-pressed="false" aria-label="Lock Rail Position">
          <span class="fly-act-icon" data-lock-state="init">${LOCK_OPEN_SVG}</span>
          <span class="fly-act-lbl">Unlocked</span>
        </button>
        <button type="button" class="fly-action" id="flyPin" aria-pressed="false" aria-label="Pin Full Widget">
          <span class="fly-act-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg></span>
          <span class="fly-act-lbl">Pin</span>
        </button>
        <button type="button" class="fly-action" id="flySettings">
          <span class="fly-act-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span>
          <span class="fly-act-lbl">Settings</span>
        </button>
      </div>
    </div>
  </div>`;

  appRoot.querySelectorAll(".fly-action").forEach((b) => {
    b.addEventListener("mousedown", (e) => e.preventDefault());
  });
  document.getElementById("flyToggleDrawer")?.addEventListener("click", () => {
    flyDrawerOpen = !flyDrawerOpen;
    renderFlyout();
  });
  appRoot.querySelectorAll("button[data-pin]").forEach((b) => {
    b.addEventListener("click", () => {
      const widgetId = (b as HTMLElement).dataset.pin!;
      invoke("toggle_widget_in_active_profile", { widgetId }).catch(() => {});
    });
  });
  document.getElementById("flyGhost")?.addEventListener("click", () => invoke("toggle_ghost_override").catch(() => {}));
  document.getElementById("flyPeek")?.addEventListener("click", () => invoke("toggle_peek_active").catch(() => {}));
  document.getElementById("flyLock")?.addEventListener("click", () => invoke("toggle_lock_position").catch(() => {}));
  document.getElementById("flyPin")?.addEventListener("click", () => invoke("set_flyout_pinned", { pinned: !runtime!.flyout_pinned }).catch(() => {}));
  document.getElementById("flySettings")?.addEventListener("click", () => invoke("open_settings").catch(() => {}));

  patchFlyoutValues();
  const newFlyScroll = document.querySelector(".fly-scroll");
  if (newFlyScroll && prevFlyScroll > 0) newFlyScroll.scrollTop = prevFlyScroll;
  flyoutRenderedOnce = true;
}

/* =========================================================
   WINDOW 3: CONTROL CENTER (PERSISTENT SHELL + IN-PLACE PATCH)
   ========================================================= */
function mountSettingsShell(): void {
  if (settingsShellMounted) return;
  settingsShellMounted = true;
  appRoot.innerHTML = `<section class="main-window">
    <div class="win-titlebar" data-tauri-drag-region>
      <div class="win-title-left"><span class="proto-dot"></span><span>EdgeGauge</span><span class="sub">Control Center</span></div>
      <div class="win-title-right">
        <button type="button" class="top-update-pill" id="topUpdateBtn" style="display:none;" aria-label="Open available update"></button>
        <span class="self-usage-pill" id="selfUsagePill">Zero-Admin UI</span>
        <div class="win-controls">
          <button type="button" class="win-ctrl-btn" id="winMin" aria-label="Minimize"><svg width="11" height="11" viewBox="0 0 12 12" stroke="currentColor" stroke-width="1.5"><line x1="2" y1="6" x2="10" y2="6"/></svg></button>
          <button type="button" class="win-ctrl-btn close" id="winClose" aria-label="Hide to tray"><svg width="11" height="11" viewBox="0 0 12 12" stroke="currentColor" stroke-width="1.5"><line x1="2.5" y1="2.5" x2="9.5" y2="9.5"/><line x1="9.5" y1="2.5" x2="2.5" y2="9.5"/></svg></button>
        </div>
      </div>
    </div>
    <div class="win-body">
      <nav class="win-sidebar" aria-label="Sections">
        <button type="button" class="nav-item" data-nav="overview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Overview</button>
        <button type="button" class="nav-item" data-nav="profiles"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 4v16"/></svg>Profiles &amp; Layout</button>
        <button type="button" class="nav-item" data-nav="alerts"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>Alerts &amp; Rules</button>
        <button type="button" class="nav-item" data-nav="sensors"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>Sensors &amp; Service</button>
        <button type="button" class="nav-item" data-nav="startup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v10M18.36 6.64a9 9 0 1 1-12.73 0"/></svg>Startup &amp; Tray</button>
        <button type="button" class="nav-item" data-nav="about"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg><span>About &amp; Updates</span><span class="nav-upd-dot" id="navUpdateDot" style="display:none;"></span></button>
        <div class="sidebar-footer">v0.5.0 · Windows 10/11 · Tauri v2</div>
      </nav>
      <div class="win-content" id="winContent"></div>
    </div>
  </section>`;

  document.getElementById("winMin")?.addEventListener("click", () => tauri?.window.getCurrentWindow().minimize());
  document.getElementById("winClose")?.addEventListener("click", () => tauri?.window.getCurrentWindow().hide());
  document.getElementById("topUpdateBtn")?.addEventListener("click", () => {
    activeNav = "about";
    statusMessage = "";
    renderSettings();
  });
  appRoot.querySelectorAll("button[data-nav]").forEach((b) => {
    b.addEventListener("click", () => {
      activeNav = (b as HTMLElement).dataset.nav as typeof activeNav;
      statusMessage = "";
      if (activeNav === "alerts") {
        invoke<string[]>("list_running_apps")
          .then((apps) => {
            runningApps = apps;
            renderSettings();
          })
          .catch(() => {});
      }
      renderSettings();
    });
  });
}

function patchSettingsValues(): void {
  if (!config || !telemetry || !runtime) return;

  setText(document.getElementById("selfUsagePill"), `Zero-Admin UI · ${telemetry.self_cpu_pct.toFixed(1)}% CPU · ${Math.round(telemetry.self_ram_mb)} MB RAM`);
  const hasVisibleUpdate = Boolean(
    updateStatus?.update_available &&
    updateStatus?.latest_version &&
    config.skipped_update_version !== updateStatus.latest_version
  );
  const topUpdBtn = document.getElementById("topUpdateBtn") as HTMLButtonElement | null;
  if (topUpdBtn) {
    topUpdBtn.style.display = hasVisibleUpdate ? "" : "none";
    if (hasVisibleUpdate && updateStatus?.latest_version) {
      setText(topUpdBtn, `⬆ Update v${updateStatus.latest_version}`);
    }
  }
  const navUpdDot = document.getElementById("navUpdateDot") as HTMLElement | null;
  if (navUpdDot) {
    navUpdDot.style.display = hasVisibleUpdate ? "" : "none";
  }
  appRoot.querySelectorAll("button[data-nav]").forEach((b) => {
    b.classList.toggle("active", (b as HTMLElement).dataset.nav === activeNav);
  });

  if (activeNav === "profiles") {
    const prof = config[editingProfile];
    setText(document.getElementById("sumDesktop"), profileSummary(config.desktop));
    setText(document.getElementById("sumFullscreen"), profileSummary(config.fullscreen));
    const swAutoFs = document.getElementById("swAutoFs");
    if (swAutoFs) {
      swAutoFs.classList.toggle("on", config.auto_switch_fullscreen);
      swAutoFs.setAttribute("aria-checked", String(config.auto_switch_fullscreen));
    }
    setText(document.getElementById("lblSizeVal"), `${prof.size_px} px`);
    setText(document.getElementById("lblOpacityVal"), `${Math.round(prof.opacity * 100)}%`);
    setText(document.getElementById("lblOffsetVal"), `${Math.round(prof.edge_offset_ratio * 100)}%`);
    setText(document.getElementById("lblEdgeAVal"), EDGE_NAMES[prof.dock]);
    setText(document.getElementById("lblEdgeBVal"), EDGE_NAMES[prof.dock_b]);
    setText(document.getElementById("lblEcoText"), `Eco Poll (${prof.eco_poll ? "1.5s" : "1.0s"})`);
    setText(document.getElementById("lblRailACat"), `Rail A (${prof.widgets.length} · ${EDGE_NAMES[prof.dock]}) — Click A⇄B to split`);
    setText(document.getElementById("lblRailBCat"), `Rail B (${(prof.widgets_b || []).length} · ${EDGE_NAMES[prof.dock_b]})`);

    const sizeEl = document.getElementById("sizeRange") as HTMLInputElement | null;
    if (sizeEl && activeSliderId !== "sizeRange") sizeEl.value = String(prof.size_px);
    const opEl = document.getElementById("opacityRange") as HTMLInputElement | null;
    if (opEl && activeSliderId !== "opacityRange") opEl.value = String(Math.round(prof.opacity * 100));
    const offEl = document.getElementById("offsetRange") as HTMLInputElement | null;
    if (offEl && activeSliderId !== "offsetRange") offEl.value = String(Math.round(prof.edge_offset_ratio * 100));

    const prevBox = document.getElementById("miniPreviewBox") as HTMLElement | null;
    if (prevBox) {
      const clampedPrev = Math.min(46, Math.max(24, prof.size_px));
      prevBox.style.setProperty("--orb-size", `${clampedPrev}px`);
      prevBox.querySelectorAll(".m-orb, .m-chip").forEach((el) => {
        const he = el as HTMLElement;
        he.style.opacity = String(prof.opacity);
        if (he.classList.contains("m-orb")) {
          he.style.width = `${clampedPrev}px`;
          he.style.height = `${clampedPrev}px`;
        }
      });
    }

    const actBtn = document.getElementById("btnProfAction");
    if (actBtn) {
      actBtn.classList.toggle("hide-mode", prof.action === "hide");
      setText(actBtn, prof.action === "hide" ? "Mode: Hide All" : "Mode: Switch Preset");
    }
    appRoot.querySelectorAll("button[data-style]").forEach((b) => {
      b.classList.toggle("active", (b as HTMLElement).dataset.style === prof.style);
    });
    appRoot.querySelectorAll("button[data-edge]").forEach((b) => {
      b.classList.toggle("active", (b as HTMLElement).dataset.edge === prof.dock);
    });
    appRoot.querySelectorAll("button[data-edge-b]").forEach((b) => {
      b.classList.toggle("active", (b as HTMLElement).dataset.edgeB === prof.dock_b);
    });
    const setSwitch = (id: string, val: boolean) => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.toggle("on", val);
        el.setAttribute("aria-checked", String(val));
      }
    };
    setSwitch("swPeek", prof.peek);
    setSwitch("swGhost", prof.auto_ghost);
    setSwitch("swLock", prof.lock_position);
    setSwitch("swEco", prof.eco_poll);
    setSwitch("swPreview", config.active_profile_override === editingProfile);
    const monSelect = document.getElementById("monSelect") as HTMLSelectElement | null;
    if (monSelect && document.activeElement !== monSelect && monSelect.value !== String(prof.monitor_index)) {
      monSelect.value = String(prof.monitor_index);
    }

    // Patch live catalog values & mini preview
    const catalogMap = new Map(telemetry.catalog.map((w) => [w.id, w]));
    for (const w of telemetry.catalog) {
      setText(appRoot.querySelector(`[data-wt-val="${CSS.escape(w.id)}"]`), w.mgr_val);
      const wtBtn = appRoot.querySelector(`[data-wtog="${CSS.escape(w.id)}"]`);
      if (wtBtn) {
        const tip = `${w.label}: ${w.mgr_val}`;
        if (wtBtn.getAttribute("title") !== tip) wtBtn.setAttribute("title", tip);
      }
      const pv = appRoot.querySelector(`[data-prev-id="${CSS.escape(w.id)}"]`);
      if (pv) {
        setText(pv.querySelector(".prev-val"), w.orb_val);
        const fg = pv.querySelector("circle.ring-fg");
        if (fg) fg.setAttribute("stroke-dashoffset", (81.68 * (1 - w.pct / 100)).toFixed(1));
      }
    }
    const fsStatus = document.getElementById("profFsStatus");
    setText(fsStatus, runtime.is_fullscreen_detected ? `Fullscreen (${runtime.foreground_exe || "app"})` : "Normal Desktop");
    const t2Head = document.getElementById("profT2Head");
    setText(t2Head, `Tier 2 Sensor Service: ${telemetry.tier2_connected ? `Connected (${telemetry.tier2_source || "Pipe"})` : "Standby (Optional)"}`);
    const t2Dot = document.getElementById("profT2Dot") as HTMLElement | null;
    if (t2Dot) t2Dot.style.background = telemetry.tier2_connected ? "var(--emerald)" : "var(--sky)";
    const activeDesktop = document.getElementById("tagActiveDesktop") as HTMLElement | null;
    const activeFs = document.getElementById("tagActiveFs") as HTMLElement | null;
    if (activeDesktop) activeDesktop.style.display = runtime.effective_profile === "desktop" ? "" : "none";
    if (activeFs) activeFs.style.display = runtime.effective_profile === "fullscreen" ? "" : "none";
    void catalogMap;
  } else if (activeNav === "overview") {
    const cpuSub = [
      telemetry.cpu_temp_c != null ? `${telemetry.cpu_temp_c.toFixed(1)}°C` : "Temp N/A",
      telemetry.cpu_clock_ghz != null ? `${telemetry.cpu_clock_ghz.toFixed(2)} GHz` : null,
      telemetry.cpu_power_w != null ? `${telemetry.cpu_power_w.toFixed(1)} W` : null,
    ].filter(Boolean).join(" · ");
    setText(document.getElementById("ovCpuVal"), `${telemetry.cpu_load_pct.toFixed(1)}%`);
    setText(document.getElementById("ovCpuSub"), cpuSub);
    setText(document.getElementById("ovRamVal"), `${Math.round(telemetry.ram_pct)}%`);
    setText(document.getElementById("ovRamSub"), `RAM ${telemetry.ram_used_gb.toFixed(1)}/${telemetry.ram_total_gb.toFixed(1)}G · Swap ${telemetry.swap_used_gb.toFixed(1)}/${telemetry.swap_total_gb.toFixed(1)}G`);
    for (const g of telemetry.gpus) {
      setText(appRoot.querySelector(`[data-ov-gpu-val="${CSS.escape(g.id)}"]`), `${Math.round(g.load_pct)}% ${g.temp_c != null ? `· ${Math.round(g.temp_c)}°C` : ""}`);
      setText(
        appRoot.querySelector(`[data-ov-gpu-sub="${CSS.escape(g.id)}"]`),
        `VRAM ${(g.vram_used_mb / 1024).toFixed(1)} / ${(g.vram_total_mb / 1024).toFixed(1)} GB${g.power_w != null ? ` · ${g.power_w.toFixed(1)}W` : ""}${g.clock_mhz != null ? ` · ${g.clock_mhz} MHz` : ""}`
      );
    }
    setText(document.getElementById("ovFgVal"), telemetry.foreground_app ? telemetry.foreground_app.short_name : "—");
    setText(document.getElementById("ovFgSub"), telemetry.foreground_app ? `CPU ${telemetry.foreground_app.cpu_pct.toFixed(1)}% · RAM ${Math.round(telemetry.foreground_app.ram_mb)} MB` : "No active window");
    setText(document.getElementById("ovWifiVal"), telemetry.wifi ? `${telemetry.wifi.signal_pct}%` : "—");
    setText(document.getElementById("ovWifiSub"), telemetry.wifi ? `${telemetry.wifi.ssid} · ${telemetry.wifi.rssi_dbm} dBm · ${Math.round(telemetry.wifi.rx_mbps)}/${Math.round(telemetry.wifi.tx_mbps)} Mbps` : "Disconnected");
    setText(document.getElementById("ovPingVal"), telemetry.ping_ms != null ? `${telemetry.ping_ms} ms` : "—");
    setText(document.getElementById("ovPingSub"), telemetry.ping_jitter_ms != null ? `Jitter ±${telemetry.ping_jitter_ms.toFixed(1)} ms · Loss ${Math.round(telemetry.packet_loss_pct)}%` : "ICMP 1.1.1.1");
    setText(document.getElementById("ovBatVal"), telemetry.battery ? `${Math.round(telemetry.battery.pct)}%` : "AC Desktop");
    setText(document.getElementById("ovBatSub"), telemetry.battery ? `${telemetry.battery.charging ? "Charging" : telemetry.battery.ac_online ? "Plugged In" : "On Battery"}${telemetry.battery.rate_w != null ? ` · ${telemetry.battery.rate_w.toFixed(1)}W` : ""}` : "No battery detected");
    setText(document.getElementById("ovFpsVal"), telemetry.fps != null ? `${telemetry.fps} FPS` : "—");
    setText(
      document.getElementById("ovFpsSub"),
      telemetry.etw_active
        ? telemetry.frametime_ms != null
          ? `Avg ${telemetry.frametime_ms.toFixed(1)}ms${telemetry.fps_1pct_low != null ? ` · 1%L ${telemetry.fps_1pct_low}` : ""}${telemetry.frametime_p99_ms != null ? ` (P99 ${telemetry.frametime_p99_ms.toFixed(1)}ms)` : ""}`
          : "ETW Active (waiting frames)"
        : "Requires Tier 2 Helper (ETW)"
    );
    setText(document.getElementById("ovAudVal"), telemetry.audio ? (telemetry.audio.muted ? "Muted" : `${Math.round(telemetry.audio.volume_pct)}%`) : "—");
    setText(document.getElementById("ovAudSub"), `Mic: ${telemetry.audio && telemetry.audio.mic_muted != null ? (telemetry.audio.mic_muted ? `Muted (${Math.round(telemetry.audio.mic_pct ?? 0)}%)` : `Active (${Math.round(telemetry.audio.mic_pct ?? 0)}%)`) : "No mic"}`);
    setText(document.getElementById("ovClkVal"), telemetry.local_time_full);
    setText(document.getElementById("ovClkSub"), `Uptime: ${fmtUptimeShort(telemetry.uptime_secs)}`);
    telemetry.top_processes.slice(0, 5).forEach((p, idx) => {
      setText(document.getElementById(`ovProcName${idx}`), p.name);
      setText(document.getElementById(`ovProcMem${idx}`), p.ram_mb >= 1024 ? `${(p.ram_mb / 1024).toFixed(2)} GB` : `${Math.round(p.ram_mb)} MB`);
    });
  } else if (activeNav === "sensors") {
    if (pendingTier2Action === "start" && telemetry.tier2_connected) {
      pendingTier2Action = null;
      statusMessage = "Tier 2 Sensor Service connected and running silently in the background — no further action needed.";
    } else if (pendingTier2Action === "install" && telemetry.tier2_task_installed) {
      pendingTier2Action = null;
      statusMessage = "EdgeGaugeSensorHelper login task installed and running silently in the background — no further action needed.";
    }
    setText(
      document.getElementById("senTier1Sub"),
      `Reads CPU Load & Temp (${telemetry.cpu_temp_c != null ? `${Math.round(telemetry.cpu_temp_c)}°C` : "—"}), RAM, Top Processes, NVIDIA NVML Temp/VRAM/Clock/Power, Intel/AMD DXGI+PDH GPU Load, Per-Drive Disks, Disk I/O (R ${fmtRate(telemetry.disk_read_bps)} / W ${fmtRate(telemetry.disk_write_bps)}), NVMe Temp, All Network Adapters + Wi-Fi + Session Traffic, Audio, Clock, Uptime, Battery %/W, and ICMP Ping.`
    );
    const pawnDot = document.getElementById("senPawnDot") as HTMLElement | null;
    if (pawnDot) pawnDot.style.background = telemetry.pawnio_detected ? "var(--emerald)" : "var(--amber)";
    setText(
      document.getElementById("senPawnHead"),
      `PawnIO Driver: ${telemetry.tier2_source?.includes("PawnIO") ? "Active — IntelMSR Temp + RAPL Power" : telemetry.pawnio_detected ? "Detected (Ready)" : "Not Installed"}`
    );
    const t2Dot = document.getElementById("senT2Dot") as HTMLElement | null;
    if (t2Dot) t2Dot.style.background = telemetry.tier2_connected ? "var(--emerald)" : "var(--sky)";
    setText(
      document.getElementById("senT2Head"),
      `Tier 2 Elevated Sensor Service — ${telemetry.tier2_connected ? `Connected (${telemetry.tier2_source || "Pipe"})` : "Standby"} · Login Task: ${telemetry.tier2_task_installed ? "Installed" : "Not Installed"}`
    );
    const startBtn = document.getElementById("btnStartTier2") as HTMLButtonElement | null;
    if (startBtn) {
      startBtn.disabled = telemetry.tier2_connected;
      setText(startBtn, telemetry.tier2_connected ? "Helper Running ✓" : "Start Now (Session UAC)");
    }
    setText(document.getElementById("btnInstallTask"), telemetry.tier2_task_installed ? "Reinstall Login Task (Installed ✓)" : "Install Login Task (One-Time UAC)");
  } else if (activeNav === "startup") {
    const sw = document.getElementById("swAutostart");
    if (sw) {
      sw.classList.toggle("on", config.autostart);
      sw.setAttribute("aria-checked", String(config.autostart));
    }
  } else if (activeNav === "about") {
    const swUpd = document.getElementById("swAutoUpdate");
    const autoOn = config.auto_check_updates !== false;
    if (swUpd) {
      swUpd.classList.toggle("on", autoOn);
      swUpd.setAttribute("aria-checked", String(autoOn));
    }
    if (installProgress) {
      const box = document.getElementById("aboutInstallBox") as HTMLElement | null;
      if (box) box.style.display = "";
      setText(document.getElementById("aboutProgMsg"), installProgress.message);
      const mbPart = installProgress.total_bytes > 0
        ? ` · ${(installProgress.downloaded_bytes / (1024 * 1024)).toFixed(2)} / ${(installProgress.total_bytes / (1024 * 1024)).toFixed(2)} MB`
        : "";
      setText(document.getElementById("aboutProgPct"), `${Math.round(installProgress.percent)}%${mbPart}`);
      const fill = document.getElementById("aboutProgFill") as HTMLElement | null;
      if (fill) fill.style.width = `${Math.max(2, Math.min(100, installProgress.percent))}%`;
    }
  }

  const msgEl = document.getElementById("settingsStatusMsg") as HTMLElement | null;
  if (msgEl) {
    msgEl.style.display = statusMessage ? "" : "none";
    setText(msgEl, statusMessage);
  }
  const alMsgEl = document.getElementById("alertStatusMsg") as HTMLElement | null;
  if (alMsgEl && statusMessage.startsWith("Saved alert")) {
    alMsgEl.style.display = "";
    setText(alMsgEl, statusMessage);
  } else if (alMsgEl) {
    alMsgEl.style.display = "none";
  }
}

function renderSettings(): void {
  if (!config || !telemetry || !runtime) return;
  mountSettingsShell();

  const prof = config[editingProfile];
  const widgetsB = prof.widgets_b || [];
  const structKey = [
    activeNav,
    editingProfile,
    activeNav === "profiles" ? prof.action : "",
    activeNav === "profiles" ? prof.style : "",
    activeNav === "profiles" ? prof.widgets.join(",") : "",
    activeNav === "profiles" ? widgetsB.join(",") : "",
    activeNav === "alerts" ? (config.app_rules || []).map((r) => `${r.exe}:${r.behavior}`).join(",") : "",
    activeNav === "alerts" ? runningApps.join(",") : "",
    activeNav === "profiles" ? monitors.length : 0,
    activeNav === "about"
      ? [
          aboutInfo?.version || "",
          aboutDocTab,
          aboutCopiedKey || "",
          isCheckingUpdate ? "chk" : "idle",
          isInstallingUpdate ? "inst" : "noid",
          config.auto_check_updates !== false ? "a1" : "a0",
          config.skipped_update_version || "",
          updateStatus?.latest_version || "",
          updateStatus?.update_available ? "u1" : "u0",
          updateStatus?.error || "",
          updateStatus?.checked_at_unix || 0,
          installProgress ? "p1" : "p0",
        ].join(":")
      : "",
    telemetry.gpus.map((g) => g.id).join(","),
    telemetry.catalog.map((w) => w.id).join(","),
  ].join("|");

  const winContent = document.getElementById("winContent")!;
  if (structKey === lastSettingsStructKey && winContent.children.length > 0) {
    patchSettingsValues();
    return;
  }
  lastSettingsStructKey = structKey;

  const prevWinScroll = winContent.scrollTop;
  let contentHtml = "";
  let singleCol = false;

  if (activeNav === "profiles") {
    const cats = [...new Set(telemetry.catalog.map((w) => w.category))];
    const activeSetA = new Set(prof.widgets);
    const activeSetB = new Set(widgetsB);
    const activeSet = new Set([...prof.widgets, ...widgetsB]);

    const miniItems =
      prof.action === "hide"
        ? `<span style="font-family:var(--font-mono);font-size:11px;color:#fde68a;">All Floating Widgets Hidden While Active</span>`
        : telemetry.catalog
            .filter((w) => activeSet.has(w.id))
            .slice(0, 7)
            .map((w) => {
              if (prof.style === "chip") {
                return `<div class="m-chip" data-prev-id="${esc(w.id)}"><span class="m-chip-dot" style="background:${w.color};"></span><span class="m-chip-tag">${esc(w.tag)}</span><span class="m-chip-val prev-val">${esc(w.orb_val)}</span></div>`;
              }
              return `<div class="m-orb" data-prev-id="${esc(w.id)}" style="width:34px;height:34px;">
                <svg class="ring" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2.2"/><circle class="ring-fg" cx="15" cy="15" r="13" fill="none" stroke="${w.color}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="81.68" stroke-dashoffset="${(81.68 * (1 - w.pct / 100)).toFixed(1)}"/></svg>
                <div class="m-orb-text"><span class="m-orb-val prev-val" style="font-size:8.5px;">${esc(w.orb_val)}</span><span class="m-orb-tag" style="font-size:6px;">${esc(w.tag)}</span></div>
              </div>`;
            })
            .join("");

    const managerHtml = cats
      .map((cat) => {
        const chips = telemetry!.catalog
          .filter((w) => w.category === cat)
          .map((w) => {
            const on = activeSet.has(w.id);
            const inB = activeSetB.has(w.id) && !activeSetA.has(w.id);
            return `<button type="button" class="w-toggle${on ? " on" : ""}" data-wtog="${esc(w.id)}" title="${esc(w.label)}: ${esc(w.mgr_val)}">
              <span class="wt-left">
                <span class="wt-check">${on ? '<svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M2 6l3 3 5-6"/></svg>' : ""}</span>
                <span class="dot" style="background:${w.color};"></span>
                <span class="wt-label">${esc(w.label)}${inB ? '<span class="rail-tag-b">B</span>' : ""}</span>
              </span>
              <span class="wt-val" data-wt-val="${esc(w.id)}">${esc(w.mgr_val)}</span>
            </button>`;
          })
          .join("");
        return `<div class="cat-group"><div class="cat-label">${esc(cat)}</div><div class="widget-chip-grid">${chips}</div></div>`;
      })
      .join("");

    const catalogMap = new Map(telemetry.catalog.map((w) => [w.id, w]));
    const reorderHtml = prof.widgets
      .map((wid, idx) => {
        const tag = catalogMap.get(wid)?.tag || wid;
        return `<span class="reorder-pill">
          <button type="button" class="reorder-btn" data-reord="${esc(wid)}" data-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Move ${esc(tag)} left" title="Move left/up">&#9664;</button>
          <span>${esc(tag)}</span>
          <button type="button" class="reorder-btn" data-reord="${esc(wid)}" data-dir="1" ${idx === prof.widgets.length - 1 ? "disabled" : ""} aria-label="Move ${esc(tag)} right" title="Move right/down">&#9654;</button>
          <button type="button" class="rail-split-btn" data-split="${esc(wid)}" ${prof.widgets.length <= 1 ? "disabled" : ""} aria-label="Move ${esc(tag)} to Rail B" title="Move widget to Rail B">A&#8644;B</button>
        </span>`;
      })
      .join("");

    const reorderBHtml = widgetsB.length
      ? `<div class="cat-label" id="lblRailBCat">Rail B (${widgetsB.length} · ${EDGE_NAMES[prof.dock_b]})</div>
         <div class="reorder-strip">${widgetsB
           .map((wid, idx) => {
             const tag = catalogMap.get(wid)?.tag || wid;
             return `<span class="reorder-pill" style="border-color:rgba(167,139,250,0.35);">
               <button type="button" class="reorder-btn" data-reord="${esc(wid)}" data-dir="-1" ${idx === 0 ? "disabled" : ""} aria-label="Move ${esc(tag)} left on Rail B" title="Move left/up">&#9664;</button>
               <span>${esc(tag)}</span>
               <button type="button" class="reorder-btn" data-reord="${esc(wid)}" data-dir="1" ${idx === widgetsB.length - 1 ? "disabled" : ""} aria-label="Move ${esc(tag)} right on Rail B" title="Move right/down">&#9654;</button>
               <button type="button" class="rail-split-btn" data-split="${esc(wid)}" aria-label="Move ${esc(tag)} to Rail A" title="Move widget back to Rail A">A&#8644;B</button>
             </span>`;
           })
           .join("")}</div>`
      : "";

    const railBEdgeHtml = widgetsB.length
      ? `<div class="ctrl-row" style="margin-top:8px;margin-bottom:0;">
          <div class="ctrl-label"><span>Rail B Dock Edge</span><strong id="lblEdgeBVal">${EDGE_NAMES[prof.dock_b]}</strong></div>
          <div class="edge-grid">
            <button type="button" class="edge-btn${prof.dock_b === "left" ? " active" : ""}" data-edge-b="left">Left</button>
            <button type="button" class="edge-btn${prof.dock_b === "right" ? " active" : ""}" data-edge-b="right">Right</button>
            <button type="button" class="edge-btn${prof.dock_b === "top" ? " active" : ""}" data-edge-b="top">Top Bar</button>
            <button type="button" class="edge-btn${prof.dock_b === "bottom" ? " active" : ""}" data-edge-b="bottom">Bottom</button>
          </div>
        </div>`
      : "";

    const monOptions = (monitors.length ? monitors : [{ index: 0, name: "Primary Display", width: 0, height: 0, scale_factor: 1 }])
      .map((m) => `<option value="${m.index}"${prof.monitor_index === m.index ? " selected" : ""}>${esc(m.name)}${m.width ? ` (${m.width}x${m.height})` : ""}</option>`)
      .join("");

    contentHtml = `
      <div class="profile-bar">
        <button type="button" class="prof-tab${editingProfile === "desktop" ? " active-desktop" : ""}" id="tabDesktop">
          <span class="prof-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg></span>
          <div>
            <div class="prof-name">Desktop Profile <span class="prof-pill-tag" id="tagActiveDesktop" style="display:${runtime.effective_profile === "desktop" ? "" : "none"};">Active</span></div>
            <div class="prof-summary" id="sumDesktop">${esc(profileSummary(config.desktop))}</div>
          </div>
        </button>
        <button type="button" class="prof-tab${editingProfile === "fullscreen" ? " active-fullscreen" : ""}" id="tabFullscreen">
          <span class="prof-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg></span>
          <div>
            <div class="prof-name">Fullscreen Profile <span class="prof-pill-tag" id="tagActiveFs" style="display:${runtime.effective_profile === "fullscreen" ? "" : "none"};background:rgba(167,139,250,0.25);color:#ede9fe;">Active</span></div>
            <div class="prof-summary" id="sumFullscreen">${esc(profileSummary(config.fullscreen))}</div>
          </div>
        </button>
        <div class="prof-bar-actions">
          <div class="auto-row"><span>Auto-Switch</span><button type="button" class="switch${config.auto_switch_fullscreen ? " on" : ""}" id="swAutoFs" role="switch" aria-label="Auto-Switch Fullscreen Profile" aria-checked="${config.auto_switch_fullscreen}"></button></div>
          <button type="button" class="action-mode-btn${prof.action === "hide" ? " hide-mode" : ""}" id="btnProfAction">${prof.action === "hide" ? "Mode: Hide All" : "Mode: Switch Preset"}</button>
        </div>
      </div>

      <div class="panel-card">
        <h2 class="panel-heading"><span>Appearance &amp; Dock Edge</span><span class="badge-edit${editingProfile === "desktop" ? " desktop" : ""}">${editingProfile === "desktop" ? "Desktop" : "Fullscreen"}</span></h2>
        <div class="mini-cluster-box" id="miniPreviewBox">${miniItems}</div>
        <div class="seg-pills">
          <button type="button" class="seg-pill${prof.style === "orb" ? " active" : ""}" data-style="orb">Micro Orb</button>
          <button type="button" class="seg-pill${prof.style === "chip" ? " active" : ""}" data-style="chip">Game Chip</button>
          <button type="button" class="seg-pill${prof.style === "liquid" ? " active" : ""}" data-style="liquid">Liquid Mini</button>
        </div>
        <div class="ctrl-row">
          <div class="ctrl-label"><span>Widget Size (24–62 px)</span><strong id="lblSizeVal">${prof.size_px} px</strong></div>
          <input type="range" id="sizeRange" aria-label="Widget Size" min="24" max="62" value="${prof.size_px}" />
        </div>
        <div class="ctrl-row">
          <div class="ctrl-label"><span>Idle Opacity</span><strong id="lblOpacityVal">${Math.round(prof.opacity * 100)}%</strong></div>
          <input type="range" id="opacityRange" aria-label="Idle Opacity" min="35" max="100" value="${Math.round(prof.opacity * 100)}" />
        </div>
        <div class="ctrl-row">
          <div class="ctrl-label"><span>Position Along Edge</span><strong id="lblOffsetVal">${Math.round(prof.edge_offset_ratio * 100)}%</strong></div>
          <input type="range" id="offsetRange" aria-label="Position Along Edge" min="0" max="100" value="${Math.round(prof.edge_offset_ratio * 100)}" />
        </div>
        <div class="ctrl-row">
          <label class="ctrl-label" for="monSelect"><span>Target Monitor</span></label>
          <select id="monSelect" class="dark-select">${monOptions}</select>
        </div>
        <div class="ctrl-row" style="margin-bottom:0;">
          <div class="ctrl-label"><span>Dock Edge &amp; Layout (Rail A)</span><strong id="lblEdgeAVal">${EDGE_NAMES[prof.dock]}</strong></div>
          <div class="edge-grid">
            <button type="button" class="edge-btn${prof.dock === "left" ? " active" : ""}" data-edge="left">Left</button>
            <button type="button" class="edge-btn${prof.dock === "right" ? " active" : ""}" data-edge="right">Right</button>
            <button type="button" class="edge-btn${prof.dock === "top" ? " active" : ""}" data-edge="top">Top Bar</button>
            <button type="button" class="edge-btn${prof.dock === "bottom" ? " active" : ""}" data-edge="bottom">Bottom</button>
          </div>
        </div>
        ${railBEdgeHtml}
        <div class="prof-switches">
          <div class="t-row"><span>Peek Half-Hide</span><button type="button" class="switch${prof.peek ? " on" : ""}" id="swPeek" role="switch" aria-label="Peek Half-Hide" aria-checked="${prof.peek}"></button></div>
          <div class="t-row"><span>Auto-Ghost</span><button type="button" class="switch${prof.auto_ghost ? " on" : ""}" id="swGhost" role="switch" aria-label="Auto-Ghost" aria-checked="${prof.auto_ghost}"></button></div>
          <div class="t-row"><span>Lock Edge Drag</span><button type="button" class="switch${prof.lock_position ? " on" : ""}" id="swLock" role="switch" aria-label="Lock Edge Drag" aria-checked="${prof.lock_position}"></button></div>
          <div class="t-row"><span id="lblEcoText">Eco Poll (${prof.eco_poll ? "1.5s" : "1.0s"})</span><button type="button" class="switch${prof.eco_poll ? " on" : ""}" id="swEco" role="switch" aria-label="Eco Poll" aria-checked="${prof.eco_poll}"></button></div>
          <div class="t-row"><span>Preview Profile</span><button type="button" class="switch${config.active_profile_override === editingProfile ? " on" : ""}" id="swPreview" role="switch" aria-label="Preview Profile" aria-checked="${config.active_profile_override === editingProfile}"></button></div>
        </div>
      </div>

      <div class="panel-card">
        <h2 class="panel-heading"><span>Widgets in This Profile</span><span class="badge-edit${editingProfile === "desktop" ? " desktop" : ""}">${prof.widgets.length + widgetsB.length} Active</span></h2>
        <div class="cat-label" id="lblRailACat">Rail A (${prof.widgets.length} · ${EDGE_NAMES[prof.dock]}) — Click A&#8644;B to split</div>
        <div class="reorder-strip">${reorderHtml}</div>
        ${reorderBHtml}
        ${managerHtml}
      </div>

      <div class="panel-card full">
        <div class="bottom-grid">
          <div>
            <h2 class="panel-heading" style="margin-bottom:6px;">Fullscreen Detection &amp; Global Hotkey</h2>
            <div class="detect-note">
              Status: <strong id="profFsStatus" style="color:#e2e8f0;">Normal Desktop</strong> ·
              Hotkey <strong style="color:#67e8f9;">Ctrl+Alt+G</strong> toggles Ghost Mode even over Admin windows. Hold <strong style="color:#67e8f9;">Alt</strong> while hovering to interact.
            </div>
          </div>
          <div class="tier-stack">
            <div class="tier-pill connected">
              <span class="dot" style="background:var(--emerald);"></span>
              <div>Tier 1 Zero-Admin: Connected<span class="tier-sub">sysinfo + NVML + DXGI/PDH + Wi-Fi + Audio + Battery + ICMP Ping</span></div>
            </div>
            <div class="tier-pill optional">
              <span class="dot" id="profT2Dot" style="background:${telemetry.tier2_connected ? "var(--emerald)" : "var(--sky)"};"></span>
              <div><span id="profT2Head">Tier 2 Sensor Service</span><span class="tier-sub">PawnIO IntelMSR Temp/RAPL, NVMe SMART &amp; ETW FPS via Named Pipe</span></div>
            </div>
          </div>
        </div>
      </div>
    `;
  } else if (activeNav === "overview") {
    singleCol = true;
    const gpuHtml = telemetry.gpus
      .map(
        (g) => `<div class="panel-card"><div class="card-title">${g.short_name.toLowerCase() === "igpu" ? "iGPU" : `${esc(g.short_name)} (${g.is_discrete ? "dGPU" : "iGPU"})`}</div><div style="font-size:12px;margin:4px 0 8px;color:var(--text-secondary);">${esc(g.name)}</div><div class="card-metric" data-ov-gpu-val="${esc(g.id)}" style="font-size:18px;">—</div><div data-ov-gpu-sub="${esc(g.id)}" style="font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);margin-top:4px;">—</div></div>`
      )
      .join("");
    contentHtml = `
      <div class="ov-grid">
        <div class="panel-card"><div class="card-title">CPU Compute</div><div class="card-metric" id="ovCpuVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovCpuSub">—</div></div>
        <div class="panel-card"><div class="card-title">RAM &amp; Swap</div><div class="card-metric" id="ovRamVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovRamSub">—</div></div>
        ${gpuHtml}
        <div class="panel-card"><div class="card-title">Foreground App</div><div class="card-metric" id="ovFgVal" style="font-size:18px;margin:8px 0;">—</div><div class="tier-sub" id="ovFgSub">—</div></div>
        <div class="panel-card"><div class="card-title">Wi-Fi Signal</div><div class="card-metric" id="ovWifiVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovWifiSub">—</div></div>
        <div class="panel-card"><div class="card-title">Ping &amp; Jitter</div><div class="card-metric" id="ovPingVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovPingSub">—</div></div>
        <div class="panel-card"><div class="card-title">Battery &amp; Power</div><div class="card-metric" id="ovBatVal" style="font-size:20px;margin:8px 0;">—</div><div class="tier-sub" id="ovBatSub">—</div></div>
        <div class="panel-card"><div class="card-title">FPS / 1% Low</div><div class="card-metric" id="ovFpsVal" style="font-size:22px;margin:8px 0;">—</div><div class="tier-sub" id="ovFpsSub">—</div></div>
        <div class="panel-card"><div class="card-title">Audio (Speaker / Mic)</div><div class="card-metric" id="ovAudVal" style="font-size:20px;margin:8px 0;">—</div><div class="tier-sub" id="ovAudSub">—</div></div>
        <div class="panel-card"><div class="card-title">Clock &amp; Uptime</div><div class="card-metric" id="ovClkVal" style="font-size:20px;margin:8px 0;">—</div><div class="tier-sub" id="ovClkSub">—</div></div>
      </div>
      <div class="panel-card full">
        <h2 class="panel-heading">Top Memory Processes</h2>
        <div class="driver-list">${[0, 1, 2, 3, 4].map((i) => `<div class="driver-row"><span class="drv-name" id="ovProcName${i}">—</span><span class="drv-spd" id="ovProcMem${i}">—</span><span></span><span></span></div>`).join("")}</div>
      </div>
    `;
  } else if (activeNav === "alerts") {
    singleCol = true;
    const ruleLabels: Record<AppRuleBehavior, string> = {
      hide_all: "Hide All",
      force_fullscreen: "Force Fullscreen",
      force_desktop: "Force Desktop",
    };
    const appOpts = runningApps.map((exe) => `<option value="${esc(exe)}">${esc(exe)}</option>`).join("");
    const chipsHtml = (config.app_rules || [])
      .map(
        (r, i) => `<span class="rule-chip">
          <span>${esc(r.exe)}</span>
          <span class="rule-badge ${r.behavior}">${ruleLabels[r.behavior]}</span>
          <button type="button" class="rule-del-btn" data-del-rule="${i}" aria-label="Remove rule for ${esc(r.exe)}" title="Remove rule">&#215;</button>
        </span>`
      )
      .join("");
    contentHtml = `
      <div class="panel-card">
        <h2 class="panel-heading">Smart Alert Thresholds</h2>
        <div class="form-grid">
          <label class="field">GPU Temp Alert (°C)<input type="number" id="alGpu" min="40" max="110" value="${config.alerts.gpu_temp_c}"/></label>
          <label class="field">CPU Temp Alert (°C)<input type="number" id="alCpu" min="40" max="110" value="${config.alerts.cpu_temp_c}"/></label>
          <label class="field">Battery Low (%)<input type="number" id="alBat" min="5" max="60" value="${config.alerts.battery_low_pct}"/></label>
          <label class="field">Disk Used Alert (%)<input type="number" id="alDisk" min="50" max="99" value="${config.alerts.disk_used_pct}"/></label>
          <label class="field">Ping High Alert (ms)<input type="number" id="alPing" min="20" max="1000" value="${config.alerts.ping_ms}"/></label>
        </div>
        <div style="margin-top:12px;display:flex;align-items:center;gap:12px;">
          <button type="button" class="primary-btn" id="btnSaveAlerts">Save Alert Thresholds</button>
          <span class="status-msg" id="alertStatusMsg" style="margin-top:0;display:none;"></span>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row">
          <h2 class="panel-heading" style="margin:0;">Smart Per-App Profile Rules Builder</h2>
          <button type="button" class="mini-link-btn" id="btnRefreshApps">Refresh Running Apps</button>
        </div>
        <div class="tier-sub" style="margin-top:4px;">Match foreground executable names to force Desktop, force Fullscreen (even windowed), or hide all rails when fullscreen.</div>
        <div class="rule-builder-row">
          <label class="field">Running App
            <select id="ruleAppSelect" class="dark-select">
              <option value="">-- pick running exe --</option>
              ${appOpts}
            </select>
          </label>
          <label class="field">Or Custom EXE
            <input type="text" id="ruleCustomExe" class="rule-text-input" placeholder="e.g. eldenring.exe"/>
          </label>
          <label class="field">Behavior
            <select id="ruleBehavior" class="dark-select">
              <option value="hide_all">Hide All (Fullscreen)</option>
              <option value="force_fullscreen">Force Fullscreen Profile</option>
              <option value="force_desktop">Force Desktop Profile</option>
            </select>
          </label>
          <button type="button" class="primary-btn" id="btnAddRule" style="height:31px;padding:0 14px;">Add Rule</button>
        </div>
        <div class="rule-chip-list">${chipsHtml || '<span style="font-size:10px;color:var(--text-muted);">No per-app rules configured yet.</span>'}</div>
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>
    `;
  } else if (activeNav === "sensors") {
    singleCol = true;
    contentHtml = `
      <div class="panel-card">
        <h2 class="panel-heading">Split-Privilege Windows Sensor Engine</h2>
        <div class="tier-stack">
          <div class="tier-pill connected">
            <span class="dot" style="background:var(--emerald);"></span>
            <div>Tier 1 Zero-Admin Engine — Active<span class="tier-sub" id="senTier1Sub">—</span></div>
          </div>
          <div class="tier-pill optional">
            <span class="dot" id="senPawnDot" style="background:var(--amber);"></span>
            <div><span id="senPawnHead">PawnIO Driver</span><span class="tier-sub">Signed Ring-0 driver (namazso/PawnIO) with embedded official IntelMSR.bin for direct CPU package temperature &amp; RAPL wattage.</span></div>
          </div>
          <div class="tier-pill optional">
            <span class="dot" id="senT2Dot" style="background:var(--sky);"></span>
            <div><span id="senT2Head">Tier 2 Elevated Sensor Service</span><span class="tier-sub">Adds zero-injection ETW FPS/1% Low, HWiNFO Shared Memory / PawnIO / LibreHardwareMonitor CPU Package Temp &amp; Power, and elevated NVMe SMART polling via \\\\.\\pipe\\edgegauge_telemetry.</span></div>
          </div>
        </div>
        <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <button type="button" class="primary-btn" id="btnStartTier2">Start Now (Session UAC)</button>
          <button type="button" class="secondary-btn" id="btnInstallTask">Install Login Task (One-Time UAC)</button>
          <button type="button" class="secondary-btn" id="btnStopTier2">Stop Helper</button>
          <button type="button" class="danger-btn" id="btnRemoveTask">Remove Task</button>
        </div>
        <div class="tier-sub" style="margin-top:8px;">Tier 2 runs silently in the background with no console window — once connected, no further step is required.</div>
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>
    `;
  } else if (activeNav === "about") {
    singleCol = true;
    const info: AppAboutInfo = aboutInfo || {
      product_name: "EdgeGauge",
      version: "0.5.0",
      author: "Yutthaphon Inchaiya",
      copyright: "Copyright (c) 2026 Yutthaphon Inchaiya",
      license: "MIT License",
      license_text: "MIT License — see LICENSE in repository.",
      third_party_notices: "See THIRD_PARTY_NOTICES.md in repository.",
      repository_url: "https://github.com/yutthaphon/EdgeGauge",
      website_url: "https://yutthaphon.github.io/EdgeGauge/",
      releases_url: "https://github.com/yutthaphon/EdgeGauge/releases",
      author_url: "https://github.com/yutthaphon",
      tauri_version: "2",
      arch: "x86_64",
    };
    const autoOn = config.auto_check_updates !== false;
    const isSkipped = Boolean(
      updateStatus?.update_available &&
      updateStatus?.latest_version &&
      config.skipped_update_version === updateStatus.latest_version
    );
    const checkedLabel = updateStatus?.checked_at_unix
      ? new Date(updateStatus.checked_at_unix * 1000).toLocaleString()
      : null;
    const sizeLabel = updateStatus?.asset_size_bytes
      ? ` (${(updateStatus.asset_size_bytes / (1024 * 1024)).toFixed(2)} MB)`
      : "";

    let statusBadgeHtml = `<span class="about-pill">v${esc(info.version)} — Click Check Now to query GitHub</span>`;
    if (isCheckingUpdate) {
      statusBadgeHtml = `<span class="about-pill cyan">Checking GitHub Releases…</span>`;
    } else if (updateStatus?.error) {
      statusBadgeHtml = `<span class="about-pill amber">${esc(updateStatus.error)}</span>`;
    } else if (updateStatus?.update_available && updateStatus.latest_version) {
      statusBadgeHtml = `<span class="about-pill emerald">Update Available · v${esc(updateStatus.latest_version)}${isSkipped ? " (Skipped)" : ""}</span>`;
    } else if (updateStatus) {
      statusBadgeHtml = `<span class="about-pill emerald">Up to date · v${esc(info.version)}</span>`;
    }

    const updateDetailsHtml = updateStatus?.update_available
      ? `
        <div class="about-update-details">
          <div class="inline-hdr-row" style="flex-wrap:wrap;">
            <div>
              <div style="font-size:12.5px;font-weight:700;">${esc(updateStatus.release_name || `EdgeGauge v${updateStatus.latest_version}`)}</div>
              ${updateStatus.published_at ? `<div style="font-size:10px;font-family:var(--font-mono);color:var(--text-muted);">Published: ${esc(updateStatus.published_at.slice(0, 10))}</div>` : ""}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:7px;">
              ${updateStatus.download_url ? `<button type="button" class="primary-btn" id="btnInstallUpdate" ${isInstallingUpdate ? "disabled" : ""}>${isInstallingUpdate ? "Installing Update…" : "Install &amp; Restart (SHA-256 /S)"}</button>` : ""}
              ${updateStatus.download_url ? `<button type="button" class="secondary-btn" id="btnDownloadUpdate">Download Setup${esc(sizeLabel)}</button>` : ""}
              <button type="button" class="secondary-btn" id="btnOpenRelease">Release Page &#8599;</button>
              ${updateStatus.latest_version ? `<button type="button" class="secondary-btn" id="btnSkipUpdate">${isSkipped ? `Unskip v${esc(updateStatus.latest_version)}` : `Skip v${esc(updateStatus.latest_version)}`}</button>` : ""}
            </div>
          </div>
          <div class="about-prog-box" id="aboutInstallBox" style="display:${installProgress ? "" : "none"};">
            <div class="inline-hdr-row">
              <span id="aboutProgMsg" style="font-size:11px;color:#bbf7d0;font-weight:600;">${esc(installProgress?.message || "")}</span>
              <span id="aboutProgPct" style="font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);">${installProgress ? `${Math.round(installProgress.percent)}%` : ""}</span>
            </div>
            <div class="about-prog-track"><div class="about-prog-fill" id="aboutProgFill" style="width:${installProgress ? Math.max(2, Math.min(100, installProgress.percent)) : 2}%;"></div></div>
          </div>
          ${updateStatus.release_notes ? `<pre class="about-pre" style="max-height:165px;">${esc(updateStatus.release_notes.trim())}</pre>` : ""}
        </div>`
      : "";

    const credits = [
      { name: "Tauri v2", license: "MIT / Apache-2.0", role: "Multi-window WebView2 shell, tray icon & standalone bundle" },
      { name: "windows-rs", license: "MIT / Apache-2.0", role: "Win32, DXGI, PDH, WinHTTP, ICMP, Core Audio, ETW & Named Pipes" },
      { name: "PawnIO IntelMSR.bin", license: "LGPL-2.1-or-later", role: "Replaceable signed Intel MSR temperature & RAPL wattage module" },
      { name: "nvml-wrapper & sysinfo", license: "MIT / Apache-2.0", role: "Multi-NVIDIA NVML telemetry, CPU, memory & process inspection" },
      { name: "parking_lot & serde", license: "MIT / Apache-2.0", role: "Thread-safe state locking, atomic config & IPC serialization" },
      { name: "sha2", license: "MIT / Apache-2.0", role: "SHA-256 verification for GitHub Release Setup installers" },
    ];
    const creditsHtml = credits
      .map(
        (c) => `<div class="about-credit-row">
          <div style="min-width:0;">
            <div style="font-size:11.5px;font-weight:600;color:var(--text-primary);">${esc(c.name)}</div>
            <div style="font-size:9.8px;color:var(--text-secondary);">${esc(c.role)}</div>
          </div>
          <span class="about-pill" style="flex-shrink:0;">${esc(c.license)}</span>
        </div>`
      )
      .join("");

    const docContent = aboutDocTab === "license" ? info.license_text : info.third_party_notices;

    contentHtml = `
      <div class="panel-card">
        <div class="about-hero">
          <div style="display:flex;align-items:flex-start;gap:14px;min-width:0;">
            <div class="about-emblem" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="20" stroke="rgba(255,255,255,0.14)" stroke-width="5.5"/>
                <circle cx="32" cy="32" r="20" stroke="url(#egAboutArc)" stroke-width="5.5" stroke-dasharray="94 126" stroke-linecap="round" transform="rotate(-90 32 32)"/>
                <circle cx="32" cy="32" r="6" fill="#22d7a5"/>
                <defs><linearGradient id="egAboutArc" x1="10" y1="54" x2="54" y2="10" gradientUnits="userSpaceOnUse"><stop stop-color="#22c55e"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs>
              </svg>
            </div>
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                <h2 style="margin:0;font-size:17px;font-weight:800;">${esc(info.product_name)}</h2>
                <span class="about-pill emerald">v${esc(info.version)}</span>
                <span class="about-pill cyan">${esc(info.license)}</span>
                <span class="about-pill">${esc(info.arch.toUpperCase())}</span>
              </div>
              <div style="font-size:11px;color:var(--text-secondary);margin-top:5px;line-height:1.45;">
                Zero-Admin floating multi-widget system monitor &amp; auto-switching fullscreen game HUD for Windows 10/11 — Dual-Rail Micro Orbs, signed PawnIO IntelMSR/RAPL, and zero-injection ETW DxgKrnl FPS.
              </div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:7px;flex-shrink:0;">
            <button type="button" class="primary-btn" id="btnAboutGithub">GitHub Repo &#8599;</button>
            <button type="button" class="secondary-btn" id="btnAboutWebsite">Website &#8599;</button>
            <button type="button" class="secondary-btn" id="btnAboutReleases">Releases &#8599;</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row" style="flex-wrap:wrap;margin-bottom:10px;">
          <h2 class="panel-heading" style="margin:0;">Software Updates (GitHub Releases)</h2>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:10.5px;color:var(--text-secondary);cursor:pointer;">
              <span>Auto-check on startup</span>
              <button type="button" class="switch${autoOn ? " on" : ""}" id="swAutoUpdate" role="switch" aria-label="Auto-check updates on startup" aria-checked="${autoOn}"></button>
            </label>
            <button type="button" class="primary-btn" id="btnCheckUpdate" ${isCheckingUpdate ? "disabled" : ""}>
              <svg class="${isCheckingUpdate ? "spin" : ""}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
              <span>${isCheckingUpdate ? "Checking…" : "Check Now"}</span>
            </button>
          </div>
        </div>

        <div class="about-kv-list">
          <div class="about-kv-row">
            <span class="about-kv-k">Version Status</span>
            <span class="about-kv-v">${statusBadgeHtml}</span>
          </div>
          ${updateStatus ? `
          <div class="about-kv-row">
            <span class="about-kv-k">Installed → Latest</span>
            <span class="about-kv-v" style="font-family:var(--font-mono);font-size:11px;">
              v${esc(updateStatus.current_version)} → ${updateStatus.latest_version ? `<strong style="color:${updateStatus.update_available ? "#86efac" : "var(--text-primary)"};">v${esc(updateStatus.latest_version)}</strong>` : "—"}
              ${checkedLabel ? `<span style="color:var(--text-muted);font-size:9.5px;margin-left:6px;">(${esc(checkedLabel)})</span>` : ""}
            </span>
          </div>` : ""}
        </div>
        ${updateDetailsHtml}
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>

      <div class="about-grid-2">
        <div class="panel-card">
          <h2 class="panel-heading">Application &amp; Author</h2>
          <div class="about-kv-list">
            <div class="about-kv-row">
              <span class="about-kv-k">Version</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);">
                v${esc(info.version)}
                <button type="button" class="mini-link-btn" id="btnCopyVersion">${aboutCopiedKey === "version" ? "Copied ✓" : "Copy"}</button>
              </span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Author</span>
              <span class="about-kv-v">
                ${esc(info.author)}
                <button type="button" class="mini-link-btn" id="btnAboutAuthor">@yutthaphon &#8599;</button>
              </span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">License</span>
              <span class="about-kv-v"><span class="about-pill emerald">${esc(info.license)}</span></span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Copyright</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);font-size:10px;">${esc(info.copyright)}</span>
            </div>
            <div class="about-kv-row">
              <span class="about-kv-k">Runtime Stack</span>
              <span class="about-kv-v" style="font-family:var(--font-mono);font-size:10px;">Rust · Tauri v${esc(info.tauri_version)} · WebView2 · WinHTTP</span>
            </div>
          </div>
          <div style="font-size:10px;color:var(--text-secondary);margin-top:10px;line-height:1.45;">
            Released as open-source software under the MIT License. Optional PawnIO IntelMSR module remains replaceable under LGPL-2.1-or-later.
          </div>
        </div>

        <div class="panel-card">
          <h2 class="panel-heading">Open-Source Credits</h2>
          <div class="about-kv-list">${creditsHtml}</div>
        </div>
      </div>

      <div class="panel-card">
        <div class="inline-hdr-row" style="flex-wrap:wrap;margin-bottom:9px;">
          <div class="seg-pills" style="margin:0;">
            <button type="button" class="seg-pill${aboutDocTab === "license" ? " active" : ""}" id="btnTabLicense" style="padding:4px 10px;">MIT License</button>
            <button type="button" class="seg-pill${aboutDocTab === "notices" ? " active" : ""}" id="btnTabNotices" style="padding:4px 10px;">Third-Party Notices</button>
          </div>
          <button type="button" class="mini-link-btn" id="btnCopyLicense">${aboutCopiedKey === "license" ? "Copied ✓" : "Copy Text"}</button>
        </div>
        <pre class="about-pre">${esc(docContent.trim())}</pre>
      </div>
    `;
  } else {
    singleCol = true;
    contentHtml = `
      <div class="panel-card">
        <h2 class="panel-heading">Startup, Position &amp; Application Control</h2>
        <div class="t-row" style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
          <div>
            <div style="font-size:12px;font-weight:600;">Launch EdgeGauge on Windows Startup</div>
            <div style="font-size:10px;color:var(--text-secondary);">Uses HKCU\\...\\Run (works without Admin rights)</div>
          </div>
          <button type="button" class="switch${config.autostart ? " on" : ""}" id="swAutostart" role="switch" aria-label="Launch EdgeGauge on Windows Startup" aria-checked="${config.autostart}"></button>
        </div>
        <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" class="secondary-btn" id="btnResetPos">Reset Rail Position</button>
          <button type="button" class="secondary-btn" id="btnToggleGhostMain">Toggle Ghost Mode (Ctrl+Alt+G)</button>
          <button type="button" class="danger-btn" id="btnQuitAll">Quit EdgeGauge Completely</button>
        </div>
        <div style="margin-top:14px;font-family:var(--font-mono);font-size:10px;color:var(--text-secondary);overflow-wrap:anywhere;">
          Config path: ${esc(runtime.config_path)}
        </div>
        <div class="status-msg" id="settingsStatusMsg" style="display:none;"></div>
      </div>
    `;
  }

  winContent.className = `win-content${singleCol ? " single-col" : ""}`;
  winContent.innerHTML = contentHtml;

  if (activeNav === "profiles") {
    const bindSlider = (id: string, apply: (p: ProfileConfig, value: number) => void) => {
      const el = document.getElementById(id) as HTMLInputElement | null;
      if (!el) return;
      el.addEventListener("pointerdown", () => {
        activeSliderId = id;
      });
      el.addEventListener("input", () => {
        const p = activeEditProf();
        if (!p) return;
        apply(p, Number(el.value));
        patchSettingsValues();
        saveConfigDebounced(45);
      });
      const finish = () => {
        const p = activeEditProf();
        if (p) apply(p, Number(el.value));
        if (activeSliderId === id) activeSliderId = null;
        patchSettingsValues();
        saveConfigImmediate();
      };
      el.addEventListener("change", finish);
      el.addEventListener("pointerup", () => {
        if (activeSliderId === id) finish();
      });
      el.addEventListener("pointercancel", () => {
        if (activeSliderId === id) finish();
      });
      el.addEventListener("blur", () => {
        if (activeSliderId === id) finish();
      });
    };

    document.getElementById("tabDesktop")?.addEventListener("click", () => { editingProfile = "desktop"; renderSettings(); });
    document.getElementById("tabFullscreen")?.addEventListener("click", () => { editingProfile = "fullscreen"; renderSettings(); });
    document.getElementById("swAutoFs")?.addEventListener("click", () => {
      if (!config) return;
      config.auto_switch_fullscreen = !config.auto_switch_fullscreen;
      if (config.auto_switch_fullscreen) config.active_profile_override = "auto";
      patchSettingsValues();
      saveConfigImmediate();
    });
    document.getElementById("btnProfAction")?.addEventListener("click", () => {
      const p = activeEditProf();
      if (!p) return;
      p.action = p.action === "show" ? "hide" : "show";
      renderSettings();
      saveConfigImmediate();
    });
    winContent.querySelectorAll("button[data-style]").forEach((b) => {
      b.addEventListener("click", () => {
        const p = activeEditProf();
        if (!p) return;
        p.style = (b as HTMLElement).dataset.style as OrbStyle;
        renderSettings();
        saveConfigImmediate();
      });
    });
    winContent.querySelectorAll("button[data-edge]").forEach((b) => {
      b.addEventListener("click", () => {
        const p = activeEditProf();
        if (!p) return;
        p.dock = (b as HTMLElement).dataset.edge as DockEdge;
        patchSettingsValues();
        saveConfigImmediate();
      });
    });
    winContent.querySelectorAll("button[data-edge-b]").forEach((b) => {
      b.addEventListener("click", () => {
        const p = activeEditProf();
        if (!p) return;
        p.dock_b = (b as HTMLElement).dataset.edgeB as DockEdge;
        patchSettingsValues();
        saveConfigImmediate();
      });
    });
    bindSlider("sizeRange", (p, v) => { p.size_px = Math.round(v); });
    bindSlider("opacityRange", (p, v) => { p.opacity = v / 100; });
    bindSlider("offsetRange", (p, v) => { p.edge_offset_ratio = v / 100; });
    document.getElementById("monSelect")?.addEventListener("change", (e) => {
      const p = activeEditProf();
      if (!p) return;
      p.monitor_index = Number((e.target as HTMLSelectElement).value) || 0;
      patchSettingsValues();
      saveConfigImmediate();
    });
    document.getElementById("swPeek")?.addEventListener("click", () => {
      const p = activeEditProf();
      if (!p) return;
      p.peek = !p.peek;
      patchSettingsValues();
      saveConfigImmediate();
    });
    document.getElementById("swGhost")?.addEventListener("click", () => {
      const p = activeEditProf();
      if (!p) return;
      p.auto_ghost = !p.auto_ghost;
      patchSettingsValues();
      saveConfigImmediate();
    });
    document.getElementById("swLock")?.addEventListener("click", () => {
      const p = activeEditProf();
      if (!p) return;
      p.lock_position = !p.lock_position;
      patchSettingsValues();
      saveConfigImmediate();
    });
    document.getElementById("swEco")?.addEventListener("click", () => {
      const p = activeEditProf();
      if (!p) return;
      p.eco_poll = !p.eco_poll;
      patchSettingsValues();
      saveConfigImmediate();
    });
    document.getElementById("swPreview")?.addEventListener("click", () => {
      if (!config) return;
      config.active_profile_override = config.active_profile_override === editingProfile ? "auto" : editingProfile;
      patchSettingsValues();
      saveConfigImmediate();
    });
    winContent.querySelectorAll("button[data-reord]").forEach((b) => {
      b.addEventListener("click", () => {
        const el = b as HTMLElement;
        invoke("reorder_widget_in_profile", { profile: editingProfile, widgetId: el.dataset.reord!, direction: Number(el.dataset.dir) }).catch(() => {});
      });
    });
    winContent.querySelectorAll("button[data-split]").forEach((b) => {
      b.addEventListener("click", () => {
        invoke("move_widget_rail", { profile: editingProfile, widgetId: (b as HTMLElement).dataset.split! }).catch(() => {});
      });
    });
    winContent.querySelectorAll("button[data-wtog]").forEach((b) => {
      b.addEventListener("click", () => {
        const p = activeEditProf();
        if (!p) return;
        const id = (b as HTMLElement).dataset.wtog!;
        if (!p.widgets_b) p.widgets_b = [];
        const idxB = p.widgets_b.indexOf(id);
        const idxA = p.widgets.indexOf(id);
        if (idxB >= 0) p.widgets_b.splice(idxB, 1);
        else if (idxA >= 0) {
          if (p.widgets.length > 1) p.widgets.splice(idxA, 1);
          else if (p.widgets_b.length > 0) {
            p.widgets.splice(idxA, 1);
            p.widgets.push(p.widgets_b.shift()!);
          } else return;
        } else p.widgets.push(id);
        renderSettings();
        saveConfigImmediate();
      });
    });
  } else if (activeNav === "alerts") {
    document.getElementById("btnSaveAlerts")?.addEventListener("click", () => {
      if (!config) return;
      config.alerts.gpu_temp_c = Number((document.getElementById("alGpu") as HTMLInputElement).value) || 85;
      config.alerts.cpu_temp_c = Number((document.getElementById("alCpu") as HTMLInputElement).value) || 88;
      config.alerts.battery_low_pct = Number((document.getElementById("alBat") as HTMLInputElement).value) || 20;
      config.alerts.disk_used_pct = Number((document.getElementById("alDisk") as HTMLInputElement).value) || 90;
      config.alerts.ping_ms = Number((document.getElementById("alPing") as HTMLInputElement).value) || 100;
      syncLegacyHideApps(config);
      statusMessage = "Saved alert thresholds.";
      patchSettingsValues();
      saveConfigImmediate();
    });
    document.getElementById("btnRefreshApps")?.addEventListener("click", async () => {
      try {
        runningApps = await invoke<string[]>("list_running_apps");
        statusMessage = `Loaded ${runningApps.length} running executables.`;
      } catch (err) {
        statusMessage = `Refresh error: ${String(err)}`;
      }
      renderSettings();
    });
    document.getElementById("btnAddRule")?.addEventListener("click", () => {
      if (!config) return;
      const custom = (document.getElementById("ruleCustomExe") as HTMLInputElement).value.trim().toLowerCase();
      const picked = (document.getElementById("ruleAppSelect") as HTMLSelectElement).value.trim().toLowerCase();
      const behavior = (document.getElementById("ruleBehavior") as HTMLSelectElement).value as AppRuleBehavior;
      const exe = custom || picked;
      if (!exe) {
        statusMessage = "Select a running exe or type a custom executable name.";
        patchSettingsValues();
        return;
      }
      if (!config.app_rules) config.app_rules = [];
      const existing = config.app_rules.find((r) => r.exe === exe);
      if (existing) existing.behavior = behavior;
      else config.app_rules.push({ exe, behavior });
      syncLegacyHideApps(config);
      statusMessage = `Saved rule for ${exe}.`;
      renderSettings();
      saveConfigImmediate();
    });
    winContent.querySelectorAll("button[data-del-rule]").forEach((b) => {
      b.addEventListener("click", () => {
        if (!config) return;
        const idx = Number((b as HTMLElement).dataset.delRule);
        if (!Number.isNaN(idx) && config.app_rules) {
          const [removed] = config.app_rules.splice(idx, 1);
          syncLegacyHideApps(config);
          statusMessage = removed ? `Removed rule for ${removed.exe}.` : "";
          renderSettings();
          saveConfigImmediate();
        }
      });
    });
  } else if (activeNav === "sensors") {
    document.getElementById("btnStartTier2")?.addEventListener("click", async () => {
      try {
        pendingTier2Action = "start";
        await invoke("start_tier2_helper");
        statusMessage = "Waiting for UAC approval to start Tier 2 helper silently...";
      } catch (err) {
        pendingTier2Action = null;
        statusMessage = `Helper error: ${String(err)}`;
      }
      patchSettingsValues();
    });
    document.getElementById("btnInstallTask")?.addEventListener("click", async () => {
      try {
        pendingTier2Action = "install";
        await invoke("install_tier2_task");
        statusMessage = "Waiting for UAC approval to install EdgeGaugeSensorHelper login task...";
      } catch (err) {
        pendingTier2Action = null;
        statusMessage = `Install task error: ${String(err)}`;
      }
      patchSettingsValues();
    });
    document.getElementById("btnStopTier2")?.addEventListener("click", async () => {
      pendingTier2Action = null;
      try {
        await invoke("stop_tier2_helper");
        statusMessage = "Signaled Tier 2 helper to stop.";
      } catch (err) {
        statusMessage = `Stop error: ${String(err)}`;
      }
      patchSettingsValues();
    });
    document.getElementById("btnRemoveTask")?.addEventListener("click", async () => {
      pendingTier2Action = null;
      try {
        await invoke("uninstall_tier2_task");
        statusMessage = "Requested UAC to stop helper and remove logon task.";
      } catch (err) {
        statusMessage = `Remove task error: ${String(err)}`;
      }
      patchSettingsValues();
    });
  } else if (activeNav === "startup") {
    document.getElementById("swAutostart")?.addEventListener("click", async () => {
      const next = !config!.autostart;
      try {
        await invoke("set_autostart", { enabled: next });
        config!.autostart = next;
        statusMessage = next ? "Enabled Windows startup." : "Disabled Windows startup.";
      } catch (err) {
        statusMessage = `Startup error: ${String(err)}`;
      }
      patchSettingsValues();
    });
    document.getElementById("btnResetPos")?.addEventListener("click", () => {
      invoke("reset_position").catch(() => {});
      statusMessage = "Reset rail position to screen edge.";
      patchSettingsValues();
    });
    document.getElementById("btnToggleGhostMain")?.addEventListener("click", () => {
      invoke("toggle_ghost_override").catch(() => {});
    });
    document.getElementById("btnQuitAll")?.addEventListener("click", () => {
      invoke("quit_app").catch(() => {});
    });
  } else if (activeNav === "about") {
    const openUrl = (url: string) => {
      invoke("open_external_url", { url }).catch((err) => {
        statusMessage = `Link error: ${String(err)}`;
        patchSettingsValues();
      });
    };
    const copyAbout = (key: "version" | "license", text: string) => {
      navigator.clipboard
        ?.writeText(text)
        .then(() => {
          aboutCopiedKey = key;
          if (aboutCopyTimer !== null) window.clearTimeout(aboutCopyTimer);
          aboutCopyTimer = window.setTimeout(() => {
            aboutCopyTimer = null;
            aboutCopiedKey = null;
            renderSettings();
          }, 1600);
          renderSettings();
        })
        .catch(() => {});
    };

    const repoUrl = aboutInfo?.repository_url || "https://github.com/yutthaphon/EdgeGauge";
    const siteUrl = aboutInfo?.website_url || "https://yutthaphon.github.io/EdgeGauge/";
    const relUrl = aboutInfo?.releases_url || "https://github.com/yutthaphon/EdgeGauge/releases";
    const authorUrl = aboutInfo?.author_url || "https://github.com/yutthaphon";

    document.getElementById("btnAboutGithub")?.addEventListener("click", () => openUrl(repoUrl));
    document.getElementById("btnAboutWebsite")?.addEventListener("click", () => openUrl(siteUrl));
    document.getElementById("btnAboutReleases")?.addEventListener("click", () => openUrl(relUrl));
    document.getElementById("btnAboutAuthor")?.addEventListener("click", () => openUrl(authorUrl));

    document.getElementById("swAutoUpdate")?.addEventListener("click", async () => {
      const next = config!.auto_check_updates === false;
      try {
        config = await invoke<AppConfig>("set_update_preferences", { autoCheck: next });
        statusMessage = next ? "Enabled automatic update checks on startup." : "Disabled automatic update checks on startup.";
      } catch (err) {
        statusMessage = `Update preference error: ${String(err)}`;
      }
      renderSettings();
    });

    document.getElementById("btnCheckUpdate")?.addEventListener("click", async () => {
      isCheckingUpdate = true;
      statusMessage = "";
      renderSettings();
      try {
        updateStatus = await invoke<UpdateCheckResult>("check_for_updates");
      } catch (err) {
        statusMessage = `Update check error: ${String(err)}`;
      } finally {
        isCheckingUpdate = false;
      }
      renderSettings();
    });

    document.getElementById("btnInstallUpdate")?.addEventListener("click", async () => {
      if (!updateStatus?.download_url || isInstallingUpdate) return;
      isInstallingUpdate = true;
      statusMessage = "";
      installProgress = {
        stage: "starting",
        percent: 2,
        downloaded_bytes: 0,
        total_bytes: 0,
        sha256_verified: false,
        message: "Preparing secure download…",
      };
      renderSettings();
      try {
        await invoke("install_update", {
          downloadUrl: updateStatus.download_url,
          sha256Url: updateStatus.sha256_url,
          assetName: updateStatus.asset_name,
        });
      } catch (err) {
        isInstallingUpdate = false;
        installProgress = null;
        statusMessage = `Update install failed: ${String(err)}`;
        renderSettings();
      }
    });

    document.getElementById("btnDownloadUpdate")?.addEventListener("click", () => {
      if (updateStatus?.download_url) openUrl(updateStatus.download_url);
    });
    document.getElementById("btnOpenRelease")?.addEventListener("click", () => {
      openUrl(updateStatus?.release_url || relUrl);
    });
    document.getElementById("btnSkipUpdate")?.addEventListener("click", async () => {
      if (!updateStatus?.latest_version) return;
      const curSkip = config?.skipped_update_version === updateStatus.latest_version;
      try {
        config = await invoke<AppConfig>("set_update_preferences", {
          skippedVersion: curSkip ? "" : updateStatus.latest_version,
        });
        statusMessage = curSkip
          ? `Unskipped v${updateStatus.latest_version}.`
          : `Skipped update banner for v${updateStatus.latest_version}.`;
      } catch (err) {
        statusMessage = `Skip error: ${String(err)}`;
      }
      renderSettings();
    });

    document.getElementById("btnTabLicense")?.addEventListener("click", () => {
      aboutDocTab = "license";
      renderSettings();
    });
    document.getElementById("btnTabNotices")?.addEventListener("click", () => {
      aboutDocTab = "notices";
      renderSettings();
    });
    document.getElementById("btnCopyVersion")?.addEventListener("click", () => {
      const v = aboutInfo?.version || "0.5.0";
      const t = aboutInfo?.tauri_version || "2";
      const a = aboutInfo?.arch || "x86_64";
      copyAbout("version", `EdgeGauge v${v} (Tauri v${t}, Windows ${a})`);
    });
    document.getElementById("btnCopyLicense")?.addEventListener("click", () => {
      const text = aboutDocTab === "license" ? (aboutInfo?.license_text || "") : (aboutInfo?.third_party_notices || "");
      copyAbout("license", text);
    });
  }

  patchSettingsValues();
  if (prevWinScroll > 0) winContent.scrollTop = prevWinScroll;
}

function render(): void {
  if (windowRole === "rail" || windowRole === "rail_b") renderRail();
  else if (windowRole === "flyout") renderFlyout();
  else renderSettings();
}

async function boot(): Promise<void> {
  if (windowRole === "flyout") {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") invoke("hide_flyout").catch(() => {});
    });
  }

  try {
    const snap = await invoke<AppSnapshot>("get_app_snapshot");
    config = snap.config;
    telemetry = snap.telemetry;
    runtime = snap.runtime;
    if (windowRole === "settings") {
      monitors = await invoke<MonitorInfoDto[]>("list_monitors").catch(() => []);
      aboutInfo = await invoke<AppAboutInfo>("get_app_about_info").catch(() => null);
      updateStatus = await invoke<UpdateCheckResult | null>("get_update_status").catch(() => null);
    }
    render();

    if (windowRole === "settings") {
      await tauri!.event.listen<UpdateCheckResult>("edgegauge://update-status", (e) => {
        updateStatus = e.payload;
        isCheckingUpdate = false;
        renderSettings();
      });
      await tauri!.event.listen<UpdateInstallProgress>("edgegauge://update-install-progress", (e) => {
        installProgress = e.payload;
        renderSettings();
      });
      await tauri!.event.listen<{ tab: string; check_updates?: boolean }>("edgegauge://navigate", (e) => {
        if (e.payload.tab === "about") {
          activeNav = "about";
          if (e.payload.check_updates) isCheckingUpdate = true;
          statusMessage = "";
          renderSettings();
        }
      });
    }

    await tauri!.event.listen<{ telemetry: TelemetrySnapshot; runtime: RuntimeState }>("edgegauge://tick", (e) => {
      telemetry = e.payload.telemetry;
      runtime = e.payload.runtime;
      if (windowRole === "flyout" && flyoutRenderedOnce && !runtime.flyout_visible) return;
      render();
    });

    await tauri!.event.listen<{ config: AppConfig; runtime: RuntimeState }>("edgegauge://config", (e) => {
      runtime = e.payload.runtime;
      if (windowRole === "settings" && (saveTimer !== null || inFlightSaves > 0 || activeSliderId !== null)) {
        patchSettingsValues();
        return;
      }
      config = e.payload.config;
      render();
    });
  } catch (err) {
    appRoot.innerHTML = `<div style="padding:16px;font-family:monospace;font-size:12px;color:#fecaca;background:rgba(15,23,42,0.92);border-radius:10px;">EdgeGauge boot error: ${esc(String(err))}</div>`;
  }
}

boot();
