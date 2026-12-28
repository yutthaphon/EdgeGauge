<p align="center">
  <a href="https://yutthaphon.github.io/EdgeGauge/?lang=th">
    <img src="docs/images/hero-banner.svg" alt="EdgeGauge — โปรแกรม Floating Multi-Widget มอนิเตอร์ระบบแบบไร้ Admin และ HUD เต็มจออัตโนมัติสำหรับ Windows 10/11" width="100%" />
  </a>
</p>

<p align="center">
  <a href="README.md">🇬🇧 English (README)</a> &nbsp;·&nbsp;
  <strong>🇹🇭 ภาษาไทย</strong> &nbsp;·&nbsp;
  <a href="https://yutthaphon.github.io/EdgeGauge/?lang=th">🌐 เว็บไซต์โครงการ (GitHub Pages)</a> &nbsp;·&nbsp;
  <a href="https://github.com/yutthaphon/EdgeGauge/releases/latest">⬇ ดาวน์โหลด v0.5.0</a>
</p>

<p align="center">
  <a href="https://github.com/yutthaphon/EdgeGauge/releases/latest"><img src="https://img.shields.io/badge/release-v0.5.0-22c55e?style=flat-square" alt="Release v0.5.0" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%20%2F%2011%20x64-38bdf8?style=flat-square" alt="Windows 10/11 x64" />
  <img src="https://img.shields.io/badge/stack-Rust%20%2B%20Tauri%20v2%20%2B%20TypeScript-6366f1?style=flat-square" alt="Rust + Tauri v2 + TypeScript" />
  <a href="https://yutthaphon.github.io/EdgeGauge/?lang=th"><img src="https://img.shields.io/badge/website-GitHub%20Pages-0ea5e9?style=flat-square" alt="GitHub Pages" /></a>
</p>

---

**EdgeGauge** คือโปรแกรมมอนิเตอร์ระบบแบบ **Floating Multi-Widget และ Game HUD สลับโหมดเต็มจออัตโนมัติ** โอเพนซอร์ส (`MIT`) สำหรับ Windows 10/11 ที่พัฒนาด้วย **Rust + Tauri v2** โดยได้แรงบันดาลใจจาก Gaming Overlay บน Android ให้คุณปักหมุดวิดเจ็ตจิ๋วขนาด `30 px` (**Micro Orb**), แคปซูล `22 px` (**Game Chip**) หรือวงแหวนคลื่นน้ำ (**Liquid Mini**) เกาะขอบจอได้ทั้ง 4 ด้านแยก **2 รางอิสระ (`Rail A` + `Rail B`)** คลิกเพื่อกางแผงข้อมูลเต็มที่ Sync ตรงกัน และสลับรูปแบบอัตโนมัติทันทีเมื่อเปิดเกมหรือโปรแกรมเต็มจอ

แตกต่างจากโปรแกรม OSD ทั่วไปหรือเครื่องมือที่ใช้ไดรเวอร์ `WinRing0.sys` ที่มีช่องโหว่ EdgeGauge มาในตัวติดตั้ง Per-User ไฟล์เดียวขนาดเพียง **`2.40 MB`** ใช้ **สถาปัตยกรรมแยกสิทธิ์ (Split-Privilege)**: หน้าจอหลักรันแบบ **Zero-Admin** (`~21.8 MB` RAM หลังทดสอบรันต่อเนื่อง 6.84 ชั่วโมง) และมีตัวช่วย **Tier 2** แบบขอ UAC ครั้งเดียว (`edgegauge-sensor-svc.exe`, `~6.1 MB` RAM) ที่อ่าน **อุณหภูมิ/กำลังไฟ CPU Intel ผ่าน PawnIO แบบมีลายเซ็นดิจิทัล**, **NVMe SMART**, และ **FPS / 1% Low ผ่าน ETW `DxgKrnl` แบบไม่ฉีด DLL** ส่งกลับผ่าน Named Pipe แบบ Read-Only พร้อมหน้า **About & Updates** และระบบ **Auto-Update จาก GitHub Releases** แบบตรวจ `SHA-256` และอัปเดตเงียบ `/S` ในคลิกเดียว

---

## ภาพตัวอย่างหน้าจอ (`v0.5.0`)

