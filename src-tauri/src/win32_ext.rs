use crate::config::DockEdge;
use raw_window_handle::{HasWindowHandle, RawWindowHandle};
use serde::Serialize;
use std::os::windows::process::CommandExt;
use std::path::Path;
use std::process::Command;
use std::thread;
use tauri::{LogicalPosition, LogicalSize, Monitor, Position, Size, WebviewWindow};
use windows::core::PCWSTR;
use windows::Win32::Foundation::{
    CloseHandle, GetLastError, ERROR_ALREADY_EXISTS, HANDLE, HWND, POINT, RECT, WAIT_OBJECT_0,
};
use windows::Win32::System::Registry::{
    RegCloseKey, RegDeleteValueW, RegOpenKeyExW, RegSetValueExW, HKEY_CURRENT_USER, KEY_SET_VALUE,
    REG_SZ,
};
use windows::Win32::System::Threading::{
    CreateEventW, CreateMutexW, OpenEventW, SetEvent, WaitForSingleObject, EVENT_MODIFY_STATE,
    INFINITE,
};
use windows::Win32::UI::Input::KeyboardAndMouse::{
    GetAsyncKeyState, RegisterHotKey, UnregisterHotKey, MOD_ALT, MOD_CONTROL, MOD_NOREPEAT,
    VK_LBUTTON, VK_MENU,
};
use windows::Win32::UI::Shell::ShellExecuteW;
use windows::Win32::UI::WindowsAndMessaging::{
    GetCursorPos, GetMessageW, GetWindowLongPtrW, GetWindowRect, IsWindowVisible,
    SetWindowLongPtrW, SetWindowPos, GWL_EXSTYLE, MSG, SWP_NOACTIVATE, SWP_NOSIZE, SWP_NOZORDER,
    SW_HIDE, WM_HOTKEY, WS_EX_TOOLWINDOW,
};

const HOTKEY_GHOST_ID: i32 = 1001;
const RUN_REG_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
const RUN_REG_VALUE: &str = "EdgeGauge";
const SINGLE_MUTEX_NAME: &str = r"Local\EdgeGauge_SingleInstance_Mutex";
const WAKE_EVENT_NAME: &str = r"Local\EdgeGauge_Wake_Event";
const TASK_NAME: &str = "EdgeGaugeSensorHelper";
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[derive(Debug, Clone, Serialize)]
pub struct MonitorInfoDto {
    pub index: usize,
    pub name: String,
    pub width: u32,
    pub height: u32,
    pub scale_factor: f64,
}

pub struct SingleInstanceGuard {
    mutex_handle: HANDLE,
    wake_handle: HANDLE,
}

unsafe impl Send for SingleInstanceGuard {}

impl Drop for SingleInstanceGuard {
    fn drop(&mut self) {
        unsafe {
            if !self.mutex_handle.is_invalid() {
                let _ = CloseHandle(self.mutex_handle);
            }
            if !self.wake_handle.is_invalid() {
                let _ = CloseHandle(self.wake_handle);
            }
        }
    }
}

fn to_wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

pub fn acquire_single_instance_or_signal() -> Option<SingleInstanceGuard> {
    let mutex_wide = to_wide(SINGLE_MUTEX_NAME);
    let wake_wide = to_wide(WAKE_EVENT_NAME);
    unsafe {
        let mutex = CreateMutexW(None, true, PCWSTR(mutex_wide.as_ptr())).ok()?;
        if GetLastError() == ERROR_ALREADY_EXISTS {
            if let Ok(ev) = OpenEventW(EVENT_MODIFY_STATE, false, PCWSTR(wake_wide.as_ptr())) {
                let _ = SetEvent(ev);
                let _ = CloseHandle(ev);
            }
            let _ = CloseHandle(mutex);
            return None;
        }
        let wake = CreateEventW(None, false, false, PCWSTR(wake_wide.as_ptr())).ok()?;
        Some(SingleInstanceGuard {
            mutex_handle: mutex,
            wake_handle: wake,
        })
    }
}

pub fn spawn_wake_listener<F>(wake_raw: isize, on_wake: F)
where
    F: Fn() + Send + 'static,
{
    thread::spawn(move || {
        let h = HANDLE(wake_raw as *mut _);
        loop {
            let res = unsafe { WaitForSingleObject(h, INFINITE) };
            if res == WAIT_OBJECT_0 {
                on_wake();
            } else {
                break;
            }
        }
    });
}

