#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod config;
mod fullscreen;
mod sensors;
mod updater;
mod win32_ext;

use config::{AppConfig, DockEdge, ProfileAction, ProfileKey, ProfileOverride};
use fullscreen::FullscreenTracker;
use parking_lot::Mutex;
use sensors::{SensorEngine, TelemetrySnapshot};
use serde::Serialize;
use std::cell::RefCell;
use std::sync::mpsc;
use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant};
use tauri::menu::{MenuBuilder, MenuItemBuilder, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, State};

#[derive(Debug, Clone, Serialize)]
struct RuntimeState {
    effective_profile: ProfileKey,
    is_fullscreen_detected: bool,
    foreground_exe: Option<String>,
    hidden_by_rule: bool,
    ghost_effective: bool,
    ghost_manual_override: Option<bool>,
    alt_interacting: bool,
    flyout_visible: bool,
    flyout_pinned: bool,
    is_dragging_rail: bool,
    rail_b_visible: bool,
    config_path: String,
}

#[derive(Debug, Clone, Serialize)]
struct AppSnapshot {
    config: AppConfig,
    telemetry: TelemetrySnapshot,
    runtime: RuntimeState,
}

#[derive(Debug, Clone, Serialize)]
struct TickEvent {
    telemetry: TelemetrySnapshot,
    runtime: RuntimeState,
}

#[derive(Debug, Clone, Serialize)]
struct ConfigEvent {
    config: AppConfig,
    runtime: RuntimeState,
}

struct RailWindowState {
    w: f64,
    h: f64,
    hovered: bool,
    peek_progress: f64,
    is_dragging: bool,
    drag_seq: u64,
}

impl RailWindowState {
    fn new(w: f64, h: f64) -> Self {
        Self {
            w,
            h,
            hovered: false,
            peek_progress: 0.0,
            is_dragging: false,
            drag_seq: 0,
        }
    }
}

struct SharedState {
    config: AppConfig,
    telemetry: TelemetrySnapshot,
    runtime: RuntimeState,
    rail_a: RailWindowState,
    rail_b: RailWindowState,
    active_flyout_rail: String,
    flyout_opened_at: Instant,
    flyout_auto_hidden_at: Instant,
}

type ManagedState = Arc<Mutex<SharedState>>;
type ManagedEngine = Arc<Mutex<SensorEngine>>;

#[derive(Clone)]
struct RailSyncPlan {
    visible: bool,
    monitor_index: usize,
    dock: DockEdge,
    offset_ratio: f32,
    peek_progress: f64,
    w: f64,
    h: f64,
    is_dragging: bool,
    drag_seq: u64,
    ignore_cursor: bool,
}

#[derive(Clone)]
struct WindowSyncPlan {
    rail_a: RailSyncPlan,
    rail_b: RailSyncPlan,
    flyout_visible: bool,
    flyout_anchor: String,
    flyout_monitor: usize,
    flyout_dock: DockEdge,
    flyout_anchor_seq: u64,
    focus_flyout: bool,
}

#[derive(Default)]
struct AppliedRailCache {
    visible: Option<bool>,
    monitor_index: usize,
    dock: Option<DockEdge>,
    offset_bits: u32,
    peek_bits: u64,
    w_bits: u64,
    h_bits: u64,
    drag_seq: u64,
    ignore_cursor: Option<bool>,
}

#[derive(Default)]
struct AppliedWindows {
    rail_a: AppliedRailCache,
    rail_b: AppliedRailCache,
    flyout_visible: Option<bool>,
    flyout_anchor: String,
    flyout_mon: usize,
    flyout_dock: Option<DockEdge>,
    flyout_anchor_seq: u64,
    flyout_anchor_peek_bits: u64,
}

thread_local! {
    static APPLIED: RefCell<AppliedWindows> = RefCell::new(AppliedWindows::default());
}

fn normalize_rail_label(label: Option<String>) -> &'static str {
    if label.as_deref() == Some("rail_b") {
        "rail_b"
    } else {
        "rail"
    }
}

fn rail_layout(prof: &config::ProfileConfig, label: &str) -> (usize, DockEdge, f32) {
    if label == "rail_b" {
        (prof.monitor_index_b, prof.dock_b, prof.edge_offset_ratio_b)
    } else {
        (prof.monitor_index, prof.dock, prof.edge_offset_ratio)
    }
}

fn compute_effective_profile(cfg: &AppConfig, fs_detected: bool) -> ProfileKey {
    match cfg.active_profile_override {
        ProfileOverride::Desktop => ProfileKey::Desktop,
        ProfileOverride::Fullscreen => ProfileKey::Fullscreen,
        ProfileOverride::Auto => {
            if cfg.auto_switch_fullscreen && fs_detected {
                ProfileKey::Fullscreen
            } else {
                ProfileKey::Desktop
            }
        }
    }
}

fn format_tray_tooltip(eff: ProfileKey, snap: &TelemetrySnapshot) -> String {
    let prof_lbl = match eff {
        ProfileKey::Desktop => "Desktop",
        ProfileKey::Fullscreen => "Fullscreen",
    };
    let cpu_str = match snap.cpu_temp_c {
        Some(t) => format!("CPU {:.0}% ({:.0}°C)", snap.cpu_load_pct, t),
        None => format!("CPU {:.0}%", snap.cpu_load_pct),
    };
    let gpu_str = snap
        .gpus
        .first()
        .map(|g| match g.temp_c {
            Some(t) => format!("{} {:.0}°C", g.short_name, t),
            None => format!("{} {:.0}%", g.short_name, g.load_pct),
        })
        .unwrap_or_else(|| "GPU —".to_string());
    format!(
        "EdgeGauge v{} · {} · {} · {} · RAM {:.0}%",
        env!("CARGO_PKG_VERSION"),
        prof_lbl,
        cpu_str,
        gpu_str,
        snap.ram_pct
    )
}

fn save_config_bg(cfg: AppConfig) {
    thread::spawn(move || {
        let _ = config::save_config(&cfg);
    });
}

