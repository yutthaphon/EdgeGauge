use std::collections::{HashMap, VecDeque};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Mutex, OnceLock};
use std::thread;
use std::time::{Duration, Instant};
use windows::core::{GUID, PCWSTR, PWSTR};
use windows::Win32::Foundation::ERROR_SUCCESS;
use windows::Win32::System::Diagnostics::Etw::{
    CloseTrace, ControlTraceW, EnableTraceEx2, OpenTraceW, ProcessTrace, StartTraceW,
    CONTROLTRACE_HANDLE, EVENT_CONTROL_CODE_ENABLE_PROVIDER, EVENT_RECORD,
    EVENT_TRACE_CONTROL_STOP, EVENT_TRACE_LOGFILEW, EVENT_TRACE_PROPERTIES,
    EVENT_TRACE_REAL_TIME_MODE, PROCESS_TRACE_MODE_EVENT_RECORD, PROCESS_TRACE_MODE_REAL_TIME,
    TRACE_LEVEL_INFORMATION, WNODE_FLAG_TRACED_GUID,
};
use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId};

const SESSION_NAME: &str = "EdgeGaugeEtwFps";

// Microsoft-Windows-DXGI {CA11C036-0102-4A2D-A6AD-F03CFED5D3C9}
const DXGI_PROVIDER_GUID: GUID = GUID::from_u128(0xCA11C036_0102_4A2D_A6AD_F03CFED5D3C9);
// Microsoft-Windows-DxgKrnl {802EC45A-1E99-4B83-9920-87C98277BA9D}
const DXGKRNL_PROVIDER_GUID: GUID = GUID::from_u128(0x802EC45A_1E99_4B83_9920_87C98277BA9D);

const DXGI_EVENT_PRESENT_START: u16 = 42;
const DXGKRNL_EVENT_PRESENT_HISTORY: u16 = 184;

#[derive(Default)]
struct FpsStore {
    dxgi_frames: HashMap<u32, VecDeque<Instant>>,
    dxg_frames: HashMap<u32, VecDeque<Instant>>,
    last_dxgi_seen: HashMap<u32, Instant>,
}

static FPS_STORE: OnceLock<Mutex<FpsStore>> = OnceLock::new();
static ETW_ACTIVE: AtomicBool = AtomicBool::new(false);

fn store() -> &'static Mutex<FpsStore> {
    FPS_STORE.get_or_init(|| Mutex::new(FpsStore::default()))
}

fn to_wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

fn prune_queue(q: &mut VecDeque<Instant>, now: Instant) {
    while let Some(&front) = q.front() {
        if now.duration_since(front) > Duration::from_millis(1200) {
            q.pop_front();
        } else {
            break;
        }
    }
}

unsafe extern "system" fn etw_callback(record: *mut EVENT_RECORD) {
    if record.is_null() {
        return;
    }
    let rec = &*record;
    let provider = rec.EventHeader.ProviderId;
    let event_id = rec.EventHeader.EventDescriptor.Id;
    let pid = rec.EventHeader.ProcessId;
    if pid == 0 {
        return;
    }

    let is_dxgi = provider == DXGI_PROVIDER_GUID && event_id == DXGI_EVENT_PRESENT_START;
    let is_dxg = provider == DXGKRNL_PROVIDER_GUID && event_id == DXGKRNL_EVENT_PRESENT_HISTORY;
    if !is_dxgi && !is_dxg {
        return;
    }

    let now = Instant::now();
    if let Ok(mut guard) = store().lock() {
        if is_dxgi {
            guard.last_dxgi_seen.insert(pid, now);
            let q = guard.dxgi_frames.entry(pid).or_default();
            if q.back()
                .map(|t| now.duration_since(*t) < Duration::from_millis(1))
                .unwrap_or(false)
            {
                return;
            }
            q.push_back(now);
            prune_queue(q, now);
        } else {
            let q = guard.dxg_frames.entry(pid).or_default();
            if q.back()
                .map(|t| now.duration_since(*t) < Duration::from_millis(1))
                .unwrap_or(false)
            {
                return;
            }
            q.push_back(now);
            prune_queue(q, now);
        }
    }
}

fn make_properties_buffer(session_wide: &[u16]) -> Vec<u8> {
    let props_size = std::mem::size_of::<EVENT_TRACE_PROPERTIES>();
    let name_bytes = session_wide.len() * 2;
    let total = props_size + name_bytes + 16;
    let mut buf = vec![0u8; total];
    let props = unsafe { &mut *(buf.as_mut_ptr() as *mut EVENT_TRACE_PROPERTIES) };
    props.Wnode.BufferSize = total as u32;
    props.Wnode.Flags = WNODE_FLAG_TRACED_GUID;
    props.LogFileMode = EVENT_TRACE_REAL_TIME_MODE;
    props.BufferSize = 64;
    // Leave MinimumBuffers/MaximumBuffers at 0 so Windows auto-sizes for 24+ logical processors
    props.MinimumBuffers = 0;
    props.MaximumBuffers = 0;
    props.FlushTimer = 1;
    props.LoggerNameOffset = props_size as u32;
    buf
}

