use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ProfileKey {
    Desktop,
    Fullscreen,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ProfileOverride {
    Auto,
    Desktop,
    Fullscreen,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ProfileAction {
    Show,
    Hide,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum OrbStyle {
    Orb,
    Chip,
    Liquid,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum DockEdge {
    Left,
    Right,
    Top,
    Bottom,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AppRuleBehavior {
    HideAll,
    ForceFullscreen,
    ForceDesktop,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct AppRule {
    pub exe: String,
    pub behavior: AppRuleBehavior,
}

fn default_offset() -> f32 {
    0.5
}

fn default_dock_b() -> DockEdge {
    DockEdge::Left
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProfileConfig {
    pub action: ProfileAction,
    pub style: OrbStyle,
    pub size_px: u16,
    pub opacity: f32,
    pub dock: DockEdge,
    #[serde(default = "default_offset")]
    pub edge_offset_ratio: f32,
    #[serde(default)]
    pub monitor_index: usize,
    #[serde(default)]
    pub lock_position: bool,
    pub peek: bool,
    pub auto_ghost: bool,
    pub eco_poll: bool,
    pub widgets: Vec<String>,
    #[serde(default)]
    pub widgets_b: Vec<String>,
    #[serde(default = "default_dock_b")]
    pub dock_b: DockEdge,
    #[serde(default = "default_offset")]
    pub edge_offset_ratio_b: f32,
    #[serde(default)]
    pub monitor_index_b: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AlertThresholds {
    pub gpu_temp_c: f32,
    pub cpu_temp_c: f32,
    pub battery_low_pct: f32,
    pub disk_used_pct: f32,
    pub ping_ms: u32,
}

impl Default for AlertThresholds {
    fn default() -> Self {
        Self {
            gpu_temp_c: 85.0,
            cpu_temp_c: 88.0,
            battery_low_pct: 20.0,
            disk_used_pct: 90.0,
            ping_ms: 100,
        }
    }
}

fn default_true() -> bool {
    true
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppConfig {
    pub auto_switch_fullscreen: bool,
    pub active_profile_override: ProfileOverride,
    pub fullscreen_hide_apps: Vec<String>,
    #[serde(default)]
    pub app_rules: Vec<AppRule>,
    pub alerts: AlertThresholds,
    pub desktop: ProfileConfig,
    pub fullscreen: ProfileConfig,
    pub autostart: bool,
    #[serde(default = "default_true")]
    pub auto_check_updates: bool,
    #[serde(default)]
    pub skipped_update_version: Option<String>,
}

impl AppConfig {
    pub fn default_with_catalog(available_ids: &[String]) -> Self {
        let mut desktop_widgets = Vec::new();
        for id in available_ids {
            let is_primary = id == "cpu"
                || id == "ram"
                || id.starts_with("gpu_")
                || id.starts_with("disk_")
                || id.starts_with("net_phys_")
                || id == "battery"
                || id == "ping";
            if is_primary && desktop_widgets.len() < 12 {
                desktop_widgets.push(id.clone());
            }
        }
        if desktop_widgets.is_empty() && !available_ids.is_empty() {
            desktop_widgets.push(available_ids[0].clone());
        }

        let mut fs_widgets = Vec::new();
        for want in ["fps", "cpu", "gpu_0", "vram_0", "ram", "ping"] {
            if available_ids.iter().any(|id| id == want) {
                fs_widgets.push(want.to_string());
            }
        }
        if fs_widgets.is_empty() && !available_ids.is_empty() {
            fs_widgets.push(available_ids[0].clone());
        }

        Self {
            auto_switch_fullscreen: true,
            active_profile_override: ProfileOverride::Auto,
            fullscreen_hide_apps: vec![
                "vlc.exe".to_string(),
                "mpv.exe".to_string(),
                "powerpnt.exe".to_string(),
            ],
            app_rules: vec![
                AppRule {
                    exe: "vlc.exe".to_string(),
                    behavior: AppRuleBehavior::HideAll,
                },
                AppRule {
                    exe: "mpv.exe".to_string(),
                    behavior: AppRuleBehavior::HideAll,
                },
                AppRule {
                    exe: "powerpnt.exe".to_string(),
                    behavior: AppRuleBehavior::HideAll,
                },
            ],
            alerts: AlertThresholds::default(),
            desktop: ProfileConfig {
                action: ProfileAction::Show,
                style: OrbStyle::Orb,
                size_px: 30,
                opacity: 0.88,
                dock: DockEdge::Right,
                edge_offset_ratio: 0.5,
                monitor_index: 0,
                lock_position: false,
                peek: false,
                auto_ghost: false,
                eco_poll: false,
                widgets: desktop_widgets,
                widgets_b: Vec::new(),
                dock_b: DockEdge::Left,
                edge_offset_ratio_b: 0.5,
                monitor_index_b: 0,
            },
            fullscreen: ProfileConfig {
                action: ProfileAction::Show,
                style: OrbStyle::Chip,
                size_px: 24,
                opacity: 0.72,
                dock: DockEdge::Top,
                edge_offset_ratio: 0.5,
                monitor_index: 0,
                lock_position: false,
                peek: false,
                auto_ghost: true,
                eco_poll: true,
                widgets: fs_widgets,
                widgets_b: Vec::new(),
                dock_b: DockEdge::Left,
                edge_offset_ratio_b: 0.5,
                monitor_index_b: 0,
            },
            autostart: false,
            auto_check_updates: true,
            skipped_update_version: None,
        }
    }

    pub fn profile(&self, key: ProfileKey) -> &ProfileConfig {
        match key {
            ProfileKey::Desktop => &self.desktop,
            ProfileKey::Fullscreen => &self.fullscreen,
        }
    }

    pub fn profile_mut(&mut self, key: ProfileKey) -> &mut ProfileConfig {
        match key {
            ProfileKey::Desktop => &mut self.desktop,
            ProfileKey::Fullscreen => &mut self.fullscreen,
        }
    }

    pub fn clamp_sanitize(&mut self) {
        for p in [&mut self.desktop, &mut self.fullscreen] {
            p.size_px = p.size_px.clamp(24, 62);
            p.opacity = p.opacity.clamp(0.35, 1.0);
            p.edge_offset_ratio = p.edge_offset_ratio.clamp(0.0, 1.0);
            p.edge_offset_ratio_b = p.edge_offset_ratio_b.clamp(0.0, 1.0);
        }
        self.fullscreen_hide_apps = self
            .fullscreen_hide_apps
            .iter()
            .map(|s| s.trim().to_lowercase())
            .filter(|s| !s.is_empty())
            .collect();

        // Normalize and deduplicate app_rules by lowercase exe
        let mut normalized_rules: Vec<AppRule> = Vec::new();
        for rule in self.app_rules.drain(..) {
            let exe = rule.exe.trim().to_lowercase();
            if exe.is_empty() {
                continue;
            }
            if let Some(existing) = normalized_rules.iter_mut().find(|r| r.exe == exe) {
                existing.behavior = rule.behavior;
            } else {
                normalized_rules.push(AppRule {
                    exe,
                    behavior: rule.behavior,
                });
            }
        }
        // Migrate legacy fullscreen_hide_apps entries not yet in app_rules
        for legacy_exe in &self.fullscreen_hide_apps {
            if !normalized_rules.iter().any(|r| &r.exe == legacy_exe) {
                normalized_rules.push(AppRule {
                    exe: legacy_exe.clone(),
                    behavior: AppRuleBehavior::HideAll,
                });
            }
        }
        self.app_rules = normalized_rules;
        self.skipped_update_version = self
            .skipped_update_version
            .as_deref()
            .map(|s| s.trim().trim_start_matches(['v', 'V']).trim().to_string())
            .filter(|s| !s.is_empty());
    }
}

pub fn move_widget_between_rails(prof: &mut ProfileConfig, widget_id: &str) -> bool {
    if let Some(pos) = prof.widgets.iter().position(|id| id == widget_id) {
        if prof.widgets.len() <= 1 {
            return false;
        }
        let id = prof.widgets.remove(pos);
        if !prof.widgets_b.iter().any(|x| x == &id) {
            prof.widgets_b.push(id);
        }
        return true;
    }
    if let Some(pos) = prof.widgets_b.iter().position(|id| id == widget_id) {
        let id = prof.widgets_b.remove(pos);
        if !prof.widgets.iter().any(|x| x == &id) {
            prof.widgets.push(id);
        }
        return true;
    }
    false
}

pub fn reorder_widget(widgets: &mut [String], widget_id: &str, direction: i32) -> bool {
    let Some(pos) = widgets.iter().position(|id| id == widget_id) else {
        return false;
    };
    let target = if direction < 0 {
        if pos == 0 {
            return false;
        }
        pos - 1
    } else if direction > 0 {
        if pos + 1 >= widgets.len() {
            return false;
        }
        pos + 1
    } else {
        return false;
    };
    widgets.swap(pos, target);
    true
}

pub fn config_path() -> PathBuf {
    let base = dirs::data_local_dir().unwrap_or_else(|| PathBuf::from("."));
    base.join("EdgeGauge").join("config.json")
}

pub fn load_or_create_config(available_ids: &[String]) -> AppConfig {
    let path = config_path();
    if let Ok(raw) = fs::read_to_string(&path) {
        if let Ok(mut cfg) = serde_json::from_str::<AppConfig>(&raw) {
            let needs_migration = !raw.contains("\"app_rules\"")
                || !raw.contains("\"widgets_b\"")
                || !raw.contains("\"dock_b\"");
            cfg.clamp_sanitize();
            if needs_migration {
                let _ = save_config(&cfg);
            }
            return cfg;
        }
    }
    let cfg = AppConfig::default_with_catalog(available_ids);
    let _ = save_config(&cfg);
    cfg
}

static SAVE_LOCK: std::sync::OnceLock<parking_lot::Mutex<()>> = std::sync::OnceLock::new();

pub fn save_config_to(path: &std::path::Path, cfg: &AppConfig) -> Result<(), String> {
    let _guard = SAVE_LOCK
        .get_or_init(|| parking_lot::Mutex::new(()))
        .lock();
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("create_dir_all failed: {e}"))?;
    }
    let tmp = path.with_extension("json.tmp");
    let data = serde_json::to_string_pretty(cfg).map_err(|e| format!("serialize failed: {e}"))?;
    fs::write(&tmp, data).map_err(|e| format!("write tmp failed: {e}"))?;
    if fs::rename(&tmp, path).is_err() {
        std::thread::sleep(std::time::Duration::from_millis(15));
        if fs::rename(&tmp, path).is_err() {
            fs::copy(&tmp, path).map_err(|e| format!("copy config fallback failed: {e}"))?;
            let _ = fs::remove_file(&tmp);
        }
    }
    Ok(())
}

pub fn save_config(cfg: &AppConfig) -> Result<(), String> {
    save_config_to(&config_path(), cfg)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_config_seeds_independent_profiles() {
        let ids: Vec<String> = [
            "cpu", "gpu_0", "gpu_1", "vram_0", "ram", "disk_c", "disk_d", "net_phys_1", "battery", "ping", "fps",
        ]
        .iter()
        .map(|s| s.to_string())
        .collect();
        let cfg = AppConfig::default_with_catalog(&ids);
        assert_eq!(cfg.desktop.dock, DockEdge::Right);
        assert_eq!(cfg.desktop.size_px, 30);
        assert_eq!(cfg.fullscreen.dock, DockEdge::Top);
        assert_eq!(cfg.fullscreen.style, OrbStyle::Chip);
        assert!(cfg.fullscreen.auto_ghost);
        assert!(cfg.desktop.widgets.contains(&"disk_c".to_string()));
        assert!(!cfg.fullscreen.widgets.contains(&"disk_c".to_string()));
        assert!(cfg.fullscreen.widgets.contains(&"fps".to_string()));
    }

    #[test]
    fn sanitize_clamps_bounds_and_offsets() {
        let mut cfg = AppConfig::default_with_catalog(&["cpu".to_string()]);
        cfg.desktop.size_px = 10;
        cfg.fullscreen.size_px = 120;
        cfg.desktop.opacity = 0.1;
        cfg.desktop.edge_offset_ratio = -0.4;
        cfg.fullscreen.edge_offset_ratio = 2.5;
        cfg.fullscreen_hide_apps = vec![" VLC.EXE ".to_string(), "".to_string()];
        cfg.clamp_sanitize();
        assert_eq!(cfg.desktop.size_px, 24);
        assert_eq!(cfg.fullscreen.size_px, 62);
        assert!((cfg.desktop.opacity - 0.35).abs() < 0.001);
        assert_eq!(cfg.desktop.edge_offset_ratio, 0.0);
        assert_eq!(cfg.fullscreen.edge_offset_ratio, 1.0);
        assert_eq!(cfg.fullscreen_hide_apps, vec!["vlc.exe"]);
    }

    #[test]
    fn backwards_compatible_v1_config_deserializes() {
        let raw = r#"{
            "auto_switch_fullscreen": true,
            "active_profile_override": "auto",
            "fullscreen_hide_apps": ["vlc.exe"],
            "alerts": { "gpu_temp_c": 85.0, "cpu_temp_c": 88.0, "battery_low_pct": 20.0, "disk_used_pct": 90.0, "ping_ms": 100 },
            "desktop": { "action": "show", "style": "orb", "size_px": 30, "opacity": 0.88, "dock": "right", "peek": false, "auto_ghost": false, "eco_poll": false, "widgets": ["cpu"] },
            "fullscreen": { "action": "show", "style": "chip", "size_px": 24, "opacity": 0.72, "dock": "top", "peek": false, "auto_ghost": true, "eco_poll": true, "widgets": ["cpu"] },
            "autostart": false
        }"#;
        let cfg: AppConfig = serde_json::from_str(raw).expect("v1 config must deserialize");
        assert!((cfg.desktop.edge_offset_ratio - 0.5).abs() < 0.001);
        assert_eq!(cfg.desktop.monitor_index, 0);
        assert!(!cfg.desktop.lock_position);
    }

    #[test]
    fn widget_reorder_swaps_bounds_safely() {
        let mut w = vec!["cpu".to_string(), "gpu_0".to_string(), "ram".to_string()];
        assert!(!reorder_widget(&mut w, "cpu", -1));
        assert!(reorder_widget(&mut w, "gpu_0", -1));
        assert_eq!(w, vec!["gpu_0", "cpu", "ram"]);
        assert!(reorder_widget(&mut w, "cpu", 1));
        assert_eq!(w, vec!["gpu_0", "ram", "cpu"]);
        assert!(!reorder_widget(&mut w, "cpu", 1));
    }

    #[test]
    fn move_widget_between_rails_preserves_rail_a_minimum() {
        let mut cfg = AppConfig::default_with_catalog(&["cpu".to_string(), "ram".to_string()]);
        cfg.desktop.widgets = vec!["cpu".to_string(), "ram".to_string()];
        cfg.desktop.widgets_b = Vec::new();
        assert!(move_widget_between_rails(&mut cfg.desktop, "ram"));
        assert_eq!(cfg.desktop.widgets, vec!["cpu"]);
        assert_eq!(cfg.desktop.widgets_b, vec!["ram"]);
        // Cannot leave Rail A empty
        assert!(!move_widget_between_rails(&mut cfg.desktop, "cpu"));
        // Moving back from Rail B to Rail A works
        assert!(move_widget_between_rails(&mut cfg.desktop, "ram"));
        assert_eq!(cfg.desktop.widgets, vec!["cpu", "ram"]);
        assert!(cfg.desktop.widgets_b.is_empty());
    }

    #[test]
    fn clamp_sanitize_migrates_legacy_hide_apps_to_app_rules() {
        let mut cfg = AppConfig::default_with_catalog(&["cpu".to_string()]);
        cfg.app_rules.clear();
        cfg.fullscreen_hide_apps = vec![" VLC.EXE ".to_string(), "mpv.exe".to_string()];
        cfg.desktop.edge_offset_ratio_b = 1.8;
        cfg.clamp_sanitize();
        assert_eq!(cfg.desktop.edge_offset_ratio_b, 1.0);
        assert_eq!(cfg.app_rules.len(), 2);
        assert_eq!(cfg.app_rules[0].exe, "vlc.exe");
        assert_eq!(cfg.app_rules[0].behavior, AppRuleBehavior::HideAll);
        assert_eq!(cfg.app_rules[1].exe, "mpv.exe");
    }

    #[test]
    fn concurrent_saves_do_not_collide() {
        let dir = std::env::temp_dir().join(format!(
            "edgegauge_cfg_race_{}",
            std::process::id()
        ));
        let path = dir.join("config.json");
        let base_cfg = AppConfig::default_with_catalog(&["cpu".to_string(), "ram".to_string()]);
        let handles: Vec<_> = (0..8)
            .map(|i| {
                let p = path.clone();
                let mut c = base_cfg.clone();
                c.desktop.size_px = 26 + (i as u16);
                std::thread::spawn(move || save_config_to(&p, &c))
            })
            .collect();
        for h in handles {
            let res = h.join().expect("saver thread panicked");
            assert!(res.is_ok(), "concurrent save failed: {res:?}");
        }
        let raw = fs::read_to_string(&path).expect("read saved config");
        let parsed: AppConfig = serde_json::from_str(&raw).expect("parse saved config");
        assert!((26..=33).contains(&parsed.desktop.size_px));
        let _ = fs::remove_dir_all(&dir);
    }
}