pub fn wake_handle_raw(guard: &SingleInstanceGuard) -> isize {
    guard.wake_handle.0 as isize
}

pub fn hwnd_from_window(window: &WebviewWindow) -> Option<HWND> {
    let handle = window.window_handle().ok()?;
    match handle.as_raw() {
        RawWindowHandle::Win32(h) => Some(HWND(h.hwnd.get() as *mut _)),
        _ => None,
    }
}

pub fn apply_tool_window(window: &WebviewWindow) {
    if let Some(hwnd) = hwnd_from_window(window) {
        unsafe {
            let ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
            let target = ex | (WS_EX_TOOLWINDOW.0 as isize);
            if ex != target {
                SetWindowLongPtrW(hwnd, GWL_EXSTYLE, target);
            }
        }
    }
}

pub fn is_alt_pressed() -> bool {
    unsafe { (GetAsyncKeyState(VK_MENU.0 as i32) as u16 & 0x8000) != 0 }
}

pub fn is_left_mouse_down() -> bool {
    unsafe { (GetAsyncKeyState(VK_LBUTTON.0 as i32) as u16 & 0x8000) != 0 }
}

pub fn get_cursor_physical() -> Option<(i32, i32)> {
    let mut pt = POINT::default();
    unsafe {
        if GetCursorPos(&mut pt).is_ok() {
            Some((pt.x, pt.y))
        } else {
            None
        }
    }
}

pub fn get_window_rect_physical(hwnd_raw: isize) -> Option<(i32, i32, i32, i32)> {
    if hwnd_raw == 0 {
        return None;
    }
    let hwnd = HWND(hwnd_raw as *mut _);
    let mut rect = RECT::default();
    unsafe {
        if GetWindowRect(hwnd, &mut rect).is_ok() {
            Some((rect.left, rect.top, rect.right - rect.left, rect.bottom - rect.top))
        } else {
            None
        }
    }
}

pub fn move_hwnd_no_activate(hwnd_raw: isize, x: i32, y: i32) {
    if hwnd_raw == 0 {
        return;
    }
    let hwnd = HWND(hwnd_raw as *mut _);
    unsafe {
        let _ = SetWindowPos(
            hwnd,
            HWND::default(),
            x,
            y,
            0,
            0,
            SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE,
        );
    }
}

pub fn is_cursor_near_hwnd(hwnd_raw: isize, pad_px: i32) -> bool {
    if hwnd_raw == 0 {
        return false;
    }
    let hwnd = HWND(hwnd_raw as *mut _);
    let Some((cx, cy)) = get_cursor_physical() else {
        return false;
    };
    unsafe {
        if !IsWindowVisible(hwnd).as_bool() {
            return false;
        }
        let mut rect = RECT::default();
        if GetWindowRect(hwnd, &mut rect).is_err() {
            return false;
        }
        cx >= rect.left - pad_px
            && cx <= rect.right + pad_px
            && cy >= rect.top - pad_px
            && cy <= rect.bottom + pad_px
    }
}

pub fn list_monitors_info(window: &WebviewWindow) -> Vec<MonitorInfoDto> {
    let Ok(list) = window.available_monitors() else {
        return Vec::new();
    };
    list.into_iter()
        .enumerate()
        .map(|(i, m)| {
            let sz = m.size();
            MonitorInfoDto {
                index: i,
                name: m.name().cloned().unwrap_or_else(|| format!("Display {}", i + 1)),
                width: sz.width,
                height: sz.height,
                scale_factor: m.scale_factor(),
            }
        })
        .collect()
}

pub fn resolve_monitor(window: &WebviewWindow, monitor_index: usize) -> Option<Monitor> {
    if let Ok(list) = window.available_monitors() {
        if let Some(m) = list.into_iter().nth(monitor_index) {
            return Some(m);
        }
    }
    window.primary_monitor().ok().flatten()
}