pub fn start_etw_fps_listener() {
    thread::spawn(|| {
        let mut session_wide = to_wide(SESSION_NAME);
        let mut stop_buf = make_properties_buffer(&session_wide);
        unsafe {
            let stop_props = stop_buf.as_mut_ptr() as *mut EVENT_TRACE_PROPERTIES;
            let _ = ControlTraceW(
                CONTROLTRACE_HANDLE::default(),
                PCWSTR(session_wide.as_ptr()),
                stop_props,
                EVENT_TRACE_CONTROL_STOP,
            );

            let mut start_buf = make_properties_buffer(&session_wide);
            let start_props = start_buf.as_mut_ptr() as *mut EVENT_TRACE_PROPERTIES;
            let mut session_handle = CONTROLTRACE_HANDLE::default();
            let err = StartTraceW(
                &mut session_handle,
                PCWSTR(session_wide.as_ptr()),
                start_props,
            );
            if err != ERROR_SUCCESS {
                ETW_ACTIVE.store(false, Ordering::Relaxed);
                return;
            }

            // Enable DXGI Present::Start (low overhead) and DxgKrnl PresentHistory fallback
            let _ = EnableTraceEx2(
                session_handle,
                &DXGI_PROVIDER_GUID,
                EVENT_CONTROL_CODE_ENABLE_PROVIDER.0,
                TRACE_LEVEL_INFORMATION as u8,
                0,
                0,
                0,
                None,
            );
            let _ = EnableTraceEx2(
                session_handle,
                &DXGKRNL_PROVIDER_GUID,
                EVENT_CONTROL_CODE_ENABLE_PROVIDER.0,
                TRACE_LEVEL_INFORMATION as u8,
                0x1,
                0,
                0,
                None,
            );

            let mut logfile: EVENT_TRACE_LOGFILEW = std::mem::zeroed();
            logfile.LoggerName = PWSTR(session_wide.as_mut_ptr());
            logfile.Anonymous1.ProcessTraceMode =
                PROCESS_TRACE_MODE_REAL_TIME | PROCESS_TRACE_MODE_EVENT_RECORD;
            logfile.Anonymous2.EventRecordCallback = Some(etw_callback);

            let trace_handle = OpenTraceW(&mut logfile);
            if trace_handle.Value == u64::MAX {
                let _ = ControlTraceW(
                    session_handle,
                    PCWSTR(session_wide.as_ptr()),
                    start_props,
                    EVENT_TRACE_CONTROL_STOP,
                );
                ETW_ACTIVE.store(false, Ordering::Relaxed);
                return;
            }

            ETW_ACTIVE.store(true, Ordering::Relaxed);
            let handles = [trace_handle];
            let _ = ProcessTrace(&handles, None, None);
            let _ = CloseTrace(trace_handle);
            let _ = ControlTraceW(
                session_handle,
                PCWSTR(session_wide.as_ptr()),
                start_props,
                EVENT_TRACE_CONTROL_STOP,
            );
            ETW_ACTIVE.store(false, Ordering::Relaxed);
        }
    });
}

pub fn stop_etw_session() {
    let session_wide = to_wide(SESSION_NAME);
    let mut stop_buf = make_properties_buffer(&session_wide);
    unsafe {
        let stop_props = stop_buf.as_mut_ptr() as *mut EVENT_TRACE_PROPERTIES;
        let _ = ControlTraceW(
            CONTROLTRACE_HANDLE::default(),
            PCWSTR(session_wide.as_ptr()),
            stop_props,
            EVENT_TRACE_CONTROL_STOP,
        );
    }
    ETW_ACTIVE.store(false, Ordering::Relaxed);
}

