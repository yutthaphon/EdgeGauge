<p align="center">
  <a href="https://yutthaphon.github.io/EdgeGauge/">
    <img src="docs/images/hero-banner.svg" alt="EdgeGauge — Zero-Admin Floating Multi-Widget Monitor &amp; Auto Fullscreen HUD for Windows 10/11" width="100%" />
  </a>
</p>

<p align="center">
  <strong>🇬🇧 English</strong> &nbsp;·&nbsp;
  <a href="README.th.md">🇹🇭 ภาษาไทย (Thai README)</a> &nbsp;·&nbsp;
  <a href="https://yutthaphon.github.io/EdgeGauge/">🌐 Official Website (GitHub Pages)</a> &nbsp;·&nbsp;
  <a href="https://github.com/yutthaphon/EdgeGauge/releases/latest">⬇ Download v0.5.0</a>
</p>

<p align="center">
  <a href="https://github.com/yutthaphon/EdgeGauge/releases/latest"><img src="https://img.shields.io/badge/release-v0.5.0-22c55e?style=flat-square" alt="Release v0.5.0" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%2F%2011%20x64-38bdf8?style=flat-square" alt="Windows 10/11 x64" />
  <img src="https://img.shields.io/badge/stack-Rust%20%2B%20Tauri%20v2%20%2B%20TypeScript-6366f1?style=flat-square" alt="Rust + Tauri v2 + TypeScript" />
  <a href="https://yutthaphon.github.io/EdgeGauge/"><img src="https://img.shields.io/badge/website-GitHub%20Pages-0ea5e9?style=flat-square" alt="GitHub Pages" /></a>
</p>

---

**EdgeGauge** is an open-source (`MIT`) **Zero-Admin floating multi-widget system monitor & auto-switching fullscreen game HUD** for Windows 10/11 engineered in **Rust + Tauri v2**. Inspired by Android gaming overlays, it docks ultra-compact `30 px` **Micro Orbs**, `22 px` **Game Chips**, or animated **Liquid Mini** gauges along any screen edge across **Dual Rails (`Rail A` + `Rail B`)**, expands into a synchronized full telemetry flyout on click, and automatically switches profiles when games or fullscreen apps take focus.

Unlike bloated OSD suites or overlays relying on vulnerable `WinRing0.sys` kernel drivers, EdgeGauge ships as a single **`2.40 MB` per-user Windows installer** with a **Split-Privilege architecture**: the main UI runs strictly **Zero-Admin** (`~21.8 MB` RAM after 6.84h continuous runtime), while an optional one-time UAC helper (`edgegauge-sensor-svc.exe`, `~6.1 MB` RAM) adds **signed PawnIO IntelMSR / RAPL CPU telemetry**, **NVMe SMART**, and **anti-cheat-safe zero-injection ETW `DxgKrnl` FPS / 1% Low** over a read-only SDDL Named Pipe. Now includes a built-in **About & Updates** view with **1-click SHA-256 verified silent `/S` GitHub auto-updates**.

---

## Screenshots (`v0.5.0`)

<table>
  <tr>
    <td width="50%">
      <img src="docs/mockups/01-floating-widget.png" alt="EdgeGauge Floating Multi-Widget Micro-Orb & Game-Chip Rail" /><br/>
      <sub><strong>Micro-Orb &amp; Game-Chip Floating Rails</strong> — Ultra-compact <code>30 px</code> Micro Orbs and <code>22 px</code> Game Chips (<code>~77%</code> less screen area than <code>62 px</code> orbs) with magnetic 4-edge snapping, Dual-Rail split (<code>Rail A / Rail B</code>), per-widget Smart Alerts, and automatic Desktop ↔ Fullscreen switching.</sub>
    </td>
    <td width="50%">
      <img src="docs/mockups/02-full-widget.png" alt="EdgeGauge Synchronized Full Telemetry Flyout" /><br/>
      <sub><strong>Synchronized Full Telemetry Flyout</strong> — One-click expanded panel showing the active profile badge (<code>Desktop (Auto)</code> / <code>Fullscreen (Auto)</code>), separate discrete &amp; integrated GPUs, RAM + top processes, per-adapter network sparkline, per-drive storage &amp; NVMe temps, battery Watt rate, ping/jitter, and Pin/Lock controls.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/mockups/03-main-program.png" alt="EdgeGauge Control Center — Dual-Profile Layout & Split-Privilege Sensor Engine" width="88%" /><br/>
      <sub><strong>Control Center</strong> — Independent <code>Desktop Profile</code> &amp; <code>Fullscreen Profile</code> tabs, live scaled preview, Rail A ↔ B splitting &amp; reordering, Per-App Rules Builder (<code>Hide All</code> / <code>Force Fullscreen</code> / <code>Force Desktop</code>), Alert Thresholds, Split-Privilege Tier 2 service controls, and Startup/Tray settings.</sub>
    </td>
  </tr>
