use crate::config::AlertThresholds;
use crate::win32_ext::is_tier2_task_installed;
use nvml_wrapper::enum_wrappers::device::{Clock, TemperatureSensor};
use nvml_wrapper::Nvml;
use parking_lot::Mutex;
use serde::{Deserialize, Serialize};
use std::cell::Cell;
use std::collections::{HashMap, VecDeque};
use std::ffi::c_void;
use std::io::{BufRead, BufReader};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use windows::core::PCWSTR;
use windows::Win32::Foundation::{CloseHandle, GENERIC_READ, HANDLE, INVALID_HANDLE_VALUE, LUID};
use windows::Win32::Graphics::Dxgi::{
    CreateDXGIFactory1, IDXGIFactory1, DXGI_ADAPTER_FLAG_SOFTWARE,
};
use windows::Win32::Media::Audio::Endpoints::IAudioEndpointVolume;
use windows::Win32::Media::Audio::{
    eCapture, eConsole, eRender, IMMDeviceEnumerator, MMDeviceEnumerator,
};
use windows::Win32::NetworkManagement::IpHelper::{
    FreeMibTable, GetIfTable2, IcmpCloseHandle, IcmpCreateFile, IcmpSendEcho, ICMP_ECHO_REPLY,
    MIB_IF_TABLE2,
};
use windows::Win32::NetworkManagement::Ndis::IfOperStatusUp;
use windows::Win32::NetworkManagement::WiFi::{
    wlan_interface_state_connected, wlan_intf_opcode_current_connection, WlanCloseHandle,
    WlanEnumInterfaces, WlanFreeMemory, WlanOpenHandle, WlanQueryInterface,
    WLAN_CONNECTION_ATTRIBUTES, WLAN_INTERFACE_INFO_LIST,
};
use windows::Win32::Storage::FileSystem::{
    CreateFileW, FILE_ATTRIBUTE_NORMAL, FILE_SHARE_READ, FILE_SHARE_WRITE, OPEN_EXISTING,
};
use windows::Win32::System::Com::{
    CoCreateInstance, CoInitializeEx, CLSCTX_ALL, COINIT_APARTMENTTHREADED,
};
use windows::Win32::System::Ioctl::{
    PropertyStandardQuery, StorageDeviceTemperatureProperty, IOCTL_STORAGE_GET_DEVICE_NUMBER,
    IOCTL_STORAGE_QUERY_PROPERTY, STORAGE_DEVICE_NUMBER, STORAGE_PROPERTY_QUERY,
    STORAGE_TEMPERATURE_DATA_DESCRIPTOR,
};
use windows::Win32::System::Performance::{
    PdhAddEnglishCounterW, PdhCloseQuery, PdhCollectQueryData, PdhGetFormattedCounterArrayW,
    PdhOpenQueryW, PDH_FMT_COUNTERVALUE_ITEM_W, PDH_FMT_DOUBLE,
};
use windows::Win32::System::Power::{
    CallNtPowerInformation, GetSystemPowerStatus, SystemBatteryState, SYSTEM_BATTERY_STATE,
    SYSTEM_POWER_STATUS,
};
use windows::Win32::System::SystemInformation::GetLocalTime;
use windows::Win32::System::IO::DeviceIoControl;
use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId};

thread_local! {
    static COM_INITIALIZED: Cell<bool> = const { Cell::new(false) };
}

const PIPE_NAME: &str = r"\\.\pipe\edgegauge_telemetry";