<table>
  <tr>
    <td width="50%">
      <img src="docs/mockups/01-floating-widget.png" alt="แถบ Floating Widget แบบ Micro-Orb และ Game-Chip ของ EdgeGauge" /><br/>
      <sub><strong>แถบ Floating Widget (Micro Orb &amp; Game Chip)</strong> — ขนาดจิ๋ว <code>30 px</code> และ <code>22 px</code> (พื้นที่บังจอลดลง <code>~77%</code> จาก <code>62 px</code>) ดูดติดขอบจอ 4 ด้าน แยก 2 ราง <code>Rail A / Rail B</code> กะพริบเตือนเฉพาะตัวที่เกินเกณฑ์ และสลับโหมด Desktop ↔ Fullscreen อัตโนมัติ</sub>
    </td>
    <td width="50%">
      <img src="docs/mockups/02-full-widget.png" alt="แผงข้อมูลแบบเต็ม Full Telemetry Flyout ของ EdgeGauge" /><br/>
      <sub><strong>แผงข้อมูลแบบเต็ม (Synchronized Full Flyout)</strong> — คลิก 1 ครั้งเพื่อกางแผงข้อมูลครบชุดที่ Sync ตรงกับวิดเจ็ตที่เปิดอยู่ แสดงป้ายโปรไฟล์, การ์ดจอแยก dGPU/iGPU, RAM + Top แอป, กราฟความเร็วเน็ตทุก Adapter, พื้นที่ว่างและอุณหภูมิ NVMe, แบตเตอรี่/วัตต์, Ping/Jitter และปุ่ม Pin/Lock</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/mockups/03-main-program.png" alt="หน้า Control Center ของ EdgeGauge" width="88%" /><br/>
      <sub><strong>Control Center</strong> — แยกตั้งค่า <code>Desktop Profile</code> และ <code>Fullscreen Profile</code> อิสระ 100%, ตัวอย่าง Preview สดตามขนาดจริง, จัดเรียงและสลับราง <code>Rail A ↔ B</code>, ตัวสร้างกฎรายแอป (<code>Hide All</code> / <code>Force Fullscreen</code> / <code>Force Desktop</code>), ตั้งค่าเกณฑ์เตือน, จัดการ Tier 2 Helper และ Startup/Tray</sub>
    </td>
  </tr>
</table>

---

## ความสามารถหลักทั้ง 7 ด้าน

### 1. วิดเจ็ตแยกอิสระ 32 ตัว ครบทุกหมวด
เลือกเปิด/ปิด จัดเรียงลำดับ และแยกส่งไป `Rail A` หรือ `Rail B` ได้ทีละตัว:

| หมวด | Widget ID | ข้อมูลที่แสดง | Tier / แหล่งข้อมูล |
| :--- | :--- | :--- | :--- |
| **Compute &amp; การ์ดจอแยกใบ** | `cpu`, `cpu_temp`, `cpu_clock`, `cpu_power`, `gpu_0`, `gpu_1`..., `vram_0`..., `gpu_pwr_0`..., `gpu_clk_0`..., `fg_app` | CPU Load `%`, Temp `°C`, Boost/Avg `GHz`, Package Power `W`; การ์ดจอแยกและออนบอร์ด Load/`°C`, VRAM `GB`/`%`, Power `W`, Clock `MHz`; แอปหน้าสุด `%CPU` &amp; `RAM` | Tier 1 (`sysinfo`, `nvml-wrapper` จับคู่หลายการ์ดจอแบบ Normalize, DXGI/PDH); Tier 2 (PawnIO IntelMSR / RAPL / HWiNFO) |
| **Memory &amp; ไดรฟ์แยกตัว** | `ram`, `swap`, `disk_c`, `disk_d`..., `disk_io` | RAM `%`/`GB`, Swap/Pagefile `GB`/`%`, พื้นที่ว่างแยกไดรฟ์พร้อมอุณหภูมิ, ความเร็วอ่าน/เขียนรวม | Tier 1 (`sysinfo`, `GetDiskFreeSpaceExW`, PDH PhysicalDisk, NVMe IOCTL) |
| **Network (ทุก Adapter)** | `net_<id>`..., `wifi_sig`, `ping_jitter`, `net_session` | ความเร็ว Download/Upload แยกทุกการ์ด (Wi-Fi, Ethernet, Virtual/vSwitch), SSID/สัญญาณ Wi-Fi `%`/`dBm`, Ping Jitter (`±ms`) &amp; Packet Loss `%`, ปริมาณใช้เน็ตสะสม | Tier 1 (`GetIfTable2`, `WlanQueryInterface`, `IcmpSendEcho2Ex`) |
| **Battery &amp; Gaming Extras** | `battery`, `ping`, `nvme_0`, `nvme_1`..., `fps`, `fps_low` | แบตเตอรี่ `%` + สถานะชาร์จ/`W`, Latency `ms`, อุณหภูมิ NVMe แยกลูก `°C`, FPS + FrameTime `ms`, `1% Low` FPS + `P99` `ms` | Tier 1 (Win32 Power, ICMP, Storage IOCTL); Tier 2 (ETW `DxgKrnl` ไร้การฉีด DLL) |
| **เครื่องมือ Desktop &amp; Fullscreen** | `clock`, `volume`, `mic`, `uptime` | นาฬิกา 24 ชม., ระดับเสียงลำโพง/Mute, สถานะไมโครโฟน Live/Mute, ระยะเวลาเปิดเครื่อง | Tier 1 (Local clock, Windows Core Audio COM, `GetTickCount64`) |

