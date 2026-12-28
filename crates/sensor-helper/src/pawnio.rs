use std::ffi::{c_char, c_void, CString};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, OnceLock};
use std::thread;
use std::time::{Duration, Instant};
use windows::core::{HRESULT, PCSTR, PCWSTR};
use windows::Win32::Foundation::{CloseHandle, HANDLE, HMODULE, INVALID_HANDLE_VALUE};
use windows::Win32::Storage::FileSystem::{
    CreateFileW, FILE_ATTRIBUTE_NORMAL, FILE_SHARE_READ, FILE_SHARE_WRITE, OPEN_EXISTING,
};
use windows::Win32::System::LibraryLoader::{GetProcAddress, LoadLibraryW};

type FnPawnIoOpen = unsafe extern "system" fn(handle: *mut *mut c_void) -> HRESULT;
type FnPawnIoLoad =
    unsafe extern "system" fn(handle: *mut c_void, blob: *const u8, size: usize) -> HRESULT;
type FnPawnIoExecute = unsafe extern "system" fn(
    handle: *mut c_void,
    name: *const c_char,
    in_buf: *const u64,
    in_size: usize,
    out_buf: *mut u64,
    out_size: usize,
    return_size: *mut usize,
) -> HRESULT;
type FnPawnIoClose = unsafe extern "system" fn(handle: *mut c_void) -> HRESULT;

const EMBEDDED_INTEL_MSR: &[u8] = include_bytes!("../modules/IntelMSR.bin");

const MSR_IA32_TEMPERATURE_TARGET: u64 = 0x1A2;
const MSR_IA32_PACKAGE_THERM_STATUS: u64 = 0x1B1;
const MSR_IA32_THERM_STATUS: u64 = 0x19C;
const MSR_RAPL_POWER_UNIT: u64 = 0x606;
const MSR_PKG_ENERGY_STATUS: u64 = 0x611;

#[derive(Debug, Clone, Copy, Default)]
pub struct PawnIoReadings {
    pub cpu_temp_c: Option<f32>,
    pub cpu_power_w: Option<f32>,
}

struct PawnIoSession {
    _module: HMODULE,
    handle: *mut c_void,
    execute: FnPawnIoExecute,
    close: FnPawnIoClose,
    energy_unit_j: Option<f64>,
    last_energy_raw: Option<u32>,
    last_energy_at: Option<Instant>,
}

unsafe impl Send for PawnIoSession {}

impl Drop for PawnIoSession {
    fn drop(&mut self) {
        if !self.handle.is_null() {
            unsafe {
                let _ = (self.close)(self.handle);
            }
            self.handle = std::ptr::null_mut();
        }
    }
}

static PAWNIO_SESSION: OnceLock<Mutex<Option<PawnIoSession>>> = OnceLock::new();

fn to_wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

fn candidate_dll_paths() -> Vec<PathBuf> {
    let mut paths = Vec::new();
    if let Ok(pf) = std::env::var("ProgramFiles") {
        paths.push(PathBuf::from(pf).join("PawnIO").join("PawnIOLib.dll"));
    }
    paths.push(PathBuf::from(r"C:\Program Files\PawnIO\PawnIOLib.dll"));
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            paths.push(dir.join("PawnIOLib.dll"));
        }
    }
    paths
}

fn candidate_module_paths(filename: &str) -> Vec<PathBuf> {
    let mut paths = Vec::new();
    if let Ok(pf) = std::env::var("ProgramFiles") {
        paths.push(
            PathBuf::from(pf)
                .join("PawnIO")
                .join("modules")
                .join(filename),
        );
    }
    paths.push(PathBuf::from(r"C:\Program Files\PawnIO\modules").join(filename));
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            paths.push(dir.join("pawnio-modules").join(filename));
        }
    }
    paths.push(PathBuf::from("pawnio-modules").join(filename));
    paths
}

fn pawnio_device_exists() -> bool {
    let wide = to_wide(r"\\.\PawnIO");
    unsafe {
        if let Ok(h) = CreateFileW(
            PCWSTR(wide.as_ptr()),
            0,
            FILE_SHARE_READ | FILE_SHARE_WRITE,
            None,
            OPEN_EXISTING,
            FILE_ATTRIBUTE_NORMAL,
            HANDLE::default(),
        ) {
            if h != INVALID_HANDLE_VALUE {
                let _ = CloseHandle(h);
                return true;
            }
        }
    }
    false
}

pub fn is_pawnio_present() -> bool {
    if pawnio_device_exists() {
        return true;
    }
    candidate_dll_paths().into_iter().any(|p| p.exists())
}

fn load_symbol<T: Copy>(module: HMODULE, name: &str) -> Option<T> {
    let c_name = CString::new(name).ok()?;
    let proc = unsafe { GetProcAddress(module, PCSTR(c_name.as_ptr() as *const u8)) }?;
    // SAFETY: Caller supplies the exact Windows ABI function pointer type matching PawnIOLib exports.
    let typed: T = unsafe { std::mem::transmute_copy(&proc) };
    Some(typed)
}