fn snapshot_window_plan(shared: &ManagedState, focus_flyout: bool) -> WindowSyncPlan {
    let mut s = shared.lock();
    let eff = compute_effective_profile(&s.config, s.runtime.is_fullscreen_detected);
    s.runtime.effective_profile = eff;
    let prof = s.config.profile(eff).clone();
    let ghost_eff = s.runtime.ghost_manual_override.unwrap_or(prof.auto_ghost);
    s.runtime.ghost_effective = ghost_eff;

    let hide_all = prof.action == ProfileAction::Hide || s.runtime.hidden_by_rule;
    let show_a = !hide_all;
    let show_b = !hide_all && !prof.widgets_b.is_empty();
    s.runtime.rail_b_visible = show_b;
    s.runtime.is_dragging_rail = s.rail_a.is_dragging || s.rail_b.is_dragging;

    let ignore = ghost_eff && !s.runtime.alt_interacting;
    let anchor = if s.active_flyout_rail == "rail_b" && show_b {
        "rail_b".to_string()
    } else {
        "rail".to_string()
    };
    let (fly_mon, fly_dock, _) = rail_layout(&prof, &anchor);
    let fly_anchor_seq = if anchor == "rail_b" {
        s.rail_b.drag_seq
    } else {
        s.rail_a.drag_seq
    };
    let fly_vis = !hide_all && s.runtime.flyout_visible;

    WindowSyncPlan {
        rail_a: RailSyncPlan {
            visible: show_a,
            monitor_index: prof.monitor_index,
            dock: prof.dock,
            offset_ratio: prof.edge_offset_ratio,
            peek_progress: s.rail_a.peek_progress,
            w: s.rail_a.w,
            h: s.rail_a.h,
            is_dragging: s.rail_a.is_dragging,
            drag_seq: s.rail_a.drag_seq,
            ignore_cursor: ignore,
        },
        rail_b: RailSyncPlan {
            visible: show_b,
            monitor_index: prof.monitor_index_b,
            dock: prof.dock_b,
            offset_ratio: prof.edge_offset_ratio_b,
            peek_progress: s.rail_b.peek_progress,
            w: s.rail_b.w,
            h: s.rail_b.h,
            is_dragging: s.rail_b.is_dragging,
            drag_seq: s.rail_b.drag_seq,
            ignore_cursor: ignore,
        },
        flyout_visible: fly_vis,
        flyout_anchor: anchor,
        flyout_monitor: fly_mon,
        flyout_dock: fly_dock,
        flyout_anchor_seq: fly_anchor_seq,
        focus_flyout,
    }
}

fn apply_single_rail_on_main(
    app: &AppHandle,
    label: &str,
    plan: &RailSyncPlan,
    cache: &mut AppliedRailCache,
) {
    let Some(win) = app.get_webview_window(label) else {
        return;
    };
    if cache.visible != Some(plan.visible) {
        cache.visible = Some(plan.visible);
        if plan.visible {
            let _ = win.show();
        } else {
            let _ = win.hide();
        }
    }
    if !plan.visible {
        return;
    }

    let off_bits = plan.offset_ratio.to_bits();
    let peek_bits = plan.peek_progress.to_bits();
    let w_bits = plan.w.to_bits();
    let h_bits = plan.h.to_bits();
    let geom_changed = cache.monitor_index != plan.monitor_index
        || cache.dock != Some(plan.dock)
        || cache.offset_bits != off_bits
        || cache.peek_bits != peek_bits
        || cache.w_bits != w_bits
        || cache.h_bits != h_bits
        || cache.drag_seq != plan.drag_seq;

    if !plan.is_dragging && geom_changed {
        cache.monitor_index = plan.monitor_index;
        cache.dock = Some(plan.dock);
        cache.offset_bits = off_bits;
        cache.peek_bits = peek_bits;
        cache.w_bits = w_bits;
        cache.h_bits = h_bits;
        cache.drag_seq = plan.drag_seq;
        win32_ext::position_rail_window(
            &win,
            plan.monitor_index,
            plan.dock,
            plan.offset_ratio,
            plan.peek_progress,
            plan.w,
            plan.h,
        );
    }

    if cache.ignore_cursor != Some(plan.ignore_cursor) {
        cache.ignore_cursor = Some(plan.ignore_cursor);
        let _ = win.set_ignore_cursor_events(plan.ignore_cursor);
    }
}

fn apply_window_sync_on_main(app: &AppHandle, plan: WindowSyncPlan) {
    APPLIED.with(|cell| {
        let mut cache = cell.borrow_mut();
        apply_single_rail_on_main(app, "rail", &plan.rail_a, &mut cache.rail_a);
        apply_single_rail_on_main(app, "rail_b", &plan.rail_b, &mut cache.rail_b);

        if let Some(fly) = app.get_webview_window("flyout") {
            let was_visible = cache.flyout_visible.unwrap_or(false);
            let anchor_peek_bits = if plan.flyout_anchor == "rail_b" {
                plan.rail_b.peek_progress.to_bits()
            } else {
                plan.rail_a.peek_progress.to_bits()
            };
            let need_reposition = plan.flyout_visible
                && (!was_visible
                    || cache.flyout_anchor != plan.flyout_anchor
                    || cache.flyout_mon != plan.flyout_monitor
                    || cache.flyout_dock != Some(plan.flyout_dock)
                    || cache.flyout_anchor_seq != plan.flyout_anchor_seq
                    || cache.flyout_anchor_peek_bits != anchor_peek_bits);

            if need_reposition && !(plan.rail_a.is_dragging || plan.rail_b.is_dragging) {
                if let Some(anchor_win) = app.get_webview_window(&plan.flyout_anchor) {
                    win32_ext::position_flyout_window(
                        &fly,
                        &anchor_win,
                        plan.flyout_monitor,
                        plan.flyout_dock,
                    );
                }
                cache.flyout_anchor = plan.flyout_anchor.clone();
                cache.flyout_mon = plan.flyout_monitor;
                cache.flyout_dock = Some(plan.flyout_dock);
                cache.flyout_anchor_seq = plan.flyout_anchor_seq;
                cache.flyout_anchor_peek_bits = anchor_peek_bits;
            }

            if cache.flyout_visible != Some(plan.flyout_visible) {
                cache.flyout_visible = Some(plan.flyout_visible);
                if plan.flyout_visible {
                    let _ = fly.show();
                    if plan.focus_flyout {
                        let _ = fly.set_focus();
                    }
                } else {
                    let _ = fly.hide();
                }
            } else if plan.flyout_visible && plan.focus_flyout {
                let _ = fly.set_focus();
            }
        }
    });
}

fn schedule_window_sync(app: &AppHandle, shared: &ManagedState, focus_flyout: bool) {
    let plan = snapshot_window_plan(shared, focus_flyout);
    let app_h = app.clone();
    let _ = app.run_on_main_thread(move || {
        apply_window_sync_on_main(&app_h, plan);
    });
}

fn emit_config(app: &AppHandle, shared: &ManagedState) {
    let payload = {
        let s = shared.lock();
        ConfigEvent {
            config: s.config.clone(),
            runtime: s.runtime.clone(),
        }
    };
    let _ = app.emit("edgegauge://config", payload);
}