### 2. 3 สไตล์ขนาดจิ๋ว และระบบดูดขอบจอ 4 ด้านแบบ Dual-Rail
- เลือกได้ทั้ง **`Micro Orb` (`24–62 px`, ค่าเริ่มต้น `30 px`)**, **`Game Chip` (`22 px`)** และ **`Liquid Mini` (คลื่นน้ำอนิเมชั่น)**
- แยกแสดงผล 2 รางอิสระ (**`Rail A`** + **`Rail B`**) เช่น วางข้อมูลระบบที่ขอบขวา และวาง FPS/Ping ที่ขอบบนพร้อมกัน
- ระบบลากระดับ Win32 (`GetCursorPos` + `VK_LBUTTON` แบบ `SWP_NOACTIVATE`) ดูดติดขอบ ซ้าย/ขวา/บน/ล่าง แม่นยำแม้ลากเมาส์เร็วและไม่แย่งโฟกัสจากเกม

### 3. สลับโปรไฟล์ `Desktop ↔ Fullscreen` อัตโนมัติ &amp; กฎรายแอป
- ตรวจจับทั้ง D3D Fullscreen และ Borderless Windowed Fullscreen ด้วย `SHQueryUserNotificationState` + `GetWindowRect` เทียบ `rcMonitor` พร้อม debounce กันกระพริบ
- คงสถานะ Fullscreen ไว้เมื่อคลิกดูแผง Flyout ของ EdgeGauge เอง (`own_pid` focus guard)
- **Per-App Rules Builder:** เพิ่ม/แก้/ลบกฎแยกตามไฟล์ `.exe` ได้ในหน้าตั้งค่า (`Hide All` เช่น `vlc.exe`/`mpv.exe`, `Force Fullscreen`, หรือ `Force Desktop`)

### 4. ความปลอดภัยแบบแยกสิทธิ์ (Zero-Admin + PawnIO + ETW ปลอดภัยต่อ Anti-Cheat)
- **`edgegauge.exe` (Zero-Admin):** ไม่เด้ง UAC ตอนเปิดเครื่อง พร้อมเปิดใช้ WebView2 CSP เข้มงวด
- **`edgegauge-sensor-svc.exe` (Tier 2 เสริม):** ลงทะเบียน Scheduled Task ครั้งเดียว ส่งข้อมูลผ่าน Named Pipe `\\.\pipe\edgegauge_telemetry` ด้วยสิทธิ์ SDDL `D:(A;;GA;;;BA)(A;;GA;;;SY)(A;;GR;;;IU)` (ผู้ใช้ทั่วไปอ่านได้อย่างเดียว)
- รองรับ **PawnIO แบบมีลายเซ็นดิจิทัล** (โมดูล `IntelMSR.bin` แทนที่ภายนอกได้ตาม `LGPL-2.1`) คู่กับ HWiNFO/LHM — **ไม่ใช้ `WinRing0.sys`** — และวัด **FPS / `1% Low` / `P99` ผ่าน ETW `DxgKrnl`** (ไม่ฉีด DLL เข้าเกม กรอง event ซ้ำ `<1.0 ms` และ burst ค้าง `>350 ms` เรียบร้อย)