fn read_msr_raw(handle: *mut c_void, execute: FnPawnIoExecute, msr: u64) -> Option<u64> {
    let cmd = CString::new("ioctl_read_msr").ok()?;
    let in_buf = [msr];
    let mut out_buf = [0u64; 1];
    let mut return_size = 0usize;
    let hr = unsafe {
        execute(
            handle,
            cmd.as_ptr(),
            in_buf.as_ptr(),
            in_buf.len(),
            out_buf.as_mut_ptr(),
            out_buf.len(),
            &mut return_size,
        )
    };
    if hr.is_ok() && return_size >= 1 {
        Some(out_buf[0])
    } else {
        None
    }
}

fn load_intel_msr_blob() -> Vec<u8> {
    if let Some(ext_path) = candidate_module_paths("IntelMSR.bin")
        .into_iter()
        .find(|p| Path::new(p).exists())
    {
        if let Ok(bytes) = fs::read(&ext_path) {
            if !bytes.is_empty() {
                return bytes;
            }
        }
    }
    EMBEDDED_INTEL_MSR.to_vec()
}

fn try_open_intel_msr_session() -> Option<PawnIoSession> {
    let dll_path = candidate_dll_paths().into_iter().find(|p| p.exists())?;
    let blob = load_intel_msr_blob();
    if blob.is_empty() {
        return None;
    }

    let wide_dll = to_wide(&dll_path.to_string_lossy());
    let module = unsafe { LoadLibraryW(PCWSTR(wide_dll.as_ptr())) }.ok()?;
    if module.is_invalid() {
        return None;
    }

    let open: FnPawnIoOpen = load_symbol(module, "pawnio_open")?;
    let load: FnPawnIoLoad = load_symbol(module, "pawnio_load")?;
    let execute: FnPawnIoExecute = load_symbol(module, "pawnio_execute")?;
    let close: FnPawnIoClose = load_symbol(module, "pawnio_close")?;

    let mut handle: *mut c_void = std::ptr::null_mut();
    let hr_open = unsafe { open(&mut handle) };
    if hr_open.is_err() || handle.is_null() {
        eprintln!("PawnIO pawnio_open failed: HRESULT=0x{:08X}", hr_open.0 as u32);
        return None;
    }

    let hr_load = unsafe { load(handle, blob.as_ptr(), blob.len()) };
    if hr_load.is_err() {
        eprintln!("PawnIO pawnio_load(IntelMSR.bin) failed: HRESULT=0x{:08X}", hr_load.0 as u32);
        unsafe {
            let _ = close(handle);
        }
        return None;
    }

    let energy_unit_j = read_msr_raw(handle, execute, MSR_RAPL_POWER_UNIT).map(|unit_raw| {
        let esu = ((unit_raw >> 8) & 0x1F) as u32;
        1.0 / ((1u64 << esu) as f64)
    });

    let mut last_energy_raw = None;
    let mut last_energy_at = None;
    if energy_unit_j.is_some() {
        if let Some(raw) = read_msr_raw(handle, execute, MSR_PKG_ENERGY_STATUS) {
            last_energy_raw = Some((raw & 0xFFFF_FFFF) as u32);
            last_energy_at = Some(Instant::now());
            // Seed a brief window so even --once returns a valid initial RAPL watt delta
            thread::sleep(Duration::from_millis(60));
        }
    }

    Some(PawnIoSession {
        _module: module,
        handle,
        execute,
        close,
        energy_unit_j,
        last_energy_raw,
        last_energy_at,
    })
}

pub fn sample_pawnio_intel() -> PawnIoReadings {
    let lock = PAWNIO_SESSION.get_or_init(|| Mutex::new(try_open_intel_msr_session()));
    let Ok(mut guard) = lock.lock() else {
        return PawnIoReadings::default();
    };
    let Some(session) = guard.as_mut() else {
        return PawnIoReadings::default();
    };

    let tjmax = read_msr_raw(session.handle, session.execute, MSR_IA32_TEMPERATURE_TARGET)
        .map(|val| ((val >> 16) & 0xFF) as f32)
        .filter(|t| (60.0..=125.0).contains(t))
        .unwrap_or(100.0);

    let cpu_temp_c = read_msr_raw(session.handle, session.execute, MSR_IA32_PACKAGE_THERM_STATUS)
        .or_else(|| read_msr_raw(session.handle, session.execute, MSR_IA32_THERM_STATUS))
        .and_then(|status| {
            let offset = ((status >> 16) & 0x7F) as f32;
            let temp = tjmax - offset;
            if (10.0..=120.0).contains(&temp) {
                Some(temp)
            } else {
                None
            }
        });

    let mut cpu_power_w = None;
    if let Some(unit_j) = session.energy_unit_j {
        if let Some(raw) = read_msr_raw(session.handle, session.execute, MSR_PKG_ENERGY_STATUS) {
            let cur = (raw & 0xFFFF_FFFF) as u32;
            let now = Instant::now();
            if let (Some(prev), Some(prev_at)) = (session.last_energy_raw, session.last_energy_at) {
                let dt = now.duration_since(prev_at).as_secs_f64();
                if dt >= 0.04 {
                    let delta = cur.wrapping_sub(prev) as f64;
                    let watts = ((delta * unit_j) / dt) as f32;
                    if (0.5..=350.0).contains(&watts) {
                        cpu_power_w = Some(watts);
                    }
                    session.last_energy_raw = Some(cur);
                    session.last_energy_at = Some(now);
                }
            } else {
                session.last_energy_raw = Some(cur);
                session.last_energy_at = Some(now);
            }
        }
    }

    PawnIoReadings {
        cpu_temp_c,
        cpu_power_w,
    }
}
