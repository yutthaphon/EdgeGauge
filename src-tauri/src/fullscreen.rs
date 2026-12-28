use crate::config::{AppRule, AppRuleBehavior};
use std::ffi::c_void;
use std::time::{Duration, Instant};
use windows::core::PWSTR;
use windows::Win32::Foundation::{CloseHandle, HWND, RECT};
use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
use windows::Win32::Graphics::Gdi::{
    GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONEAREST,
};
use windows::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
};
use windows::Win32::UI::Shell::{
    SHQueryUserNotificationState, QUNS_PRESENTATION_MODE, QUNS_RUNNING_D3D_FULL_SCREEN,
};
use windows::Win32::UI::WindowsAndMessaging::{
    GetClassNameW, GetForegroundWindow, GetWindowRect, GetWindowThreadProcessId, IsIconic,
    IsWindowVisible,
};

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct FullscreenDecision {
    pub is_fullscreen: bool,
    pub foreground_exe: Option<String>,
    pub hidden_by_rule: bool,
    pub rule_override: Option<AppRuleBehavior>,
}

pub struct FullscreenTracker {
    own_pid: u32,
    debounce: Duration,
    raw_state: bool,
    pending_since: Option<Instant>,
    debounced_state: bool,
    last_fg_exe: Option<String>,
}

impl FullscreenTracker {
    pub fn new(own_pid: u32) -> Self {
        Self {
            own_pid,
            debounce: Duration::from_millis(250),
            raw_state: false,
            pending_since: None,
            debounced_state: false,
            last_fg_exe: None,
        }
    }

    pub fn update(&mut self, rules: &[AppRule]) -> FullscreenDecision {
        let (detected_raw, fg_exe) = probe_foreground_fullscreen(self.own_pid);
        self.update_from_probe(detected_raw, fg_exe, rules, Instant::now())
    }

    pub fn update_from_probe(
        &mut self,
        detected_raw: Option<bool>,
        fg_exe: Option<String>,
        rules: &[AppRule],
        now: Instant,
    ) -> FullscreenDecision {
        let debounced_fs = match detected_raw {
            Some(raw) => {
                self.last_fg_exe = fg_exe;
                self.step_debounce(raw, now)
            }
            None => {
                // EdgeGauge's own flyout/settings window is focused; preserve current state.
                self.debounced_state
            }
        };
        let (is_fullscreen, hidden_by_rule, rule_override) =
            evaluate_app_rules(debounced_fs, self.last_fg_exe.as_deref(), rules);

        FullscreenDecision {
            is_fullscreen,
            foreground_exe: self.last_fg_exe.clone(),
            hidden_by_rule,
            rule_override,
        }
    }

    pub fn step_debounce(&mut self, raw: bool, now: Instant) -> bool {
        if raw != self.raw_state {
            self.raw_state = raw;
            self.pending_since = Some(now);
        }
        if let Some(since) = self.pending_since {
            if now.duration_since(since) >= self.debounce {
                self.debounced_state = self.raw_state;
                self.pending_since = None;
            }
        }
        self.debounced_state
    }
}

pub fn is_excluded_shell_exe(exe_name: &str) -> bool {
    let lower = exe_name.trim().to_lowercase();
    matches!(
        lower.as_str(),
        "explorer.exe"
            | "searchhost.exe"
            | "startmenuexperiencehost.exe"
            | "shellexperiencehost.exe"
            | "lockapp.exe"
            | "screenclippinghost.exe"
            | "textinputhost.exe"
            | "widgets.exe"
    )
}