</table>

---

## Core Capabilities

### 1. 32 Independent Hardware & Utility Widgets
Every metric can be individually toggled, reordered, or split between `Rail A` and `Rail B`:

| Category | Widget IDs | Metrics | Tier / Data Source |
| :--- | :--- | :--- | :--- |
| **Compute & Separable GPUs** | `cpu`, `cpu_temp`, `cpu_clock`, `cpu_power`, `gpu_0`, `gpu_1`..., `vram_0`..., `gpu_pwr_0`..., `gpu_clk_0`..., `fg_app` | CPU Load `%`, Temp `°C`, Boost/Avg `GHz`, Package Power `W`; separate dGPU & iGPU Load/`°C`, VRAM `GB`/`%`, Board Power `W`, Core Clock `MHz`; Foreground App CPU `%` & RAM | Tier 1 (`sysinfo`, `nvml-wrapper` multi-GPU normalized matcher, DXGI/PDH); Tier 2 (PawnIO IntelMSR / RAPL / HWiNFO) |
| **Memory & Per-Drive Storage** | `ram`, `swap`, `disk_c`, `disk_d`..., `disk_io` | RAM `%`/`GB`, Swap/Pagefile `GB`/`%`, per-drive free space + SMART temp, aggregate Disk Read/Write speed | Tier 1 (`sysinfo`, `GetDiskFreeSpaceExW`, PDH PhysicalDisk, NVMe IOCTL) |
| **Network (All Adapters)** | `net_<id>`..., `wifi_sig`, `ping_jitter`, `net_session` | Per-adapter Down/Up speed (Wi-Fi, Ethernet, virtual/vSwitch), Wi-Fi SSID/Signal `%`/`dBm`, ICMP jitter (`±ms`) & packet loss `%`, cumulative session bytes | Tier 1 (`GetIfTable2`, `WlanQueryInterface`, `IcmpSendEcho2Ex`) |
| **Battery & Gaming Extras** | `battery`, `ping`, `nvme_0`, `nvme_1`..., `fps`, `fps_low` | Battery `%` + AC/Watt rate, ICMP Latency `ms`, per-NVMe SSD temperature `°C`, FPS + avg FrameTime `ms`, `1% Low` FPS + `P99` FrameTime `ms` | Tier 1 (Win32 Power, ICMP, Storage IOCTL); Tier 2 (Zero-injection ETW `DxgKrnl`) |
| **Desktop & Fullscreen Utilities** | `clock`, `volume`, `mic`, `uptime` | 24h mini clock + day progress, master speaker volume/mute, microphone live/mute status, system uptime | Tier 1 (Local clock, Windows Core Audio COM, `GetTickCount64`) |

### 2. Three Compact Styles & Dual-Rail 4-Edge Magnetic Snapping
- **`Micro Orb` (`24–62 px`, default `30 px`)**, **`Game Chip` (`22 px` horizontal pill)**, and **`Liquid Mini` (animated wave-fill ring)**.
- Split widgets across two independent rails (**`Rail A`** + **`Rail B`**), e.g., system monitors on the Right edge and gaming FPS/Ping on the Top edge.
- Global Win32 cursor dragging (`GetCursorPos` + `VK_LBUTTON` with `SWP_NOACTIVATE`) snaps cleanly to Left, Right, Top, or Bottom edges without stealing focus from games or missing fast pointer sweeps.

