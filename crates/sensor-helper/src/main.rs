#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod etw_fps;
mod pawnio;

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::ffi::c_void;
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::os::windows::process::CommandExt;
use std::process::Command;
use std::thread;
use std::time::Duration;
use windows::core::PCWSTR;
use windows::Win32::Foundation::{
    CloseHandle, GetLastError, LocalFree, ERROR_ALREADY_EXISTS, GENERIC_READ, HANDLE, HLOCAL,
    INVALID_HANDLE_VALUE, WAIT_OBJECT_0,
};
use windows::Win32::Security::Authorization::{
    ConvertStringSecurityDescriptorToSecurityDescriptorW, SDDL_REVISION_1,
};
use windows::Win32::Security::{PSECURITY_DESCRIPTOR, SECURITY_ATTRIBUTES};
use windows::Win32::Storage::FileSystem::{
    CreateFileW, WriteFile, FILE_ATTRIBUTE_NORMAL, FILE_SHARE_READ, FILE_SHARE_WRITE,
    OPEN_EXISTING, PIPE_ACCESS_OUTBOUND,
};
use windows::Win32::System::Ioctl::{
    PropertyStandardQuery, StorageDeviceTemperatureProperty, IOCTL_STORAGE_QUERY_PROPERTY,
    STORAGE_PROPERTY_QUERY, STORAGE_TEMPERATURE_DATA_DESCRIPTOR,
};
use windows::Win32::System::Memory::{
    MapViewOfFile, OpenFileMappingW, UnmapViewOfFile, FILE_MAP_READ,
};
use windows::Win32::System::Pipes::{
    ConnectNamedPipe, CreateNamedPipeW, DisconnectNamedPipe, PIPE_READMODE_MESSAGE,
    PIPE_TYPE_MESSAGE, PIPE_WAIT,
};
use windows::Win32::System::Threading::{
    CreateEventW, CreateMutexW, OpenEventW, SetEvent, WaitForSingleObject, EVENT_MODIFY_STATE,
};

const DAEMON_MUTEX_NAME: &str = r"Local\EdgeGauge_SensorSvc_Daemon_Mutex";
use windows::Win32::System::IO::DeviceIoControl;

const PIPE_NAME: &str = r"\\.\pipe\edgegauge_telemetry";
const STOP_EVENT_NAME: &str = r"Local\EdgeGauge_SensorSvc_Stop";
const TASK_NAME: &str = "EdgeGaugeSensorHelper";
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Tier2Payload {
    pub source: String,
    pub cpu_temp_c: Option<f32>,
    pub cpu_power_w: Option<f32>,
    pub nvme_temps_c: HashMap<String, f32>,
    pub fps: Option<u32>,
    pub frametime_ms: Option<f32>,
    pub fps_1pct_low: Option<u32>,
    pub frametime_p99_ms: Option<f32>,
    pub etw_active: bool,
    pub pawnio_detected: bool,
}

fn to_wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