pub fn evaluate_app_rules(
    debounced_fullscreen: bool,
    foreground_exe: Option<&str>,
    rules: &[AppRule],
) -> (bool, bool, Option<AppRuleBehavior>) {
    let Some(exe) = foreground_exe else {
        return (debounced_fullscreen, false, None);
    };
    let lower = exe.trim().to_lowercase();
    let matched = rules.iter().find(|r| {
        let target = r.exe.trim().to_lowercase();
        !target.is_empty() && lower == target
    });

    match matched.map(|r| r.behavior) {
        Some(AppRuleBehavior::ForceFullscreen) => {
            (true, false, Some(AppRuleBehavior::ForceFullscreen))
        }
        Some(AppRuleBehavior::ForceDesktop) => {
            (false, false, Some(AppRuleBehavior::ForceDesktop))
        }
        Some(AppRuleBehavior::HideAll) => {
            (debounced_fullscreen, debounced_fullscreen, Some(AppRuleBehavior::HideAll))
        }
        None => (debounced_fullscreen, false, None),
    }
}

fn is_window_cloaked(hwnd: HWND) -> bool {
    let mut cloaked: u32 = 0;
    unsafe {
        let hr = DwmGetWindowAttribute(
            hwnd,
            DWMWA_CLOAKED,
            &mut cloaked as *mut u32 as *mut c_void,
            std::mem::size_of::<u32>() as u32,
        );
        hr.is_ok() && cloaked != 0
    }
}

fn get_window_class(hwnd: HWND) -> String {
    let mut buf = [0u16; 128];
    let len = unsafe { GetClassNameW(hwnd, &mut buf) };
    if len <= 0 {
        return String::new();
    }
    String::from_utf16_lossy(&buf[..len as usize])
}

fn get_process_exe_name(pid: u32) -> Option<String> {
    if pid == 0 {
        return None;
    }
    unsafe {
        let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid).ok()?;
        let mut buf = [0u16; 512];
        let mut len = buf.len() as u32;
        let ok = QueryFullProcessImageNameW(
            handle,
            PROCESS_NAME_WIN32,
            PWSTR(buf.as_mut_ptr()),
            &mut len,
        );
        let _ = CloseHandle(handle);
        if ok.is_err() || len == 0 {
            return None;
        }
        let full = String::from_utf16_lossy(&buf[..len as usize]);
        full.rsplit('\\').next().map(|s| s.to_string())
    }
}