### 5. อัปเดต DOM แบบไร้การกระพริบ &amp; เตือนอัจฉริยะเฉพาะตัว
- อัปเดตเฉพาะตัวเลข เส้นกราฟ และวงแหวนที่ค่าเปลี่ยนจริง ทำให้กดเมนู ปุ่มสลับ หรือสไลเดอร์ได้ทันทีใน **คลิกเดียว**
- **Smart Alert Override:** เมื่อค่าใดเกินเกณฑ์ที่ตั้งไว้ จะเปลี่ยนสีและกะพริบ **เฉพาะปุ่มจิ๋วตัวนั้น**

### 6. คีย์ลัดไม่ติด UIPI และโหมด Ghost คลิกทะลุ
- **`Ctrl+Alt+G`** (`RegisterHotKey`): เปิด/ปิดโหมด `WS_EX_TRANSPARENT` คลิกทะลุทั้งหมด
- **กด `Alt` ค้าง + เอาเมาส์ชี้**: โต้ตอบหรือลากแถบชั่วคราวได้แม้เปิด Auto-Ghost อยู่
- มีสวิตช์ **Peek Half-Hide** และ **Lock Edge Drag** แยกตามแต่ละโปรไฟล์

### 7. เสถียรภาพระยะยาว &amp; รองรับเครื่องหลายการ์ดจอ
- **ผลทดสอบรันจริงต่อเนื่อง 6.84 ชั่วโมง (~24,600 รอบ):** `edgegauge.exe` ใช้ RAM เพียง **`21.8 MB`** และ `edgegauge-sensor-svc.exe` ใช้ **`6.1 MB`** (`92` handles, `2` threads) ไม่มี Memory หรือ Handle Leak
- **จับคู่การ์ดจอ NVIDIA หลายใบแบบแม่นยำ:** ลบเงื่อนไขชื่อรุ่นตายตัว ใช้การ normalize ชื่อรุ่น + token overlap + ordinal fallback
- **บันทึก Config ปลอดภัยต่อหลายเธรดบน Windows:** ล็อกคิวด้วย `SAVE_LOCK` พร้อม retry และ copy fallback กันไฟล์ชนกัน
- **หน้า About & ระบบ Auto-Update จาก GitHub:** เช็กเวอร์ชันใหม่อัตโนมัติผ่าน **WinHTTP** (ไม่ต้องเพิ่ม TLS crate หนักๆ), แจ้งเตือนบน Titlebar/Sidebar/System Tray, แสดง Release Notes, ข้ามเวอร์ชันได้ และติดตั้งทับเงียบ `/S` พร้อมตรวจสอบ **SHA-256** และเปิดโปรแกรมกลับอัตโนมัติในคลิกเดียว พร้อมหน้าดู `MIT License` และ `THIRD_PARTY_NOTICES.md`

---

## ตารางเปรียบเทียบฟีเจอร์

| คุณสมบัติ | **EdgeGauge** | MSI Afterburner + RTSS | HWiNFO64 OSD | Rainmeter | TrafficMonitor | Xbox Game Bar |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **ลิขสิทธิ์ / ราคา** | **ฟรี (`MIT`)** | ฟรีแวร์ | ฟรี (ส่วนตัว) | ฟรี (`GPL-2.0`) | ฟรี (`MIT`) | ติดมากับ Windows |
| **หน้าจอหลักแบบ Zero-Admin** | ✅ | ⚠️ ต้องใช้ไดรเวอร์ | ⚠️ ต้องใช้ไดรเวอร์ | ✅ | ⚠️ เซนเซอร์จำกัด | ✅ |
| **ปลอดไดรเวอร์ `WinRing0.sys`** | ✅ PawnIO เซ็นรับรอง | ✅ | ✅ | ⚠️ แล้วแต่ปลั๊กอิน | ⚠️ แล้วแต่โหมด | ✅ |
| **Dual-Rail จิ๋ว (`30px` / `22px`) ดูด 4 ขอบ** | ✅ | ❌ ข้อความ OSD | ❌ ตารางข้อความ | ⚠️ ต้องแต่งเอง | ✅ แถบเดียว | ❌ กรอบใหญ่ |
| **สลับ `Desktop ↔ Fullscreen` + กฎรายแอป** | ✅ ในตัว | ⚠️ คีย์ลัดเอง | ❌ | ❌ | ❌ | ❌ |
| **วัด FPS &amp; `1% Low` ไร้การฉีด DLL** | ✅ `DxgKrnl` ETW | ❌ ฉีด DLL (`RTSS`) | ⚠️ ผ่าน RTSS | ❌ | ❌ | ✅ FPS พื้นฐาน |
| **แยกการ์ดจอ dGPU / iGPU / Multi-NVIDIA** | ✅ แยกวิดเจ็ต | ⚠️ ตั้งค่าเอง | ✅ | ⚠️ ปลั๊กอิน | ❌ | ❌ พื้นฐาน |
| **โหมดคลิกทะลุ (`Ctrl+Alt+G` + `Alt`)** | ✅ ในตัว | N/A | N/A | ⚠️ แก้สกินเอง | ✅ | ❌ |
| **คลิกกางแผงข้อมูลเต็มที่ Sync ตรงกัน** | ✅ ในตัว | ❌ | ❌ | ⚠️ ทำสกินเอง | ⚠️ Tooltip | ✅ |
| **การใช้ RAM โดยเฉลี่ย** | **~28 MB** (UI + Svc) | ~80–150 MB | ~60–120 MB | ~30–100 MB | ~15–25 MB | ~150–300 MB |