#[tauri::command]
async fn get_app_snapshot(state: State<'_, ManagedState>) -> Result<AppSnapshot, String> {
    let s = state.lock();
    Ok(AppSnapshot {
        config: s.config.clone(),
        telemetry: s.telemetry.clone(),
        runtime: s.runtime.clone(),
    })
}

#[tauri::command]
async fn list_monitors(app: AppHandle) -> Result<Vec<win32_ext::MonitorInfoDto>, String> {
    let (tx, rx) = mpsc::sync_channel(1);
    let app_h = app.clone();
    let _ = app.run_on_main_thread(move || {
        let list = app_h
            .get_webview_window("rail")
            .map(|r| win32_ext::list_monitors_info(&r))
            .unwrap_or_default();
        let _ = tx.send(list);
    });
    Ok(rx
        .recv_timeout(Duration::from_secs(2))
        .unwrap_or_default())
}

#[tauri::command]
async fn list_running_apps(engine: State<'_, ManagedEngine>) -> Result<Vec<String>, String> {
    Ok(engine.lock().running_app_exes())
}

#[tauri::command]
async fn save_config(
    app: AppHandle,
    state: State<'_, ManagedState>,
    mut config: AppConfig,
) -> Result<(), String> {
    config.clamp_sanitize();
    config::save_config(&config)?;
    {
        let mut s = state.lock();
        let prev_eff = s.runtime.effective_profile;
        let ghost_pref_changed = s.config.desktop.auto_ghost != config.desktop.auto_ghost
            || s.config.fullscreen.auto_ghost != config.fullscreen.auto_ghost;
        s.config = config;
        let new_eff = compute_effective_profile(&s.config, s.runtime.is_fullscreen_detected);
        if new_eff != prev_eff || ghost_pref_changed {
            s.runtime.ghost_manual_override = None;
        }
        s.runtime.effective_profile = new_eff;
    }
    schedule_window_sync(&app, state.inner(), false);
    emit_config(&app, state.inner());
    Ok(())
}

#[tauri::command]
async fn begin_rail_drag(
    app: AppHandle,
    state: State<'_, ManagedState>,
    rail_label: Option<String>,
    grab_offset_x: Option<i32>,
    grab_offset_y: Option<i32>,
) -> Result<(), String> {
    let label = normalize_rail_label(rail_label);
    let has_anchor = grab_offset_x.is_some() && grab_offset_y.is_some();
    if !has_anchor && !win32_ext::is_left_mouse_down() {
        return Ok(());
    }
    let Some((cx0, cy0)) = win32_ext::get_cursor_physical() else {
        return Ok(());
    };
    let can_drag = {
        let mut s = state.lock();
        let prof = s.config.profile(s.runtime.effective_profile);
        if prof.lock_position || (s.runtime.ghost_effective && !s.runtime.alt_interacting) {
            false
        } else {
            let already = if label == "rail_b" {
                s.rail_b.is_dragging
            } else {
                s.rail_a.is_dragging
            };
            if already {
                false
            } else {
                if label == "rail_b" {
                    s.rail_b.is_dragging = true;
                    s.rail_b.peek_progress = 0.0;
                } else {
                    s.rail_a.is_dragging = true;
                    s.rail_a.peek_progress = 0.0;
                }
                s.runtime.is_dragging_rail = true;
                true
            }
        }
    };
    if !can_drag {
        return Ok(());
    }

    let (tx, rx) = mpsc::sync_channel(1);
    let app_h = app.clone();
    let _ = app.run_on_main_thread(move || {
        let hwnd_raw = app_h
            .get_webview_window(label)
            .and_then(|r| win32_ext::hwnd_from_window(&r))
            .map(|h| h.0 as isize)
            .unwrap_or(0);
        let _ = tx.send(hwnd_raw);
    });
    let hwnd_raw = rx.recv_timeout(Duration::from_millis(500)).unwrap_or(0);
    let Some((wx0, wy0, _, _)) = win32_ext::get_window_rect_physical(hwnd_raw) else {
        finish_rail_drag_async(&app, state.inner(), label);
        return Ok(());
    };

    let off_x = grab_offset_x.unwrap_or(cx0 - wx0);
    let off_y = grab_offset_y.unwrap_or(cy0 - wy0);

    // Direct Win32 cursor-tracking drag (works from grip, border, OR orb buttons even on fast flicks)
    let drag_app = app.clone();
    let drag_state = Arc::clone(state.inner());
    thread::spawn(move || {
        let mut last_x = cx0 - off_x;
        let mut last_y = cy0 - off_y;
        win32_ext::move_hwnd_no_activate(hwnd_raw, last_x, last_y);
        while win32_ext::is_left_mouse_down() {
            if let Some((cx, cy)) = win32_ext::get_cursor_physical() {
                let nx = cx - off_x;
                let ny = cy - off_y;
                if nx != last_x || ny != last_y {
                    last_x = nx;
                    last_y = ny;
                    win32_ext::move_hwnd_no_activate(hwnd_raw, nx, ny);
                }
            }
            thread::sleep(Duration::from_millis(12));
        }
        finish_rail_drag_async(&drag_app, &drag_state, label);
    });
    Ok(())
}

fn finish_rail_drag_async(app: &AppHandle, shared: &ManagedState, label: &'static str) {
    let rw_rh = {
        let mut s = shared.lock();
        if label == "rail_b" {
            s.rail_b.is_dragging = false;
            (s.rail_b.w, s.rail_b.h)
        } else {
            s.rail_a.is_dragging = false;
            (s.rail_a.w, s.rail_a.h)
        }
    };
    let app_h = app.clone();
    let shared_h = Arc::clone(shared);
    let _ = app.run_on_main_thread(move || {
        let snapped = app_h
            .get_webview_window(label)
            .and_then(|r| win32_ext::snap_window_to_nearest_edge(&r, rw_rh.0, rw_rh.1));
        let cfg_to_save = {
            let mut s = shared_h.lock();
            s.runtime.is_dragging_rail = s.rail_a.is_dragging || s.rail_b.is_dragging;
            if label == "rail_b" {
                s.rail_b.drag_seq = s.rail_b.drag_seq.wrapping_add(1);
            } else {
                s.rail_a.drag_seq = s.rail_a.drag_seq.wrapping_add(1);
            }
            if let Some((mon_idx, edge, offset)) = snapped {
                let eff = s.runtime.effective_profile;
                let prof = s.config.profile_mut(eff);
                if label == "rail_b" {
                    prof.monitor_index_b = mon_idx;
                    prof.dock_b = edge;
                    prof.edge_offset_ratio_b = offset;
                } else {
                    prof.monitor_index = mon_idx;
                    prof.dock = edge;
                    prof.edge_offset_ratio = offset;
                }
                Some(s.config.clone())
            } else {
                None
            }
        };
        if let Some(cfg) = cfg_to_save {
            save_config_bg(cfg);
        }
        let plan = snapshot_window_plan(&shared_h, false);
        apply_window_sync_on_main(&app_h, plan);
        emit_config(&app_h, &shared_h);
    });
}

