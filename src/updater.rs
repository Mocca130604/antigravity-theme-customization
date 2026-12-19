//! Pure-Rust Update Checker & Safe 1-Click Updater (Option A).
//!
//! Checks GitHub (`Mocca130604/antigravity-theme-customization`) via system `curl`
//! (zero TLS crate bloat) with a 15-minute cache, and safely updates via `git pull --ff-only`
//! + `build_payload` while preserving `theme_config.json` and `themes/user_media/`.

use crate::builder::{build_payload, BuildOptions};
use crate::paths::AppPaths;
use crate::utc_timestamp;
use serde_json::{json, Value};
use std::fs;
use std::path::Path;
use std::process::Command;
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant};

pub const REPO_SLUG: &str = "Mocca130604/antigravity-theme-customization";
pub const CURRENT_VERSION: &str = env!("CARGO_PKG_VERSION");
const CACHE_TTL_SECS: u64 = 15 * 60;

static UPDATE_CACHE: OnceLock<Mutex<Option<(Instant, Value)>>> = OnceLock::new();

fn run_hidden(program: &str, args: &[&str], cwd: Option<&Path>) -> std::result::Result<std::process::Output, String> {
    let mut cmd = Command::new(program);
    cmd.args(args);
    if let Some(dir) = cwd {
        cmd.current_dir(dir);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    cmd.output().map_err(|e| format!("{program} error: {e}"))
}

fn fetch_url(url: &str) -> std::result::Result<String, String> {
    let out = run_hidden(
        "curl",
        &[
            "-sSL",
            "--max-time",
            "8",
            "-H",
            "User-Agent: agy-theme-updater",
            "-H",
            "Accept: application/vnd.github+json",
            url,
        ],
        None,
    )?;
    if !out.status.success() {
        return Err(format!(
            "curl failed: {}",
            String::from_utf8_lossy(&out.stderr).trim()
        ));
    }
    Ok(String::from_utf8_lossy(&out.stdout).to_string())
}

pub fn parse_semver(raw: &str) -> Option<(u64, u64, u64)> {
    let clean = raw.trim().trim_start_matches(['v', 'V']);
    let core = clean.split(['-', '+']).next().unwrap_or(clean);
    let mut parts = core.split('.');
    let maj = parts.next()?.parse::<u64>().ok()?;
    let min = parts.next().unwrap_or("0").parse::<u64>().ok()?;
    let pat = parts.next().unwrap_or("0").parse::<u64>().ok()?;
    Some((maj, min, pat))
}

pub fn is_newer(latest: &str, current: &str) -> bool {
    match (parse_semver(latest), parse_semver(current)) {
        (Some(l), Some(c)) => l > c,
        _ => false,
    }
}

pub fn local_version(paths: &AppPaths) -> String {
    let ver_file = paths.root.join("VERSION");
    if let Ok(raw) = fs::read_to_string(&ver_file) {
        let trimmed = raw.trim();
        if parse_semver(trimmed).is_some() {
            return trimmed.trim_start_matches(['v', 'V']).to_string();
        }
    }
    CURRENT_VERSION.to_string()
}

pub fn clear_cache() {
    if let Some(m) = UPDATE_CACHE.get() {
        if let Ok(mut guard) = m.lock() {
            *guard = None;
        }
    }
}

/// Checks GitHub for the latest version (Release -> Tags -> raw VERSION file on `main`).
pub fn check_update(paths: &AppPaths, force: bool) -> Value {
    let cache = UPDATE_CACHE.get_or_init(|| Mutex::new(None));
    if !force {
        if let Ok(guard) = cache.lock() {
            if let Some((at, val)) = guard.as_ref() {
                if at.elapsed() < Duration::from_secs(CACHE_TTL_SECS) {
                    return val.clone();
                }
            }
        }
    }

    let current = local_version(paths);
    let mut latest: Option<String> = None;
    let mut release_url = format!("https://github.com/{REPO_SLUG}/releases");
    let mut release_notes = String::new();
    let mut source = "none";

    // 1) Try raw VERSION file on main first (fast, never rate-limited by GitHub API)
    let raw_ver_url = format!("https://raw.githubusercontent.com/{REPO_SLUG}/main/VERSION");
    if let Ok(body) = fetch_url(&raw_ver_url) {
        let trimmed = body.trim();
        if parse_semver(trimmed).is_some() {
            latest = Some(trimmed.trim_start_matches(['v', 'V']).to_string());
            source = "github-main-version";
        }
    }

    // 2) Try GitHub latest release for richer metadata / tag if higher or VERSION unavailable
    let rel_api = format!("https://api.github.com/repos/{REPO_SLUG}/releases/latest");
    if let Ok(body) = fetch_url(&rel_api) {
        if let Ok(v) = serde_json::from_str::<Value>(&body) {
            if let Some(tag) = v.get("tag_name").and_then(Value::as_str) {
                if parse_semver(tag).is_some() {
                    let clean_tag = tag.trim_start_matches(['v', 'V']).to_string();
                    let take = match latest.as_deref() {
                        Some(prev) => is_newer(&clean_tag, prev) || clean_tag == prev,
                        None => true,
                    };
                    if take {
                        latest = Some(clean_tag);
                        source = "github-release";
                        if let Some(u) = v.get("html_url").and_then(Value::as_str) {
                            release_url = u.to_string();
                        }
                        if let Some(notes) = v.get("body").and_then(Value::as_str) {
                            release_notes = notes.chars().take(240).collect();
                        }
                    }
                }
            }
        }
    }

    // 3) Fallback to GitHub tags API if still unknown
    if latest.is_none() {
        let tags_api = format!("https://api.github.com/repos/{REPO_SLUG}/tags?per_page=10");
        if let Ok(body) = fetch_url(&tags_api) {
            if let Ok(Value::Array(arr)) = serde_json::from_str::<Value>(&body) {
                let mut best: Option<String> = None;
                for item in arr {
                    if let Some(name) = item.get("name").and_then(Value::as_str) {
                        if parse_semver(name).is_some() {
                            let clean = name.trim_start_matches(['v', 'V']).to_string();
                            let replace = match best.as_deref() {
                                Some(b) => is_newer(&clean, b),
                                None => true,
                            };
                            if replace {
                                best = Some(clean);
                            }
                        }
                    }
                }
                if let Some(b) = best {
                    release_url = format!("https://github.com/{REPO_SLUG}/releases/tag/v{b}");
                    latest = Some(b);
                    source = "github-tags";
                }
            }
        }
    }

    let result = match latest {
        Some(lat) => {
            let avail = is_newer(&lat, &current);
            json!({
                "ok": true,
                "currentVersion": current,
                "latestVersion": lat,
                "updateAvailable": avail,
                "releaseUrl": release_url,
                "releaseNotes": release_notes,
                "source": source,
                "checkedAt": utc_timestamp(),
            })
        }
        None => json!({
            "ok": false,
            "currentVersion": current,
            "latestVersion": current,
            "updateAvailable": false,
            "releaseUrl": release_url,
            "error": "Could not reach GitHub to check for updates.",
            "checkedAt": utc_timestamp(),
        }),
    };

    if result.get("ok").and_then(Value::as_bool) == Some(true) {
        if let Ok(mut guard) = cache.lock() {
            *guard = Some((Instant::now(), result.clone()));
        }
    }
    result
}

/// Safely pulls latest `main` via `git pull --ff-only` and rebuilds `dist/theme_payload.js`.
/// Never modifies untracked user data (`theme_config.json`, `themes/user_media/`).
pub fn apply_update(paths: &AppPaths) -> Value {
    if !paths.root.join(".git").exists() {
        return json!({
            "ok": false,
            "updated": false,
            "error": "This installation is not a git clone. Please download the latest release from GitHub.",
            "releaseUrl": format!("https://github.com/{REPO_SLUG}/releases"),
        });
    }

    let prev_head = run_hidden("git", &["rev-parse", "--short", "HEAD"], Some(&paths.root))
        .ok()
        .filter(|o| o.status.success())
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string())
        .unwrap_or_default();

    // Fetch latest main + tags
    match run_hidden("git", &["fetch", "origin", "main", "--tags"], Some(&paths.root)) {
        Ok(o) if o.status.success() => {}
        Ok(o) => {
            return json!({
                "ok": false,
                "updated": false,
                "error": format!("git fetch failed: {}", String::from_utf8_lossy(&o.stderr).trim()),
            });
        }
        Err(e) => {
            return json!({ "ok": false, "updated": false, "error": e });
        }
    }

    // Pull fast-forward only so local uncommitted edits are never clobbered
    match run_hidden("git", &["pull", "--ff-only", "origin", "main"], Some(&paths.root)) {
        Ok(o) if o.status.success() => {}
        Ok(o) => {
            return json!({
                "ok": false,
                "updated": false,
                "error": format!(
                    "git pull --ff-only failed (you may have local changes): {}",
                    String::from_utf8_lossy(&o.stderr).trim()
                ),
            });
        }
        Err(e) => {
            return json!({ "ok": false, "updated": false, "error": e });
        }
    }

    let new_head = run_hidden("git", &["rev-parse", "--short", "HEAD"], Some(&paths.root))
        .ok()
        .filter(|o| o.status.success())
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string())
        .unwrap_or_default();

    let changed_rust = if !prev_head.is_empty() && prev_head != new_head {
        run_hidden(
            "git",
            &["diff", "--name-only", &prev_head, &new_head],
            Some(&paths.root),
        )
        .ok()
        .filter(|o| o.status.success())
        .map(|o| {
            String::from_utf8_lossy(&o.stdout)
                .lines()
                .any(|l| l.starts_with("src/") || l == "Cargo.toml")
        })
        .unwrap_or(false)
    } else {
        false
    };

    // Always rebuild dist/theme_payload.js so running daemon hot-reloads immediately
    if let Err(e) = build_payload(&BuildOptions {
        themes_path: paths.themes_json.clone(),
        engine_path: paths.engine_js.clone(),
        out_path: paths.payload_js.clone(),
    }) {
        return json!({
            "ok": false,
            "updated": prev_head != new_head,
            "error": format!("Pulled update, but payload build failed: {e}"),
        });
    }

    clear_cache();
    let new_ver = local_version(paths);
    let updated = prev_head != new_head;
    let msg = if !updated {
        format!("Already up to date (v{new_ver}).")
    } else if changed_rust {
        format!("Updated to v{new_ver} ({new_head}) & hot-reloaded! Rust source also changed — run `cargo build --release` when convenient.")
    } else {
        format!("Updated to v{new_ver} ({new_head}) & hot-reloaded!")
    };

    json!({
        "ok": true,
        "updated": updated,
        "previousHead": prev_head,
        "currentHead": new_head,
        "currentVersion": new_ver,
        "needsBinaryRebuild": changed_rust,
        "message": msg,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn semver_comparison_works() {
        assert!(is_newer("2.1.0", "2.0.0"));
        assert!(is_newer("v2.2.0", "2.1.9"));
        assert!(!is_newer("2.1.0", "2.1.0"));
        assert!(!is_newer("1.9.9", "2.0.0"));
    }
}