#[derive(Debug, Clone, Serialize)]
pub struct ProcessMem {
    pub name: String,
    pub ram_mb: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct GpuMetric {
    pub id: String,
    pub index: usize,
    pub name: String,
    pub short_name: String,
    pub is_discrete: bool,
    pub load_pct: f32,
    pub temp_c: Option<f32>,
    pub vram_used_mb: f32,
    pub vram_total_mb: f32,
    pub power_w: Option<f32>,
    pub power_limit_w: Option<f32>,
    pub clock_mhz: Option<u32>,
    pub max_clock_mhz: Option<u32>,
}

#[derive(Debug, Clone, Serialize)]
pub struct ForegroundAppMetric {
    pub pid: u32,
    pub name: String,
    pub short_name: String,
    pub cpu_pct: f32,
    pub ram_mb: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct WifiMetric {
    pub ssid: String,
    pub signal_pct: u32,
    pub rssi_dbm: i32,
    pub rx_mbps: f32,
    pub tx_mbps: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct AudioMetric {
    pub volume_pct: f32,
    pub muted: bool,
    pub mic_pct: Option<f32>,
    pub mic_muted: Option<bool>,
}

#[derive(Debug, Clone, Default)]
struct PingStats {
    latest_ms: Option<u32>,
    jitter_ms: Option<f32>,
    loss_pct: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct DiskMetric {
    pub id: String,
    pub mount: String,
    pub label: String,
    pub free_bytes: u64,
    pub total_bytes: u64,
    pub used_pct: f32,
    pub temp_c: Option<f32>,
    pub read_bps: f64,
    pub write_bps: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct NetMetric {
    pub id: String,
    pub name: String,
    pub short_name: String,
    pub is_virtual: bool,
    pub down_bps: f64,
    pub up_bps: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct BatteryMetric {
    pub pct: f32,
    pub charging: bool,
    pub ac_online: bool,
    pub rate_w: Option<f32>,
}

#[derive(Debug, Clone, Serialize)]
pub struct WidgetCatalogItem {
    pub id: String,
    pub category: String,
    pub label: String,
    pub tag: String,
    pub orb_val: String,
    pub chip_val: String,
    pub mgr_val: String,
    pub pct: f32,
    pub color: String,
    pub alert: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct TelemetrySnapshot {
    pub timestamp_ms: u64,
    pub cpu_load_pct: f32,
    pub cpu_temp_c: Option<f32>,
    pub cpu_clock_ghz: Option<f32>,
    pub cpu_avg_clock_ghz: Option<f32>,
    pub cpu_power_w: Option<f32>,
    pub ram_used_gb: f32,
    pub ram_total_gb: f32,
    pub ram_pct: f32,
    pub swap_used_gb: f32,
    pub swap_total_gb: f32,
    pub swap_pct: f32,
    pub self_cpu_pct: f32,
    pub self_ram_mb: f32,
    pub foreground_app: Option<ForegroundAppMetric>,
    pub top_processes: Vec<ProcessMem>,
    pub gpus: Vec<GpuMetric>,
    pub disks: Vec<DiskMetric>,
    pub disk_read_bps: f64,
    pub disk_write_bps: f64,
    pub nets: Vec<NetMetric>,
    pub net_history_down_bps: Vec<f64>,
    pub net_history_up_bps: Vec<f64>,
    pub session_down_bytes: u64,
    pub session_up_bytes: u64,
    pub wifi: Option<WifiMetric>,
    pub battery: Option<BatteryMetric>,
    pub ping_ms: Option<u32>,
    pub ping_jitter_ms: Option<f32>,
    pub packet_loss_pct: f32,
    pub fps: Option<u32>,
    pub frametime_ms: Option<f32>,
    pub fps_1pct_low: Option<u32>,
    pub frametime_p99_ms: Option<f32>,
    pub etw_active: bool,
    pub audio: Option<AudioMetric>,
    pub uptime_secs: u64,
    pub local_time_hhmm: String,
    pub local_time_full: String,
    pub pawnio_detected: bool,
    pub tier2_connected: bool,
    pub tier2_source: Option<String>,
    pub tier2_task_installed: bool,
    pub catalog: Vec<WidgetCatalogItem>,
}

#[derive(Debug, Clone, Deserialize, Default)]
struct Tier2Payload {
    source: String,
    cpu_temp_c: Option<f32>,
    #[serde(default)]
    cpu_power_w: Option<f32>,
    nvme_temps_c: HashMap<String, f32>,
    #[serde(default)]
    fps: Option<u32>,
    #[serde(default)]
    frametime_ms: Option<f32>,
    #[serde(default)]
    fps_1pct_low: Option<u32>,
    #[serde(default)]
    frametime_p99_ms: Option<f32>,
    #[serde(default)]
    etw_active: bool,
    #[serde(default)]
    pawnio_detected: bool,
}

struct DiscoveredGpu {
    id: String,
    index: usize,
    name: String,
    short_name: String,
    is_discrete: bool,
    luid_key: String,
    dedicated_total_mb: f32,
    shared_total_mb: f32,
}

struct NetPrev {
    in_octets: u64,
    out_octets: u64,
    at: Instant,
}

#[derive(Default)]
struct PdhSample {
    util_by_luid: HashMap<String, f32>,
    ded_by_luid: HashMap<String, f32>,
    shr_by_luid: HashMap<String, f32>,
    thermal_c: Option<f32>,
    disk_read: HashMap<String, f64>,
    disk_write: HashMap<String, f64>,
    cpu_peak_ghz: Option<f32>,
    cpu_avg_ghz: Option<f32>,
}

struct PdhMonitor {
    query: isize,
    eng_counter: isize,
    ded_counter: isize,
    shr_counter: isize,
    tz_counter: isize,
    disk_read_counter: isize,
    disk_write_counter: isize,
    cpu_freq_counter: isize,
    cpu_perf_counter: isize,
}

unsafe impl Send for PdhMonitor {}

impl PdhMonitor {
    fn new() -> Option<Self> {
        unsafe {
            let mut query = 0isize;
            if PdhOpenQueryW(None, 0, &mut query) != 0 {
                return None;
            }
            let eng_path = to_wide(r"\GPU Engine(*)\Utilization Percentage");
            let ded_path = to_wide(r"\GPU Adapter Memory(*)\Dedicated Usage");
            let shr_path = to_wide(r"\GPU Adapter Memory(*)\Shared Usage");
            let tz_path = to_wide(r"\Thermal Zone Information(*)\High Precision Temperature");
            let dr_path = to_wide(r"\LogicalDisk(*)\Disk Read Bytes/sec");
            let dw_path = to_wide(r"\LogicalDisk(*)\Disk Write Bytes/sec");
            let cf_path = to_wide(r"\Processor Information(*)\Processor Frequency");
            let cp_path = to_wide(r"\Processor Information(*)\% Processor Performance");
            let mut eng_counter = 0isize;
            let mut ded_counter = 0isize;
            let mut shr_counter = 0isize;
            let mut tz_counter = 0isize;
            let mut disk_read_counter = 0isize;
            let mut disk_write_counter = 0isize;
            let mut cpu_freq_counter = 0isize;
            let mut cpu_perf_counter = 0isize;
            let _ = PdhAddEnglishCounterW(query, PCWSTR(eng_path.as_ptr()), 0, &mut eng_counter);
            let _ = PdhAddEnglishCounterW(query, PCWSTR(ded_path.as_ptr()), 0, &mut ded_counter);
            let _ = PdhAddEnglishCounterW(query, PCWSTR(shr_path.as_ptr()), 0, &mut shr_counter);
            let _ = PdhAddEnglishCounterW(query, PCWSTR(tz_path.as_ptr()), 0, &mut tz_counter);
            let _ = PdhAddEnglishCounterW(query, PCWSTR(dr_path.as_ptr()), 0, &mut disk_read_counter);
            let _ = PdhAddEnglishCounterW(query, PCWSTR(dw_path.as_ptr()), 0, &mut disk_write_counter);
            let _ = PdhAddEnglishCounterW(query, PCWSTR(cf_path.as_ptr()), 0, &mut cpu_freq_counter);
            let _ = PdhAddEnglishCounterW(query, PCWSTR(cp_path.as_ptr()), 0, &mut cpu_perf_counter);
            let _ = PdhCollectQueryData(query);
            Some(Self {
                query,
                eng_counter,
                ded_counter,
                shr_counter,
                tz_counter,
                disk_read_counter,
                disk_write_counter,
                cpu_freq_counter,
                cpu_perf_counter,
            })
        }
    }

    fn sample(&self) -> PdhSample {
        let mut out = PdhSample::default();
        unsafe {
            if PdhCollectQueryData(self.query) != 0 {
                return out;
            }
            if self.eng_counter != 0 {
                for (name, val) in read_pdh_array(self.eng_counter) {
                    if let Some(luid) = extract_luid_key(&name) {
                        *out.util_by_luid.entry(luid).or_insert(0.0) += val as f32;
                    }
                }
                for v in out.util_by_luid.values_mut() {
                    *v = v.clamp(0.0, 100.0);
                }
            }
            if self.ded_counter != 0 {
                for (name, val) in read_pdh_array(self.ded_counter) {
                    if let Some(luid) = extract_luid_key(&name) {
                        *out.ded_by_luid.entry(luid).or_insert(0.0) += (val / (1024.0 * 1024.0)) as f32;
                    }
                }
            }
            if self.shr_counter != 0 {
                for (name, val) in read_pdh_array(self.shr_counter) {
                    if let Some(luid) = extract_luid_key(&name) {
                        *out.shr_by_luid.entry(luid).or_insert(0.0) += (val / (1024.0 * 1024.0)) as f32;
                    }
                }
            }
            if self.tz_counter != 0 {
                for (_name, val) in read_pdh_array(self.tz_counter) {
                    let c = (val / 10.0) - 273.15;
                    if (10.0..=120.0).contains(&c) {
                        let cf = c as f32;
                        out.thermal_c = Some(out.thermal_c.map(|prev| prev.max(cf)).unwrap_or(cf));
                    }
                }
            }
            if self.disk_read_counter != 0 {
                for (name, val) in read_pdh_array(self.disk_read_counter) {
                    if let Some(key) = normalize_disk_instance(&name) {
                        out.disk_read.insert(key, val.max(0.0));
                    }
                }
            }
            if self.disk_write_counter != 0 {
                for (name, val) in read_pdh_array(self.disk_write_counter) {
                    if let Some(key) = normalize_disk_instance(&name) {
                        out.disk_write.insert(key, val.max(0.0));
                    }
                }
            }
            if self.cpu_freq_counter != 0 && self.cpu_perf_counter != 0 {
                let mut freqs: HashMap<String, f64> = HashMap::new();
                for (name, val) in read_pdh_array(self.cpu_freq_counter) {
                    let lower = name.trim().to_lowercase();
                    if !lower.contains("_total") && val > 100.0 {
                        freqs.insert(lower, val);
                    }
                }
                let mut sum_ghz = 0.0f64;
                let mut count = 0usize;
                let mut peak_ghz = 0.0f64;
                for (name, perf) in read_pdh_array(self.cpu_perf_counter) {
                    let lower = name.trim().to_lowercase();
                    if lower.contains("_total") {
                        continue;
                    }
                    if let Some(&freq_mhz) = freqs.get(&lower) {
                        let ghz = (freq_mhz * (perf / 100.0)) / 1000.0;
                        if (0.2..=8.5).contains(&ghz) {
                            sum_ghz += ghz;
                            count += 1;
                            if ghz > peak_ghz {
                                peak_ghz = ghz;
                            }
                        }
                    }
                }
                if count > 0 {
                    out.cpu_peak_ghz = Some(peak_ghz as f32);
                    out.cpu_avg_ghz = Some((sum_ghz / count as f64) as f32);
                }
            }
        }
        out
    }
}

fn normalize_disk_instance(name: &str) -> Option<String> {
    let trimmed = name.trim().trim_end_matches('\\').to_uppercase();
    if trimmed.is_empty() || trimmed == "_TOTAL" || trimmed.starts_with("HARDDISKVOLUME") {
        return None;
    }
    if trimmed.len() == 2 && trimmed.ends_with(':') {
        Some(trimmed)
    } else {
        None
    }
}

impl Drop for PdhMonitor {
    fn drop(&mut self) {
        if self.query != 0 {
            unsafe {
                let _ = PdhCloseQuery(self.query);
            }
        }
    }
}

unsafe fn read_pdh_array(counter: isize) -> Vec<(String, f64)> {
    let mut buf_size = 0u32;
    let mut item_count = 0u32;
    let _ = PdhGetFormattedCounterArrayW(
        counter,
        PDH_FMT_DOUBLE,
        &mut buf_size,
        &mut item_count,
        None,
    );
    if buf_size == 0 || item_count == 0 {
        return Vec::new();
    }
    let mut raw = vec![0u8; buf_size as usize];
    let items_ptr = raw.as_mut_ptr() as *mut PDH_FMT_COUNTERVALUE_ITEM_W;
    if PdhGetFormattedCounterArrayW(
        counter,
        PDH_FMT_DOUBLE,
        &mut buf_size,
        &mut item_count,
        Some(items_ptr),
    ) != 0
    {
        return Vec::new();
    }
    let items = std::slice::from_raw_parts(items_ptr, item_count as usize);
    let mut out = Vec::with_capacity(items.len());
    for item in items {
        if item.FmtValue.CStatus != 0 {
            continue;
        }
        let name = if item.szName.is_null() {
            String::new()
        } else {
            item.szName.to_string().unwrap_or_default()
        };
        out.push((name, item.FmtValue.Anonymous.doubleValue));
    }
    out
}

fn extract_luid_key(instance: &str) -> Option<String> {
    let lower = instance.to_lowercase();
    let idx = lower.find("luid_")?;
    let rest = &lower[idx + 5..];
    let mut parts = rest.split('_');
    let high = parts.next()?;
    let low = parts.next()?;
    Some(format!("{high}_{low}"))
}

fn format_luid(luid: LUID) -> String {
    format!("0x{:08x}_0x{:08x}", luid.HighPart as u32, luid.LowPart)
}

fn to_wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

fn discover_dxgi_gpus() -> Vec<DiscoveredGpu> {
    let mut out = Vec::new();
    unsafe {
        let Ok(factory) = CreateDXGIFactory1::<IDXGIFactory1>() else {
            return out;
        };
        let mut idx = 0u32;
        while let Ok(adapter) = factory.EnumAdapters1(idx) {
            idx += 1;
            let Ok(desc) = adapter.GetDesc1() else {
                continue;
            };
            if (desc.Flags & DXGI_ADAPTER_FLAG_SOFTWARE.0 as u32) != 0 {
                continue;
            }
            let name_len = desc
                .Description
                .iter()
                .position(|&c| c == 0)
                .unwrap_or(desc.Description.len());
            let name = String::from_utf16_lossy(&desc.Description[..name_len])
                .trim()
                .to_string();
            let lower = name.to_lowercase();
            let is_discrete = lower.contains("nvidia")
                || lower.contains("geforce")
                || lower.contains("rtx")
                || lower.contains("gtx")
                || lower.contains("radeon rx")
                || lower.contains("arc a");
            let short_name = if lower.contains("rtx") {
                "RTX".to_string()
            } else if lower.contains("gtx") {
                "GTX".to_string()
            } else if lower.contains("uhd") || lower.contains("iris") {
                "iGPU".to_string()
            } else if lower.contains("radeon") {
                "AMD".to_string()
            } else {
                format!("GPU{idx}")
            };
            let gpu_idx = out.len();
            out.push(DiscoveredGpu {
                id: format!("gpu_{gpu_idx}"),
                index: gpu_idx,
                name,
                short_name,
                is_discrete,
                luid_key: format_luid(desc.AdapterLuid),
                dedicated_total_mb: (desc.DedicatedVideoMemory as f64 / (1024.0 * 1024.0)) as f32,
                shared_total_mb: (desc.SharedSystemMemory as f64 / (1024.0 * 1024.0)) as f32,
            });
        }
    }
    out.sort_by_key(|g| !g.is_discrete);
    for (i, g) in out.iter_mut().enumerate() {
        g.index = i;
        g.id = format!("gpu_{i}");
    }
    out
}

fn read_zero_admin_nvme_temps() -> HashMap<String, f32> {
    let mut temps = HashMap::new();
    for idx in 0..8 {
        let path = format!(r"\\.\PhysicalDrive{idx}");
        let wide = to_wide(&path);
        unsafe {
            let Ok(h) = CreateFileW(
                PCWSTR(wide.as_ptr()),
                0,
                FILE_SHARE_READ | FILE_SHARE_WRITE,
                None,
                OPEN_EXISTING,
                FILE_ATTRIBUTE_NORMAL,
                HANDLE::default(),
            ) else {
                continue;
            };
            if h == INVALID_HANDLE_VALUE {
                continue;
            }
            let mut query = STORAGE_PROPERTY_QUERY {
                PropertyId: StorageDeviceTemperatureProperty,
                QueryType: PropertyStandardQuery,
                AdditionalParameters: [0; 1],
            };
            let mut out_buf = [0u8; 512];
            let mut bytes_returned = 0u32;
            let ok = DeviceIoControl(
                h,
                IOCTL_STORAGE_QUERY_PROPERTY,
                Some(&mut query as *mut _ as *const c_void),
                std::mem::size_of::<STORAGE_PROPERTY_QUERY>() as u32,
                Some(out_buf.as_mut_ptr() as *mut c_void),
                out_buf.len() as u32,
                Some(&mut bytes_returned),
                None,
            );
            let _ = CloseHandle(h);
            if ok.is_ok()
                && bytes_returned as usize
                    >= std::mem::size_of::<STORAGE_TEMPERATURE_DATA_DESCRIPTOR>()
            {
                let desc = &*(out_buf.as_ptr() as *const STORAGE_TEMPERATURE_DATA_DESCRIPTOR);
                if desc.InfoCount > 0 {
                    let temp = desc.TemperatureInfo[0].Temperature;
                    if (5..=120).contains(&temp) {
                        temps.insert(format!("pd{idx}"), temp as f32);
                    }
                }
            }
        }
    }
    temps
}

fn map_mount_to_physical_drive(mount: &str) -> Option<u32> {
    let letter = mount.trim_end_matches('\\');
    if letter.is_empty() {
        return None;
    }
    let path = format!(r"\\.\{letter}");
    let wide = to_wide(&path);
    unsafe {
        let h = CreateFileW(
            PCWSTR(wide.as_ptr()),
            0,
            FILE_SHARE_READ | FILE_SHARE_WRITE,
            None,
            OPEN_EXISTING,
            FILE_ATTRIBUTE_NORMAL,
            HANDLE::default(),
        )
        .ok()?;
        if h == INVALID_HANDLE_VALUE {
            return None;
        }
        let mut dev_num = STORAGE_DEVICE_NUMBER::default();
        let mut bytes_returned = 0u32;
        let ok = DeviceIoControl(
            h,
            IOCTL_STORAGE_GET_DEVICE_NUMBER,
            None,
            0,
            Some(&mut dev_num as *mut _ as *mut c_void),
            std::mem::size_of::<STORAGE_DEVICE_NUMBER>() as u32,
            Some(&mut bytes_returned),
            None,
        );
        let _ = CloseHandle(h);
        if ok.is_ok() {
            Some(dev_num.DeviceNumber)
        } else {
            None
        }
    }
}

pub struct SensorEngine {
    sys: sysinfo::System,
    disks: sysinfo::Disks,
    own_pid: sysinfo::Pid,
    nvml: Option<Nvml>,
    gpus: Vec<DiscoveredGpu>,
    pdh: Option<PdhMonitor>,
    net_prev: HashMap<u64, NetPrev>,
    hist_down: VecDeque<f64>,
    hist_up: VecDeque<f64>,
    session_down_bytes: u64,
    session_up_bytes: u64,
    ping_stats: Arc<Mutex<PingStats>>,
    stop_flag: Arc<AtomicBool>,
    tier2_cache: Option<Tier2Payload>,
    tier2_last_read: Instant,
    nvme_local_cache: HashMap<String, f32>,
    nvme_last_read: Instant,
    wifi_cache: Option<WifiMetric>,
    wifi_last_read: Instant,
    audio_cache: Option<AudioMetric>,
    audio_last_read: Instant,
    mount_pd_map: HashMap<String, u32>,
    task_installed_cache: bool,
    pawnio_local_cache: bool,
    task_last_checked: Instant,
}

fn check_pawnio_dll_local() -> bool {
    if let Ok(pf) = std::env::var("ProgramFiles") {
        if std::path::Path::new(&pf).join("PawnIO").join("PawnIOLib.dll").exists() {
            return true;
        }
    }
    if std::path::Path::new(r"C:\Program Files\PawnIO\PawnIOLib.dll").exists() {
        return true;
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            if dir.join("PawnIOLib.dll").exists() {
                return true;
            }
        }
    }
    false
}

impl SensorEngine {
    pub fn new(own_pid: u32) -> Self {
        let mut sys = sysinfo::System::new_all();
        sys.refresh_cpu_usage();
        sys.refresh_memory();
        let disks = sysinfo::Disks::new_with_refreshed_list();
        let nvml = Nvml::init().ok();
        let gpus = discover_dxgi_gpus();
        let pdh = PdhMonitor::new();

        let ping_stats = Arc::new(Mutex::new(PingStats::default()));
        let stop_flag = Arc::new(AtomicBool::new(false));
        spawn_ping_thread(Arc::clone(&ping_stats), Arc::clone(&stop_flag));

        let mut mount_pd_map = HashMap::new();
        for d in disks.iter() {
            let mount = d.mount_point().to_string_lossy().trim_end_matches('\\').to_string();
            if let Some(pd) = map_mount_to_physical_drive(&mount) {
                mount_pd_map.insert(mount, pd);
            }
        }

        let mut engine = Self {
            sys,
            disks,
            own_pid: sysinfo::Pid::from_u32(own_pid),
            nvml,
            gpus,
            pdh,
            net_prev: HashMap::new(),
            hist_down: VecDeque::from(vec![0.0; 24]),
            hist_up: VecDeque::from(vec![0.0; 24]),
            session_down_bytes: 0,
            session_up_bytes: 0,
            ping_stats,
            stop_flag,
            tier2_cache: None,
            tier2_last_read: Instant::now() - Duration::from_secs(10),
            nvme_local_cache: HashMap::new(),
            nvme_last_read: Instant::now() - Duration::from_secs(10),
            wifi_cache: None,
            wifi_last_read: Instant::now() - Duration::from_secs(10),
            audio_cache: None,
            audio_last_read: Instant::now() - Duration::from_secs(10),
            mount_pd_map,
            task_installed_cache: false,
            pawnio_local_cache: check_pawnio_dll_local(),
            task_last_checked: Instant::now() - Duration::from_secs(30),
        };
        let _ = engine.sample_networks();
        engine
    }

    pub fn running_app_exes(&mut self) -> Vec<String> {
        self.sys
            .refresh_processes(sysinfo::ProcessesToUpdate::All, true);
        let mut names: std::collections::BTreeSet<String> = std::collections::BTreeSet::new();
        for proc_ in self.sys.processes().values() {
            let name = proc_.name().to_string_lossy().trim().to_lowercase();
            if name.is_empty() || !name.ends_with(".exe") {
                continue;
            }
            if matches!(
                name.as_str(),
                "smss.exe"
                    | "csrss.exe"
                    | "wininit.exe"
                    | "services.exe"
                    | "lsass.exe"
                    | "svchost.exe"
                    | "fontdrvhost.exe"
                    | "dwm.exe"
                    | "winlogon.exe"
                    | "conhost.exe"
                    | "audiodg.exe"
                    | "edgegauge.exe"
                    | "edgegauge-sensor-svc.exe"
                    | "explorer.exe"
                    | "searchhost.exe"
                    | "startmenuexperiencehost.exe"
                    | "shellexperiencehost.exe"
                    | "textinputhost.exe"
                    | "widgets.exe"
            ) {
                continue;
            }
            names.insert(name);
        }
        names.into_iter().collect()
    }

    pub fn available_widget_ids(&mut self) -> Vec<String> {
        let snap = self.sample(&AlertThresholds::default());
        snap.catalog.into_iter().map(|c| c.id).collect()
    }

    pub fn sample(&mut self, alerts: &AlertThresholds) -> TelemetrySnapshot {
        self.sys.refresh_cpu_usage();
        self.sys.refresh_memory();
        self.sys
            .refresh_processes(sysinfo::ProcessesToUpdate::All, true);
        self.disks.refresh(true);

        if self.tier2_last_read.elapsed() >= Duration::from_secs(2) {
            self.tier2_cache = try_read_tier2_pipe();
            self.tier2_last_read = Instant::now();
        }
        if self.nvme_last_read.elapsed() >= Duration::from_secs(3) {
            self.nvme_local_cache = read_zero_admin_nvme_temps();
            self.nvme_last_read = Instant::now();
        }
        if self.wifi_last_read.elapsed() >= Duration::from_secs(2) {
            self.wifi_cache = sample_wifi();
            self.wifi_last_read = Instant::now();
        }
        if self.audio_last_read.elapsed() >= Duration::from_secs(1) {
            self.audio_cache = sample_audio();
            self.audio_last_read = Instant::now();
        }
        if self.task_last_checked.elapsed() >= Duration::from_secs(10) {
            self.task_installed_cache = is_tier2_task_installed();
            self.pawnio_local_cache = check_pawnio_dll_local();
            self.task_last_checked = Instant::now();
        }

        let pdh_s = self.pdh.as_ref().map(|p| p.sample()).unwrap_or_default();

        let tier2_connected = self.tier2_cache.is_some();
        let tier2_source = self.tier2_cache.as_ref().map(|t| t.source.clone());
        let tier2_cpu_temp = self.tier2_cache.as_ref().and_then(|t| t.cpu_temp_c);
        let cpu_power_w = self.tier2_cache.as_ref().and_then(|t| t.cpu_power_w);
        // Prefer Tier 2 package temp (HWiNFO/PawnIO/LHM); fall back to native zero-admin ACPI Thermal Zone!
        let cpu_temp_c = tier2_cpu_temp.or(pdh_s.thermal_c);
        let cpu_clock_ghz = pdh_s.cpu_peak_ghz;
        let cpu_avg_clock_ghz = pdh_s.cpu_avg_ghz;
        let pawnio_detected = self
            .tier2_cache
            .as_ref()
            .map(|t| t.pawnio_detected)
            .unwrap_or(false)
            || self.pawnio_local_cache;

        // Merge NVMe temperatures (Tier 2 preferred, zero-admin IOCTL fallback)
        let mut merged_nvme = self.nvme_local_cache.clone();
        if let Some(t2) = &self.tier2_cache {
            for (k, v) in &t2.nvme_temps_c {
                merged_nvme.insert(k.clone(), *v);
            }
        }

        let fps = self.tier2_cache.as_ref().and_then(|t| t.fps);
        let frametime_ms = self.tier2_cache.as_ref().and_then(|t| t.frametime_ms);
        let fps_1pct_low = self.tier2_cache.as_ref().and_then(|t| t.fps_1pct_low);
        let frametime_p99_ms = self.tier2_cache.as_ref().and_then(|t| t.frametime_p99_ms);
        let etw_active = self.tier2_cache.as_ref().map(|t| t.etw_active).unwrap_or(false);

        let cpu_load_pct = self.sys.global_cpu_usage().clamp(0.0, 100.0);
        let ram_total_bytes = self.sys.total_memory() as f64;
        let ram_used_bytes = self.sys.used_memory() as f64;
        let ram_total_gb = (ram_total_bytes / (1024.0 * 1024.0 * 1024.0)) as f32;
        let ram_used_gb = (ram_used_bytes / (1024.0 * 1024.0 * 1024.0)) as f32;
        let ram_pct = if ram_total_bytes > 0.0 {
            ((ram_used_bytes / ram_total_bytes) * 100.0) as f32
        } else {
            0.0
        };

        let swap_total_bytes = self.sys.total_swap() as f64;
        let swap_used_bytes = self.sys.used_swap() as f64;
        let swap_total_gb = (swap_total_bytes / (1024.0 * 1024.0 * 1024.0)) as f32;
        let swap_used_gb = (swap_used_bytes / (1024.0 * 1024.0 * 1024.0)) as f32;
        let swap_pct = if swap_total_bytes > 0.0 {
            ((swap_used_bytes / swap_total_bytes) * 100.0).clamp(0.0, 100.0) as f32
        } else {
            0.0
        };

        let num_cpus = self.sys.cpus().len().max(1) as f32;
        let fg_pid = unsafe {
            let fg = GetForegroundWindow();
            if fg.0.is_null() {
                0
            } else {
                let mut pid = 0u32;
                GetWindowThreadProcessId(fg, Some(&mut pid));
                pid
            }
        };
        let foreground_app = if fg_pid != 0 {
            self.sys
                .process(sysinfo::Pid::from_u32(fg_pid))
                .map(|p| {
                    let name = p.name().to_string_lossy().to_string();
                    let stem = name
                        .strip_suffix(".exe")
                        .or_else(|| name.strip_suffix(".EXE"))
                        .unwrap_or(&name);
                    let short_name: String = stem.chars().take(12).collect();
                    ForegroundAppMetric {
                        pid: fg_pid,
                        name,
                        short_name,
                        cpu_pct: (p.cpu_usage() / num_cpus).clamp(0.0, 100.0),
                        ram_mb: p.memory() as f32 / (1024.0 * 1024.0),
                    }
                })
        } else {
            None
        };

        let mut self_cpu_pct = 0.0f32;
        let mut self_ram_mb = 0.0f32;
        let mut procs: Vec<ProcessMem> = self
            .sys
            .processes()
            .iter()
            .map(|(pid, p)| {
                let mb = p.memory() as f32 / (1024.0 * 1024.0);
                if *pid == self.own_pid {
                    self_cpu_pct = p.cpu_usage() / num_cpus;
                    self_ram_mb = mb;
                }
                ProcessMem {
                    name: p.name().to_string_lossy().to_string(),
                    ram_mb: mb,
                }
            })
            .collect();
        procs.sort_by(|a, b| b.ram_mb.partial_cmp(&a.ram_mb).unwrap_or(std::cmp::Ordering::Equal));
        procs.truncate(5);

        let gpus = self.sample_gpus(&pdh_s.util_by_luid, &pdh_s.ded_by_luid, &pdh_s.shr_by_luid);
        let disks = self.sample_disks(&merged_nvme, &pdh_s.disk_read, &pdh_s.disk_write);
        let disk_read_bps: f64 = disks.iter().map(|d| d.read_bps).sum();
        let disk_write_bps: f64 = disks.iter().map(|d| d.write_bps).sum();
        let nets = self.sample_networks();

        let total_down: f64 = nets.iter().filter(|n| !n.is_virtual).map(|n| n.down_bps).sum();
        let total_up: f64 = nets.iter().filter(|n| !n.is_virtual).map(|n| n.up_bps).sum();
        self.hist_down.pop_front();
        self.hist_down.push_back(total_down);
        self.hist_up.pop_front();
        self.hist_up.push_back(total_up);

        let battery = sample_battery();
        let ping_s = self.ping_stats.lock().clone();
        let (local_time_hhmm, local_time_full, day_pct) = sample_local_clock();
        let uptime_secs = sysinfo::System::uptime();

        let catalog = build_catalog(
            cpu_load_pct,
            cpu_temp_c,
            cpu_clock_ghz,
            cpu_avg_clock_ghz,
            cpu_power_w,
            ram_used_gb,
            ram_total_gb,
            ram_pct,
            swap_used_gb,
            swap_total_gb,
            swap_pct,
            foreground_app.as_ref(),
            &gpus,
            &disks,
            disk_read_bps,
            disk_write_bps,
            &nets,
            self.session_down_bytes,
            self.session_up_bytes,
            self.wifi_cache.as_ref(),
            &merged_nvme,
            battery.as_ref(),
            &ping_s,
            fps,
            frametime_ms,
            fps_1pct_low,
            frametime_p99_ms,
            etw_active,
            self.audio_cache.as_ref(),
            uptime_secs,
            &local_time_hhmm,
            &local_time_full,
            day_pct,
            alerts,
        );

        let timestamp_ms = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis() as u64;

        TelemetrySnapshot {
            timestamp_ms,
            cpu_load_pct,
            cpu_temp_c,
            cpu_clock_ghz,
            cpu_avg_clock_ghz,
            cpu_power_w,
            ram_used_gb,
            ram_total_gb,
            ram_pct,
            swap_used_gb,
            swap_total_gb,
            swap_pct,
            self_cpu_pct,
            self_ram_mb,
            foreground_app,
            top_processes: procs,
            gpus,
            disks,
            disk_read_bps,
            disk_write_bps,
            nets,
            net_history_down_bps: self.hist_down.iter().copied().collect(),
            net_history_up_bps: self.hist_up.iter().copied().collect(),
            session_down_bytes: self.session_down_bytes,
            session_up_bytes: self.session_up_bytes,
            wifi: self.wifi_cache.clone(),
            battery,
            ping_ms: ping_s.latest_ms,
            ping_jitter_ms: ping_s.jitter_ms,
            packet_loss_pct: ping_s.loss_pct,
            fps,
            frametime_ms,
            fps_1pct_low,
            frametime_p99_ms,
            etw_active,
            audio: self.audio_cache.clone(),
            uptime_secs,
            local_time_hhmm,
            local_time_full,
            pawnio_detected,
            tier2_connected,
            tier2_source,
            tier2_task_installed: self.task_installed_cache,
            catalog,
        }
    }

    fn sample_gpus(
        &self,
        pdh_util: &HashMap<String, f32>,
        pdh_ded: &HashMap<String, f32>,
        pdh_shr: &HashMap<String, f32>,
    ) -> Vec<GpuMetric> {
        let mut nvml_devices = Vec::new();
        if let Some(nvml) = &self.nvml {
            if let Ok(count) = nvml.device_count() {
                for i in 0..count {
                    if let Ok(dev) = nvml.device_by_index(i) {
                        let name = dev.name().unwrap_or_default().to_lowercase();
                        let temp = dev.temperature(TemperatureSensor::Gpu).ok().map(|t| t as f32);
                        let util = dev.utilization_rates().ok().map(|u| u.gpu as f32);
                        let mem = dev.memory_info().ok();
                        let power_w = dev.power_usage().ok().map(|mw| mw as f32 / 1000.0);
                        let power_limit_w = dev
                            .power_management_limit()
                            .ok()
                            .map(|mw| mw as f32 / 1000.0);
                        let clock_mhz = dev.clock_info(Clock::Graphics).ok();
                        let max_clock_mhz = dev.max_clock_info(Clock::Graphics).ok();
                        nvml_devices.push((
                            name,
                            util,
                            temp,
                            mem,
                            power_w,
                            power_limit_w,
                            clock_mhz,
                            max_clock_mhz,
                        ));
                    }
                }
            }
        }

        let nvml_names: Vec<&str> = nvml_devices
            .iter()
            .map(|(n, _, _, _, _, _, _, _)| n.as_str())
            .collect();
        let mut nvml_used = vec![false; nvml_devices.len()];
        let mut nvidia_ordinal = 0usize;

        self.gpus
            .iter()
            .map(|g| {
                let mut load_pct = pdh_util.get(&g.luid_key).copied().unwrap_or(0.0);
                let mut temp_c = None;
                let mut vram_used_mb = pdh_ded.get(&g.luid_key).copied().unwrap_or(0.0);
                let mut vram_total_mb = g.dedicated_total_mb;
                let mut power_w = None;
                let mut power_limit_w = None;
                let mut clock_mhz = None;
                let mut max_clock_mhz = None;

                if !g.is_discrete && vram_total_mb < 256.0 {
                    vram_used_mb = pdh_shr.get(&g.luid_key).copied().unwrap_or(vram_used_mb);
                    vram_total_mb = g.shared_total_mb.max(vram_total_mb);
                }

                let lower = g.name.to_lowercase();
                if lower.contains("nvidia") {
                    let ord = nvidia_ordinal;
                    nvidia_ordinal += 1;
                    if let Some(idx) =
                        match_nvml_device_index(&g.name, &nvml_names, &nvml_used, ord)
                    {
                        nvml_used[idx] = true;
                        let (_, util, temp, mem, pwr, pwr_lim, clk, max_clk) = &nvml_devices[idx];
                        if let Some(u) = util {
                            load_pct = *u;
                        }
                        temp_c = *temp;
                        if let Some(m) = mem {
                            vram_used_mb = m.used as f32 / (1024.0 * 1024.0);
                            vram_total_mb = m.total as f32 / (1024.0 * 1024.0);
                        }
                        power_w = *pwr;
                        power_limit_w = *pwr_lim;
                        clock_mhz = *clk;
                        max_clock_mhz = *max_clk;
                    }
                }

                GpuMetric {
                    id: g.id.clone(),
                    index: g.index,
                    name: g.name.clone(),
                    short_name: g.short_name.clone(),
                    is_discrete: g.is_discrete,
                    load_pct: load_pct.clamp(0.0, 100.0),
                    temp_c,
                    vram_used_mb,
                    vram_total_mb,
                    power_w,
                    power_limit_w,
                    clock_mhz,
                    max_clock_mhz,
                }
            })
            .collect()
    }

    fn sample_disks(
        &mut self,
        nvme_temps: &HashMap<String, f32>,
        disk_read_map: &HashMap<String, f64>,
        disk_write_map: &HashMap<String, f64>,
    ) -> Vec<DiskMetric> {
        let mut out = Vec::new();
        for (i, d) in self.disks.iter().enumerate() {
            let mount = d
                .mount_point()
                .to_string_lossy()
                .trim_end_matches('\\')
                .to_string();
            let total = d.total_space();
            if total == 0 {
                continue;
            }
            let free = d.available_space();
            let used_pct = (((total.saturating_sub(free)) as f64 / total as f64) * 100.0) as f32;
            let drive_key = mount
                .chars()
                .next()
                .map(|c| c.to_ascii_lowercase().to_string())
                .unwrap_or_else(|| i.to_string());

            let pd_idx = self.mount_pd_map.get(&mount).copied().or_else(|| {
                let mapped = map_mount_to_physical_drive(&mount);
                if let Some(pd) = mapped {
                    self.mount_pd_map.insert(mount.clone(), pd);
                }
                mapped
            });
            let temp_c = pd_idx.and_then(|pd| nvme_temps.get(&format!("pd{pd}")).copied());
            let upper_mount = mount.to_uppercase();
            let read_bps = disk_read_map.get(&upper_mount).copied().unwrap_or(0.0);
            let write_bps = disk_write_map.get(&upper_mount).copied().unwrap_or(0.0);

            out.push(DiskMetric {
                id: drive_key,
                mount,
                label: d.name().to_string_lossy().to_string(),
                free_bytes: free,
                total_bytes: total,
                used_pct,
                temp_c,
                read_bps,
                write_bps,
            });
        }
        out.sort_by(|a, b| a.mount.cmp(&b.mount));
        out
    }

    fn sample_networks(&mut self) -> Vec<NetMetric> {
        let mut out = Vec::new();
        let now = Instant::now();
        unsafe {
            let mut table_ptr: *mut MIB_IF_TABLE2 = std::ptr::null_mut();
            if GetIfTable2(&mut table_ptr).0 != 0 || table_ptr.is_null() {
                return out;
            }
            let table = &*table_ptr;
            let rows = std::slice::from_raw_parts(table.Table.as_ptr(), table.NumEntries as usize);
            for row in rows {
                if row.Type == 24 || row.OperStatus != IfOperStatusUp {
                    continue;
                }
                let desc_len = row
                    .Description
                    .iter()
                    .position(|&c| c == 0)
                    .unwrap_or(row.Description.len());
                let desc = String::from_utf16_lossy(&row.Description[..desc_len])
                    .trim()
                    .to_string();
                let alias_len = row.Alias.iter().position(|&c| c == 0).unwrap_or(row.Alias.len());
                let alias = String::from_utf16_lossy(&row.Alias[..alias_len])
                    .trim()
                    .to_string();

                let lower = format!("{desc} {alias}").to_lowercase();
                if lower.contains("qos")
                    || lower.contains("filter")
                    || lower.contains("lightweight")
                    || lower.contains("wfp")
                    || lower.contains("debug")
                    || lower.contains("loopback")
                    || lower.contains("npcap")
                    || lower.contains("packet driver")
                    || lower.contains("wan miniport")
                {
                    continue;
                }

                let is_virtual = lower.contains("vethernet")
                    || lower.contains("wsl")
                    || lower.contains("hyper-v")
                    || lower.contains("vmware")
                    || lower.contains("virtualbox")
                    || lower.contains("tap-")
                    || lower.contains("wireguard")
                    || lower.contains("wintun")
                    || lower.contains("vpn")
                    || lower.contains("teredo")
                    || lower.contains("miniport");

                let key = row.InterfaceLuid.Value;
                let (down_bps, up_bps) = if let Some(prev) = self.net_prev.get(&key) {
                    let dt = now.duration_since(prev.at).as_secs_f64().max(0.05);
                    let delta_in = row.InOctets.saturating_sub(prev.in_octets);
                    let delta_out = row.OutOctets.saturating_sub(prev.out_octets);
                    if !is_virtual {
                        self.session_down_bytes = self.session_down_bytes.saturating_add(delta_in);
                        self.session_up_bytes = self.session_up_bytes.saturating_add(delta_out);
                    }
                    (delta_in as f64 / dt, delta_out as f64 / dt)
                } else {
                    (0.0, 0.0)
                };
                self.net_prev.insert(
                    key,
                    NetPrev {
                        in_octets: row.InOctets,
                        out_octets: row.OutOctets,
                        at: now,
                    },
                );

                let short_name =
                    if lower.contains("wi-fi") || lower.contains("wifi") || lower.contains("wireless") {
                        "Wi-Fi".to_string()
                    } else if lower.contains("ethernet") || lower.contains("realtek") || lower.contains("lan") {
                        if is_virtual { "vETH".to_string() } else { "ETH".to_string() }
                    } else if lower.contains("wsl") {
                        "WSL".to_string()
                    } else if lower.contains("vswitch") || lower.contains("default switch") {
                        "vSwitch".to_string()
                    } else if lower.contains("vpn") || lower.contains("wintun") || lower.contains("wireguard") {
                        "VPN".to_string()
                    } else if !alias.is_empty() {
                        let base = alias.split('(').next().unwrap_or(&alias).trim();
                        let clean = if base.is_empty() { alias.as_str() } else { base };
                        clean.chars().take(10).collect()
                    } else {
                        "NIC".to_string()
                    };

                let id_prefix = if is_virtual { "virt" } else { "phys" };
                let slug = format!("{id_prefix}_{:x}", key);

                out.push(NetMetric {
                    id: slug,
                    name: if alias.is_empty() {
                        desc
                    } else {
                        format!("{alias} ({desc})")
                    },
                    short_name,
                    is_virtual,
                    down_bps,
                    up_bps,
                });
            }
            FreeMibTable(table_ptr as *const c_void);
        }
        out.sort_by_key(|n| (n.is_virtual, n.short_name.clone()));
        out.truncate(6);
        out
    }
}

impl Drop for SensorEngine {
    fn drop(&mut self) {
        self.stop_flag.store(true, Ordering::Relaxed);
    }
}

fn sample_battery() -> Option<BatteryMetric> {
    unsafe {
        let mut sps = SYSTEM_POWER_STATUS::default();
        if GetSystemPowerStatus(&mut sps).is_err() || sps.BatteryFlag == 128 || sps.BatteryFlag == 255
        {
            return None;
        }
        let mut pct = sps.BatteryLifePercent as f32;
        if pct > 100.0 {
            pct = 0.0;
        }
        let ac_online = sps.ACLineStatus == 1;
        let mut charging = (sps.BatteryFlag & 8) != 0;
        let mut rate_w = None;

        let mut sbs = SYSTEM_BATTERY_STATE::default();
        let status = CallNtPowerInformation(
            SystemBatteryState,
            None,
            0,
            Some(&mut sbs as *mut _ as *mut c_void),
            std::mem::size_of::<SYSTEM_BATTERY_STATE>() as u32,
        );
        if status.is_ok() {
            if sbs.MaxCapacity > 0 {
                pct = ((sbs.RemainingCapacity as f32 / sbs.MaxCapacity as f32) * 100.0)
                    .clamp(0.0, 100.0);
            }
            charging = sbs.Charging.as_bool();
            let rate_i32 = sbs.Rate as i32;
            if rate_i32 != 0 && rate_i32 != i32::MIN {
                rate_w = Some(rate_i32 as f32 / 1000.0);
            }
        }

        Some(BatteryMetric {
            pct,
            charging,
            ac_online,
            rate_w,
        })
    }
}

fn sample_wifi() -> Option<WifiMetric> {
    unsafe {
        let mut negotiated = 0u32;
        let mut handle = HANDLE::default();
        if WlanOpenHandle(2, None, &mut negotiated, &mut handle) != 0 || handle.is_invalid() {
            return None;
        }
        let mut list_ptr: *mut WLAN_INTERFACE_INFO_LIST = std::ptr::null_mut();
        let mut result = None;
        if WlanEnumInterfaces(handle, None, &mut list_ptr) == 0 && !list_ptr.is_null() {
            let count = (*list_ptr).dwNumberOfItems as usize;
            let infos = std::slice::from_raw_parts((*list_ptr).InterfaceInfo.as_ptr(), count);
            for info in infos {
                let mut data_size = 0u32;
                let mut data_ptr: *mut c_void = std::ptr::null_mut();
                let rc = WlanQueryInterface(
                    handle,
                    &info.InterfaceGuid,
                    wlan_intf_opcode_current_connection,
                    None,
                    &mut data_size,
                    &mut data_ptr,
                    None,
                );
                if rc == 0 && !data_ptr.is_null() {
                    if data_size as usize >= std::mem::size_of::<WLAN_CONNECTION_ATTRIBUTES>() {
                        let attrs = &*(data_ptr as *const WLAN_CONNECTION_ATTRIBUTES);
                        if attrs.isState == wlan_interface_state_connected {
                            let assoc = &attrs.wlanAssociationAttributes;
                            let ssid_len = (assoc.dot11Ssid.uSSIDLength as usize).min(32);
                            let ssid = String::from_utf8_lossy(&assoc.dot11Ssid.ucSSID[..ssid_len])
                                .trim()
                                .to_string();
                            let signal_pct = assoc.wlanSignalQuality.min(100);
                            let rssi_dbm = (signal_pct as i32 / 2) - 100;
                            result = Some(WifiMetric {
                                ssid,
                                signal_pct,
                                rssi_dbm,
                                rx_mbps: assoc.ulRxRate as f32 / 1000.0,
                                tx_mbps: assoc.ulTxRate as f32 / 1000.0,
                            });
                        }
                    }
                    WlanFreeMemory(data_ptr);
                }
                if result.is_some() {
                    break;
                }
            }
            WlanFreeMemory(list_ptr as *const c_void);
        }
        let _ = WlanCloseHandle(handle, None);
        result
    }
}

fn ensure_com_init() {
    COM_INITIALIZED.with(|flag| {
        if !flag.get() {
            unsafe {
                // Use STA (APARTMENTTHREADED) so main-thread OleInitialize in tao/tauri never hits RPC_E_CHANGED_MODE
                let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
            }
            flag.set(true);
        }
    });
}

fn sample_audio() -> Option<AudioMetric> {
    ensure_com_init();
    unsafe {
        let enumerator: IMMDeviceEnumerator =
            CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL).ok()?;
        let render_dev = enumerator.GetDefaultAudioEndpoint(eRender, eConsole).ok()?;
        let render_ep: IAudioEndpointVolume = render_dev.Activate(CLSCTX_ALL, None).ok()?;
        let volume_pct = (render_ep.GetMasterVolumeLevelScalar().ok()? * 100.0).clamp(0.0, 100.0);
        let muted = render_ep.GetMute().map(|b| b.as_bool()).unwrap_or(false);

        let (mic_pct, mic_muted) = match enumerator.GetDefaultAudioEndpoint(eCapture, eConsole) {
            Ok(cap_dev) => match cap_dev.Activate::<IAudioEndpointVolume>(CLSCTX_ALL, None) {
                Ok(cap_ep) => (
                    cap_ep
                        .GetMasterVolumeLevelScalar()
                        .ok()
                        .map(|v| (v * 100.0).clamp(0.0, 100.0)),
                    cap_ep.GetMute().ok().map(|b| b.as_bool()),
                ),
                Err(_) => (None, None),
            },
            Err(_) => (None, None),
        };

        Some(AudioMetric {
            volume_pct,
            muted,
            mic_pct,
            mic_muted,
        })
    }
}

fn sample_local_clock() -> (String, String, f32) {
    let st = unsafe { GetLocalTime() };
    let hhmm = format!("{:02}:{:02}", st.wHour, st.wMinute);
    let full = format!("{:02}:{:02}:{:02}", st.wHour, st.wMinute, st.wSecond);
    let secs = st.wHour as f32 * 3600.0 + st.wMinute as f32 * 60.0 + st.wSecond as f32;
    let day_pct = ((secs / 86400.0) * 100.0).clamp(0.0, 100.0);
    (hhmm, full, day_pct)
}

pub fn format_uptime(secs: u64) -> (String, String, String) {
    let days = secs / 86400;
    let hours = (secs % 86400) / 3600;
    let mins = (secs % 3600) / 60;
    if days > 0 {
        (
            format!("{days}d"),
            format!("{days}d {hours}h"),
            format!("{days}d {hours}h {mins}m"),
        )
    } else if hours > 0 {
        (
            format!("{hours}h"),
            format!("{hours}h {mins}m"),
            format!("{hours}h {mins}m"),
        )
    } else {
        (format!("{mins}m"), format!("{mins}m"), format!("{mins}m"))
    }
}

pub fn compute_ping_stats(history: &VecDeque<Option<u32>>) -> (Option<u32>, Option<f32>, f32) {
    if history.is_empty() {
        return (None, None, 0.0);
    }
    let total = history.len() as f32;
    let losses = history.iter().filter(|x| x.is_none()).count() as f32;
    let loss_pct = ((losses / total) * 100.0).clamp(0.0, 100.0);
    let latest = history.iter().rev().find_map(|&x| x);

    let mut diff_sum = 0.0f32;
    let mut diff_cnt = 0usize;
    let mut prev_ok: Option<u32> = None;
    for &sample in history {
        if let Some(rtt) = sample {
            if let Some(prev) = prev_ok {
                diff_sum += (rtt as f32 - prev as f32).abs();
                diff_cnt += 1;
            }
            prev_ok = Some(rtt);
        }
    }
    let jitter_ms = if diff_cnt > 0 {
        Some(diff_sum / diff_cnt as f32)
    } else {
        None
    };
    (latest, jitter_ms, loss_pct)
}

fn icmp_probe_once(dest: u32, send_data: &[u8], reply_buf: &mut [u8]) -> Option<u32> {
    unsafe {
        match IcmpCreateFile() {
            Ok(h) if h != INVALID_HANDLE_VALUE => {
                let count = IcmpSendEcho(
                    h,
                    dest,
                    send_data.as_ptr() as *const c_void,
                    send_data.len() as u16,
                    None,
                    reply_buf.as_mut_ptr() as *mut c_void,
                    reply_buf.len() as u32,
                    600,
                );
                let _ = IcmpCloseHandle(h);
                if count > 0 {
                    let reply = &*(reply_buf.as_ptr() as *const ICMP_ECHO_REPLY);
                    Some(reply.RoundTripTime)
                } else {
                    None
                }
            }
            _ => None,
        }
    }
}

fn spawn_ping_thread(ping_stats: Arc<Mutex<PingStats>>, stop: Arc<AtomicBool>) {
    thread::spawn(move || {
        let dest = u32::from_ne_bytes([1, 1, 1, 1]);
        let send_data = [0x45u8; 32];
        let reply_size = (std::mem::size_of::<ICMP_ECHO_REPLY>() + send_data.len() + 16) as u32;
        let mut reply_buf = vec![0u8; reply_size as usize];
        let mut history: VecDeque<Option<u32>> = VecDeque::with_capacity(20);

        // 3 quick seed probes so jitter/loss are immediately populated even for fast dumps
        for i in 0..3 {
            if stop.load(Ordering::Relaxed) {
                return;
            }
            let rtt = icmp_probe_once(dest, &send_data, &mut reply_buf);
            if history.len() == 20 {
                history.pop_front();
            }
            history.push_back(rtt);
            let (latest_ms, jitter_ms, loss_pct) = compute_ping_stats(&history);
            *ping_stats.lock() = PingStats {
                latest_ms,
                jitter_ms,
                loss_pct,
            };
            if i < 2 {
                thread::sleep(Duration::from_millis(120));
            }
        }

        while !stop.load(Ordering::Relaxed) {
            for _ in 0..20 {
                if stop.load(Ordering::Relaxed) {
                    return;
                }
                thread::sleep(Duration::from_millis(100));
            }
            let rtt = icmp_probe_once(dest, &send_data, &mut reply_buf);
            if history.len() == 20 {
                history.pop_front();
            }
            history.push_back(rtt);
            let (latest_ms, jitter_ms, loss_pct) = compute_ping_stats(&history);
            *ping_stats.lock() = PingStats {
                latest_ms,
                jitter_ms,
                loss_pct,
            };
        }
    });
}

fn try_read_tier2_pipe() -> Option<Tier2Payload> {
    let wide = to_wide(PIPE_NAME);
    unsafe {
        let handle = CreateFileW(
            PCWSTR(wide.as_ptr()),
            GENERIC_READ.0,
            FILE_SHARE_READ | FILE_SHARE_WRITE,
            None,
            OPEN_EXISTING,
            FILE_ATTRIBUTE_NORMAL,
            HANDLE::default(),
        )
        .ok()?;
        if handle == INVALID_HANDLE_VALUE {
            return None;
        }
        use std::os::windows::io::FromRawHandle;
        let file = std::fs::File::from_raw_handle(handle.0);
        let mut reader = BufReader::new(file);
        let mut line = String::new();
        let bytes = reader.read_line(&mut line).ok()?;
        if bytes == 0 {
            return None;
        }
        serde_json::from_str::<Tier2Payload>(line.trim()).ok()
    }
}

fn fmt_bytes_short(bytes: u64) -> String {
    let tb = 1024.0_f64.powi(4);
    let gb = 1024.0_f64.powi(3);
    let b = bytes as f64;
    if b >= tb {
        format!("{:.1}T", b / tb)
    } else {
        format!("{:.0}G", b / gb)
    }
}

fn fmt_rate_short(bps: f64) -> String {
    if bps >= 1024.0 * 1024.0 {
        format!("{:.0}M", bps / (1024.0 * 1024.0))
    } else if bps >= 1024.0 {
        format!("{:.0}K", bps / 1024.0)
    } else {
        "0K".to_string()
    }
}

fn fmt_rate_chip(bps: f64) -> String {
    if bps >= 1024.0 * 1024.0 {
        format!("{:.1}M", bps / (1024.0 * 1024.0))
    } else if bps >= 1024.0 {
        format!("{:.0}K", bps / 1024.0)
    } else {
        "0".to_string()
    }
}

fn fmt_bytes_session_short(bytes: u64) -> (String, String) {
    let gb = 1024.0_f64.powi(3);
    let mb = 1024.0_f64.powi(2);
    let kb = 1024.0;
    let b = bytes as f64;
    if b >= gb {
        (format!("{:.1}G", b / gb), format!("{:.2} GB", b / gb))
    } else if b >= mb {
        (format!("{:.0}M", b / mb), format!("{:.1} MB", b / mb))
    } else if b >= kb {
        (format!("{:.0}K", b / kb), format!("{:.0} KB", b / kb))
    } else {
        ("0K".to_string(), format!("{bytes} B"))
    }
}

#[allow(clippy::too_many_arguments)]
fn build_catalog(
    cpu_load: f32,
    cpu_temp: Option<f32>,
    cpu_clock_ghz: Option<f32>,
    cpu_avg_clock_ghz: Option<f32>,
    cpu_power_w: Option<f32>,
    ram_used_gb: f32,
    ram_total_gb: f32,
    ram_pct: f32,
    swap_used_gb: f32,
    swap_total_gb: f32,
    swap_pct: f32,
    fg_app: Option<&ForegroundAppMetric>,
    gpus: &[GpuMetric],
    disks: &[DiskMetric],
    disk_read_bps: f64,
    disk_write_bps: f64,
    nets: &[NetMetric],
    session_down_bytes: u64,
    session_up_bytes: u64,
    wifi: Option<&WifiMetric>,
    nvme_temps: &HashMap<String, f32>,
    battery: Option<&BatteryMetric>,
    ping_stats: &PingStats,
    fps: Option<u32>,
    frametime_ms: Option<f32>,
    fps_1pct_low: Option<u32>,
    frametime_p99_ms: Option<f32>,
    etw_active: bool,
    audio: Option<&AudioMetric>,
    uptime_secs: u64,
    local_time_hhmm: &str,
    local_time_full: &str,
    day_pct: f32,
    alerts: &AlertThresholds,
) -> Vec<WidgetCatalogItem> {
    let mut items = Vec::new();
    let ping_ms = ping_stats.latest_ms;

    let cpu_alert = cpu_temp.map(|t| t >= alerts.cpu_temp_c).unwrap_or(false);
    items.push(WidgetCatalogItem {
        id: "cpu".to_string(),
        category: "Compute & Separable GPUs".to_string(),
        label: "CPU Load".to_string(),
        tag: "CPU".to_string(),
        orb_val: format!("{:.0}%", cpu_load),
        chip_val: match cpu_temp {
            Some(t) => format!("{:.0}% {:.0}°", cpu_load, t),
            None => format!("{:.0}%", cpu_load),
        },
        mgr_val: match cpu_temp {
            Some(t) => format!("{:.0}% · {:.0}°C", cpu_load, t),
            None => format!("{:.0}%", cpu_load),
        },
        pct: cpu_load,
        color: "#22c55e".to_string(),
        alert: cpu_alert,
    });

    items.push(WidgetCatalogItem {
        id: "cpu_temp".to_string(),
        category: "Compute & Separable GPUs".to_string(),
        label: "CPU Temperature".to_string(),
        tag: "CTMP".to_string(),
        orb_val: cpu_temp
            .map(|t| format!("{:.0}°", t))
            .unwrap_or_else(|| "—".to_string()),
        chip_val: cpu_temp
            .map(|t| format!("{:.0}°C", t))
            .unwrap_or_else(|| "—".to_string()),
        mgr_val: cpu_temp
            .map(|t| format!("{:.0}°C", t))
            .unwrap_or_else(|| "N/A".to_string()),
        pct: cpu_temp.map(|t| t.clamp(0.0, 100.0)).unwrap_or(0.0),
        color: if cpu_alert {
            "#ef4444".to_string()
        } else {
            "#f59e0b".to_string()
        },
        alert: cpu_alert,
    });

    items.push(WidgetCatalogItem {
        id: "cpu_clock".to_string(),
        category: "Compute & Separable GPUs".to_string(),
        label: "CPU Boost Clock".to_string(),
        tag: "GHz".to_string(),
        orb_val: cpu_clock_ghz
            .map(|g| format!("{:.1}G", g))
            .unwrap_or_else(|| "—".to_string()),
        chip_val: cpu_clock_ghz
            .map(|g| format!("{:.2}GHz", g))
            .unwrap_or_else(|| "—".to_string()),
        mgr_val: match (cpu_clock_ghz, cpu_avg_clock_ghz) {
            (Some(peak), Some(avg)) => format!("{peak:.2}/{avg:.2}G"),
            (Some(peak), None) => format!("{peak:.2} GHz"),
            _ => "N/A".to_string(),
        },
        pct: cpu_clock_ghz
            .map(|g| ((g / 5.5) * 100.0).clamp(5.0, 100.0))
            .unwrap_or(0.0),
        color: "#38bdf8".to_string(),
        alert: false,
    });

    items.push(WidgetCatalogItem {
        id: "cpu_power".to_string(),
        category: "Compute & Separable GPUs".to_string(),
        label: "CPU Package Power".to_string(),
        tag: "CPW".to_string(),
        orb_val: cpu_power_w
            .map(|w| format!("{:.0}W", w))
            .unwrap_or_else(|| "—".to_string()),
        chip_val: cpu_power_w
            .map(|w| format!("{:.1}W", w))
            .unwrap_or_else(|| "—".to_string()),
        mgr_val: cpu_power_w
            .map(|w| format!("{:.1} W", w))
            .unwrap_or_else(|| "PawnIO / HWiNFO".to_string()),
        pct: cpu_power_w
            .map(|w| ((w / 115.0) * 100.0).clamp(4.0, 100.0))
            .unwrap_or(0.0),
        color: "#f59e0b".to_string(),
        alert: false,
    });

    for g in gpus {
        let gpu_alert = g.temp_c.map(|t| t >= alerts.gpu_temp_c).unwrap_or(false);
        let orb_val = match g.temp_c {
            Some(t) => format!("{:.0}°", t),
            None => format!("{:.0}%", g.load_pct),
        };
        let pct_ring = g.temp_c.unwrap_or(g.load_pct).clamp(0.0, 100.0);
        items.push(WidgetCatalogItem {
            id: g.id.clone(),
            category: "Compute & Separable GPUs".to_string(),
            label: format!("GPU{} · {}", g.index, g.short_name),
            tag: g.short_name.clone(),
            orb_val,
            chip_val: match g.temp_c {
                Some(t) => format!("{:.0}°C", t),
                None => format!("{:.0}%", g.load_pct),
            },
            mgr_val: match g.temp_c {
                Some(t) => format!("{:.0}% · {:.0}°C", g.load_pct, t),
                None => format!("{:.0}%", g.load_pct),
            },
            pct: pct_ring,
            color: if g.is_discrete {
                "#f59e0b".to_string()
            } else {
                "#a78bfa".to_string()
            },
            alert: gpu_alert,
        });

        if g.is_discrete && g.vram_total_mb > 0.0 {
            let vpct = ((g.vram_used_mb / g.vram_total_mb) * 100.0).clamp(0.0, 100.0);
            items.push(WidgetCatalogItem {
                id: format!("vram_{}", g.index),
                category: "Compute & Separable GPUs".to_string(),
                label: format!("VRAM ({})", g.short_name),
                tag: "VRM".to_string(),
                orb_val: format!("{:.0}%", vpct),
                chip_val: format!("{:.1}G", g.vram_used_mb / 1024.0),
                mgr_val: format!(
                    "{:.1}G / {:.0}G",
                    g.vram_used_mb / 1024.0,
                    g.vram_total_mb / 1024.0
                ),
                pct: vpct,
                color: "#a78bfa".to_string(),
                alert: false,
            });
        }

        if g.is_discrete || g.power_w.is_some() {
            let lim = g.power_limit_w.unwrap_or(115.0).max(10.0);
            items.push(WidgetCatalogItem {
                id: format!("gpu_pwr_{}", g.index),
                category: "Compute & Separable GPUs".to_string(),
                label: format!("GPU{} Power ({})", g.index, g.short_name),
                tag: "GPW".to_string(),
                orb_val: g
                    .power_w
                    .map(|w| format!("{:.0}W", w))
                    .unwrap_or_else(|| "—".to_string()),
                chip_val: g
                    .power_w
                    .map(|w| format!("{:.1}W", w))
                    .unwrap_or_else(|| "—".to_string()),
                mgr_val: match (g.power_w, g.power_limit_w) {
                    (Some(w), Some(l)) => format!("{w:.1} / {l:.0}W"),
                    (Some(w), None) => format!("{w:.1} W"),
                    _ => "NVML".to_string(),
                },
                pct: g
                    .power_w
                    .map(|w| ((w / lim) * 100.0).clamp(4.0, 100.0))
                    .unwrap_or(0.0),
                color: "#f59e0b".to_string(),
                alert: false,
            });
        }

        if g.is_discrete || g.clock_mhz.is_some() {
            let max_c = g.max_clock_mhz.unwrap_or(2500).max(500) as f32;
            items.push(WidgetCatalogItem {
                id: format!("gpu_clk_{}", g.index),
                category: "Compute & Separable GPUs".to_string(),
                label: format!("GPU{} Clock ({})", g.index, g.short_name),
                tag: "GCK".to_string(),
                orb_val: g
                    .clock_mhz
                    .map(|c| {
                        if c >= 1000 {
                            format!("{:.1}G", c as f32 / 1000.0)
                        } else {
                            format!("{c}M")
                        }
                    })
                    .unwrap_or_else(|| "—".to_string()),
                chip_val: g
                    .clock_mhz
                    .map(|c| format!("{c}MHz"))
                    .unwrap_or_else(|| "—".to_string()),
                mgr_val: match (g.clock_mhz, g.max_clock_mhz) {
                    (Some(c), Some(mc)) => format!("{c}/{mc}MHz"),
                    (Some(c), None) => format!("{c} MHz"),
                    _ => "NVML".to_string(),
                },
                pct: g
                    .clock_mhz
                    .map(|c| ((c as f32 / max_c) * 100.0).clamp(4.0, 100.0))
                    .unwrap_or(0.0),
                color: "#a78bfa".to_string(),
                alert: false,
            });
        }
    }

    items.push(WidgetCatalogItem {
        id: "fg_app".to_string(),
        category: "Compute & Separable GPUs".to_string(),
        label: "Foreground App".to_string(),
        tag: "APP".to_string(),
        orb_val: fg_app
            .map(|a| format!("{:.0}%", a.cpu_pct))
            .unwrap_or_else(|| "—".to_string()),
        chip_val: fg_app
            .map(|a| format!("{} {:.0}%", a.short_name.chars().take(6).collect::<String>(), a.cpu_pct))
            .unwrap_or_else(|| "—".to_string()),
        mgr_val: fg_app
            .map(|a| {
                let s: String = a.short_name.chars().take(10).collect();
                format!("{s} {:.1}% {:.0}M", a.cpu_pct, a.ram_mb)
            })
            .unwrap_or_else(|| "Idle".to_string()),
        pct: fg_app.map(|a| a.cpu_pct.clamp(4.0, 100.0)).unwrap_or(0.0),
        color: "#22c55e".to_string(),
        alert: false,
    });

    items.push(WidgetCatalogItem {
        id: "ram".to_string(),
        category: "Memory & Per-Drive Storage".to_string(),
        label: "RAM Usage".to_string(),
        tag: "RAM".to_string(),
        orb_val: format!("{:.0}%", ram_pct),
        chip_val: format!("{:.0}%", ram_pct),
        mgr_val: format!("{:.1} / {:.0}G", ram_used_gb, ram_total_gb),
        pct: ram_pct,
        color: "#22c55e".to_string(),
        alert: false,
    });

    items.push(WidgetCatalogItem {
        id: "swap".to_string(),
        category: "Memory & Per-Drive Storage".to_string(),
        label: "Swap / Pagefile".to_string(),
        tag: "SWP".to_string(),
        orb_val: format!("{:.0}%", swap_pct),
        chip_val: format!("{:.1}G", swap_used_gb),
        mgr_val: format!("{:.1}/{:.0}G ({:.0}%)", swap_used_gb, swap_total_gb, swap_pct),
        pct: swap_pct,
        color: "#a78bfa".to_string(),
        alert: swap_pct >= 85.0,
    });

    for d in disks {
        let free_short = fmt_bytes_short(d.free_bytes);
        let tag = format!("{}:", d.id.to_uppercase());
        items.push(WidgetCatalogItem {
            id: format!("disk_{}", d.id),
            category: "Memory & Per-Drive Storage".to_string(),
            label: format!("Disk {} Free", tag),
            tag,
            orb_val: free_short.clone(),
            chip_val: free_short.clone(),
            mgr_val: match d.temp_c {
                Some(t) => format!("{free_short} · {:.0}°C", t),
                None => format!("{free_short} free"),
            },
            pct: d.used_pct,
            color: if d.id == "c" {
                "#38bdf8".to_string()
            } else {
                "#22c55e".to_string()
            },
            alert: d.used_pct >= alerts.disk_used_pct,
        });
    }

    let io_total = disk_read_bps + disk_write_bps;
    items.push(WidgetCatalogItem {
        id: "disk_io".to_string(),
        category: "Memory & Per-Drive Storage".to_string(),
        label: "Disk R/W Speed".to_string(),
        tag: "I/O".to_string(),
        orb_val: fmt_rate_short(io_total),
        chip_val: format!("R{} W{}", fmt_rate_chip(disk_read_bps), fmt_rate_chip(disk_write_bps)),
        mgr_val: format!("R {} · W {}", fmt_rate_chip(disk_read_bps), fmt_rate_chip(disk_write_bps)),
        pct: ((io_total / (1024.0 * 1024.0 * 250.0)) * 100.0).clamp(4.0, 100.0) as f32,
        color: "#38bdf8".to_string(),
        alert: false,
    });

    for n in nets {
        let down_s = fmt_rate_short(n.down_bps);
        let tag = match n.short_name.as_str() {
            "Wi-Fi" => "WiF".to_string(),
            s => s.chars().take(3).collect(),
        };
        items.push(WidgetCatalogItem {
            id: format!("net_{}", n.id),
            category: "Network (All Adapters)".to_string(),
            label: n.short_name.clone(),
            tag,
            orb_val: down_s,
            chip_val: format!("↓{} ↑{}", fmt_rate_chip(n.down_bps), fmt_rate_chip(n.up_bps)),
            mgr_val: format!("↓{} ↑{}", fmt_rate_chip(n.down_bps), fmt_rate_chip(n.up_bps)),
            pct: ((n.down_bps / (1024.0 * 1024.0 * 10.0)) * 100.0).clamp(5.0, 100.0) as f32,
            color: if n.is_virtual {
                "#64748b".to_string()
            } else {
                "#06b6d4".to_string()
            },
            alert: false,
        });
    }

    items.push(WidgetCatalogItem {
        id: "wifi_sig".to_string(),
        category: "Network (All Adapters)".to_string(),
        label: "Wi-Fi Signal".to_string(),
        tag: "SIG".to_string(),
        orb_val: wifi
            .map(|w| format!("{}%", w.signal_pct))
            .unwrap_or_else(|| "—".to_string()),
        chip_val: wifi
            .map(|w| format!("{}% {}dBm", w.signal_pct, w.rssi_dbm))
            .unwrap_or_else(|| "No Wi-Fi".to_string()),
        mgr_val: wifi
            .map(|w| {
                let ssid_s = if w.ssid.chars().count() > 10 {
                    format!("{}…", w.ssid.chars().take(9).collect::<String>())
                } else {
                    w.ssid.clone()
                };
                format!("{ssid_s} · {}%", w.signal_pct)
            })
            .unwrap_or_else(|| "Disconnected".to_string()),
        pct: wifi.map(|w| w.signal_pct as f32).unwrap_or(0.0),
        color: wifi
            .map(|w| if w.signal_pct < 40 { "#ef4444" } else { "#06b6d4" })
            .unwrap_or("#64748b")
            .to_string(),
        alert: wifi.map(|w| w.signal_pct < 35).unwrap_or(false),
    });

    items.push(WidgetCatalogItem {
        id: "ping_jitter".to_string(),
        category: "Network (All Adapters)".to_string(),
        label: "Ping Jitter / Loss".to_string(),
        tag: "JIT".to_string(),
        orb_val: ping_stats
            .jitter_ms
            .map(|j| format!("±{:.0}", j))
            .unwrap_or_else(|| "—".to_string()),
        chip_val: match ping_stats.jitter_ms {
            Some(j) => format!("±{j:.0}ms {:.0}%", ping_stats.loss_pct),
            None => "—".to_string(),
        },
        mgr_val: match ping_stats.jitter_ms {
            Some(j) => format!("±{j:.1}ms · {:.0}% loss", ping_stats.loss_pct),
            None => "Sampling".to_string(),
        },
        pct: ping_stats
            .jitter_ms
            .map(|j| ((j / 40.0) * 100.0).clamp(4.0, 100.0))
            .unwrap_or(0.0),
        color: if ping_stats.loss_pct >= 10.0 {
            "#ef4444".to_string()
        } else {
            "#38bdf8".to_string()
        },
        alert: ping_stats.loss_pct >= 10.0 || ping_stats.jitter_ms.map(|j| j >= 30.0).unwrap_or(false),
    });

    let sess_total = session_down_bytes.saturating_add(session_up_bytes);
    let (sess_orb, sess_mgr) = fmt_bytes_session_short(sess_total);
    let (_, d_mgr) = fmt_bytes_session_short(session_down_bytes);
    let (_, u_mgr) = fmt_bytes_session_short(session_up_bytes);
    items.push(WidgetCatalogItem {
        id: "net_session".to_string(),
        category: "Network (All Adapters)".to_string(),
        label: "Session Data Used".to_string(),
        tag: "DAT".to_string(),
        orb_val: sess_orb.clone(),
        chip_val: sess_mgr.clone(),
        mgr_val: format!("↓{d_mgr} ↑{u_mgr}"),
        pct: ((sess_total as f64 / (1024.0 * 1024.0 * 1024.0)) * 100.0).clamp(4.0, 100.0) as f32,
        color: "#06b6d4".to_string(),
        alert: false,
    });

    // Battery
    if let Some(b) = battery {
        let bat_alert = !b.ac_online && b.pct <= alerts.battery_low_pct;
        let watt = b
            .rate_w
            .map(|w| format!(" {}{:.0}W", if w >= 0.0 { "+" } else { "" }, w))
            .unwrap_or_default();
        items.push(WidgetCatalogItem {
            id: "battery".to_string(),
            category: "Battery & Gaming Extras".to_string(),
            label: "Battery".to_string(),
            tag: "BAT".to_string(),
            orb_val: format!("{:.0}%", b.pct),
            chip_val: format!("{:.0}%{}", b.pct, watt),
            mgr_val: format!("{:.0}%{}", b.pct, watt),
            pct: b.pct,
            color: if bat_alert {
                "#ef4444".to_string()
            } else {
                "#22c55e".to_string()
            },
            alert: bat_alert,
        });
    }

    // Ping
    let ping_val = ping_ms
        .map(|p| format!("{p}ms"))
        .unwrap_or_else(|| "—".to_string());
    items.push(WidgetCatalogItem {
        id: "ping".to_string(),
        category: "Battery & Gaming Extras".to_string(),
        label: "Ping Latency".to_string(),
        tag: "PNG".to_string(),
        orb_val: ping_ms
            .map(|p| format!("{p}m"))
            .unwrap_or_else(|| "—".to_string()),
        chip_val: ping_val.clone(),
        mgr_val: ping_val,
        pct: ping_ms
            .map(|p| ((p as f32 / 150.0) * 100.0).clamp(6.0, 100.0))
            .unwrap_or(0.0),
        color: "#38bdf8".to_string(),
        alert: ping_ms.map(|p| p >= alerts.ping_ms).unwrap_or(false),
    });

    // Standalone NVMe SSD temperature widgets
    let mut nvme_keys: Vec<&String> = nvme_temps.keys().collect();
    nvme_keys.sort();
    for key in nvme_keys {
        let temp = nvme_temps[key];
        let idx_str = key.trim_start_matches("pd");
        items.push(WidgetCatalogItem {
            id: format!("nvme_{idx_str}"),
            category: "Battery & Gaming Extras".to_string(),
            label: format!("NVMe{idx_str} Temp"),
            tag: format!("NV{idx_str}"),
            orb_val: format!("{:.0}°", temp),
            chip_val: format!("{:.0}°C", temp),
            mgr_val: format!("{:.0}°C", temp),
            pct: temp.clamp(0.0, 100.0),
            color: if temp >= 75.0 {
                "#ef4444".to_string()
            } else {
                "#38bdf8".to_string()
            },
            alert: temp >= 75.0,
        });
    }

    // ETW FPS Counter widget (live when Tier 2 ETW active)
    items.push(WidgetCatalogItem {
        id: "fps".to_string(),
        category: "Battery & Gaming Extras".to_string(),
        label: "FPS Counter".to_string(),
        tag: "FPS".to_string(),
        orb_val: fps.map(|f| f.to_string()).unwrap_or_else(|| "—".to_string()),
        chip_val: fps
            .map(|f| format!("{f}"))
            .unwrap_or_else(|| "—".to_string()),
        mgr_val: match (fps, frametime_ms, etw_active) {
            (Some(f), Some(ms), _) => format!("{f} · {ms:.1}ms"),
            (None, _, true) => "Idle (ETW)".to_string(),
            _ => "Tier 2 ETW".to_string(),
        },
        pct: fps.map(|f| ((f as f32 / 144.0) * 100.0).clamp(5.0, 100.0)).unwrap_or(0.0),
        color: "#f59e0b".to_string(),
        alert: false,
    });

    items.push(WidgetCatalogItem {
        id: "fps_low".to_string(),
        category: "Battery & Gaming Extras".to_string(),
        label: "1% Low FPS / P99".to_string(),
        tag: "1%L".to_string(),
        orb_val: fps_1pct_low
            .map(|f| f.to_string())
            .unwrap_or_else(|| "—".to_string()),
        chip_val: match (fps_1pct_low, frametime_p99_ms) {
            (Some(f), Some(p)) => format!("{f} ({p:.0}ms)"),
            _ => "—".to_string(),
        },
        mgr_val: match (fps_1pct_low, frametime_p99_ms, etw_active) {
            (Some(f), Some(p), _) => format!("{f} · P99 {p:.1}ms"),
            (None, _, true) => "Idle (ETW)".to_string(),
            _ => "Tier 2 ETW".to_string(),
        },
        pct: fps_1pct_low
            .map(|f| ((f as f32 / 144.0) * 100.0).clamp(5.0, 100.0))
            .unwrap_or(0.0),
        color: "#f59e0b".to_string(),
        alert: false,
    });

    // Desktop & Fullscreen Utilities
    items.push(WidgetCatalogItem {
        id: "clock".to_string(),
        category: "Desktop & Fullscreen Utilities".to_string(),
        label: "Mini Clock (24h)".to_string(),
        tag: "CLK".to_string(),
        orb_val: local_time_hhmm.to_string(),
        chip_val: local_time_full.to_string(),
        mgr_val: local_time_full.to_string(),
        pct: day_pct,
        color: "#38bdf8".to_string(),
        alert: false,
    });

    items.push(WidgetCatalogItem {
        id: "volume".to_string(),
        category: "Desktop & Fullscreen Utilities".to_string(),
        label: "Speaker Volume".to_string(),
        tag: "VOL".to_string(),
        orb_val: audio
            .map(|a| {
                if a.muted {
                    "MUTE".to_string()
                } else {
                    format!("{:.0}%", a.volume_pct)
                }
            })
            .unwrap_or_else(|| "—".to_string()),
        chip_val: audio
            .map(|a| {
                if a.muted {
                    "Muted".to_string()
                } else {
                    format!("{:.0}%", a.volume_pct)
                }
            })
            .unwrap_or_else(|| "—".to_string()),
        mgr_val: audio
            .map(|a| {
                if a.muted {
                    format!("Muted ({:.0}%)", a.volume_pct)
                } else {
                    format!("{:.0}%", a.volume_pct)
                }
            })
            .unwrap_or_else(|| "No Audio".to_string()),
        pct: audio
            .map(|a| if a.muted { 0.0 } else { a.volume_pct })
            .unwrap_or(0.0),
        color: audio
            .map(|a| if a.muted { "#64748b" } else { "#22c55e" })
            .unwrap_or("#64748b")
            .to_string(),
        alert: false,
    });

    items.push(WidgetCatalogItem {
        id: "mic".to_string(),
        category: "Desktop & Fullscreen Utilities".to_string(),
        label: "Microphone Status".to_string(),
        tag: "MIC".to_string(),
        orb_val: audio
            .and_then(|a| a.mic_muted.map(|m| if m { "OFF" } else { "ON" }))
            .unwrap_or("—")
            .to_string(),
        chip_val: audio
            .map(|a| match (a.mic_muted, a.mic_pct) {
                (Some(true), _) => "Muted".to_string(),
                (Some(false), Some(p)) => format!("Live {:.0}%", p),
                _ => "—".to_string(),
            })
            .unwrap_or_else(|| "—".to_string()),
        mgr_val: audio
            .map(|a| match (a.mic_muted, a.mic_pct) {
                (Some(true), Some(p)) => format!("Muted ({:.0}%)", p),
                (Some(false), Some(p)) => format!("Active · {:.0}%", p),
                _ => "No Mic".to_string(),
            })
            .unwrap_or_else(|| "No Mic".to_string()),
        pct: audio
            .and_then(|a| if a.mic_muted == Some(true) { Some(0.0) } else { a.mic_pct })
            .unwrap_or(0.0),
        color: audio
            .and_then(|a| a.mic_muted)
            .map(|m| if m { "#ef4444" } else { "#22c55e" })
            .unwrap_or("#64748b")
            .to_string(),
        alert: false,
    });

    let (up_orb, up_chip, up_mgr) = format_uptime(uptime_secs);
    items.push(WidgetCatalogItem {
        id: "uptime".to_string(),
        category: "Desktop & Fullscreen Utilities".to_string(),
        label: "System Uptime".to_string(),
        tag: "UP".to_string(),
        orb_val: up_orb,
        chip_val: up_chip,
        mgr_val: up_mgr,
        pct: ((uptime_secs as f32 / (86400.0 * 7.0)) * 100.0).clamp(4.0, 100.0),
        color: "#a78bfa".to_string(),
        alert: false,
    });

    items
}

fn normalize_gpu_name(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    let mut last_space = true;
    for ch in s.chars() {
        if ch.is_ascii_alphanumeric() {
            out.push(ch.to_ascii_lowercase());
            last_space = false;
        } else if !last_space {
            out.push(' ');
            last_space = true;
        }
    }
    out.trim().to_string()
}

fn gpu_model_tokens(norm: &str) -> Vec<&str> {
    norm.split_whitespace()
        .filter(|tok| {
            tok.len() >= 3
                && !matches!(
                    *tok,
                    "nvidia" | "geforce" | "gpu" | "graphics" | "laptop"
                )
        })
        .collect()
}

fn match_nvml_device_index(
    dxgi_name: &str,
    nvml_names: &[&str],
    used: &[bool],
    nvidia_ordinal: usize,
) -> Option<usize> {
    let norm_dx = normalize_gpu_name(dxgi_name);
    let norm_nvml: Vec<String> = nvml_names.iter().map(|n| normalize_gpu_name(n)).collect();

    // Pass 1: exact normalized equality or substring containment.
    if !norm_dx.is_empty() {
        for (i, norm_nv) in norm_nvml.iter().enumerate() {
            if !used.get(i).copied().unwrap_or(true)
                && !norm_nv.is_empty()
                && (norm_nv == &norm_dx || norm_dx.contains(norm_nv) || norm_nv.contains(&norm_dx))
            {
                return Some(i);
            }
        }
    }

    // Pass 2: token overlap score on distinguishing model tokens.
    let dx_tokens = gpu_model_tokens(&norm_dx);
    if !dx_tokens.is_empty() {
        let mut best: Option<(usize, usize)> = None;
        for (i, norm_nv) in norm_nvml.iter().enumerate() {
            if used.get(i).copied().unwrap_or(true) || norm_nv.is_empty() {
                continue;
            }
            let nv_tokens = gpu_model_tokens(norm_nv);
            let score = dx_tokens.iter().filter(|t| nv_tokens.contains(*t)).count();
            if score > 0 && best.is_none_or(|(_, best_score)| score > best_score) {
                best = Some((i, score));
            }
        }
        if let Some((idx, _)) = best {
            return Some(idx);
        }
    }

    // Pass 3: NVIDIA adapter ordinal fallback, then first unused device.
    if nvidia_ordinal < nvml_names.len() && !used.get(nvidia_ordinal).copied().unwrap_or(true) {
        return Some(nvidia_ordinal);
    }
    nvml_names
        .iter()
        .enumerate()
        .find(|(i, _)| !used.get(*i).copied().unwrap_or(true))
        .map(|(i, _)| i)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn nvml_device_matching_handles_multi_gpu_and_identical_cards() {
        // (a) Single RTX 4050 with Intel iGPU ignored at caller level.
        let names = ["NVIDIA GeForce RTX 4050 Laptop GPU"];
        let used = [false];
        assert_eq!(
            match_nvml_device_index("NVIDIA GeForce RTX 4050 Laptop GPU", &names, &used, 0),
            Some(0)
        );

        // (b) Reversed DXGI vs NVML order for RTX 3060 + RTX 4090.
        let multi = ["NVIDIA GeForce RTX 4090", "NVIDIA GeForce RTX 3060"];
        let mut used_multi = [false, false];
        let idx_3060 = match_nvml_device_index("NVIDIA GeForce RTX 3060", &multi, &used_multi, 0);
        assert_eq!(idx_3060, Some(1));
        used_multi[idx_3060.unwrap()] = true;
        let idx_4090 = match_nvml_device_index("NVIDIA GeForce RTX 4090", &multi, &used_multi, 1);
        assert_eq!(idx_4090, Some(0));

        // (c) Identical dual workstation GPUs do not collide on device 0.
        let dup = ["NVIDIA RTX A6000", "NVIDIA RTX A6000"];
        let mut used_dup = [false, false];
        let first = match_nvml_device_index("NVIDIA RTX A6000", &dup, &used_dup, 0);
        assert_eq!(first, Some(0));
        used_dup[first.unwrap()] = true;
        let second = match_nvml_device_index("NVIDIA RTX A6000", &dup, &used_dup, 1);
        assert_eq!(second, Some(1));

        // (d) Marketing-name drift falls back cleanly to ordinal.
        let drift = ["GB202 Workstation Board", "AD103 Compute Card"];
        let used_drift = [false, false];
        assert_eq!(
            match_nvml_device_index("NVIDIA Virtual Display Adapter", &drift, &used_drift, 1),
            Some(1)
        );
    }

    #[test]
    fn ping_stats_computes_jitter_and_loss() {
        let hist = VecDeque::from(vec![Some(20), Some(30), None, Some(25), Some(35)]);
        let (latest, jitter, loss) = compute_ping_stats(&hist);
        assert_eq!(latest, Some(35));
        assert!((loss - 20.0).abs() < 0.01);
        // Success deltas: |30-20|=10, |25-30|=5, |35-25|=10 -> mean = 25/3 = 8.333
        let j = jitter.expect("jitter should exist");
        assert!((j - (25.0 / 3.0)).abs() < 0.01, "unexpected jitter: {j}");
    }

    #[test]
    fn uptime_formats_minutes_hours_days() {
        assert_eq!(format_uptime(900), ("15m".to_string(), "15m".to_string(), "15m".to_string()));
        assert_eq!(format_uptime(3 * 3600 + 25 * 60), ("3h".to_string(), "3h 25m".to_string(), "3h 25m".to_string()));
        assert_eq!(format_uptime(2 * 86400 + 4 * 3600 + 10 * 60), ("2d".to_string(), "2d 4h".to_string(), "2d 4h 10m".to_string()));
    }
}