#[allow(clippy::too_many_arguments)]
pub fn compute_rail_logical_pos(
    edge: DockEdge,
    offset_ratio: f64,
    peek_progress: f64,
    work_x: f64,
    work_y: f64,
    work_w: f64,
    work_h: f64,
    rail_w: f64,
    rail_h: f64,
) -> (f64, f64) {
    let margin = 6.0;
    let tuck_ratio = 0.56;
    let p = peek_progress.clamp(0.0, 1.0);
    let r = offset_ratio.clamp(0.0, 1.0);

    match edge {
        DockEdge::Right => {
            let vis_x = work_x + work_w - rail_w - margin;
            let tucked_x = work_x + work_w - rail_w * (1.0 - tuck_ratio);
            let x = vis_x + (tucked_x - vis_x) * p;
            let span = (work_h - rail_h - margin * 2.0).max(0.0);
            let y = work_y + margin + span * r;
            (x, y)
        }
        DockEdge::Left => {
            let vis_x = work_x + margin;
            let tucked_x = work_x - rail_w * tuck_ratio;
            let x = vis_x + (tucked_x - vis_x) * p;
            let span = (work_h - rail_h - margin * 2.0).max(0.0);
            let y = work_y + margin + span * r;
            (x, y)
        }
        DockEdge::Top => {
            let span = (work_w - rail_w - margin * 2.0).max(0.0);
            let x = work_x + margin + span * r;
            let vis_y = work_y + margin;
            let tucked_y = work_y - rail_h * tuck_ratio;
            let y = vis_y + (tucked_y - vis_y) * p;
            (x, y)
        }
        DockEdge::Bottom => {
            let span = (work_w - rail_w - margin * 2.0).max(0.0);
            let x = work_x + margin + span * r;
            let vis_y = work_y + work_h - rail_h - margin;
            let tucked_y = work_y + work_h - rail_h * (1.0 - tuck_ratio);
            let y = vis_y + (tucked_y - vis_y) * p;
            (x, y)
        }
    }
}

#[allow(clippy::too_many_arguments)]
pub fn snap_rect_to_edge_math(
    cx: f64,
    cy: f64,
    wx: f64,
    wy: f64,
    ww: f64,
    wh: f64,
    rail_w: f64,
    rail_h: f64,
) -> (DockEdge, f32) {
    let d_left = (cx - wx).abs();
    let d_right = ((wx + ww) - cx).abs();
    let d_top = (cy - wy).abs();
    let d_bottom = ((wy + wh) - cy).abs();

    let min_d = d_left.min(d_right).min(d_top).min(d_bottom);
    let edge = if (min_d - d_right).abs() < 0.001 {
        DockEdge::Right
    } else if (min_d - d_left).abs() < 0.001 {
        DockEdge::Left
    } else if (min_d - d_top).abs() < 0.001 {
        DockEdge::Top
    } else {
        DockEdge::Bottom
    };

    let ratio = match edge {
        DockEdge::Left | DockEdge::Right => {
            let span = (wh - rail_h - 12.0).max(1.0);
            ((cy - rail_h * 0.5 - wy - 6.0) / span).clamp(0.0, 1.0)
        }
        DockEdge::Top | DockEdge::Bottom => {
            let span = (ww - rail_w - 12.0).max(1.0);
            ((cx - rail_w * 0.5 - wx - 6.0) / span).clamp(0.0, 1.0)
        }
    };
    (edge, ratio as f32)
}

pub fn snap_window_to_nearest_edge(
    window: &WebviewWindow,
    logical_w: f64,
    logical_h: f64,
) -> Option<(usize, DockEdge, f32)> {
    let pos = window.outer_position().ok()?;
    let sz = window.outer_size().ok()?;
    let phys_cx = pos.x as f64 + sz.width as f64 * 0.5;
    let phys_cy = pos.y as f64 + sz.height as f64 * 0.5;

    let monitors = window.available_monitors().ok()?;
    if monitors.is_empty() {
        return None;
    }

    let mut chosen_idx = 0usize;
    let mut best_dist = f64::MAX;
    for (i, m) in monitors.iter().enumerate() {
        let p = m.position();
        let s = m.size();
        let mx1 = p.x as f64;
        let my1 = p.y as f64;
        let mx2 = mx1 + s.width as f64;
        let my2 = my1 + s.height as f64;
        if phys_cx >= mx1 && phys_cx <= mx2 && phys_cy >= my1 && phys_cy <= my2 {
            chosen_idx = i;
            break;
        }
        let mcx = (mx1 + mx2) * 0.5;
        let mcy = (my1 + my2) * 0.5;
        let d = (phys_cx - mcx).hypot(phys_cy - mcy);
        if d < best_dist {
            best_dist = d;
            chosen_idx = i;
        }
    }

    let mon = &monitors[chosen_idx];
    let scale = mon.scale_factor();
    let wa = mon.work_area();
    let (edge, offset) = snap_rect_to_edge_math(
        phys_cx / scale,
        phys_cy / scale,
        wa.position.x as f64 / scale,
        wa.position.y as f64 / scale,
        wa.size.width as f64 / scale,
        wa.size.height as f64 / scale,
        logical_w,
        logical_h,
    );
    Some((chosen_idx, edge, offset))
}