### 3. Automatic `Desktop ↔ Fullscreen` Profile Switcher & Per-App Rules
- Detects exclusive D3D fullscreen and borderless windowed fullscreen games using `SHQueryUserNotificationState` + foreground `GetWindowRect` vs `GetMonitorInfoW(rcMonitor)` with enter/exit debounce.
- Preserves fullscreen state while interacting with EdgeGauge's own expanded Flyout (`own_pid` focus guard).
- **Per-App Rules Builder:** Configure per-`.exe` overrides directly in the UI: `Hide All` (e.g., `vlc.exe`, `mpv.exe`, `powerpnt.exe`), `Force Fullscreen`, or `Force Desktop`.

### 4. Split-Privilege Security & Zero-Injection Gaming Telemetry
- **`edgegauge.exe` (Zero-Admin):** Never prompts UAC on startup; enforces strict WebView2 CSP (`default-src 'self'; script-src 'self'; ... connect-src 'self' ipc: http://ipc.localhost`).
- **`edgegauge-sensor-svc.exe` (Optional Tier 2 Helper):** Installed via a single UAC prompt (`EdgeGaugeSensorHelper` Scheduled Task) and serves read-only JSON snapshots over Named Pipe `\\.\pipe\edgegauge_telemetry` with restrictive SDDL `D:(A;;GA;;;BA)(A;;GA;;;SY)(A;;GR;;;IU)`.
- Uses **signed PawnIO** (`IntelMSR.bin`, replaceable `LGPL-2.1-or-later` module) + HWiNFO/LHM fallback — **no vulnerable `WinRing0.sys` driver** — and **ETW `Microsoft-Windows-DxgKrnl`** (no DLL injection into games; anti-cheat safe) with duplicate-present (`<1.0 ms`) and burst (`>350 ms`) filtering for accurate `1% Low` / `P99` frametimes.

### 5. Zero-Flicker Incremental DOM Patching & Smart Alert Overrides
- Live telemetry updates patch only changed text nodes, SVG stroke offsets, and sparklines — keeping menus, sliders, and toggles responsive on the very first click.
- **Per-Widget Smart Alerts:** Crossing any threshold (`GPU >= 85°C`, `CPU >= 88°C`, `Battery <= 20%`, `Disk >= 90%`, `Ping >= 100ms`, `NVMe >= 75°C`, `Swap >= 85%`, `Wi-Fi < 35%`, `Loss >= 10%`) pulses **only the affected orb/chip**.

### 6. UIPI-Safe Hotkeys & Ghost Click-Through Mode
- **`Ctrl+Alt+G`** (`RegisterHotKey`, no `WH_KEYBOARD_LL` hook): Toggle `WS_EX_TRANSPARENT` Ghost Click-Through mode globally.
- **Hold `Alt` + Hover** (`GetCursorPos` + `GetAsyncKeyState(VK_MENU)`): Temporarily interact with or drag rails while Auto-Ghost is enabled.
- **Peek Half-Hide & Lock Edge Drag:** Per-profile toggles keep rails tucked away or locked against accidental drags.

### 7. Verified Long-Run Efficiency & Multi-GPU Robustness
- **6.84-hour soak test (`~24,600` ticks):** `edgegauge.exe` settled at **`21.8 MB` WS** (`0.09%` avg CPU across 24 threads) and `edgegauge-sensor-svc.exe` at **`6.1 MB` WS** (`92` handles, `2` threads, hidden window) with zero memory or handle leaks.
- **Normalized Multi-NVIDIA GPU Matcher:** Accurately pairs multiple or identical NVIDIA cards between DXGI and NVML using normalized name matching, token overlap, and ordinal tracking (no hardcoded GPU model names).
- **Thread-Safe Atomic Config Saves:** Mutex-serialized writes (`SAVE_LOCK`) with retry and copy fallback prevent Windows `ERROR_SHARING_VIOLATION` collisions during rapid slider updates.
- **Built-In About & GitHub Auto-Updater:** Checks `yutthaphon/EdgeGauge` releases automatically on startup via native **WinHTTP** (zero TLS bloat), displays release notes + version skip + topbar/sidebar update badge, and performs **1-click SHA-256 verified silent `/S` upgrade & auto-relaunch**. Includes full `MIT License` and `THIRD_PARTY_NOTICES.md` viewer.

---

## Feature Comparison