---

## สถาปัตยกรรมระบบ

```mermaid
flowchart TD
    UI["หน้าจอ Overlay &amp; Control Center (Tauri v2 + WebView2 · Strict CSP)<br/>rail (A) · rail_b (B) · flyout (แผงเต็ม) · settings (6 แท็บ)"]
    Main["edgegauge.exe (Zero-Admin · ~21.8 MB WS)<br/>ลาก Win32 SWP_NOACTIVATE · RegisterHotKey · Fullscreen Debounce · Mutex Config"]
    T1["Tier 1 Zero-Admin Collectors<br/>sysinfo · nvml-wrapper (Multi-GPU) · DXGI/PDH · GetIfTable2 · WLAN · ICMP · Core Audio · Power"]
    Pipe["Read-Only Named Pipe<br/>\\\\.\\pipe\\edgegauge_telemetry<br/>SDDL: BA/SY Full, IU Read-Only"]
    T2["edgegauge-sensor-svc.exe (Scheduled Task เสริม · ~6.1 MB WS)<br/>PawnIO IntelMSR / RAPL · HWiNFO/LHM · NVMe SMART · ETW DxgKrnl FPS &amp; 1% Low"]
    Cfg["%LOCALAPPDATA%\\EdgeGauge\\config.json<br/>Atomic Save + Retry/Copy Fallback"]

    UI <--> Main
    Main --> T1
    Main <--> Cfg
    T2 --> Pipe
    Pipe --> Main
```

---

## ดาวน์โหลดและติดตั้ง

