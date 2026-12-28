# Third-Party Notices

EdgeGauge itself is licensed under the **MIT License** (see [`LICENSE`](LICENSE)).
This project also embeds, links, or optionally loads third-party open-source components governed by their respective licenses.

---

## 1. PawnIO `IntelMSR` Module (`LGPL-2.1-or-later`)

- **Bundled file:** `crates/sensor-helper/modules/IntelMSR.bin`
- **Upstream project:** [namazso/PawnIO.Modules](https://github.com/namazso/PawnIO.Modules) (`IntelMSR.p`)
- **Copyright:** Copyright (C) 2025 namazso `<admin@namazso.eu>`
- **SPDX Identifier:** `LGPL-2.1-or-later`
- **License text:** https://www.gnu.org/licenses/old-licenses/lgpl-2.1.txt

### Runtime Replacement Notice (LGPL-2.1 Section 6)

`edgegauge-sensor-svc.exe` loads the signed `IntelMSR.bin` module dynamically via `PawnIOLib.dll`.
At runtime, it searches external locations **before** falling back to the embedded copy, allowing users to inspect, modify, rebuild, or replace the LGPL-2.1 module without recompiling EdgeGauge:

1. `%ProgramFiles%\PawnIO\modules\IntelMSR.bin` (default PawnIO installation directory)
2. `C:\Program Files\PawnIO\modules\IntelMSR.bin`
3. `<edgegauge-sensor-svc.exe directory>\pawnio-modules\IntelMSR.bin`
4. `.\pawnio-modules\IntelMSR.bin` (current working directory)

To use a custom or updated `IntelMSR.bin` build, place it in any of the locations above (for example, `<install_dir>\pawnio-modules\IntelMSR.bin`) and restart `edgegauge-sensor-svc.exe`.

> **Note:** The signed **PawnIO** kernel driver and `PawnIOLib.dll` itself are **not** redistributed by EdgeGauge and must be installed separately by the user if direct Intel MSR/RAPL CPU telemetry is desired.

---

## 2. Rust & Desktop Ecosystem Dependencies

| Component | License | Usage |
| :--- | :--- | :--- |
| [Tauri v2](https://tauri.app/) | `MIT OR Apache-2.0` | Multi-window WebView2 desktop shell, tray icon, and custom-protocol bundler |
| [`windows-rs`](https://github.com/microsoft/windows-rs) | `MIT OR Apache-2.0` | Win32, DXGI, PDH, Win32 Power, ICMP, Core Audio, ETW `DxgKrnl`, and Named Pipe APIs |
| [`sysinfo`](https://github.com/GuillaumeGomez/sysinfo) | `MIT` | CPU usage, memory/swap telemetry, and top process inspection |
| [`nvml-wrapper`](https://github.com/Cldfire/nvml-wrapper) | `MIT OR Apache-2.0` | Zero-Admin NVIDIA NVML GPU load, temperature, VRAM, clock, and power telemetry |
| [`parking_lot`](https://github.com/Amanieu/parking_lot) | `MIT OR Apache-2.0` | Low-overhead mutex synchronization for state and config persistence |
| [`serde`](https://serde.rs/) / [`serde_json`](https://github.com/serde-rs/json) | `MIT OR Apache-2.0` | Configuration, IPC payloads, and telemetry serialization |
| [`dirs`](https://github.com/dirs-dev/dirs-rs) | `MIT OR Apache-2.0` | Per-user `%LOCALAPPDATA%\EdgeGauge` path resolution |
| [`raw-window-handle`](https://github.com/rust-windowing/raw-window-handle) | `MIT OR Apache-2.0 OR Zlib` | Native Win32 `HWND` retrieval for Tauri overlay windows |