| Feature / Capability | **EdgeGauge** | MSI Afterburner + RTSS | HWiNFO64 OSD | Rainmeter | TrafficMonitor | Xbox Game Bar |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **License & Pricing** | **Free (`MIT`)** | Freeware | Free (Personal) | Free (`GPL-2.0`) | Free (`MIT`) | Built-in |
| **Zero-Admin Core UI** | ✅ | ⚠️ Needs admin/driver | ⚠️ Needs driver | ✅ | ⚠️ Limited sensors | ✅ |
| **No Vulnerable `WinRing0.sys`** | ✅ Signed PawnIO | ✅ | ✅ | ⚠️ Plugin-dependent | ⚠️ Optional driver | ✅ |
| **Ultra-Compact Dual-Rail (`30px` / `22px`)** | ✅ 4-Edge Magnetic | ❌ Text OSD only | ❌ Text/table | ⚠️ Manual skins | ✅ Single bar | ❌ Large panels |
| **Auto `Desktop ↔ Fullscreen` + Per-App Rules** | ✅ Built-in | ⚠️ Manual hotkeys | ❌ | ❌ | ❌ | ❌ |
| **Zero-Injection ETW FPS & `1% Low`** | ✅ `DxgKrnl` ETW | ❌ DLL hook (`RTSS`) | ⚠️ Via RTSS | ❌ | ❌ | ✅ Basic FPS |
| **Multi-GPU (dGPU + iGPU + Multi-NVIDIA)** | ✅ Separate Widgets | ⚠️ Manual | ✅ | ⚠️ Plugin | ❌ | ❌ Basic |
| **Ghost Click-Through (`Ctrl+Alt+G` + `Alt`)** | ✅ Built-in | N/A | N/A | ⚠️ Manual | ✅ | ❌ |
| **Click-to-Expand Synchronized Full Flyout** | ✅ Built-in | ❌ | ❌ | ⚠️ Custom skin | ⚠️ Basic tooltip | ✅ |
| **Idle Memory Footprint** | **~28 MB** (UI + Svc) | ~80–150 MB | ~60–120 MB | ~30–100 MB | ~15–25 MB | ~150–300 MB |

> Legend: ✅ Full built-in support · ⚠️ Partial, manual, or plugin required · ❌ Not available

---

## Architecture

```mermaid
flowchart TD
    UI["EdgeGauge Control Center &amp; Overlays (Tauri v2 + WebView2 · Strict CSP)<br/>rail (A) · rail_b (B) · flyout (Full Panel) · settings (6 Tabs)"]
    Main["edgegauge.exe (Zero-Admin · ~21.8 MB WS)<br/>Win32 SWP_NOACTIVATE Drag · RegisterHotKey · Fullscreen Debounce · Mutex Config Store"]
    T1["Tier 1 Zero-Admin Collectors<br/>sysinfo · nvml-wrapper (Multi-GPU) · DXGI/PDH · GetIfTable2 · WLAN · ICMP · Core Audio · Power"]
    Pipe["Read-Only Named Pipe<br/>\\\\.\\pipe\\edgegauge_telemetry<br/>SDDL: BA/SY Full, IU Read-Only"]
    T2["edgegauge-sensor-svc.exe (Optional Scheduled Task · ~6.1 MB WS)<br/>Signed PawnIO IntelMSR / RAPL · HWiNFO/LHM Fallback · NVMe SMART · ETW DxgKrnl FPS &amp; 1% Low"]
    Cfg["%LOCALAPPDATA%\\EdgeGauge\\config.json<br/>Atomic Save + Retry/Copy Fallback"]

    UI <--> Main
    Main --> T1
    Main <--> Cfg
    T2 --> Pipe
    Pipe --> Main
```

---

## Download & Installation

