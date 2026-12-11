//! Pure-Rust Prism Backend Modules:
//! - Phase 1: 512K Context Vial Telemetry (`GET /prism/telemetry`)
//! - Phase 3: Thought Translator with LRU cache (`POST /prism/translate`)
//! - Phase 4: Omni File Viewer safe local path resolver (`GET /prism/file`)
//! Zero external crates beyond `std` and `serde_json`.

use serde_json::{json, Value};
use std::collections::HashMap;
use std::env;
use std::fs::{self, File};
use std::io::{BufRead, BufReader};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::{Mutex, OnceLock};

const MAX_CONTEXT_TOKENS: u64 = 512_000;
const MAX_TRANSLATE_CHARS: usize = 4000;
const MAX_CACHE_ENTRIES: usize = 256;

static TRANSLATE_CACHE: OnceLock<Mutex<HashMap<String, String>>> = OnceLock::new();

fn translate_cache() -> &'static Mutex<HashMap<String, String>> {
    TRANSLATE_CACHE.get_or_init(|| Mutex::new(HashMap::new()))
}

fn user_home_dir() -> Option<PathBuf> {
    env::var_os("USERPROFILE")
        .or_else(|| env::var_os("HOME"))
        .map(PathBuf::from)
}

fn is_safe_conv_id(id: &str) -> bool {
    !id.is_empty()
        && id.len() <= 64
        && id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
}

/// Phase 1: Collects lightweight local conversation telemetry directly from Antigravity's
/// transcript log for the 512K Context Vial UI.
pub fn collect_telemetry(conv_id: Option<&str>) -> Value {
    let mut transcript_bytes: u64 = 0;
    let mut line_count: u64 = 0;
    let mut user_turns: u64 = 0;
    let mut found_transcript = false;
    let mut resolved_id = String::new();

    if let (Some(home), Some(cid)) = (user_home_dir(), conv_id) {
        let trimmed = cid.trim();
        if is_safe_conv_id(trimmed) {
            resolved_id = trimmed.to_string();
            let log_path = home
                .join(".gemini")
                .join("antigravity")
                .join("brain")
                .join(trimmed)
                .join(".system_generated")
                .join("logs")
                .join("transcript.jsonl");

            if let Ok(meta) = fs::metadata(&log_path) {
                transcript_bytes = meta.len();
                found_transcript = true;
                if let Ok(file) = File::open(&log_path) {
                    let reader = BufReader::with_capacity(64 * 1024, file);
                    for line in reader.lines().map_while(|l| l.ok()) {
                        line_count += 1;
                        if line.contains("\"role\":\"user\"") || line.contains("\"type\":\"user\"") {
                            user_turns += 1;
                        }
                    }
                }
            }
        }
    }

    let estimated_tokens = if transcript_bytes > 0 {
        (transcript_bytes / 5).min(MAX_CONTEXT_TOKENS)
    } else {
        0
    };
    let percent = ((estimated_tokens as f64 / MAX_CONTEXT_TOKENS as f64) * 100.0).min(100.0);

    let pid = std::process::id();
    let mem = crate::sys::process_memory_stats(pid);
    let daemon_ram_mb = mem
        .map(|m| (m.working_set_kb as f64) / 1024.0)
        .unwrap_or(0.0);

    json!({
        "ok": true,
        "engine": "rust",
        "conversationId": resolved_id,
        "foundTranscript": found_transcript,
        "estimatedTokens": estimated_tokens,
        "maxTokens": MAX_CONTEXT_TOKENS,
        "percent": (percent * 10.0).round() / 10.0,
        "turnCount": user_turns,
        "eventCount": line_count,
        "transcriptBytes": transcript_bytes,
        "daemonPid": pid,
        "daemonRamMb": (daemon_ram_mb * 100.0).round() / 100.0,
    })
}

fn percent_encode_utf8(s: &str) -> String {
    const HEX: &[u8; 16] = b"0123456789ABCDEF";
    let mut out = String::with_capacity(s.len() * 2);
    for &b in s.as_bytes() {
        let safe = b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'~');
        if safe {
            out.push(b as char);
        } else {
            out.push('%');
            out.push(HEX[(b >> 4) as usize] as char);
            out.push(HEX[(b & 0x0f) as usize] as char);
        }
    }
    out
}