fn probe_foreground_fullscreen(own_pid: u32) -> (Option<bool>, Option<String>) {
    unsafe {
        let fg = GetForegroundWindow();
        if fg.0.is_null() {
            return (Some(false), None);
        }

        if !IsWindowVisible(fg).as_bool() || IsIconic(fg).as_bool() || is_window_cloaked(fg) {
            return (Some(false), None);
        }

        let mut pid = 0u32;
        GetWindowThreadProcessId(fg, Some(&mut pid));
        if pid == own_pid {
            return (None, None);
        }

        let cls = get_window_class(fg);
        if matches!(
            cls.as_str(),
            "Progman"
                | "WorkerW"
                | "Shell_TrayWnd"
                | "Shell_SecondaryTrayWnd"
                | "Windows.UI.Core.CoreWindow"
        ) {
            return (Some(false), None);
        }

        let exe = get_process_exe_name(pid);
        if let Some(ref e) = exe {
            if is_excluded_shell_exe(e) {
                return (Some(false), exe);
            }
        }

        // 1. OS-level notification state check (exclusive D3D / presentation only; no QUNS_BUSY)
        if let Ok(state) = SHQueryUserNotificationState() {
            if state == QUNS_RUNNING_D3D_FULL_SCREEN || state == QUNS_PRESENTATION_MODE {
                return (Some(true), exe);
            }
        }

        // 2. Borderless fullscreen monitor coverage check
        let mut w_rect = RECT::default();
        if GetWindowRect(fg, &mut w_rect).is_err() {
            return (Some(false), exe);
        }
        let hmon = MonitorFromWindow(fg, MONITOR_DEFAULTTONEAREST);
        let mut mi = MONITORINFO {
            cbSize: std::mem::size_of::<MONITORINFO>() as u32,
            ..Default::default()
        };
        if GetMonitorInfoW(hmon, &mut mi).as_bool() {
            let m = mi.rcMonitor;
            let covers = w_rect.left <= m.left + 1
                && w_rect.top <= m.top + 1
                && w_rect.right >= m.right - 1
                && w_rect.bottom >= m.bottom - 1;
            if covers {
                return (Some(true), exe);
            }
        }

        (Some(false), exe)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn debounce_ignores_brief_spikes() {
        let mut tracker = FullscreenTracker::new(9999);
        let t0 = Instant::now();
        assert!(!tracker.step_debounce(true, t0));
        assert!(!tracker.step_debounce(true, t0 + Duration::from_millis(120)));
        assert!(tracker.step_debounce(true, t0 + Duration::from_millis(260)));
        // Brief dip returns to desktop only after debounce
        assert!(tracker.step_debounce(false, t0 + Duration::from_millis(300)));
        assert!(!tracker.step_debounce(false, t0 + Duration::from_millis(580)));
    }

    #[test]
    fn rule_precedence_and_case_insensitivity() {
        let rules = vec![
            AppRule {
                exe: "vlc.exe".to_string(),
                behavior: AppRuleBehavior::HideAll,
            },
            AppRule {
                exe: "eldenring.exe".to_string(),
                behavior: AppRuleBehavior::ForceFullscreen,
            },
            AppRule {
                exe: "code.exe".to_string(),
                behavior: AppRuleBehavior::ForceDesktop,
            },
        ];

        assert_eq!(
            evaluate_app_rules(true, Some("VLC.EXE"), &rules),
            (true, true, Some(AppRuleBehavior::HideAll))
        );
        assert_eq!(
            evaluate_app_rules(false, Some("vlc.exe"), &rules),
            (false, false, Some(AppRuleBehavior::HideAll))
        );
        assert_eq!(
            evaluate_app_rules(false, Some("EldenRing.exe"), &rules),
            (true, false, Some(AppRuleBehavior::ForceFullscreen))
        );
        assert_eq!(
            evaluate_app_rules(true, Some("Code.exe"), &rules),
            (false, false, Some(AppRuleBehavior::ForceDesktop))
        );
        assert_eq!(
            evaluate_app_rules(true, Some("other.exe"), &rules),
            (true, false, None)
        );
    }

    #[test]
    fn shell_exes_are_excluded() {
        assert!(is_excluded_shell_exe("Explorer.exe"));
        assert!(is_excluded_shell_exe("SearchHost.exe"));
        assert!(is_excluded_shell_exe("TextInputHost.exe"));
        assert!(is_excluded_shell_exe("Widgets.exe"));
        assert!(!is_excluded_shell_exe("eldenring.exe"));
    }

    #[test]
    fn own_pid_focus_preserves_fullscreen_state() {
        let mut tracker = FullscreenTracker::new(9999);
        let t0 = Instant::now();
        let rules = vec![AppRule {
            exe: "game.exe".to_string(),
            behavior: AppRuleBehavior::ForceFullscreen,
        }];
        let _ = tracker.update_from_probe(Some(true), Some("game.exe".to_string()), &rules, t0);
        let d_fs = tracker.update_from_probe(
            Some(true),
            Some("game.exe".to_string()),
            &rules,
            t0 + Duration::from_millis(300),
        );
        assert!(d_fs.is_fullscreen);
        assert_eq!(d_fs.foreground_exe.as_deref(), Some("game.exe"));

        // Focusing EdgeGauge's own flyout/settings returns (None, None) -> state stays Fullscreen
        let d_own = tracker.update_from_probe(None, None, &rules, t0 + Duration::from_millis(900));
        assert!(d_own.is_fullscreen);
        assert_eq!(d_own.foreground_exe.as_deref(), Some("game.exe"));

        // Switching to a normal desktop app transitions back after debounce
        let _ = tracker.update_from_probe(
            Some(false),
            Some("notepad.exe".to_string()),
            &rules,
            t0 + Duration::from_millis(1000),
        );
        let d_desk = tracker.update_from_probe(
            Some(false),
            Some("notepad.exe".to_string()),
            &rules,
            t0 + Duration::from_millis(1300),
        );
        assert!(!d_desk.is_fullscreen);
        assert_eq!(d_desk.foreground_exe.as_deref(), Some("notepad.exe"));
    }
}