pub fn is_etw_active() -> bool {
    ETW_ACTIVE.load(Ordering::Relaxed)
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct FpsSample {
    pub fps: u32,
    pub frametime_ms: f32,
    pub fps_1pct_low: u32,
    pub frametime_p99_ms: f32,
}

fn calc_fps_from_queue(q: &VecDeque<Instant>, now: Instant) -> Option<FpsSample> {
    let recent: Vec<Instant> = q
        .iter()
        .copied()
        .filter(|&t| now.duration_since(t) <= Duration::from_millis(1000))
        .collect();
    if recent.len() < 3 {
        return None;
    }
    let last = *recent.last()?;
    // Ignore stale bursts that stopped rendering more than 350ms ago
    if now.duration_since(last) > Duration::from_millis(350) {
        return None;
    }

    let mut dts: Vec<f32> = recent
        .windows(2)
        .map(|w| w[1].duration_since(w[0]).as_secs_f32() * 1000.0)
        .filter(|&dt| (1.0..=1000.0).contains(&dt))
        .collect();
    if dts.is_empty() {
        return None;
    }
    let avg_ms = dts.iter().sum::<f32>() / dts.len() as f32;
    let fps = (1000.0 / avg_ms.max(0.1)).round().max(1.0) as u32;

    dts.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    let p99_idx = (((dts.len() - 1) as f32 * 0.99).round() as usize).min(dts.len() - 1);
    let p99_ms = dts[p99_idx].max(avg_ms);
    let fps_1pct_low = ((1000.0 / p99_ms.max(0.1)).round() as u32).clamp(1, fps);

    Some(FpsSample {
        fps,
        frametime_ms: avg_ms,
        fps_1pct_low,
        frametime_p99_ms: p99_ms,
    })
}

pub fn sample_active_fps() -> Option<FpsSample> {
    if !is_etw_active() {
        return None;
    }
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

    let now = Instant::now();
    let mut guard = store().lock().ok()?;

    // Prune stale entries first
    guard.dxgi_frames.retain(|_, q| {
        prune_queue(q, now);
        !q.is_empty()
    });
    guard.dxg_frames.retain(|_, q| {
        prune_queue(q, now);
        !q.is_empty()
    });
    guard
        .last_dxgi_seen
        .retain(|_, t| now.duration_since(*t) <= Duration::from_secs(2));

    let pick_for_pid = |pid: u32, st: &FpsStore| -> Option<FpsSample> {
        if let Some(q) = st.dxgi_frames.get(&pid) {
            if let Some(res) = calc_fps_from_queue(q, now) {
                return Some(res);
            }
        }
        if !st.last_dxgi_seen.contains_key(&pid) {
            if let Some(q) = st.dxg_frames.get(&pid) {
                if let Some(res) = calc_fps_from_queue(q, now) {
                    return Some(res);
                }
            }
        }
        None
    };

    if fg_pid != 0 {
        if let Some(res) = pick_for_pid(fg_pid, &guard) {
            return Some(res);
        }
    }

    // Fallback: highest active DXGI/DxgKrnl PID with >= 5 frames
    let mut best: Option<FpsSample> = None;
    for (&pid, q) in &guard.dxgi_frames {
        if q.len() >= 5 {
            if let Some(res) = pick_for_pid(pid, &guard) {
                if best.map(|b| res.fps > b.fps).unwrap_or(true) {
                    best = Some(res);
                }
            }
        }
    }
    if best.is_none() {
        for (&pid, q) in &guard.dxg_frames {
            if q.len() >= 5 && !guard.last_dxgi_seen.contains_key(&pid) {
                if let Some(res) = pick_for_pid(pid, &guard) {
                    if best.map(|b| res.fps > b.fps).unwrap_or(true) {
                        best = Some(res);
                    }
                }
            }
        }
    }
    best
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn calc_fps_and_1pct_low_detects_frame_spike() {
        let base = Instant::now();
        let mut q = VecDeque::new();
        let mut cur = 0u64;
        // 50 smooth frames at 10ms (100 FPS), then 1 spike at 50ms (~20 FPS 1% low)
        for _ in 0..50 {
            q.push_back(base + Duration::from_millis(cur));
            cur += 10;
        }
        cur += 40; // 50ms gap before final frame
        q.push_back(base + Duration::from_millis(cur));
        let now = base + Duration::from_millis(cur);
        let sample = calc_fps_from_queue(&q, now).expect("should produce FPS sample");
        assert!(sample.fps >= 80 && sample.fps <= 105, "unexpected fps: {}", sample.fps);
        assert!(sample.frametime_p99_ms >= 48.0, "expected spike p99 >= 48ms, got {}", sample.frametime_p99_ms);
        assert!(sample.frametime_p99_ms >= sample.frametime_ms, "p99 must be >= avg");
        assert!(sample.fps_1pct_low <= 22 && sample.fps_1pct_low >= 18, "unexpected 1% low: {}", sample.fps_1pct_low);
    }

    #[test]
    fn burst_and_duplicate_events_stay_consistent() {
        let base = Instant::now();
        let mut stale_burst = VecDeque::new();
        for i in 0..40 {
            stale_burst.push_back(base + Duration::from_micros(i * 500));
        }
        // Burst ended 500ms ago -> must return None instead of bogus 66 FPS / 0.5ms P99
        assert!(calc_fps_from_queue(&stale_burst, base + Duration::from_millis(520)).is_none());

        // Fresh sub-millisecond duplicate burst -> filtered out cleanly
        assert!(calc_fps_from_queue(&stale_burst, base + Duration::from_millis(30)).is_none());
    }
}