#[tauri::command]
async fn on_rail_orb_press(
    app: AppHandle,
    state: State<'_, ManagedState>,
    rail_label: Option<String>,
    grab_offset_x: Option<i32>,
    grab_offset_y: Option<i32>,
) -> Result<(), String> {
    let label = normalize_rail_label(rail_label);
    if !win32_ext::is_left_mouse_down() {
        toggle_flyout_internal(&app, state.inner(), label);
        return Ok(());
    }
    let Some((cx0, cy0)) = win32_ext::get_cursor_physical() else {
        toggle_flyout_internal(&app, state.inner(), label);
        return Ok(());
    };

    let (tx, rx) = mpsc::sync_channel(1);
    let app_h = app.clone();
    let _ = app.run_on_main_thread(move || {
        let hwnd_raw = app_h
            .get_webview_window(label)
            .and_then(|r| win32_ext::hwnd_from_window(&r))
            .map(|h| h.0 as isize)
            .unwrap_or(0);
        let _ = tx.send(hwnd_raw);
    });
    let hwnd_raw = rx.recv_timeout(Duration::from_millis(500)).unwrap_or(0);
    let (wx0, wy0) = win32_ext::get_window_rect_physical(hwnd_raw)
        .map(|(x, y, _, _)| (x, y))
        .unwrap_or((cx0, cy0));
    let off_x = grab_offset_x.unwrap_or(cx0 - wx0);
    let off_y = grab_offset_y.unwrap_or(cy0 - wy0);

    let drag_app = app.clone();
    let drag_state = Arc::clone(state.inner());
    thread::spawn(move || {
        let mut dragging = false;
        let mut max_dist = 0.0_f64;
        let mut last_x = wx0;
        let mut last_y = wy0;
        while win32_ext::is_left_mouse_down() {
            if let Some((cx, cy)) = win32_ext::get_cursor_physical() {
                let dist = ((cx - cx0) as f64).hypot((cy - cy0) as f64);
                if dist > max_dist {
                    max_dist = dist;
                }
                if !dragging && dist > 5.0 {
                    let mut s = drag_state.lock();
                    let prof = s.config.profile(s.runtime.effective_profile);
                    let allowed = !prof.lock_position
                        && !(s.runtime.ghost_effective && !s.runtime.alt_interacting);
                    let already = if label == "rail_b" {
                        s.rail_b.is_dragging
                    } else {
                        s.rail_a.is_dragging
                    };
                    if allowed && !already {
                        if label == "rail_b" {
                            s.rail_b.is_dragging = true;
                            s.rail_b.peek_progress = 0.0;
                        } else {
                            s.rail_a.is_dragging = true;
                            s.rail_a.peek_progress = 0.0;
                        }
                        s.runtime.is_dragging_rail = true;
                        dragging = true;
                    }
                }
                if dragging {
                    let nx = cx - off_x;
                    let ny = cy - off_y;
                    if nx != last_x || ny != last_y {
                        last_x = nx;
                        last_y = ny;
                        win32_ext::move_hwnd_no_activate(hwnd_raw, nx, ny);
                    }
                }
            }
            thread::sleep(Duration::from_millis(10));
        }
        if dragging {
            finish_rail_drag_async(&drag_app, &drag_state, label);
        } else if max_dist <= 12.0 {
            toggle_flyout_internal(&drag_app, &drag_state, label);
        }
    });
    Ok(())
}

fn toggle_flyout_internal(app: &AppHandle, shared: &ManagedState, requested: &'static str) {
    let show = {
        let mut s = shared.lock();
        let eff = s.runtime.effective_profile;
        let has_b = !s.config.profile(eff).widgets_b.is_empty();
        let anchor = if requested == "rail_b" && has_b {
            "rail_b"
        } else {
            "rail"
        };
        if !s.runtime.flyout_visible
            && s.flyout_auto_hidden_at.elapsed() < Duration::from_millis(280)
            && s.active_flyout_rail == anchor
        {
            return;
        }
        let switching_anchor = s.runtime.flyout_visible && s.active_flyout_rail != anchor;
        s.active_flyout_rail = anchor.to_string();
        s.runtime.flyout_visible = if switching_anchor {
            true
        } else {
            !s.runtime.flyout_visible
        };
        if s.runtime.flyout_visible {
            s.flyout_opened_at = Instant::now();
            if anchor == "rail_b" {
                s.rail_b.peek_progress = 0.0;
            } else {
                s.rail_a.peek_progress = 0.0;
            }
        }
        s.runtime.flyout_visible
    };
    schedule_window_sync(app, shared, show);
    emit_config(app, shared);
}

#[tauri::command]
async fn toggle_flyout(
    app: AppHandle,
    state: State<'_, ManagedState>,
    rail_label: Option<String>,
) -> Result<(), String> {
    toggle_flyout_internal(&app, state.inner(), normalize_rail_label(rail_label));
    Ok(())
}

#[tauri::command]
async fn hide_flyout(app: AppHandle, state: State<'_, ManagedState>) -> Result<(), String> {
    {
        state.lock().runtime.flyout_visible = false;
    }
    schedule_window_sync(&app, state.inner(), false);
    emit_config(&app, state.inner());
    Ok(())
}

#[tauri::command]
async fn set_flyout_pinned(
    app: AppHandle,
    state: State<'_, ManagedState>,
    pinned: bool,
) -> Result<(), String> {
    {
        state.lock().runtime.flyout_pinned = pinned;
    }
    emit_config(&app, state.inner());
    Ok(())
}

#[tauri::command]
async fn open_settings(app: AppHandle) {
    open_settings_async(app);
}

fn open_settings_async(app: AppHandle) {
    let app_h = app.clone();
    let _ = app.run_on_main_thread(move || {
        if let Some(win) = app_h.get_webview_window("settings") {
            let _ = win.show();
            let _ = win.unminimize();
            let _ = win.set_focus();
        }
    });
}

#[tauri::command]
async fn toggle_ghost_override(
    app: AppHandle,
    state: State<'_, ManagedState>,
) -> Result<(), String> {
    {
        let mut s = state.lock();
        let next = !s.runtime.ghost_effective;
        s.runtime.ghost_manual_override = Some(next);
        s.runtime.ghost_effective = next;
    }
    schedule_window_sync(&app, state.inner(), false);
    emit_config(&app, state.inner());
    Ok(())
}