fn translate_chunk_mymemory(chunk: &str, lang: &str) -> std::result::Result<String, String> {
    let url = format!(
        "https://api.mymemory.translated.net/get?q={}&langpair=en|{}",
        percent_encode_utf8(chunk),
        lang
    );

    let mut cmd = Command::new("curl");
    cmd.args(["-sSL", "--max-time", "10", &url]);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }

    let output = match cmd.output() {
        Ok(o) if o.status.success() => o.stdout,
        Ok(o) => return Err(format!("curl failed: {}", String::from_utf8_lossy(&o.stderr).trim())),
        Err(e) => return Err(format!("curl error: {}", e)),
    };

    let parsed: Value = serde_json::from_slice(&output).map_err(|e| format!("Invalid JSON: {}", e))?;
    parsed
        .get("responseData")
        .and_then(|v| v.get("translatedText"))
        .and_then(|v| v.as_str())
        .map(|s| s.to_string())
        .ok_or_else(|| "Missing translatedText".to_string())
}

/// Phase 3: Zero-config Thought Translator backed by in-memory Rust cache.
pub fn translate_text(text: &str, target_lang: &str) -> Value {
    let clean_text = text.trim();
    if clean_text.is_empty() {
        return json!({ "ok": false, "error": "Empty text" });
    }
    let truncated: String = clean_text.chars().take(MAX_TRANSLATE_CHARS).collect();
    let lang = if target_lang
        .bytes()
        .all(|b| b.is_ascii_alphabetic() || b == b'-')
        && !target_lang.is_empty()
        && target_lang.len() <= 8
    {
        target_lang
    } else {
        "id"
    };

    let cache_key = format!("{}::{}", lang, truncated);
    if let Ok(guard) = translate_cache().lock() {
        if let Some(hit) = guard.get(&cache_key) {
            return json!({ "ok": true, "cached": true, "lang": lang, "translated": hit });
        }
    }

    // Split into <=450 char chunks on whitespace/newline boundaries
    let mut chunks: Vec<String> = Vec::new();
    let mut cur = String::new();
    for word in truncated.split_whitespace() {
        if !cur.is_empty() && cur.len() + word.len() + 1 > 450 {
            chunks.push(cur);
            cur = String::new();
        }
        if !cur.is_empty() {
            cur.push(' ');
        }
        cur.push_str(word);
    }
    if !cur.is_empty() {
        chunks.push(cur);
    }

    let mut parts = Vec::with_capacity(chunks.len());
    for ch in &chunks {
        match translate_chunk_mymemory(ch, lang) {
            Ok(t) => parts.push(t),
            Err(e) => return json!({ "ok": false, "error": e }),
        }
    }
    let translated = parts.join(" ");

    if translated.is_empty() {
        return json!({ "ok": false, "error": "Empty translation result" });
    }

    if let Ok(mut guard) = translate_cache().lock() {
        if guard.len() >= MAX_CACHE_ENTRIES {
            guard.clear();
        }
        guard.insert(cache_key, translated.clone());
    }

    json!({
        "ok": true,
        "cached": false,
        "lang": lang,
        "translated": translated
    })
}

/// Phase 4: Validates and resolves a local file path for Omni File Viewer,
/// blocking sensitive credential directories, UNC paths, and non-files.
pub fn resolve_omni_file(raw_path: &str) -> Option<PathBuf> {
    let mut s = raw_path.trim().to_string();
    if s.is_empty() || s.len() > 512 {
        return None;
    }
    if let Some(rest) = s.strip_prefix("file:///") {
        s = rest.to_string();
    } else if let Some(rest) = s.strip_prefix("file://") {
        s = rest.to_string();
    }
    if let Some((base, _)) = s.split_once('#') {
        s = base.to_string();
    }
    // Block UNC / Windows device paths
    if s.starts_with("\\\\") || s.starts_with("//") || s.contains('\0') {
        return None;
    }

    let p = Path::new(&s);
    if !p.is_absolute() {
        return None;
    }
    let canon = fs::canonicalize(p).ok()?;
    let meta = fs::metadata(&canon).ok()?;
    if !meta.is_file() || meta.len() > 150 * 1024 * 1024 {
        return None;
    }

    let lower = canon.to_string_lossy().to_ascii_lowercase().replace('\\', "/");
    let blocked_segments = [
        "/.ssh/",
        "/.aws/",
        "/.gnupg/",
        "/.kube/",
        "/appdata/local/google/chrome/",
        "/appdata/local/microsoft/edge/",
        "/windows/system32/config/",
    ];
    if blocked_segments.iter().any(|seg| lower.contains(seg)) {
        return None;
    }
    if let Some(fname) = canon.file_name().and_then(|n| n.to_str()) {
        let fl = fname.to_ascii_lowercase();
        if fl == ".env" || fl.ends_with(".pem") || fl.ends_with(".key") || fl == "id_rsa" || fl == "id_ed25519" {
            return None;
        }
    }

    Some(canon)
}
