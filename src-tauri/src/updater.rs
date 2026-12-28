use crate::config::{self, AppConfig};
use parking_lot::Mutex;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::ffi::c_void;
use std::fs::{self, File};
use std::io::Write;
use std::os::windows::process::CommandExt;
use std::path::Path;
use std::process::Command;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter, State};
use windows::core::PCWSTR;
use windows::Win32::Networking::WinHttp::{
    WinHttpCloseHandle, WinHttpConnect, WinHttpOpen, WinHttpOpenRequest, WinHttpQueryDataAvailable,
    WinHttpQueryHeaders, WinHttpReadData, WinHttpReceiveResponse, WinHttpSendRequest,
    WinHttpSetTimeouts, INTERNET_DEFAULT_HTTPS_PORT, WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY,
    WINHTTP_FLAG_SECURE, WINHTTP_QUERY_CONTENT_LENGTH, WINHTTP_QUERY_FLAG_NUMBER,
    WINHTTP_QUERY_STATUS_CODE,
};
use windows::Win32::UI::Shell::ShellExecuteW;
use windows::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;

pub const REPOSITORY_URL: &str = "https://github.com/yutthaphon/EdgeGauge";
pub const WEBSITE_URL: &str = "https://yutthaphon.github.io/EdgeGauge/";
pub const RELEASES_URL: &str = "https://github.com/yutthaphon/EdgeGauge/releases";
pub const AUTHOR_URL: &str = "https://github.com/yutthaphon";
const GITHUB_API_HOST: &str = "api.github.com";
const LATEST_RELEASE_API_PATH: &str = "/repos/yutthaphon/EdgeGauge/releases/latest";
pub const UPDATE_STATUS_EVENT: &str = "edgegauge://update-status";
pub const UPDATE_INSTALL_EVENT: &str = "edgegauge://update-install-progress";

const MAX_API_BYTES: usize = 512 * 1024;
const MAX_SHA_BYTES: usize = 8 * 1024;
const MAX_INSTALLER_BYTES: u64 = 64 * 1024 * 1024;
const MIN_INSTALLER_BYTES: u64 = 512 * 1024;