#[tauri::command]
async fn toggle_peek_active(
    app: AppHandle,
    state: State<'_, ManagedState>,
) -> Result<(), String> {
    let cfg_to_save = {
        let mut s = state.lock();
        let eff = s.runtime.effective_profile;
        let prof = s.config.profile_mut(eff);
        prof.peek = !prof.peek;
        if !prof.peek {
            s.rail_a.peek_progress = 0.0;
            s.rail_b.peek_progress = 0.0;
        }
        s.config.clone()
    };
    save_config_bg(cfg_to_save);
    schedule_window_sync(&app, state.inner(), false);
    emit_config(&app, state.inner());
    Ok(())
}

#[tauri::command]
async fn toggle_lock_position(
    app: AppHandle,
    state: State<'_, ManagedState>,
) -> Result<(), String> {
    let cfg_to_save = {
        let mut s = state.lock();
        let eff = s.runtime.effective_profile;
        let prof = s.config.profile_mut(eff);
        prof.lock_position = !prof.lock_position;
        s.config.clone()
    };
    save_config_bg(cfg_to_save);
    schedule_window_sync(&app, state.inner(), false);
    emit_config(&app, state.inner());
    Ok(())
}

#[tauri::command]
async fn toggle_widget_in_active_profile(
    app: AppHandle,
    state: State<'_, ManagedState>,
    widget_id: String,
) -> Result<(), String> {
    let cfg_to_save = {
        let mut s = state.lock();
        let eff = s.runtime.effective_profile;
        let prof = s.config.profile_mut(eff);
        if let Some(pos) = prof.widgets_b.iter().position(|id| id == &widget_id) {
            prof.widgets_b.remove(pos);
        } else if let Some(pos) = prof.widgets.iter().position(|id| id == &widget_id) {
            if prof.widgets.len() > 1 {
                prof.widgets.remove(pos);
            } else if !prof.widgets_b.is_empty() {
                prof.widgets.remove(pos);
                let promoted = prof.widgets_b.remove(0);
                prof.widgets.push(promoted);
            }
        } else {
            prof.widgets.push(widget_id);
        }
        s.config.clone()
    };
    save_config_bg(cfg_to_save);
    schedule_window_sync(&app, state.inner(), false);
    emit_config(&app, state.inner());
    Ok(())
}

#[tauri::command]
async fn reorder_widget_in_profile(
    app: AppHandle,
    state: State<'_, ManagedState>,
    profile: ProfileKey,
    widget_id: String,
    direction: i32,
) -> Result<(), String> {
    let cfg_to_save = {
        let mut s = state.lock();
        let prof = s.config.profile_mut(profile);
        let moved = config::reorder_widget(&mut prof.widgets, &widget_id, direction)
            || config::reorder_widget(&mut prof.widgets_b, &widget_id, direction);
        if moved {
            Some(s.config.clone())
        } else {
            None
        }
    };
    if let Some(cfg) = cfg_to_save {
        save_config_bg(cfg);
        schedule_window_sync(&app, state.inner(), false);
        emit_config(&app, state.inner());
    }
    Ok(())
}

#[tauri::command]
async fn move_widget_rail(
    app: AppHandle,
    state: State<'_, ManagedState>,
    profile: ProfileKey,
    widget_id: String,
) -> Result<bool, String> {
    let (moved, cfg_to_save) = {
        let mut s = state.lock();
        let moved = config::move_widget_between_rails(s.config.profile_mut(profile), &widget_id);
        let cfg = if moved { Some(s.config.clone()) } else { None };
        (moved, cfg)
    };
    if let Some(cfg) = cfg_to_save {
        save_config_bg(cfg);
        schedule_window_sync(&app, state.inner(), false);
        emit_config(&app, state.inner());
    }
    Ok(moved)
}

#[tauri::command]
async fn sync_rail_bounds(
    app: AppHandle,
    state: State<'_, ManagedState>,
    width: f64,
    height: f64,
    rail_label: Option<String>,
) -> Result<(), String> {
    let label = normalize_rail_label(rail_label);
    let changed = {
        let mut s = state.lock();
        let w = width.clamp(38.0, 1400.0);
        let h = height.clamp(34.0, 1000.0);
        let rs = if label == "rail_b" {
            &mut s.rail_b
        } else {
            &mut s.rail_a
        };
        if (rs.w - w).abs() > 1.0 || (rs.h - h).abs() > 1.0 {
            rs.w = w;
            rs.h = h;
            true
        } else {
            false
        }
    };
    if changed {
        schedule_window_sync(&app, state.inner(), false);
    }
    Ok(())
}

#[tauri::command]
async fn set_rail_hovered(
    app: AppHandle,
    state: State<'_, ManagedState>,
    hovered: bool,
    rail_label: Option<String>,
) -> Result<(), String> {
    let label = normalize_rail_label(rail_label);
    let need_move = {
        let mut s = state.lock();
        let rs = if label == "rail_b" {
            &mut s.rail_b
        } else {
            &mut s.rail_a
        };
        if rs.hovered != hovered {
            rs.hovered = hovered;
            true
        } else {
            false
        }
    };
    if need_move {
        schedule_window_sync(&app, state.inner(), false);
    }
    Ok(())
}

#[tauri::command]
async fn reset_position(app: AppHandle, state: State<'_, ManagedState>) -> Result<(), String> {
    let cfg_to_save = {
        let mut s = state.lock();
        s.rail_a.hovered = false;
        s.rail_a.peek_progress = 0.0;
        s.rail_a.drag_seq = s.rail_a.drag_seq.wrapping_add(1);
        s.rail_b.hovered = false;
        s.rail_b.peek_progress = 0.0;
        s.rail_b.drag_seq = s.rail_b.drag_seq.wrapping_add(1);
        s.runtime.ghost_manual_override = Some(false);
        let eff = s.runtime.effective_profile;
        let prof = s.config.profile_mut(eff);
        prof.peek = false;
        prof.monitor_index = 0;
        prof.edge_offset_ratio = 0.5;
        prof.monitor_index_b = 0;
        prof.edge_offset_ratio_b = 0.5;
        prof.lock_position = false;
        s.config.clone()
    };
    save_config_bg(cfg_to_save);
    schedule_window_sync(&app, state.inner(), false);
    emit_config(&app, state.inner());
    Ok(())
}