### Recommended: Per-User Windows Setup Installer (`v0.5.0`)
Download from [**GitHub Releases (v0.5.0)**](https://github.com/yutthaphon/EdgeGauge/releases/latest) *(no administrator rights required — installs to `%LOCALAPPDATA%\Programs\EdgeGauge\`)*:

| Artifact | Size | Description |
|---|---:|---|
| [**`EdgeGauge_0.5.0_x64-setup.exe`**](https://github.com/yutthaphon/EdgeGauge/releases/download/v0.5.0/EdgeGauge_0.5.0_x64-setup.exe) | `2.40 MB` | Per-user NSIS Setup Wizard & Uninstaller (bundles `edgegauge.exe` + optional `edgegauge-sensor-svc.exe`, About & 1-click SHA-256 silent `/S` updater, Start Menu / Desktop shortcuts, optional Startup entry, and safe synchronous `ExecShellWait` Scheduled Task removal on uninstall) |
| [`EdgeGauge_0.5.0_x64-setup.exe.sha256`](https://github.com/yutthaphon/EdgeGauge/releases/download/v0.5.0/EdgeGauge_0.5.0_x64-setup.exe.sha256) | — | SHA-256 checksum (`2eb94aee965904b529dd16699e20d6710757ae9380d65ab45bc8e0cf14408f47`) |

> **Optional Enhanced CPU Sensors:** Install the signed [PawnIO](https://github.com/namazso/PawnIO) driver separately if you want direct Intel MSR CPU package temperature and RAPL package power readings inside `edgegauge-sensor-svc.exe`. All Tier 1 sensors work immediately without PawnIO or Admin rights.

#### Silent Install & Sensor Helper CLI Flags
```powershell
# Silent per-user install / in-place upgrade (no UAC required)
.\EdgeGauge_0.5.0_x64-setup.exe /S

# Optional Tier 2 sensor helper commands
"$env:LOCALAPPDATA\Programs\EdgeGauge\edgegauge-sensor-svc.exe" --once            # Print a single JSON telemetry snapshot
"$env:LOCALAPPDATA\Programs\EdgeGauge\edgegauge-sensor-svc.exe" --install-task    # Register one-time elevated logon task
"$env:LOCALAPPDATA\Programs\EdgeGauge\edgegauge-sensor-svc.exe" --uninstall-task  # Remove the Scheduled Task
"$env:LOCALAPPDATA\Programs\EdgeGauge\edgegauge-sensor-svc.exe" --stop            # Gracefully stop the running helper
```

---

## Build from Source

### Prerequisites
- Windows 10 (2004+) / Windows 11 (`x64`)
- Rust stable toolchain (`x86_64-pc-windows-msvc` + Visual Studio C++ Build Tools)
- [Bun](https://bun.sh/) (`v1.2+`)
- [NSIS 3.x](https://nsis.sourceforge.io/) *(only required to build the setup `.exe` installer)*

### Steps
```powershell
# 1. Clone repository
git clone https://github.com/yutthaphon/EdgeGauge.git
cd EdgeGauge

# 2. Build frontend production bundle (required by Tauri custom-protocol build.rs check)
bun run build

# 3. Run unit tests (23 passed, 0 failed) and Clippy lints (0 warnings)
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings

# 4. Build standalone release binaries
cargo build --release --workspace

# 5. Stage binaries and build per-user NSIS Setup installer + .sha256 sidecar
New-Item -ItemType Directory -Force -Path dist | Out-Null
Copy-Item target\release\edgegauge.exe dist\edgegauge.exe -Force
Copy-Item target\release\edgegauge-sensor-svc.exe dist\edgegauge-sensor-svc.exe -Force
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-installer.ps1
```

---

## Open-Source Components & Licensing

- **EdgeGauge:** Licensed under the [**MIT License**](LICENSE) (`Copyright (c) 2026 Yutthaphon Inchaiya`).
- **PawnIO `IntelMSR` Module (`LGPL-2.1-or-later`):** See [**`THIRD_PARTY_NOTICES.md`**](THIRD_PARTY_NOTICES.md) for upstream attribution ([`namazso/PawnIO.Modules`](https://github.com/namazso/PawnIO.Modules)) and instructions for replacing `IntelMSR.bin` externally at runtime without recompiling EdgeGauge.
- **Core Rust Dependencies:** [Tauri v2](https://tauri.app/), [`windows-rs`](https://github.com/microsoft/windows-rs), [`sysinfo`](https://github.com/GuillaumeGomez/sysinfo), [`nvml-wrapper`](https://github.com/Cldfire/nvml-wrapper), [`parking_lot`](https://github.com/Amanieu/parking_lot), [`serde`](https://serde.rs/), and [`dirs`](https://github.com/dirs-dev/dirs-rs).