#[derive(Default)]
pub struct UpdateState {
    pub cache: Mutex<Option<UpdateCheckResult>>,
    pub installing: AtomicBool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppAboutInfo {
    pub product_name: String,
    pub version: String,
    pub author: String,
    pub copyright: String,
    pub license: String,
    pub license_text: String,
    pub third_party_notices: String,
    pub repository_url: String,
    pub website_url: String,
    pub releases_url: String,
    pub author_url: String,
    pub tauri_version: String,
    pub arch: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateCheckResult {
    pub current_version: String,
    pub latest_version: Option<String>,
    pub release_name: Option<String>,
    pub update_available: bool,
    pub release_url: String,
    pub download_url: Option<String>,
    pub sha256_url: Option<String>,
    pub asset_name: Option<String>,
    pub asset_size_bytes: Option<u64>,
    pub release_notes: Option<String>,
    pub published_at: Option<String>,
    pub checked_at_unix: u64,
    pub error: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpdateInstallProgress {
    pub stage: String,
    pub percent: f64,
    pub downloaded_bytes: u64,
    pub total_bytes: u64,
    pub sha256_verified: bool,
    pub message: String,
}

#[derive(Debug, Deserialize)]
struct GitHubRelease {
    tag_name: String,
    name: Option<String>,
    html_url: Option<String>,
    body: Option<String>,
    published_at: Option<String>,
    #[serde(default)]
    draft: bool,
    #[serde(default)]
    prerelease: bool,
    #[serde(default)]
    assets: Vec<GitHubAsset>,
}

#[derive(Debug, Deserialize)]
struct GitHubAsset {
    name: String,
    browser_download_url: String,
    #[serde(default)]
    size: u64,
}

struct WinHttpHandle(*mut c_void);

impl Drop for WinHttpHandle {
    fn drop(&mut self) {
        if !self.0.is_null() {
            unsafe {
                let _ = WinHttpCloseHandle(self.0);
            }
        }
    }
}

fn to_wide_null(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

fn unix_now_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

pub fn normalize_version(raw: &str) -> String {
    raw.trim()
        .trim_start_matches(['v', 'V'])
        .trim()
        .to_string()
}

/// Parses semver strings such as `"0.5.0"`, `"v0.5.0-rc.1+build"`.
/// Returns `(major, minor, patch, prerelease)`.
pub fn parse_semver(tag: &str) -> Option<(u64, u64, u64, Option<String>)> {
    let trimmed = normalize_version(tag);
    if trimmed.is_empty() {
        return None;
    }
    let without_build = trimmed.split('+').next().unwrap_or(&trimmed);
    let (core, pre) = match without_build.split_once('-') {
        Some((c, p)) if !p.is_empty() => (c, Some(p.to_string())),
        Some((c, _)) => (c, None),
        None => (without_build, None),
    };
    let mut parts = core.split('.');
    let major: u64 = parts.next()?.parse().ok()?;
    let minor: u64 = parts.next()?.parse().ok()?;
    let patch: u64 = match parts.next() {
        Some(p) if !p.is_empty() => p.parse().ok()?,
        _ => 0,
    };
    Some((major, minor, patch, pre))
}

/// Returns `true` when `latest_tag` is a newer stable release than `current`.
pub fn is_newer_version(current: &str, latest_tag: &str) -> bool {
    let Some((cmaj, cmin, cpat, cpre)) = parse_semver(current) else {
        return false;
    };
    let Some((lmaj, lmin, lpat, lpre)) = parse_semver(latest_tag) else {
        return false;
    };
    if lpre.is_some() {
        return false;
    }
    match (lmaj, lmin, lpat).cmp(&(cmaj, cmin, cpat)) {
        std::cmp::Ordering::Greater => true,
        std::cmp::Ordering::Less => false,
        std::cmp::Ordering::Equal => cpre.is_some(),
    }
}

fn select_installer_asset(assets: &[GitHubAsset]) -> Option<&GitHubAsset> {
    assets
        .iter()
        .find(|a| a.name.to_ascii_lowercase().ends_with("x64-setup.exe"))
        .or_else(|| {
            assets
                .iter()
                .find(|a| a.name.to_ascii_lowercase().ends_with("setup.exe"))
        })
        .or_else(|| {
            assets
                .iter()
                .find(|a| a.name.to_ascii_lowercase().ends_with(".exe"))
        })
}

fn select_sha256_asset<'a>(
    assets: &'a [GitHubAsset],
    installer_name: Option<&str>,
) -> Option<&'a GitHubAsset> {
    if let Some(name) = installer_name {
        let exact = format!("{}.sha256", name.to_ascii_lowercase());
        if let Some(found) = assets
            .iter()
            .find(|a| a.name.to_ascii_lowercase() == exact)
        {
            return Some(found);
        }
    }
    assets
        .iter()
        .find(|a| a.name.to_ascii_lowercase().ends_with(".sha256"))
}

pub fn parse_sha256_text(raw: &str) -> Option<String> {
    let trimmed = raw.trim().trim_start_matches('\u{feff}');
    let token = trimmed.split_whitespace().next()?;
    if token.len() == 64 && token.chars().all(|c| c.is_ascii_hexdigit()) {
        Some(token.to_ascii_lowercase())
    } else {
        None
    }
}

pub fn is_allowed_release_download_url(raw: &str) -> bool {
    let trimmed = raw.trim();
    trimmed.starts_with("https://github.com/yutthaphon/EdgeGauge/releases/download/")
        || trimmed.starts_with("https://objects.githubusercontent.com/")
}

pub fn is_allowed_external_url(raw: &str) -> bool {
    let trimmed = raw.trim();
    trimmed == REPOSITORY_URL
        || trimmed == AUTHOR_URL
        || trimmed.starts_with("https://github.com/yutthaphon/")
        || trimmed.starts_with("https://yutthaphon.github.io/")
        || trimmed.starts_with("https://objects.githubusercontent.com/")
}

pub fn split_https_host_and_path(url: &str) -> Result<(String, String), String> {
    let rest = url
        .trim()
        .strip_prefix("https://")
        .ok_or_else(|| "Only HTTPS URLs are permitted.".to_string())?;
    let (host, path) = match rest.split_once('/') {
        Some((h, p)) => (h, format!("/{p}")),
        None => (rest, "/".to_string()),
    };
    if host.is_empty()
        || host.contains('@')
        || host.contains(char::is_whitespace)
        || path.contains(char::is_whitespace)
    {
        return Err("Malformed HTTPS URL.".to_string());
    }
    Ok((host.to_string(), path))
}

fn hex_encode(bytes: &[u8]) -> String {
    let mut out = String::with_capacity(bytes.len() * 2);
    for b in bytes {
        out.push_str(&format!("{b:02x}"));
    }
    out
}

fn parse_release_payload(
    current_version: &str,
    body_bytes: &[u8],
) -> Result<UpdateCheckResult, String> {
    let release: GitHubRelease = serde_json::from_slice(body_bytes)
        .map_err(|e| format!("Invalid GitHub release JSON: {e}"))?;
    let clean_latest = normalize_version(&release.tag_name);
    let update_available =
        !release.draft && !release.prerelease && is_newer_version(current_version, &release.tag_name);
    let asset = select_installer_asset(&release.assets);
    let sha_asset = select_sha256_asset(&release.assets, asset.map(|a| a.name.as_str()));
    let release_url = release
        .html_url
        .filter(|u| u.starts_with("https://github.com/yutthaphon/EdgeGauge/"))
        .unwrap_or_else(|| RELEASES_URL.to_string());

    Ok(UpdateCheckResult {
        current_version: normalize_version(current_version),
        latest_version: if clean_latest.is_empty() {
            None
        } else {
            Some(clean_latest)
        },
        release_name: release.name.filter(|s| !s.trim().is_empty()),
        update_available,
        release_url,
        download_url: asset.map(|a| a.browser_download_url.clone()),
        sha256_url: sha_asset.map(|a| a.browser_download_url.clone()),
        asset_name: asset.map(|a| a.name.clone()),
        asset_size_bytes: asset.and_then(|a| (a.size > 0).then_some(a.size)),
        release_notes: release.body.filter(|s| !s.trim().is_empty()),
        published_at: release.published_at.filter(|s| !s.trim().is_empty()),
        checked_at_unix: unix_now_secs(),
        error: None,
    })
}

fn winhttp_https_get_bytes(
    host: &str,
    path: &str,
    user_agent: &str,
    extra_headers: Option<&str>,
    max_bytes: usize,
) -> Result<(u32, Vec<u8>), String> {
    let ua_w = to_wide_null(user_agent);
    let host_w = to_wide_null(host);
    let method_w = to_wide_null("GET");
    let path_w = to_wide_null(path);
    // WinHttpSendRequest passes slice.len() as dwHeadersLength, so omit trailing NUL.
    let headers_w: Option<Vec<u16>> = extra_headers.map(|h| h.encode_utf16().collect());

    unsafe {
        let session = WinHttpHandle(WinHttpOpen(
            PCWSTR(ua_w.as_ptr()),
            WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY,
            PCWSTR::null(),
            PCWSTR::null(),
            0,
        ));
        if session.0.is_null() {
            return Err("WinHttpOpen failed".into());
        }
        let _ = WinHttpSetTimeouts(session.0, 5000, 6000, 6000, 8000);

        let connect = WinHttpHandle(WinHttpConnect(
            session.0,
            PCWSTR(host_w.as_ptr()),
            INTERNET_DEFAULT_HTTPS_PORT,
            0,
        ));
        if connect.0.is_null() {
            return Err("WinHttpConnect failed".into());
        }

        let request = WinHttpHandle(WinHttpOpenRequest(
            connect.0,
            PCWSTR(method_w.as_ptr()),
            PCWSTR(path_w.as_ptr()),
            PCWSTR::null(),
            PCWSTR::null(),
            std::ptr::null(),
            WINHTTP_FLAG_SECURE,
        ));
        if request.0.is_null() {
            return Err("WinHttpOpenRequest failed".into());
        }

        WinHttpSendRequest(request.0, headers_w.as_deref(), None, 0, 0, 0)
            .map_err(|e| format!("Network request failed: {e}"))?;
        WinHttpReceiveResponse(request.0, std::ptr::null_mut())
            .map_err(|e| format!("No response from GitHub: {e}"))?;

        let mut status_code: u32 = 0;
        let mut status_len: u32 = std::mem::size_of::<u32>() as u32;
        let mut header_index: u32 = 0;
        WinHttpQueryHeaders(
            request.0,
            WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
            PCWSTR::null(),
            Some((&mut status_code as *mut u32).cast::<c_void>()),
            &mut status_len,
            &mut header_index,
        )
        .map_err(|e| format!("Failed reading HTTP status: {e}"))?;

        let mut body = Vec::new();
        loop {
            let mut avail: u32 = 0;
            WinHttpQueryDataAvailable(request.0, &mut avail)
                .map_err(|e| format!("WinHttpQueryDataAvailable failed: {e}"))?;
            if avail == 0 {
                break;
            }
            let remaining = max_bytes.saturating_sub(body.len());
            if remaining == 0 {
                break;
            }
            let to_read = (avail as usize).min(remaining).min(16 * 1024);
            let mut chunk = vec![0u8; to_read];
            let mut read_len: u32 = 0;
            WinHttpReadData(
                request.0,
                chunk.as_mut_ptr().cast::<c_void>(),
                to_read as u32,
                &mut read_len,
            )
            .map_err(|e| format!("WinHttpReadData failed: {e}"))?;
            if read_len == 0 {
                break;
            }
            body.extend_from_slice(&chunk[..read_len as usize]);
        }

        Ok((status_code, body))
    }
}

fn winhttp_https_download_to_file<F>(
    host: &str,
    path: &str,
    user_agent: &str,
    dest_path: &Path,
    mut on_progress: F,
) -> Result<(u64, [u8; 2], String), String>
where
    F: FnMut(u64, u64),
{
    let ua_w = to_wide_null(user_agent);
    let host_w = to_wide_null(host);
    let method_w = to_wide_null("GET");
    let path_w = to_wide_null(path);

    unsafe {
        let session = WinHttpHandle(WinHttpOpen(
            PCWSTR(ua_w.as_ptr()),
            WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY,
            PCWSTR::null(),
            PCWSTR::null(),
            0,
        ));
        if session.0.is_null() {
            return Err("WinHttpOpen failed".into());
        }
        let _ = WinHttpSetTimeouts(session.0, 8000, 10000, 15000, 120000);

        let connect = WinHttpHandle(WinHttpConnect(
            session.0,
            PCWSTR(host_w.as_ptr()),
            INTERNET_DEFAULT_HTTPS_PORT,
            0,
        ));
        if connect.0.is_null() {
            return Err("WinHttpConnect failed".into());
        }

        let request = WinHttpHandle(WinHttpOpenRequest(
            connect.0,
            PCWSTR(method_w.as_ptr()),
            PCWSTR(path_w.as_ptr()),
            PCWSTR::null(),
            PCWSTR::null(),
            std::ptr::null(),
            WINHTTP_FLAG_SECURE,
        ));
        if request.0.is_null() {
            return Err("WinHttpOpenRequest failed".into());
        }

        WinHttpSendRequest(request.0, None, None, 0, 0, 0)
            .map_err(|e| format!("Download request failed: {e}"))?;
        WinHttpReceiveResponse(request.0, std::ptr::null_mut())
            .map_err(|e| format!("No download response from GitHub: {e}"))?;

        let mut status_code: u32 = 0;
        let mut status_len: u32 = std::mem::size_of::<u32>() as u32;
        let mut header_index: u32 = 0;
        WinHttpQueryHeaders(
            request.0,
            WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
            PCWSTR::null(),
            Some((&mut status_code as *mut u32).cast::<c_void>()),
            &mut status_len,
            &mut header_index,
        )
        .map_err(|e| format!("Failed reading download HTTP status: {e}"))?;

        if status_code != 200 {
            return Err(format!("Installer download returned HTTP {status_code}"));
        }

        let mut content_len: u32 = 0;
        let mut len_size: u32 = std::mem::size_of::<u32>() as u32;
        let mut len_idx: u32 = 0;
        let total_bytes = if WinHttpQueryHeaders(
            request.0,
            WINHTTP_QUERY_CONTENT_LENGTH | WINHTTP_QUERY_FLAG_NUMBER,
            PCWSTR::null(),
            Some((&mut content_len as *mut u32).cast::<c_void>()),
            &mut len_size,
            &mut len_idx,
        )
        .is_ok()
        {
            content_len as u64
        } else {
            0
        };

        if total_bytes > MAX_INSTALLER_BYTES {
            return Err("Installer exceeds maximum allowed size (64 MB).".into());
        }

        let mut file =
            File::create(dest_path).map_err(|e| format!("Failed creating temp installer: {e}"))?;
        let mut hasher = Sha256::new();
        let mut downloaded: u64 = 0;
        let mut first_two = [0u8; 2];
        let mut first_len = 0usize;
        let mut last_emit = Instant::now();

        loop {
            let mut avail: u32 = 0;
            WinHttpQueryDataAvailable(request.0, &mut avail).map_err(|e| {
                let _ = fs::remove_file(dest_path);
                format!("Stream check failed: {e}")
            })?;
            if avail == 0 {
                break;
            }
            let to_read = (avail as usize).min(16 * 1024);
            let mut chunk = vec![0u8; to_read];
            let mut read_len: u32 = 0;
            WinHttpReadData(
                request.0,
                chunk.as_mut_ptr().cast::<c_void>(),
                to_read as u32,
                &mut read_len,
            )
            .map_err(|e| {
                let _ = fs::remove_file(dest_path);
                format!("Download read failed: {e}")
            })?;
            if read_len == 0 {
                break;
            }
            let slice = &chunk[..read_len as usize];
            downloaded += slice.len() as u64;
            if downloaded > MAX_INSTALLER_BYTES {
                drop(file);
                let _ = fs::remove_file(dest_path);
                return Err("Installer download exceeded 64 MB limit.".into());
            }
            if first_len < 2 {
                let take = (2 - first_len).min(slice.len());
                first_two[first_len..first_len + take].copy_from_slice(&slice[..take]);
                first_len += take;
            }
            hasher.update(slice);
            file.write_all(slice).map_err(|e| {
                let _ = fs::remove_file(dest_path);
                format!("Disk write error: {e}")
            })?;
            if last_emit.elapsed() >= Duration::from_millis(120)
                || (total_bytes > 0 && downloaded >= total_bytes)
            {
                last_emit = Instant::now();
                on_progress(downloaded, total_bytes);
            }
        }

        file.flush().map_err(|e| format!("Flush failed: {e}"))?;
        let digest = hex_encode(&hasher.finalize());
        Ok((downloaded, first_two, digest))
    }
}

pub fn build_app_about_info() -> AppAboutInfo {
    AppAboutInfo {
        product_name: "EdgeGauge".to_string(),
        version: env!("CARGO_PKG_VERSION").to_string(),
        author: "Yutthaphon Inchaiya".to_string(),
        copyright: "Copyright (c) 2026 Yutthaphon Inchaiya".to_string(),
        license: "MIT License".to_string(),
        license_text: include_str!("../../LICENSE").to_string(),
        third_party_notices: include_str!("../../THIRD_PARTY_NOTICES.md").to_string(),
        repository_url: REPOSITORY_URL.to_string(),
        website_url: WEBSITE_URL.to_string(),
        releases_url: RELEASES_URL.to_string(),
        author_url: AUTHOR_URL.to_string(),
        tauri_version: tauri::VERSION.to_string(),
        arch: std::env::consts::ARCH.to_string(),
    }
}

pub fn fetch_latest_github_release() -> UpdateCheckResult {
    let current = env!("CARGO_PKG_VERSION");
    let ua = format!("EdgeGauge/{current} (+{REPOSITORY_URL})");
    let checked_at = unix_now_secs();
    let headers = "Accept: application/vnd.github+json\r\nX-GitHub-Api-Version: 2022-11-28\r\n";

    let err_res = |msg: String| UpdateCheckResult {
        current_version: current.to_string(),
        latest_version: None,
        release_name: None,
        update_available: false,
        release_url: RELEASES_URL.to_string(),
        download_url: None,
        sha256_url: None,
        asset_name: None,
        asset_size_bytes: None,
        release_notes: None,
        published_at: None,
        checked_at_unix: checked_at,
        error: Some(msg),
    };

    match winhttp_https_get_bytes(
        GITHUB_API_HOST,
        LATEST_RELEASE_API_PATH,
        &ua,
        Some(headers),
        MAX_API_BYTES,
    ) {
        Ok((200, bytes)) => match parse_release_payload(current, &bytes) {
            Ok(res) => res,
            Err(e) => err_res(e),
        },
        Ok((404, _)) => UpdateCheckResult {
            current_version: current.to_string(),
            latest_version: Some(current.to_string()),
            release_name: None,
            update_available: false,
            release_url: RELEASES_URL.to_string(),
            download_url: None,
            sha256_url: None,
            asset_name: None,
            asset_size_bytes: None,
            release_notes: None,
            published_at: None,
            checked_at_unix: checked_at,
            error: None,
        },
        Ok((403 | 429, _)) => {
            err_res("GitHub API rate limit reached — please try again later.".into())
        }
        Ok((code, _)) => err_res(format!("GitHub returned HTTP {code}")),
        Err(e) => err_res(e),
    }
}

pub fn trigger_background_update_check(app: AppHandle, update_state: Arc<UpdateState>) {
    thread::spawn(move || {
        let res = fetch_latest_github_release();
        *update_state.cache.lock() = Some(res.clone());
        let _ = app.emit(UPDATE_STATUS_EVENT, res);
    });
}

pub fn spawn_startup_update_check(
    app: AppHandle,
    shared: crate::ManagedState,
    update_state: Arc<UpdateState>,
) {
    thread::spawn(move || {
        thread::sleep(Duration::from_secs(3));
        if !shared.lock().config.auto_check_updates {
            return;
        }
        let res = fetch_latest_github_release();
        *update_state.cache.lock() = Some(res.clone());
        let _ = app.emit(UPDATE_STATUS_EVENT, res);
    });
}

#[tauri::command]
pub fn get_app_about_info() -> AppAboutInfo {
    build_app_about_info()
}

#[tauri::command]
pub fn get_update_status(update_state: State<'_, Arc<UpdateState>>) -> Option<UpdateCheckResult> {
    update_state.cache.lock().clone()
}

#[tauri::command]
pub async fn check_for_updates(
    app: AppHandle,
    update_state: State<'_, Arc<UpdateState>>,
) -> Result<UpdateCheckResult, String> {
    let st = Arc::clone(update_state.inner());
    let res = tauri::async_runtime::spawn_blocking(fetch_latest_github_release)
        .await
        .map_err(|e| format!("Update check task failed: {e}"))?;
    *st.cache.lock() = Some(res.clone());
    let _ = app.emit(UPDATE_STATUS_EVENT, res.clone());
    Ok(res)
}

#[tauri::command]
pub async fn set_update_preferences(
    app: AppHandle,
    state: State<'_, crate::ManagedState>,
    auto_check: Option<bool>,
    skipped_version: Option<String>,
) -> Result<AppConfig, String> {
    let cfg = {
        let mut s = state.lock();
        if let Some(enabled) = auto_check {
            s.config.auto_check_updates = enabled;
        }
        if let Some(ver) = skipped_version {
            let clean = normalize_version(&ver);
            s.config.skipped_update_version = if clean.is_empty() { None } else { Some(clean) };
        }
        s.config.clone()
    };
    let _ = config::save_config(&cfg);
    crate::emit_config(&app, state.inner());
    Ok(cfg)
}

#[tauri::command]
pub async fn install_update(
    app: AppHandle,
    update_state: State<'_, Arc<UpdateState>>,
    download_url: String,
    sha256_url: Option<String>,
    asset_name: Option<String>,
) -> Result<(), String> {
    let dl_url = download_url.trim().to_string();
    if !is_allowed_release_download_url(&dl_url) {
        return Err("Blocked disallowed update URL (HTTPS GitHub Releases only).".into());
    }
    let sha_url_clean = sha256_url
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    if let Some(ref su) = sha_url_clean {
        if !is_allowed_release_download_url(su) {
            return Err("Blocked disallowed SHA-256 sidecar URL (HTTPS GitHub Releases only).".into());
        }
    }

    let st = Arc::clone(update_state.inner());
    if st
        .installing
        .compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst)
        .is_err()
    {
        return Err("An update installation is already in progress.".into());
    }

    let app_for_job = app.clone();
    let st_for_job = Arc::clone(&st);
    let result = tauri::async_runtime::spawn_blocking(move || -> Result<(), String> {
        let current = env!("CARGO_PKG_VERSION");
        let ua = format!("EdgeGauge/{current} (+{REPOSITORY_URL})");

        let emit_prog = |stage: &str, percent: f64, dl: u64, total: u64, verified: bool, msg: &str| {
            let _ = app_for_job.emit(
                UPDATE_INSTALL_EVENT,
                UpdateInstallProgress {
                    stage: stage.to_string(),
                    percent,
                    downloaded_bytes: dl,
                    total_bytes: total,
                    sha256_verified: verified,
                    message: msg.to_string(),
                },
            );
        };

        let mut expected_sha: Option<String> = None;
        if let Some(ref su) = sha_url_clean {
            emit_prog("checking", 2.0, 0, 0, false, "Fetching SHA-256 checksum…");
            let (host, path) = split_https_host_and_path(su)?;
            let (code, bytes) =
                winhttp_https_get_bytes(&host, &path, &ua, None, MAX_SHA_BYTES)?;
            if code != 200 {
                return Err(format!("SHA-256 sidecar returned HTTP {code}"));
            }
            let text = String::from_utf8_lossy(&bytes);
            expected_sha = Some(
                parse_sha256_text(&text)
                    .ok_or_else(|| "Invalid SHA-256 checksum format in release sidecar.".to_string())?,
            );
        }

        let raw_name = asset_name
            .as_deref()
            .and_then(|n| Path::new(n).file_name())
            .and_then(|n| n.to_str())
            .unwrap_or("EdgeGauge_setup.exe");
        let safe_name: String = raw_name
            .chars()
            .map(|c| {
                if c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_') {
                    c
                } else {
                    '_'
                }
            })
            .collect();
        let safe_file_name = if safe_name.to_ascii_lowercase().ends_with(".exe") {
            safe_name
        } else {
            "EdgeGauge_setup.exe".to_string()
        };

        let tmp_dir = std::env::temp_dir().join("edgegauge-update");
        fs::create_dir_all(&tmp_dir)
            .map_err(|e| format!("Failed creating temp update directory: {e}"))?;
        let installer_path = tmp_dir.join(&safe_file_name);

        emit_prog("downloading", 5.0, 0, 0, false, "Downloading Setup installer…");
        let (dl_host, dl_path) = split_https_host_and_path(&dl_url)?;
        let (downloaded, first_two, actual_sha) = winhttp_https_download_to_file(
            &dl_host,
            &dl_path,
            &ua,
            &installer_path,
            |dl, total| {
                let pct = if total > 0 {
                    5.0 + (dl as f64 / total as f64) * 85.0
                } else {
                    50.0
                };
                emit_prog(
                    "downloading",
                    pct.min(90.0),
                    dl,
                    total,
                    false,
                    "Downloading Setup installer…",
                );
            },
        )?;

        emit_prog(
            "verifying",
            93.0,
            downloaded,
            downloaded,
            false,
            "Verifying PE signature & SHA-256…",
        );
        if downloaded < MIN_INSTALLER_BYTES || first_two != *b"MZ" {
            let _ = fs::remove_file(&installer_path);
            return Err("Downloaded file is not a valid Windows installer executable.".into());
        }

        let mut sha_verified = false;
        if let Some(exp) = expected_sha {
            if actual_sha != exp {
                let _ = fs::remove_file(&installer_path);
                return Err(format!(
                    "SHA-256 checksum mismatch (expected {exp}, got {actual_sha})."
                ));
            }
            sha_verified = true;
        }

        let current_exe = std::env::current_exe()
            .map_err(|e| format!("Failed locating current executable: {e}"))?;
        let pid = std::process::id();
        let esc_ps = |p: &Path| p.to_string_lossy().replace('\'', "''");
        let script_path = tmp_dir.join("apply_update.ps1");
        let script_body = format!(
            "$ErrorActionPreference = 'SilentlyContinue'\n\
             Wait-Process -Id {pid} -Timeout 15 -ErrorAction SilentlyContinue\n\
             Start-Sleep -Milliseconds 350\n\
             $p = Start-Process -FilePath '{inst}' -ArgumentList '/S' -Wait -PassThru\n\
             Remove-Item -LiteralPath '{inst}' -Force -ErrorAction SilentlyContinue\n\
             if ($p -and $p.ExitCode -eq 0 -and (Test-Path -LiteralPath '{exe}')) {{\n\
               Start-Process -FilePath '{exe}'\n\
             }}\n\
             Remove-Item -LiteralPath '{self_ps}' -Force -ErrorAction SilentlyContinue\n",
            pid = pid,
            inst = esc_ps(&installer_path),
            exe = esc_ps(&current_exe),
            self_ps = esc_ps(&script_path),
        );
        fs::write(&script_path, script_body.as_bytes())
            .map_err(|e| format!("Failed writing update helper script: {e}"))?;

        emit_prog(
            "installing",
            100.0,
            downloaded,
            downloaded,
            sha_verified,
            if sha_verified {
                "SHA-256 verified! Closing app to install silently…"
            } else {
                "Verified! Closing app to install silently…"
            },
        );

        let mut cmd = Command::new("powershell.exe");
        cmd.args([
            "-NoProfile",
            "-NonInteractive",
            "-WindowStyle",
            "Hidden",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            &script_path.to_string_lossy(),
        ]);
        cmd.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
        cmd.spawn()
            .map_err(|e| format!("Failed launching silent updater helper: {e}"))?;

        let app_exit = app_for_job.clone();
        thread::spawn(move || {
            thread::sleep(Duration::from_millis(350));
            app_exit.exit(0);
        });

        let _ = st_for_job;
        Ok(())
    })
    .await
    .map_err(|e| format!("Update worker panicked: {e}"))?;