#[tauri::command]
async fn set_autostart(state: State<'_, ManagedState>, enabled: bool) -> Result<(), String> {
    win32_ext::set_windows_autostart(enabled)?;
    let cfg_to_save = {
        let mut s = state.lock();
        s.config.autostart = enabled;
        s.config.clone()
    };
    config::save_config(&cfg_to_save)
}

#[tauri::command]
async fn start_tier2_helper() -> Result<(), String> {
    win32_ext::launch_tier2_helper_with_arg("--daemon", true)
}

#[tauri::command]
async fn stop_tier2_helper() -> Result<(), String> {
    win32_ext::launch_tier2_helper_with_arg("--stop", false)
}

#[tauri::command]
async fn install_tier2_task() -> Result<(), String> {
    win32_ext::launch_tier2_helper_with_arg("--install-task", true)
}

#[tauri::command]
async fn uninstall_tier2_task() -> Result<(), String> {
    win32_ext::launch_tier2_helper_with_arg("--uninstall-task", true)
}

#[tauri::command]
async fn quit_app(app: AppHandle) {
    app.exit(0);
}

fn run_dump_telemetry(out_path: Option<String>) {
    let mut engine = SensorEngine::new(std::process::id());
    thread::sleep(Duration::from_millis(450));
    let snap = engine.sample(&config::AlertThresholds::default());
    let json = serde_json::to_string_pretty(&snap).expect("serialize telemetry");
    if let Some(p) = out_path {
        std::fs::write(p, json).expect("write telemetry dump");
    } else {
        println!("{json}");
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if let Some(idx) = args.iter().position(|a| a == "--dump-telemetry") {
        let out = args.get(idx + 1).cloned();
        run_dump_telemetry(out);
        return;
    }

    let Some(single_guard) = win32_ext::acquire_single_instance_or_signal() else {
        return;
    };
    let wake_raw = win32_ext::wake_handle_raw(&single_guard);

    let own_pid = std::process::id();
    let mut engine = SensorEngine::new(own_pid);
    thread::sleep(Duration::from_millis(250));
    let initial_ids = engine.available_widget_ids();
    let cfg = config::load_or_create_config(&initial_ids);
    let initial_telemetry = engine.sample(&cfg.alerts);

    let shared: ManagedState = Arc::new(Mutex::new(SharedState {
        runtime: RuntimeState {
            effective_profile: ProfileKey::Desktop,
            is_fullscreen_detected: false,
            foreground_exe: None,
            hidden_by_rule: false,
            ghost_effective: cfg.desktop.auto_ghost,
            ghost_manual_override: None,
            alt_interacting: false,
            flyout_visible: false,
            flyout_pinned: false,
            is_dragging_rail: false,
            rail_b_visible: !cfg.desktop.widgets_b.is_empty(),
            config_path: config::config_path().to_string_lossy().to_string(),
        },
        config: cfg,
        telemetry: initial_telemetry,
        rail_a: RailWindowState::new(56.0, 360.0),
        rail_b: RailWindowState::new(56.0, 200.0),
        active_flyout_rail: "rail".to_string(),
        flyout_opened_at: Instant::now() - Duration::from_secs(10),
        flyout_auto_hidden_at: Instant::now() - Duration::from_secs(10),
    }));

    let engine_arc: ManagedEngine = Arc::new(Mutex::new(engine));
    let update_state = Arc::new(updater::UpdateState::default());
    let shared_for_setup = Arc::clone(&shared);
    let engine_for_setup = Arc::clone(&engine_arc);
    let update_for_setup = Arc::clone(&update_state);

    tauri::Builder::default()
        .manage(Arc::clone(&shared))
        .manage(Arc::clone(&engine_arc))
        .manage(Arc::clone(&update_state))
        .invoke_handler(tauri::generate_handler![
            get_app_snapshot,
            list_monitors,
            list_running_apps,
            save_config,
            begin_rail_drag,
            on_rail_orb_press,
            toggle_flyout,
            hide_flyout,
            set_flyout_pinned,
            open_settings,
            toggle_ghost_override,
            toggle_peek_active,
            toggle_lock_position,
            toggle_widget_in_active_profile,
            reorder_widget_in_profile,
            move_widget_rail,
            sync_rail_bounds,
            set_rail_hovered,
            reset_position,
            set_autostart,
            start_tier2_helper,
            stop_tier2_helper,
            install_tier2_task,
            uninstall_tier2_task,
            updater::get_app_about_info,
            updater::get_update_status,
            updater::check_for_updates,
            updater::set_update_preferences,
            updater::install_update,
            updater::open_external_url,
            quit_app,
        ])
        .setup(move |app| {
            let wake_app = app.handle().clone();
            win32_ext::spawn_wake_listener(wake_raw, move || {
                open_settings_async(wake_app.clone());
            });

            let mut rail_a_hwnd: isize = 0;
            let mut rail_b_hwnd: isize = 0;
            if let Some(rail) = app.get_webview_window("rail") {
                win32_ext::apply_tool_window(&rail);
                if let Some(h) = win32_ext::hwnd_from_window(&rail) {
                    rail_a_hwnd = h.0 as isize;
                }
            }
            if let Some(rail_b) = app.get_webview_window("rail_b") {
                win32_ext::apply_tool_window(&rail_b);
                if let Some(h) = win32_ext::hwnd_from_window(&rail_b) {
                    rail_b_hwnd = h.0 as isize;
                }
            }
            if let Some(fly) = app.get_webview_window("flyout") {
                win32_ext::apply_tool_window(&fly);
                let fly_handle = app.handle().clone();
                let shared_focus = Arc::clone(&shared_for_setup);
                fly.on_window_event(move |ev| {
                    if let tauri::WindowEvent::Focused(false) = ev {
                        let should_hide = {
                            let mut s = shared_focus.lock();
                            if s.runtime.flyout_visible
                                && !s.runtime.flyout_pinned
                                && s.flyout_opened_at.elapsed() >= Duration::from_millis(180)
                            {
                                s.runtime.flyout_visible = false;
                                s.flyout_auto_hidden_at = Instant::now();
                                true
                            } else {
                                false
                            }
                        };
                        if should_hide {
                            schedule_window_sync(&fly_handle, &shared_focus, false);
                            emit_config(&fly_handle, &shared_focus);
                        }
                    }
                });
            }
            if let Some(settings) = app.get_webview_window("settings") {
                let s_clone = settings.clone();
                settings.on_window_event(move |ev| {
                    if let tauri::WindowEvent::CloseRequested { api, .. } = ev {
                        api.prevent_close();
                        let _ = s_clone.hide();
                    }
                });
            }

            // Already on main thread during setup — apply initial layout directly
            let init_plan = snapshot_window_plan(&shared_for_setup, false);
            apply_window_sync_on_main(app.handle(), init_plan);

            // System Tray
            let i_open = MenuItemBuilder::with_id("open", "Open Control Center").build(app)?;
            let i_fly = MenuItemBuilder::with_id("flyout", "Toggle Full Widget").build(app)?;
            let i_ghost =
                MenuItemBuilder::with_id("ghost", "Toggle Ghost Mode (Ctrl+Alt+G)").build(app)?;
            let i_auto =
                MenuItemBuilder::with_id("prof_auto", "Profile: Auto (Desktop / Fullscreen)")
                    .build(app)?;
            let i_desk = MenuItemBuilder::with_id("prof_desk", "Profile: Force Desktop").build(app)?;
            let i_fs = MenuItemBuilder::with_id("prof_fs", "Profile: Force Fullscreen").build(app)?;
            let i_reset = MenuItemBuilder::with_id("reset", "Reset Rail Position").build(app)?;
            let i_upd =
                MenuItemBuilder::with_id("check_updates", "Check for Updates...").build(app)?;
            let i_about = MenuItemBuilder::with_id("about", "About EdgeGauge").build(app)?;
            let sep1 = PredefinedMenuItem::separator(app)?;
            let sep2 = PredefinedMenuItem::separator(app)?;
            let i_quit = MenuItemBuilder::with_id("quit", "Quit EdgeGauge").build(app)?;

            let menu = MenuBuilder::new(app)
                .items(&[
                    &i_open, &i_fly, &i_ghost, &sep1, &i_auto, &i_desk, &i_fs, &i_reset, &sep2,
                    &i_upd, &i_about, &i_quit,
                ])
                .build()?;

            updater::spawn_startup_update_check(
                app.handle().clone(),
                Arc::clone(&shared_for_setup),
                Arc::clone(&update_for_setup),
            );

            let tray_state = Arc::clone(&shared_for_setup);
            let tray_update_state = Arc::clone(&update_for_setup);
            let mut tray_builder = TrayIconBuilder::with_id("edgegauge-tray")
                .menu(&menu)
                .tooltip(concat!(
                    "EdgeGauge v",
                    env!("CARGO_PKG_VERSION"),
                    " — Multi-Widget System Monitor"
                ))
                .on_menu_event(move |app, ev| match ev.id().as_ref() {
                    "open" => open_settings_async(app.clone()),
                    "flyout" => {
                        let show = {
                            let mut s = tray_state.lock();
                            s.runtime.flyout_visible = !s.runtime.flyout_visible;
                            if s.runtime.flyout_visible {
                                s.flyout_opened_at = Instant::now();
                            }
                            s.runtime.flyout_visible
                        };
                        schedule_window_sync(app, &tray_state, show);
                        emit_config(app, &tray_state);
                    }
                    "ghost" => {
                        {
                            let mut s = tray_state.lock();
                            let next = !s.runtime.ghost_effective;
                            s.runtime.ghost_manual_override = Some(next);
                            s.runtime.ghost_effective = next;
                        }
                        schedule_window_sync(app, &tray_state, false);
                        emit_config(app, &tray_state);
                    }
                    "prof_auto" => {
                        let cfg = {
                            let mut s = tray_state.lock();
                            s.config.active_profile_override = ProfileOverride::Auto;
                            s.runtime.ghost_manual_override = None;
                            s.config.clone()
                        };
                        save_config_bg(cfg);
                        schedule_window_sync(app, &tray_state, false);
                        emit_config(app, &tray_state);
                    }
                    "prof_desk" => {
                        let cfg = {
                            let mut s = tray_state.lock();
                            s.config.active_profile_override = ProfileOverride::Desktop;
                            s.runtime.ghost_manual_override = None;
                            s.config.clone()
                        };
                        save_config_bg(cfg);
                        schedule_window_sync(app, &tray_state, false);
                        emit_config(app, &tray_state);
                    }
                    "prof_fs" => {
                        let cfg = {
                            let mut s = tray_state.lock();
                            s.config.active_profile_override = ProfileOverride::Fullscreen;
                            s.runtime.ghost_manual_override = None;
                            s.config.clone()
                        };
                        save_config_bg(cfg);
                        schedule_window_sync(app, &tray_state, false);
                        emit_config(app, &tray_state);
                    }
                    "reset" => {
                        let cfg = {
                            let mut s = tray_state.lock();
                            s.rail_a.hovered = false;
                            s.rail_a.peek_progress = 0.0;
                            s.rail_a.drag_seq = s.rail_a.drag_seq.wrapping_add(1);
                            s.rail_b.hovered = false;
                            s.rail_b.peek_progress = 0.0;
                            s.rail_b.drag_seq = s.rail_b.drag_seq.wrapping_add(1);
                            s.runtime.ghost_manual_override = Some(false);
                            let eff = s.runtime.effective_profile;
                            let prof = s.config.profile_mut(eff);
                            prof.peek = false;
                            prof.monitor_index = 0;
                            prof.edge_offset_ratio = 0.5;
                            prof.monitor_index_b = 0;
                            prof.edge_offset_ratio_b = 0.5;
                            prof.lock_position = false;
                            s.config.clone()
                        };
                        save_config_bg(cfg);
                        schedule_window_sync(app, &tray_state, false);
                        emit_config(app, &tray_state);
                    }
                    "check_updates" => {
                        open_settings_async(app.clone());
                        let _ = app.emit(
                            "edgegauge://navigate",
                            serde_json::json!({ "tab": "about", "check_updates": true }),
                        );
                        updater::trigger_background_update_check(
                            app.clone(),
                            Arc::clone(&tray_update_state),
                        );
                    }
                    "about" => {
                        open_settings_async(app.clone());
                        let _ = app.emit(
                            "edgegauge://navigate",
                            serde_json::json!({ "tab": "about", "check_updates": false }),
                        );
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        open_settings_async(tray.app_handle().clone());
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }
            let _tray = tray_builder.build(app)?;

            // Global Hotkey: Ctrl+Alt+G
            let hk_app = app.handle().clone();
            let hk_state = Arc::clone(&shared_for_setup);
            win32_ext::spawn_ghost_hotkey_thread(move || {
                {
                    let mut s = hk_state.lock();
                    let next = !s.runtime.ghost_effective;
                    s.runtime.ghost_manual_override = Some(next);
                    s.runtime.ghost_effective = next;
                }
                schedule_window_sync(&hk_app, &hk_state, false);
                emit_config(&hk_app, &hk_state);
            });

            // 35ms/100ms Fullscreen + App Rules + Drag-Snap + Smooth Peek + Alt-to-Interact Watcher
            // INVARIANT: Never hold watch_state.lock() while calling Win32/WebviewWindow/AppHandle APIs.
            let watch_app = app.handle().clone();
            let watch_state = Arc::clone(&shared_for_setup);
            thread::spawn(move || {
                let mut tracker = FullscreenTracker::new(own_pid);
                let mut last_fs_check = Instant::now();
                loop {
                    let (animating, rail_b_vis, peek_on, ghost_eff) = {
                        let s = watch_state.lock();
                        let eff = s.runtime.effective_profile;
                        let peek_on = s.config.profile(eff).peek;
                        let target_a = if peek_on
                            && !s.rail_a.hovered
                            && !s.runtime.flyout_visible
                            && !s.rail_a.is_dragging
                        {
                            1.0
                        } else {
                            0.0
                        };
                        let target_b = if peek_on
                            && !s.rail_b.hovered
                            && !s.runtime.flyout_visible
                            && !s.rail_b.is_dragging
                            && s.runtime.rail_b_visible
                        {
                            1.0
                        } else {
                            0.0
                        };
                        let anim = s.rail_a.is_dragging
                            || s.rail_b.is_dragging
                            || (s.rail_a.peek_progress - target_a).abs() > 0.001
                            || (s.rail_b.peek_progress - target_b).abs() > 0.001;
                        (anim, s.runtime.rail_b_visible, peek_on, s.runtime.ghost_effective)
                    };
                    thread::sleep(Duration::from_millis(if animating { 35 } else { 100 }));

                    // Direct Win32 cursor & mouse checks outside any mutex
                    let mouse_down = win32_ext::is_left_mouse_down();
                    let near_a = win32_ext::is_cursor_near_hwnd(rail_a_hwnd, 18);
                    let near_b = rail_b_vis && win32_ext::is_cursor_near_hwnd(rail_b_hwnd, 18);
                    let alt_down = ghost_eff && (near_a || near_b) && win32_ext::is_alt_pressed();
                    let _ = mouse_down;

                    let mut need_sync = false;
                    let mut need_emit = false;

                    if last_fs_check.elapsed() >= Duration::from_millis(100) {
                        last_fs_check = Instant::now();
                        let rules = watch_state.lock().config.app_rules.clone();
                        let fs_decision = tracker.update(&rules);
                        let mut s = watch_state.lock();
                        if s.runtime.is_fullscreen_detected != fs_decision.is_fullscreen
                            || s.runtime.hidden_by_rule != fs_decision.hidden_by_rule
                            || s.runtime.foreground_exe != fs_decision.foreground_exe
                        {
                            let old_eff = s.runtime.effective_profile;
                            s.runtime.is_fullscreen_detected = fs_decision.is_fullscreen;
                            s.runtime.hidden_by_rule = fs_decision.hidden_by_rule;
                            s.runtime.foreground_exe = fs_decision.foreground_exe;
                            let new_eff =
                                compute_effective_profile(&s.config, fs_decision.is_fullscreen);
                            if new_eff != old_eff {
                                s.runtime.effective_profile = new_eff;
                                s.runtime.ghost_manual_override = None;
                            }
                            need_sync = true;
                            need_emit = true;
                        }
                    }

                    {
                        let mut s = watch_state.lock();
                        if s.runtime.alt_interacting != alt_down {
                            s.runtime.alt_interacting = alt_down;
                            need_sync = true;
                            need_emit = true;
                        }

                        if peek_on && s.rail_a.hovered != near_a {
                            s.rail_a.hovered = near_a;
                        }
                        if peek_on && s.rail_b.hovered != near_b {
                            s.rail_b.hovered = near_b;
                        }

                        let cur_peek_on = s.config.profile(s.runtime.effective_profile).peek;
                        let target_a = if cur_peek_on
                            && !s.rail_a.hovered
                            && !s.runtime.flyout_visible
                            && !s.rail_a.is_dragging
                        {
                            1.0
                        } else {
                            0.0
                        };
                        let diff_a = target_a - s.rail_a.peek_progress;
                        if diff_a.abs() > 0.001 {
                            let step = 0.25_f64.min(diff_a.abs());
                            s.rail_a.peek_progress += diff_a.signum() * step;
                            need_sync = true;
                        }

                        let target_b = if cur_peek_on
                            && !s.rail_b.hovered
                            && !s.runtime.flyout_visible
                            && !s.rail_b.is_dragging
                            && s.runtime.rail_b_visible
                        {
                            1.0
                        } else {
                            0.0
                        };
                        let diff_b = target_b - s.rail_b.peek_progress;
                        if diff_b.abs() > 0.001 {
                            let step = 0.25_f64.min(diff_b.abs());
                            s.rail_b.peek_progress += diff_b.signum() * step;
                            need_sync = true;
                        }
                    }

                    if need_sync {
                        schedule_window_sync(&watch_app, &watch_state, false);
                    }
                    if need_emit {
                        emit_config(&watch_app, &watch_state);
                    }
                }
            });

            // Background Telemetry Polling Thread + Non-blocking Main-Thread Tray Tooltip
            let poll_app = app.handle().clone();
            let poll_state = Arc::clone(&shared_for_setup);
            let poll_engine = engine_for_setup;
            thread::spawn(move || {
                let mut last_poll = Instant::now();
                let mut last_tooltip = Instant::now() - Duration::from_secs(5);
                loop {
                    thread::sleep(Duration::from_millis(200));
                    let (interval_ms, alerts) = {
                        let s = poll_state.lock();
                        let prof = s.config.profile(s.runtime.effective_profile);
                        let ms = if prof.eco_poll { 1500 } else { 1000 };
                        (ms, s.config.alerts.clone())
                    };
                    if last_poll.elapsed().as_millis() < interval_ms {
                        continue;
                    }
                    last_poll = Instant::now();
                    let snap = poll_engine.lock().sample(&alerts);
                    let rt = {
                        let mut s = poll_state.lock();
                        s.telemetry = snap.clone();
                        s.runtime.clone()
                    };
                    if last_tooltip.elapsed() >= Duration::from_secs(3) {
                        last_tooltip = Instant::now();
                        let tip = format_tray_tooltip(rt.effective_profile, &snap);
                        let tray_app = poll_app.clone();
                        let _ = poll_app.run_on_main_thread(move || {
                            if let Some(tray) = tray_app.tray_by_id("edgegauge-tray") {
                                let _ = tray.set_tooltip(Some(tip.as_str()));
                            }
                        });
                    }
                    let _ = poll_app.emit(
                        "edgegauge://tick",
                        TickEvent {
                            telemetry: snap,
                            runtime: rt,
                        },
                    );
                }
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running EdgeGauge");
    drop(single_guard);
}