#[allow(clippy::too_many_arguments)]
pub fn position_rail_window(
    window: &WebviewWindow,
    monitor_index: usize,
    edge: DockEdge,
    edge_offset_ratio: f32,
    peek_progress: f64,
    logical_w: f64,
    logical_h: f64,
) {
    let _ = window.set_size(Size::Logical(LogicalSize::new(logical_w, logical_h)));
    let Some(mon) = resolve_monitor(window, monitor_index) else {
        return;
    };
    let scale = mon.scale_factor();
    let wa = mon.work_area();
    let (x, y) = compute_rail_logical_pos(
        edge,
        edge_offset_ratio as f64,
        peek_progress,
        wa.position.x as f64 / scale,
        wa.position.y as f64 / scale,
        wa.size.width as f64 / scale,
        wa.size.height as f64 / scale,
        logical_w,
        logical_h,
    );
    let _ = window.set_position(Position::Logical(LogicalPosition::new(x, y)));
}

pub fn position_flyout_window(
    flyout: &WebviewWindow,
    rail: &WebviewWindow,
    monitor_index: usize,
    edge: DockEdge,
) {
    let Some(mon) = resolve_monitor(rail, monitor_index) else {
        return;
    };
    let scale = mon.scale_factor();
    let wa = mon.work_area();
    let wx = wa.position.x as f64 / scale;
    let wy = wa.position.y as f64 / scale;
    let ww = wa.size.width as f64 / scale;
    let wh = wa.size.height as f64 / scale;

    let fw = 468.0;
    let fh = 696.0_f64.min((wh - 24.0).max(460.0));
    let _ = flyout.set_size(Size::Logical(LogicalSize::new(fw, fh)));

    let (rx, ry, rw, rh) = match (rail.outer_position(), rail.outer_size()) {
        (Ok(p), Ok(s)) => (
            p.x as f64 / scale,
            p.y as f64 / scale,
            s.width as f64 / scale,
            s.height as f64 / scale,
        ),
        _ => (wx + ww - 56.0, wy + 120.0, 56.0, 320.0),
    };

    let gap = 8.0;
    let (mut fx, mut fy) = match edge {
        DockEdge::Right => (rx - fw - gap, ry + (rh - fh) * 0.5),
        DockEdge::Left => (rx + rw + gap, ry + (rh - fh) * 0.5),
        DockEdge::Top => (rx + (rw - fw) * 0.5, ry + rh + gap),
        DockEdge::Bottom => (rx + (rw - fw) * 0.5, ry - fh - gap),
    };

    fx = fx.clamp(wx + 8.0, (wx + ww - fw - 8.0).max(wx + 8.0));
    fy = fy.clamp(wy + 8.0, (wy + wh - fh - 8.0).max(wy + 8.0));
    let _ = flyout.set_position(Position::Logical(LogicalPosition::new(fx, fy)));
}

pub fn spawn_ghost_hotkey_thread<F>(on_press: F)
where
    F: Fn() + Send + 'static,
{
    thread::spawn(move || unsafe {
        let _ = RegisterHotKey(
            HWND::default(),
            HOTKEY_GHOST_ID,
            MOD_CONTROL | MOD_ALT | MOD_NOREPEAT,
            0x47,
        );
        let mut msg = MSG::default();
        while GetMessageW(&mut msg, HWND::default(), 0, 0).as_bool() {
            if msg.message == WM_HOTKEY && msg.wParam.0 as i32 == HOTKEY_GHOST_ID {
                on_press();
            }
        }
        let _ = UnregisterHotKey(HWND::default(), HOTKEY_GHOST_ID);
    });
}