    if result.is_err() {
        st.installing.store(false, Ordering::SeqCst);
    }
    result
}

#[tauri::command]
pub fn open_external_url(url: String) -> Result<(), String> {
    let trimmed = url.trim();
    if !is_allowed_external_url(trimmed) {
        return Err("Blocked disallowed external URL.".into());
    }
    let verb = to_wide_null("open");
    let target = to_wide_null(trimmed);
    let ret = unsafe {
        ShellExecuteW(
            None,
            PCWSTR(verb.as_ptr()),
            PCWSTR(target.as_ptr()),
            PCWSTR::null(),
            PCWSTR::null(),
            SW_SHOWNORMAL,
        )
    };
    if ret.0 as isize <= 32 {
        return Err(format!("Failed opening URL (ShellExecuteW={}).", ret.0 as isize));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn semver_comparison_handles_v_prefix_prerelease_and_numeric_order() {
        assert!(is_newer_version("0.4.5", "v0.5.0"));
        assert!(is_newer_version("0.5.0", "v0.10.0"));
        assert!(!is_newer_version("0.5.0", "v0.5.0"));
        assert!(!is_newer_version("0.5.0", "v0.4.9"));
        assert!(!is_newer_version("0.5.0", "v0.6.0-rc.1"));
        assert!(!is_newer_version("0.5.0", "not-semver"));
        assert!(is_newer_version("0.5.0-beta.1", "v0.5.0"));
    }

    #[test]
    fn release_payload_picks_x64_setup_and_sha256_sidecar() {
        let payload = br#"{
            "tag_name": "v0.6.0",
            "name": "EdgeGauge v0.6.0",
            "html_url": "https://github.com/yutthaphon/EdgeGauge/releases/tag/v0.6.0",
            "body": "Release notes",
            "published_at": "2026-12-30T10:00:00Z",
            "assets": [
                {"name": "EdgeGauge.exe", "browser_download_url": "https://github.com/yutthaphon/EdgeGauge/releases/download/v0.6.0/EdgeGauge.exe", "size": 1000},
                {"name": "EdgeGauge_0.6.0_x64-setup.exe.sha256", "browser_download_url": "https://github.com/yutthaphon/EdgeGauge/releases/download/v0.6.0/EdgeGauge_0.6.0_x64-setup.exe.sha256", "size": 96},
                {"name": "EdgeGauge_0.6.0_x64-setup.exe", "browser_download_url": "https://github.com/yutthaphon/EdgeGauge/releases/download/v0.6.0/EdgeGauge_0.6.0_x64-setup.exe", "size": 2500000}
            ]
        }"#;
        let res = parse_release_payload("0.5.0", payload).expect("parses release JSON");
        assert!(res.update_available);
        assert_eq!(res.latest_version.as_deref(), Some("0.6.0"));
        assert_eq!(res.asset_name.as_deref(), Some("EdgeGauge_0.6.0_x64-setup.exe"));
        assert_eq!(
            res.sha256_url.as_deref(),
            Some("https://github.com/yutthaphon/EdgeGauge/releases/download/v0.6.0/EdgeGauge_0.6.0_x64-setup.exe.sha256")
        );
        assert_eq!(res.asset_size_bytes, Some(2500000));
    }

    #[test]
    fn parses_sha256_sidecar_formats() {
        let digest = "403cc019dbaa1e684e01c071096b1cfaf064fd850f8f4543b35cd1214ba438c9";
        assert_eq!(
            parse_sha256_text(&format!("{digest}  EdgeGauge_0.4.5_x64-setup.exe\n")),
            Some(digest.to_string())
        );
        assert_eq!(
            parse_sha256_text(&format!("\u{feff}{}", digest.to_ascii_uppercase())),
            Some(digest.to_string())
        );
        assert_eq!(parse_sha256_text("bad-hash"), None);
    }

    #[test]
    fn enforces_https_url_allowlists() {
        assert!(is_allowed_release_download_url(
            "https://github.com/yutthaphon/EdgeGauge/releases/download/v0.5.0/EdgeGauge_0.5.0_x64-setup.exe"
        ));
        assert!(is_allowed_release_download_url(
            "https://objects.githubusercontent.com/github-production-release-asset/99"
        ));
        assert!(!is_allowed_release_download_url(
            "http://github.com/yutthaphon/EdgeGauge/releases/download/v0.5.0/setup.exe"
        ));
        assert!(!is_allowed_release_download_url("https://evil.example.com/setup.exe"));

        assert!(is_allowed_external_url("https://github.com/yutthaphon"));
        assert!(is_allowed_external_url("https://github.com/yutthaphon/EdgeGauge"));
        assert!(is_allowed_external_url("https://yutthaphon.github.io/EdgeGauge/"));
        assert!(!is_allowed_external_url("javascript:alert(1)"));
        assert!(!is_allowed_external_url("https://evil.example.com/"));
    }

    #[test]
    fn splits_https_host_and_path_safely() {
        let (h, p) = split_https_host_and_path(
            "https://github.com/yutthaphon/EdgeGauge/releases/download/v0.5.0/EdgeGauge_0.5.0_x64-setup.exe",
        )
        .expect("splits valid https url");
        assert_eq!(h, "github.com");
        assert_eq!(
            p,
            "/yutthaphon/EdgeGauge/releases/download/v0.5.0/EdgeGauge_0.5.0_x64-setup.exe"
        );
        assert!(split_https_host_and_path("http://github.com/foo").is_err());
        assert!(split_https_host_and_path("https://user@github.com/foo").is_err());
    }
}
