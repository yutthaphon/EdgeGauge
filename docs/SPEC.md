# EdgeGauge — System Specification & Architecture (`SPEC v0.5.0`)

This document describes the implemented architecture, widget catalog, dual-profile fullscreen switcher, split-privilege sensor model, GitHub auto-updater, and security/hygiene guarantees for **EdgeGauge v0.5.0** on **Windows 10/11 (x64)**.

---

## 1. Core Concept & Tech Stack

- **Goal:** A lightweight, zero-admin floating system monitor inspired by Android gaming overlays. Users can pin multiple independent micro-widgets along any screen edge (Dual-Rail `Rail A` + `Rail B`), click any orb/chip to expand a synchronized full telemetry flyout, and automatically switch layouts when fullscreen apps or games take focus.
- **Target Platform:** Windows 10 / 11 (`x64`)
- **Framework:** `Tauri v2` (Rust backend + WebView2 UI) + TypeScript / Bun build pipeline
  - Mandatory `default = ["custom-protocol"]` in `src-tauri/Cargo.toml` and a compile-time `ui/dist/index.html` verification in `src-tauri/build.rs` so standalone `.exe` builds never fail with `localhost refused to connect.`
  - Strict WebView2 Content Security Policy (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self' ipc: http://ipc.localhost`).
  - Mutable user configuration stored in `%LOCALAPPDATA%\EdgeGauge\config.json` with mutex-serialized atomic temp-file writes (`SAVE_LOCK` + Windows retry/copy fallback). Never stored inside `target/`.
  - Anti-bloat Cargo profiles (`[profile.dev] debug = "line-tables-only"`, `[profile.dev.package."*"] debug = false`, `[profile.release] strip = "symbols"`, `lto = "thin"`).
- **UI Design System:** Windows 11 Dark Acrylic Glassmorphism (`#0f172a` / `#1b2336`, inline SVG iconography, `tabular-nums`, zero-flicker incremental DOM patching, responsive CSS Grid `minmax(0, 1fr)` layout).

---

## 2. Multi-Micro-Widget & Dual-Rail System (`24–62 px`)

Users can pin multiple independent telemetry widgets simultaneously across **two separate dockable rails** (`Rail A` primary + `Rail B` secondary — e.g. vertical Right rail for system stats and horizontal Top bar for gaming FPS/latency). Each widget can be reordered or transferred between `Rail A ↔ Rail B` directly from the Control Center.

### Display Styles
1. **`Micro Orb` (default `30 px`):** Compact circular progress ring (`~77%` smaller screen area than a traditional `62 px` orb).
2. **`Game Chip` (`22 px` height):** Horizontal pill badge inspired by Android Game Turbo / ROG Game Genie.
3. **`Liquid Mini` (`30–40 px`):** Animated wave-fill circular gauge with outer progress ring.

### Complete Widget Catalog (32 widgets on reference dual-GPU / 3-drive / 3-NIC / 2-NVMe host)

| Category | Widget ID | Metric | Source / Tier |
| :--- | :--- | :--- | :--- |
| **Compute & Separable GPUs** | `cpu` | CPU Load `%` (+ temp subtitle) | Tier 1 (`sysinfo`) |
| Compute & Separable GPUs | `cpu_temp` | CPU Temperature (`°C`) | Tier 2 (PawnIO MSR / HWiNFO) / Tier 1 ACPI fallback |
| Compute & Separable GPUs | `cpu_clock` | CPU Boost / Avg Clock (`GHz`) | Tier 1 (PDH / `sysinfo`) |
| Compute & Separable GPUs | `cpu_power` | CPU Package Power (`W`) | Tier 2 (PawnIO RAPL MSR `0x606`/`0x611` or HWiNFO) |
| Compute & Separable GPUs | `gpu_0`, `gpu_1`, ... | Separate Discrete & Integrated GPUs (`%` / `°C`) | Tier 1 (`nvml-wrapper` multi-GPU normalized matcher + DXGI/PDH) |
| Compute & Separable GPUs | `vram_0`, ... | Discrete GPU VRAM (`GB` / `%`) | Tier 1 (NVML / PDH) |
| Compute & Separable GPUs | `gpu_pwr_0`, ... | GPU Board Power (`W` / limit) | Tier 1 (NVML) |
| Compute & Separable GPUs | `gpu_clk_0`, ... | GPU Core Clock (`MHz` / max) | Tier 1 (NVML) |
| Compute & Separable GPUs | `fg_app` | Active Foreground App CPU `%` & RAM `MB` | Tier 1 (`GetForegroundWindow` + `sysinfo`) |
| **Memory & Per-Drive Storage** | `ram` | RAM Usage (`%` / `GB`) | Tier 1 (`sysinfo`) |
| Memory & Per-Drive Storage | `swap` | Swap / Pagefile Usage (`GB` / `%`) | Tier 1 (`sysinfo`) |
| Memory & Per-Drive Storage | `disk_c`, `disk_d`, ... | Per-Drive Free Space + Temp | Tier 1 (`GetDiskFreeSpaceExW` + NVMe IOCTL) |
| Memory & Per-Drive Storage | `disk_io` | Aggregate Disk Read / Write Speed (`B/s`–`GB/s`) | Tier 1 (PDH PhysicalDisk) |
| **Network (All Adapters)** | `net_<id>` | Per-Adapter Down / Up Speed (Wi-Fi, Ethernet, Virtual/vSwitch) | Tier 1 (`GetIfTable2`) |
| Network (All Adapters) | `wifi_sig` | Active Wi-Fi SSID, Signal `%` & RSSI (`dBm`) | Tier 1 (`WlanQueryInterface`) |
| Network (All Adapters) | `ping_jitter` | ICMP Jitter (`±ms`) & Packet Loss `%` | Tier 1 (`IcmpSendEcho2Ex`) |
| Network (All Adapters) | `net_session` | Session Cumulative Down / Up Bytes | Tier 1 (Delta accumulator) |
| **Battery & Gaming Extras** | `battery` | Battery `%`, AC status & Charge/Discharge `W` | Tier 1 (Win32 Power / IOCTL) |
| Battery & Gaming Extras | `ping` | ICMP Latency (`ms`, Zero-Admin) | Tier 1 (`IcmpSendEcho2Ex`) |
| Battery & Gaming Extras | `nvme_0`, `nvme_1`, ... | Per-NVMe SSD SMART Temperature (`°C`) | Tier 1/2 (`IOCTL_STORAGE_QUERY_PROPERTY`) |
| Battery & Gaming Extras | `fps` | Live FPS & Average FrameTime (`ms`) | Tier 2 (Zero-Injection ETW `DxgKrnl`) |
| Battery & Gaming Extras | `fps_low` | `1% Low` FPS & `P99` FrameTime (`ms`) | Tier 2 (Zero-Injection ETW `DxgKrnl`, duplicate/burst filtered) |
| **Desktop & Fullscreen Utilities** | `clock` | 24-Hour Mini Clock & Day Progress | Tier 1 (Local clock) |
| Desktop & Fullscreen Utilities | `volume` | Master Speaker Volume `%` & Mute | Tier 1 (Windows Core Audio COM) |
| Desktop & Fullscreen Utilities | `mic` | Default Microphone Level `%` & Mute | Tier 1 (Windows Core Audio COM) |
| Desktop & Fullscreen Utilities | `uptime` | System Uptime (`m` / `h` / `d`) | Tier 1 (`GetTickCount64`) |

### Per-Widget Smart Alert Override
When any individual widget crosses its configured threshold (e.g., `CPU >= 90°C`, `GPU >= 85°C`, `Battery <= 20%`, `Disk >= 90%`, `Ping >= 100ms`, `NVMe >= 75°C`, `Swap >= 85%`, `Wi-Fi < 35%`, `Packet Loss >= 10%`), **only that specific orb/chip** pulses amber/red and returns to normal automatically when the metric drops below threshold.

---

## 3. Dual-Profile Auto-Switch (`Desktop Profile` ↔ `Fullscreen Profile`)

EdgeGauge maintains two completely independent profiles that switch automatically when a game or fullscreen application takes foreground focus and revert upon exit or `Alt+Tab`.

| Parameter | Default: `Desktop Profile` | Default: `Fullscreen Profile` |
| :--- | :--- | :--- |
| **Action Mode** | `Show Preset` | `Show Preset` (or `Hide All`) |
| **Style** | `Micro Orb` | `Game Chip` |
| **Size** | `30 px` | `22 px` |
| **Idle Opacity** | `88%` | `68%` |
| **Dock Edges** | `Rail A: Right`, `Rail B: optional` | `Rail A: Top Bar`, `Rail B: optional` |
| **Peek Half-Hide** | `OFF` | `OFF` |
| **Auto-Ghost Click-Through** | `OFF` | `ON` (hold `Alt` to interact) |
| **Lock Edge Drag** | Independent toggle | Independent toggle |
| **Polling Interval** | `1000 ms` (or Eco) | `1500 ms` (Eco Mode) |
| **Active Widgets** | Independent list per rail (`A` / `B`) | Independent list per rail (`A` / `B`) |

### Per-App Rules Builder
Users can add, edit, or delete `.exe` rules directly in the **Alerts & Rules** tab with per-app behavior overrides:
- **`Hide All`**: Hide overlays even while fullscreen (e.g. `vlc.exe`, `mpv.exe`, `powerpnt.exe`).
- **`Force Fullscreen`**: Apply the Fullscreen HUD layout even in windowed mode.
- **`Force Desktop`**: Keep the Desktop layout even when fullscreen.

### Fullscreen Detection (Win32)
1. Queries `SHQueryUserNotificationState` (`QUNS_RUNNING_D3D_FULL_SCREEN` / `QUNS_BUSY`).
2. Compares `GetForegroundWindow` → `GetWindowRect` against `GetMonitorInfoW(rcMonitor)` to detect borderless windowed fullscreen games.
3. Ignores Windows shell surfaces (`Progman`, `WorkerW`, `Shell_TrayWnd`) and preserves fullscreen state when EdgeGauge's own PID takes focus (e.g., interacting with the expanded Flyout over a game).
4. Applies enter/exit debounce to prevent flicker during `Alt+Tab` or scene transitions.

---

## 4. Split-Privilege Architecture

EdgeGauge avoids forcing the entire desktop UI to run as Administrator:

### 4.1 `edgegauge.exe` (Zero-Admin Main App)
- Runs under standard user privileges at all times across 4 Tauri windows: `rail`, `rail_b`, `flyout`, and `settings` (Control Center).
- Uses native Win32 window styles (`WS_EX_TOOLWINDOW`, `WS_EX_TOPMOST`, `WS_EX_LAYERED`, `WS_EX_TRANSPARENT`) and `SWP_NOACTIVATE` repositioning so clicking or dragging orbs never steals focus from active games.
- **Global Orb Dragging:** `on_rail_orb_press` tracks `GetCursorPos()` + `VK_LBUTTON` directly in Rust from `pointerdown` so fast cursor drags across narrow rails always snap cleanly to any of the 4 monitor edges (Left, Right, Top, Bottom).
- **UIPI-Safe Hotkeys:** Global Ghost toggle (`Ctrl+Alt+G`) uses `RegisterHotKey`, and temporary interaction during Ghost mode uses `GetCursorPos` + `GetAsyncKeyState(VK_MENU)` (no `WH_KEYBOARD_LL` keyboard hook).
- **Long-Run Efficiency:** Measured `~21.8 MB` WS (`edgegauge.exe`) + `~6.1 MB` WS (`edgegauge-sensor-svc.exe`) after 6.84 hours continuous runtime with zero memory/handle leaks.

### 4.2 `edgegauge-sensor-svc.exe` (Optional Tier 2 Helper)
- Lightweight Rust helper spawned via a one-time UAC-registered Scheduled Task (`EdgeGaugeSensorHelper`) — no repeated UAC prompts on future logins.
- Serves read-only JSON snapshots over Named Pipe `\\.\pipe\edgegauge_telemetry` with restrictive SDDL `D:(A;;GA;;;BA)(A;;GA;;;SY)(A;;GR;;;IU)` (interactive users have read-only access) and clean `LocalFree` descriptor release on shutdown.
- Sensor Priority / Fallback:
  1. **Signed PawnIO Driver (`IntelMSR.bin`, `LGPL-2.1-or-later`)** — loads external module paths (`%ProgramFiles%\PawnIO\modules\IntelMSR.bin`, `<install_dir>\pawnio-modules\IntelMSR.bin`) before falling back to embedded `IntelMSR.bin` for Intel Package Temp and RAPL Package Power (`MSR 0x606` / `0x611`).
  2. **HWiNFO Shared Memory / LibreHardwareMonitor Local HTTP API** if already running.
  3. **NVMe SMART Temperature** via `IOCTL_STORAGE_QUERY_PROPERTY`.
  4. **Zero-Injection ETW `Microsoft-Windows-DxgKrnl` FPS / 1% Low / P99 FrameTime** (no DLL injection into games; anti-cheat safe; filters `<1.0 ms` duplicate presents and `>350 ms` idle bursts).

---

## 5. Packaging & Zero-Admin Installer

- **Installer:** `installer/edgegauge.nsi` built via NSIS 3.13 (`scripts/build-installer.ps1`) producing a per-user `EdgeGauge_<version>_x64-setup.exe` + `.sha256` sidecar file (`RequestExecutionLevel user`, installs to `%LOCALAPPDATA%\Programs\EdgeGauge\`).
- **Safe Uninstall:** Uses synchronous `ExecShellWait "runas" "$SYSDIR\schtasks.exe" '/Delete /TN "EdgeGaugeSensorHelper" /F' SW_HIDE` when the user opts to remove the optional Tier 2 Scheduled Task, preventing async delete/lock races.
- **About & GitHub Auto-Updater (`src-tauri/src/updater.rs`):** Queries `api.github.com/repos/yutthaphon/EdgeGauge/releases/latest` using native WinHTTP (zero TLS bloat), surfaces update notifications in the Control Center titlebar, sidebar dot, and System Tray (`Check for Updates...` / `About EdgeGauge`), validates HTTPS GitHub download URLs + PE `MZ` magic header + SHA-256 sidecar (`sha2`), runs silent `/S` upgrade & auto-relaunch via hidden PowerShell helper, and embeds `LICENSE` (`MIT`) + `THIRD_PARTY_NOTICES.md` (`LGPL-2.1-or-later`).
- **CI / Release:** `.github/workflows/ci.yml` runs `bun run build`, `cargo test --workspace`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo build --release --workspace`, installs NSIS on `windows-latest`, and publishes setup installers automatically on `v*` tag pushes when the release has no pre-uploaded assets.

---

## Reference Mockups
- [01-floating-widget.png](mockups/01-floating-widget.png) — Micro-Orb / Game-Chip Rail & Auto-Switch Preview
- [02-full-widget.png](mockups/02-full-widget.png) — Synchronized Full Telemetry Flyout Panel
- [03-main-program.png](mockups/03-main-program.png) — Control Center (Dual-Profile & Split-Privilege Config)
- [interactive-preview.html](mockups/interactive-preview.html) — Interactive browser mockup