pub fn set_windows_autostart(enabled: bool) -> Result<(), String> {
    let exe = std::env::current_exe().map_err(|e| format!("current_exe failed: {e}"))?;
    let exe_quoted = format!("\"{}\"", exe.display());
    let key_wide = to_wide(RUN_REG_KEY);
    let val_wide = to_wide(RUN_REG_VALUE);

    unsafe {
        let mut hkey = windows::Win32::System::Registry::HKEY::default();
        let status = RegOpenKeyExW(
            HKEY_CURRENT_USER,
            PCWSTR(key_wide.as_ptr()),
            0,
            KEY_SET_VALUE,
            &mut hkey,
        );
        if status.0 != 0 {
            return Err(format!("RegOpenKeyExW failed: {}", status.0));
        }
        let res = if enabled {
            let data = to_wide(&exe_quoted);
            let byte_slice =
                std::slice::from_raw_parts(data.as_ptr() as *const u8, data.len() * 2);
            RegSetValueExW(hkey, PCWSTR(val_wide.as_ptr()), 0, REG_SZ, Some(byte_slice))
        } else {
            let r = RegDeleteValueW(hkey, PCWSTR(val_wide.as_ptr()));
            if r.0 == 2 {
                windows::Win32::Foundation::ERROR_SUCCESS
            } else {
                r
            }
        };
        let _ = RegCloseKey(hkey);
        if res.0 != 0 {
            return Err(format!("Registry update failed: {}", res.0));
        }
    }
    Ok(())
}

pub fn launch_tier2_helper_with_arg(arg: &str, elevated: bool) -> Result<(), String> {
    let exe_dir = std::env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(|d| d.to_path_buf()))
        .ok_or_else(|| "Unable to determine executable directory".to_string())?;
    let helper = exe_dir.join("edgegauge-sensor-svc.exe");
    if !Path::new(&helper).exists() {
        return Err(format!("Helper binary not found at {}", helper.display()));
    }
    if !elevated {
        let _ = Command::new(&helper)
            .arg(arg)
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
            .map_err(|e| format!("Failed to invoke helper: {e}"))?;
        return Ok(());
    }
    let verb = to_wide("runas");
    let file = to_wide(&helper.to_string_lossy());
    let params = to_wide(arg);
    let rc = unsafe {
        ShellExecuteW(
            HWND::default(),
            PCWSTR(verb.as_ptr()),
            PCWSTR(file.as_ptr()),
            PCWSTR(params.as_ptr()),
            None,
            SW_HIDE,
        )
    };
    if (rc.0 as isize) <= 32 {
        return Err(format!(
            "UAC launch declined or failed (code {})",
            rc.0 as isize
        ));
    }
    Ok(())
}

pub fn is_tier2_task_installed() -> bool {
    Command::new("schtasks")
        .args(["/Query", "/TN", TASK_NAME])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rail_geometry_respects_edge_offset_and_peek() {
        let (rx, ry_mid) =
            compute_rail_logical_pos(DockEdge::Right, 0.5, 0.0, 0.0, 0.0, 1920.0, 1040.0, 56.0, 360.0);
        assert!((rx - 1858.0).abs() < 0.01);
        assert!((ry_mid - 340.0).abs() < 0.01);

        let (_, ry_top) =
            compute_rail_logical_pos(DockEdge::Right, 0.0, 0.0, 0.0, 0.0, 1920.0, 1040.0, 56.0, 360.0);
        assert!((ry_top - 6.0).abs() < 0.01);

        let (px_half, _) =
            compute_rail_logical_pos(DockEdge::Right, 0.5, 0.5, 0.0, 0.0, 1920.0, 1040.0, 56.0, 360.0);
        let (px_full, _) =
            compute_rail_logical_pos(DockEdge::Right, 0.5, 1.0, 0.0, 0.0, 1920.0, 1040.0, 56.0, 360.0);
        assert!(px_half > rx && px_full > px_half);

        let (tx, ty) =
            compute_rail_logical_pos(DockEdge::Top, 0.0, 0.0, 0.0, 0.0, 1920.0, 1040.0, 420.0, 42.0);
        assert!((tx - 6.0).abs() < 0.01);
        assert!((ty - 6.0).abs() < 0.01);
    }

    #[test]
    fn snap_rect_picks_nearest_edge_and_ratio() {
        let (edge_t, r_t) = snap_rect_to_edge_math(250.0, 40.0, 0.0, 0.0, 1920.0, 1040.0, 400.0, 40.0);
        assert_eq!(edge_t, DockEdge::Top);
        assert!(r_t < 0.1);

        let (edge_l, r_l) = snap_rect_to_edge_math(30.0, 520.0, 0.0, 0.0, 1920.0, 1040.0, 56.0, 300.0);
        assert_eq!(edge_l, DockEdge::Left);
        assert!((r_l - 0.5).abs() < 0.05);

        let (edge_b, r_b) = snap_rect_to_edge_math(1700.0, 1020.0, 0.0, 0.0, 1920.0, 1040.0, 400.0, 40.0);
        assert_eq!(edge_b, DockEdge::Bottom);
        assert!(r_b > 0.9);
    }
}