fn read_physical_drive_temps() -> HashMap<String, f32> {
    let mut temps = HashMap::new();
    for idx in 0..8 {
        let path = format!(r"\\.\PhysicalDrive{idx}");
        let wide = to_wide(&path);
        unsafe {
            let handle = CreateFileW(
                PCWSTR(wide.as_ptr()),
                0,
                FILE_SHARE_READ | FILE_SHARE_WRITE,
                None,
                OPEN_EXISTING,
                FILE_ATTRIBUTE_NORMAL,
                HANDLE::default(),
            );
            let Ok(h) = handle else {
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
                && bytes_returned as usize >= std::mem::size_of::<STORAGE_TEMPERATURE_DATA_DESCRIPTOR>()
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

fn read_hwinfo_cpu_sensors() -> (Option<f32>, Option<f32>) {
    let mut found_temp = None;
    let mut found_power = None;
    for name in [r"Global\HWiNFO_SENS_SM2", r"Local\HWiNFO_SENS_SM2"] {
        let wide = to_wide(name);
        unsafe {
            let Ok(map) = OpenFileMappingW(FILE_MAP_READ.0, false, PCWSTR(wide.as_ptr())) else {
                continue;
            };
            if map.is_invalid() {
                continue;
            }
            let view = MapViewOfFile(map, FILE_MAP_READ, 0, 0, 0);
            if view.Value.is_null() {
                let _ = CloseHandle(map);
                continue;
            }
            let base = view.Value as *const u8;
            // HWiNFO_SENSORS_SHARED_MEM2 header (44 bytes): signature 'HWiS' (0x53695748)
            let sig = u32::from_le_bytes(*(base as *const [u8; 4]));
            if sig == 0x5369_5748 {
                let offset_reading = u32::from_le_bytes(*(base.add(28) as *const [u8; 4])) as usize;
                let size_reading = u32::from_le_bytes(*(base.add(32) as *const [u8; 4])) as usize;
                let num_reading = u32::from_le_bytes(*(base.add(36) as *const [u8; 4])) as usize;
                // Reading element: ReadingType(u32), SensorIdx(u32), ReadingID(u32), LabelOrig(128), LabelUser(128), Unit(16), Value(f64)
                if size_reading >= 292 && num_reading < 4096 {
                    for i in 0..num_reading {
                        let ptr = base.add(offset_reading + i * size_reading);
                        let reading_type = u32::from_le_bytes(*(ptr as *const [u8; 4]));
                        if reading_type != 1 && reading_type != 5 {
                            continue;
                        }
                        let label_slice = std::slice::from_raw_parts(ptr.add(12), 128);
                        let label_len = label_slice.iter().position(|&b| b == 0).unwrap_or(128);
                        let label = String::from_utf8_lossy(&label_slice[..label_len]).to_lowercase();
                        let val = f64::from_le_bytes(*(ptr.add(284) as *const [u8; 8])) as f32;
                        if reading_type == 1 && found_temp.is_none()
                            && (label.contains("cpu package") || label.contains("cpu (tctl/tdie)") || label.contains("tctl/tdie"))
                            && (10.0..=120.0).contains(&val)
                        {
                            found_temp = Some(val);
                        } else if reading_type == 5 && found_power.is_none()
                            && (label.contains("cpu package power") || label.contains("cpu power"))
                            && (0.5..=350.0).contains(&val)
                        {
                            found_power = Some(val);
                        }
                        if found_temp.is_some() && found_power.is_some() {
                            break;
                        }
                    }
                }
            }
            let _ = UnmapViewOfFile(view);
            let _ = CloseHandle(map);
            if found_temp.is_some() || found_power.is_some() {
                return (found_temp, found_power);
            }
        }
    }
    (found_temp, found_power)
}

fn fetch_lhm_cpu_sensors() -> (Option<f32>, Option<f32>) {
    let Ok(addr) = "127.0.0.1:8085".parse::<SocketAddr>() else {
        return (None, None);
    };
    let Ok(mut stream) = TcpStream::connect_timeout(&addr, Duration::from_millis(80)) else {
        return (None, None);
    };
    let _ = stream.set_read_timeout(Some(Duration::from_millis(120)));
    let _ = stream.set_write_timeout(Some(Duration::from_millis(80)));
    if stream
        .write_all(b"GET /data.json HTTP/1.0\r\nHost: 127.0.0.1\r\n\r\n")
        .is_err()
    {
        return (None, None);
    }
    let mut buf = String::new();
    if stream.read_to_string(&mut buf).is_err() {
        return (None, None);
    }
    let Some(body) = buf.split("\r\n\r\n").nth(1) else {
        return (None, None);
    };
    let Ok(root) = serde_json::from_str::<serde_json::Value>(body) else {
        return (None, None);
    };
    let mut found_temp = None;
    let mut found_power = None;
    find_cpu_nodes(&root, &mut found_temp, &mut found_power);
    (found_temp, found_power)
}

fn parse_first_number(val: &str) -> Option<f32> {
    let num = val
        .chars()
        .take_while(|c| c.is_ascii_digit() || *c == '.' || *c == ',')
        .collect::<String>()
        .replace(',', ".");
    num.parse::<f32>().ok()
}

fn find_cpu_nodes(node: &serde_json::Value, found_temp: &mut Option<f32>, found_power: &mut Option<f32>) {
    let text = node.get("Text").and_then(|v| v.as_str()).unwrap_or("");
    let val = node.get("Value").and_then(|v| v.as_str()).unwrap_or("");
    let lower = text.to_lowercase();
    if found_temp.is_none()
        && (lower.contains("cpu package") || lower.contains("tctl/tdie") || lower == "core (tctl/tdie)")
        && val.contains('C')
    {
        if let Some(t) = parse_first_number(val) {
            if (10.0..=120.0).contains(&t) {
                *found_temp = Some(t);
            }
        }
    }
    if found_power.is_none() && lower.contains("cpu package") && val.contains('W') {
        if let Some(w) = parse_first_number(val) {
            if (0.5..=350.0).contains(&w) {
                *found_power = Some(w);
            }
        }
    }
    if let Some(children) = node.get("Children").and_then(|v| v.as_array()) {
        for ch in children {
            if found_temp.is_some() && found_power.is_some() {
                return;
            }
            find_cpu_nodes(ch, found_temp, found_power);
        }
    }
}

fn collect_payload() -> Tier2Payload {
    let nvme_temps_c = read_physical_drive_temps();
    let pawnio_detected = pawnio::is_pawnio_present();
    let (hwinfo_temp, hwinfo_power) = read_hwinfo_cpu_sensors();
    let pawnio_vals = if pawnio_detected && (hwinfo_temp.is_none() || hwinfo_power.is_none()) {
        pawnio::sample_pawnio_intel()
    } else {
        pawnio::PawnIoReadings::default()
    };
    let (lhm_temp, lhm_power) = if (hwinfo_temp.is_none() && pawnio_vals.cpu_temp_c.is_none())
        || (hwinfo_power.is_none() && pawnio_vals.cpu_power_w.is_none())
    {
        fetch_lhm_cpu_sensors()
    } else {
        (None, None)
    };

    let cpu_temp_c = hwinfo_temp.or(pawnio_vals.cpu_temp_c).or(lhm_temp);
    let cpu_power_w = hwinfo_power.or(pawnio_vals.cpu_power_w).or(lhm_power);
    let etw_active = etw_fps::is_etw_active();
    let (fps, frametime_ms, fps_1pct_low, frametime_p99_ms) = match etw_fps::sample_active_fps() {
        Some(s) => (
            Some(s.fps),
            Some(s.frametime_ms),
            Some(s.fps_1pct_low),
            Some(s.frametime_p99_ms),
        ),
        None => (None, None, None, None),
    };

    let mut parts = Vec::new();
    if hwinfo_temp.is_some() || hwinfo_power.is_some() {
        parts.push("HWiNFO");
    }
    if (hwinfo_temp.is_none() && pawnio_vals.cpu_temp_c.is_some())
        || (hwinfo_power.is_none() && pawnio_vals.cpu_power_w.is_some())
    {
        parts.push("PawnIO");
    }
    if (hwinfo_temp.is_none() && pawnio_vals.cpu_temp_c.is_none() && lhm_temp.is_some())
        || (hwinfo_power.is_none() && pawnio_vals.cpu_power_w.is_none() && lhm_power.is_some())
    {
        parts.push("LHM");
    }
    if !nvme_temps_c.is_empty() {
        parts.push("NVMe");
    }
    if etw_active {
        parts.push("ETW-FPS");
    }
    let source = if parts.is_empty() {
        "Limited".to_string()
    } else {
        parts.join("+")
    };

    Tier2Payload {
        source,
        cpu_temp_c,
        cpu_power_w,
        nvme_temps_c,
        fps,
        frametime_ms,
        fps_1pct_low,
        frametime_p99_ms,
        etw_active,
        pawnio_detected,
    }
}

fn signal_stop() {
    let stop_wide = to_wide(STOP_EVENT_NAME);
    unsafe {
        if let Ok(ev) = OpenEventW(EVENT_MODIFY_STATE, false, PCWSTR(stop_wide.as_ptr())) {
            let _ = SetEvent(ev);
            let _ = CloseHandle(ev);
        }
        // Poke named pipe once to unblock ConnectNamedPipe cleanly
        let pipe_wide = to_wide(PIPE_NAME);
        if let Ok(h) = CreateFileW(
            PCWSTR(pipe_wide.as_ptr()),
            GENERIC_READ.0,
            FILE_SHARE_READ | FILE_SHARE_WRITE,
            None,
            OPEN_EXISTING,
            FILE_ATTRIBUTE_NORMAL,
            HANDLE::default(),
        ) {
            if h != INVALID_HANDLE_VALUE {
                let _ = CloseHandle(h);
            }
        }
    }
}

fn install_scheduled_task() -> i32 {
    let Ok(exe) = std::env::current_exe() else {
        return 1;
    };
    let tr = format!("\"{}\" --daemon", exe.display());
    let status = Command::new("schtasks")
        .args(["/Create", "/TN", TASK_NAME, "/TR", &tr, "/SC", "ONLOGON", "/RL", "HIGHEST", "/F"])
        .creation_flags(CREATE_NO_WINDOW)
        .status();
    if let Ok(st) = status {
        if st.success() {
            // Stop any existing manual session daemon so the scheduled task takes over cleanly
            signal_stop();
            thread::sleep(Duration::from_millis(250));
            let _ = Command::new("schtasks")
                .args(["/Run", "/TN", TASK_NAME])
                .creation_flags(CREATE_NO_WINDOW)
                .status();
            return 0;
        }
    }
    1
}

fn uninstall_scheduled_task() -> i32 {
    signal_stop();
    let status = Command::new("schtasks")
        .args(["/Delete", "/TN", TASK_NAME, "/F"])
        .creation_flags(CREATE_NO_WINDOW)
        .status();
    if status.map(|s| s.success()).unwrap_or(false) { 0 } else { 1 }
}

fn run_pipe_server() {
    let mutex_wide = to_wide(DAEMON_MUTEX_NAME);
    let daemon_mutex = unsafe { CreateMutexW(None, true, PCWSTR(mutex_wide.as_ptr())) };
    let daemon_mutex = match daemon_mutex {
        Ok(m) => {
            if unsafe { GetLastError() } == ERROR_ALREADY_EXISTS {
                let _ = unsafe { CloseHandle(m) };
                return;
            }
            m
        }
        Err(_) => HANDLE::default(),
    };

    etw_fps::start_etw_fps_listener();

    let stop_wide = to_wide(STOP_EVENT_NAME);
    let stop_event = unsafe {
        CreateEventW(None, true, false, PCWSTR(stop_wide.as_ptr())).unwrap_or(HANDLE::default())
    };

    let pipe_wide = to_wide(PIPE_NAME);
    let sddl = to_wide("D:(A;;GA;;;BA)(A;;GA;;;SY)(A;;GR;;;IU)");
    let mut sd = PSECURITY_DESCRIPTOR::default();
    let has_sd = unsafe {
        ConvertStringSecurityDescriptorToSecurityDescriptorW(
            PCWSTR(sddl.as_ptr()),
            SDDL_REVISION_1,
            &mut sd,
            None,
        )
        .is_ok()
    };

    let sa = SECURITY_ATTRIBUTES {
        nLength: std::mem::size_of::<SECURITY_ATTRIBUTES>() as u32,
        lpSecurityDescriptor: if has_sd { sd.0 } else { std::ptr::null_mut() },
        bInheritHandle: false.into(),
    };

    loop {
        if !stop_event.is_invalid()
            && unsafe { WaitForSingleObject(stop_event, 0) } == WAIT_OBJECT_0
        {
            break;
        }

        let pipe = unsafe {
            CreateNamedPipeW(
                PCWSTR(pipe_wide.as_ptr()),
                PIPE_ACCESS_OUTBOUND,
                PIPE_TYPE_MESSAGE | PIPE_READMODE_MESSAGE | PIPE_WAIT,
                4,
                4096,
                0,
                1000,
                if has_sd { Some(&sa) } else { None },
            )
        };
        if pipe == INVALID_HANDLE_VALUE {
            thread::sleep(Duration::from_millis(500));
            continue;
        }

        let connected = unsafe { ConnectNamedPipe(pipe, None).is_ok() };
        if !stop_event.is_invalid()
            && unsafe { WaitForSingleObject(stop_event, 0) } == WAIT_OBJECT_0
        {
            let _ = unsafe { CloseHandle(pipe) };
            break;
        }
        if connected {
            let payload = collect_payload();
            if let Ok(mut json) = serde_json::to_vec(&payload) {
                json.push(b'\n');
                let mut written = 0u32;
                let _ = unsafe { WriteFile(pipe, Some(&json), Some(&mut written), None) };
            }
            let _ = unsafe { DisconnectNamedPipe(pipe) };
        }
        let _ = unsafe { CloseHandle(pipe) };
    }

    etw_fps::stop_etw_session();
    if has_sd && !sd.0.is_null() {
        let _ = unsafe { LocalFree(HLOCAL(sd.0)) };
    }
    if !stop_event.is_invalid() {
        let _ = unsafe { CloseHandle(stop_event) };
    }
    if !daemon_mutex.is_invalid() {
        let _ = unsafe { CloseHandle(daemon_mutex) };
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.iter().any(|a| a == "--once") {
        let payload = collect_payload();
        if let Ok(json) = serde_json::to_string_pretty(&payload) {
            println!("{json}");
        }
        return;
    }
    if args.iter().any(|a| a == "--stop") {
        signal_stop();
        return;
    }
    if args.iter().any(|a| a == "--install-task") {
        std::process::exit(install_scheduled_task());
    }
    if args.iter().any(|a| a == "--uninstall-task") {
        std::process::exit(uninstall_scheduled_task());
    }

    run_pipe_server();
}