### แนะนำ: ตัวติดตั้ง Per-User สำหรับ Windows (`v0.5.0`)
ดาวน์โหลดได้จาก [**GitHub Releases (v0.5.0)**](https://github.com/yutthaphon/EdgeGauge/releases/latest) *(ไม่ต้องใช้สิทธิ์ Administrator — ติดตั้งลง `%LOCALAPPDATA%\Programs\EdgeGauge\`)*:

| ไฟล์ | ขนาด | รายละเอียด |
|---|---:|---|
| [**`EdgeGauge_0.5.0_x64-setup.exe`**](https://github.com/yutthaphon/EdgeGauge/releases/download/v0.5.0/EdgeGauge_0.5.0_x64-setup.exe) | `2.40 MB` | ตัวติดตั้งและถอนการติดตั้ง NSIS (รวม `edgegauge.exe` + `edgegauge-sensor-svc.exe`, หน้า About & อัปเดตเงียบ `/S` ตรวจ SHA-256, ช็อตคัต Start Menu / Desktop, ตัวเลือกเปิดพร้อม Windows และลบ Scheduled Task แบบรอจบด้วย `ExecShellWait`) |
| [`EdgeGauge_0.5.0_x64-setup.exe.sha256`](https://github.com/yutthaphon/EdgeGauge/releases/download/v0.5.0/EdgeGauge_0.5.0_x64-setup.exe.sha256) | — | ค่า SHA-256 (`2eb94aee965904b529dd16699e20d6710757ae9380d65ab45bc8e0cf14408f47`) |

> **เซนเซอร์ CPU Intel ขั้นสูง (ไม่บังคับ):** ติดตั้งไดรเวอร์ [PawnIO](https://github.com/namazso/PawnIO) แยกต่างหากหากต้องการอ่านอุณหภูมิ Package และค่าพลังงาน RAPL ผ่าน MSR โดยตรง ส่วนเซนเซอร์ Tier 1 ทั้งหมดใช้งานได้ทันทีโดยไม่ต้องลง PawnIO หรือสิทธิ์ Admin

#### การติดตั้งแบบ Silent และคำสั่ง CLI ของ Helper
```powershell
# ติดตั้งหรืออัปเกรดแบบเงียบ (ไม่เด้ง UAC)
.\EdgeGauge_0.5.0_x64-setup.exe /S

# คำสั่งควบคุมตัวช่วยเซนเซอร์ Tier 2
"$env:LOCALAPPDATA\Programs\EdgeGauge\edgegauge-sensor-svc.exe" --once            # อ่านค่า JSON 1 รอบ
"$env:LOCALAPPDATA\Programs\EdgeGauge\edgegauge-sensor-svc.exe" --install-task    # ลงทะเบียน Task แบบขอ UAC ครั้งเดียว
"$env:LOCALAPPDATA\Programs\EdgeGauge\edgegauge-sensor-svc.exe" --uninstall-task  # ลบ Scheduled Task
"$env:LOCALAPPDATA\Programs\EdgeGauge\edgegauge-sensor-svc.exe" --stop            # สั่งปิดตัวช่วยอย่างเรียบร้อย
```

---

## การ Build จากซอร์สโค้ด

### สิ่งที่ต้องมี
- Windows 10 (2004+) / Windows 11 (`x64`)
- Rust stable toolchain (`x86_64-pc-windows-msvc` + Visual Studio C++ Build Tools)
- [Bun](https://bun.sh/) (`v1.2+`)
- [NSIS 3.x](https://nsis.sourceforge.io/) *(สำหรับแพ็กไฟล์ติดตั้ง `.exe`)*

### ขั้นตอน
```powershell
# 1. โคลนโปรเจกต์
git clone https://github.com/yutthaphon/EdgeGauge.git
cd EdgeGauge

# 2. Build ส่วน UI (จำเป็นสำหรับ custom-protocol check ใน build.rs)
bun run build

# 3. รัน Unit Tests (23/23 ผ่าน) และตรวจสอบด้วย Clippy (0 warnings)
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings

# 4. คอมไพล์ไฟล์ Release
cargo build --release --workspace

# 5. ย้ายไฟล์เข้า dist/ และสร้างตัวติดตั้ง NSIS พร้อม .sha256
New-Item -ItemType Directory -Force -Path dist | Out-Null
Copy-Item target\release\edgegauge.exe dist\edgegauge.exe -Force
Copy-Item target\release\edgegauge-sensor-svc.exe dist\edgegauge-sensor-svc.exe -Force
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-installer.ps1
```

---

## ลิขสิทธิ์และโอเพนซอร์สที่ใช้ร่วมกัน

- **EdgeGauge:** เผยแพร่ภายใต้สัญญาอนุญาต [**MIT License**](LICENSE) (`Copyright (c) 2026 Yutthaphon Inchaiya`)
- **โมดูล PawnIO `IntelMSR` (`LGPL-2.1-or-later`):** ดูรายละเอียดเครดิต ลิงก์ต้นทาง ([`namazso/PawnIO.Modules`](https://github.com/namazso/PawnIO.Modules)) และวิธีนำไฟล์ `IntelMSR.bin` มาแทนที่ภายนอกได้โดยไม่ต้องคอมไพล์ EdgeGauge ใหม่ใน [**`THIRD_PARTY_NOTICES.md`**](THIRD_PARTY_NOTICES.md)
- **ไลบรารี Rust หลัก:** [Tauri v2](https://tauri.app/), [`windows-rs`](https://github.com/microsoft/windows-rs), [`sysinfo`](https://github.com/GuillaumeGomez/sysinfo), [`nvml-wrapper`](https://github.com/Cldfire/nvml-wrapper), [`parking_lot`](https://github.com/Amanieu/parking_lot), [`serde`](https://serde.rs/), และ [`dirs`](https://github.com/dirs-dev/dirs-rs)
