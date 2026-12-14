use crate::paths::read_all_port_infos;
use crate::ws::{WsClient, WsEvent};
use crate::Result;
use serde::Deserialize;
use serde_json::{json, Value};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::time::{Duration, Instant};

#[derive(Debug, Clone, Deserialize)]
pub struct CdpTarget {
    pub id: String,
    #[serde(rename = "type", default)]
    pub target_type: String,
    #[serde(default)]
    pub title: String,
    #[serde(default)]
    pub url: String,
    #[serde(rename = "webSocketDebuggerUrl", default)]
    pub web_socket_debugger_url: String,
}

#[derive(Debug, Clone)]
pub struct VerifyOutcome {
    pub port: u16,
    pub ports: Vec<u16>,
    pub results: Vec<Value>,
    pub themed_count: usize,
    pub total_count: usize,
    pub has_live_blur: bool,
    pub has_has_selector: bool,
}

pub const INSPECT_EXPR: &str = r#"(() => {
    const styleEl = document.getElementById('antigravity-custom-theme-active');
    const isIde = Boolean(document.querySelector('.monaco-workbench'));
    const shellEl = document.querySelector('.agy-shell') || document.querySelector('.monaco-workbench');
    const mainGrid = document.querySelector('div.flex.h-full.flex-col.overflow-hidden.relative > div.flex.flex-1.flex-row.overflow-hidden.relative');
    const projPill = document.querySelector('[data-testid="project-selector-trigger"]');
    const envPill = document.querySelector('[aria-label="Select Environment"]');
    const scrollers = Array.from(document.querySelectorAll('.overflow-y-auto, [data-main-content-body], [data-side-panel-body], .monaco-scrollable-element'));
    const liveBlurScrollers = scrollers.filter((el) => /blur\(/i.test(getComputedStyle(el).backdropFilter || ''));
    const shellBackdrop = shellEl ? (getComputedStyle(shellEl).backdropFilter || 'none') : 'none';
    const hasLiveBlurRule = /blur\(/i.test(shellBackdrop) || liveBlurScrollers.length > 0;
    const styleBytes = styleEl ? styleEl.textContent.length : 0;
    const hasSelectorCount = styleEl ? (styleEl.textContent.match(/:has\(/g) || []).length : 0;
    const styleHasLiveBlur = styleEl ? /backdrop-filter\s*:\s*(?!none\b)[^;]*blur\(/i.test(styleEl.textContent) : false;
    const modalEl = document.getElementById('agy-custom-theme-modal-backdrop');
    const modalHasLiveBlur = modalEl ? /blur\(/i.test(getComputedStyle(modalEl).backdropFilter || '') : false;
    const liveBgEl = document.getElementById('agy-live-bg-layer');
    return {
        mode: isIde ? 'ide' : 'app',
        url: location.href,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        themeActive: Boolean(styleEl),
        activeTheme: localStorage.getItem('agy_theme_v3') || null,
        shellFound: Boolean(shellEl),
        liveBgPresent: Boolean(liveBgEl),
        shellBgImagePresent: shellEl ? (getComputedStyle(shellEl).backgroundImage !== 'none' || Boolean(liveBgEl)) : false,
        hasBrowserHole: document.body.dataset.hasBrowserHole || null,
        shellHoleActive: shellEl ? shellEl.getAttribute('data-agy-hole-active') : null,
        mainGridFound: Boolean(mainGrid),
        projectPillBg: projPill ? getComputedStyle(projPill).backgroundColor : null,
        envPillBg: envPill ? getComputedStyle(envPill).backgroundColor : null,
        scrollerCount: scrollers.length,
        liveBlurScrollerCount: liveBlurScrollers.length,
        hasLiveBlurRule,
        styleBytes,
        hasSelectorCount,
        styleHasLiveBlur,
        modalHasLiveBlur,
        settingsTriggerPresent: Boolean(
            document.getElementById('agy-custom-theme-sidebar-btn')
            || document.getElementById('agy-custom-theme-statusbar-btn')
        ),
        composerPresent: Boolean(document.querySelector('.surface-composer, div.relative.flex.flex-col.rounded-lg.border, .monaco-workbench .part.editor')),
    };
})()"#;

pub const REMOVE_THEME_EXPR: &str =
    "window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__ && window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__();";

/// Zero-dependency HTTP/1.1 GET for local CDP endpoints (`http://127.0.0.1:<port>/json`).
pub fn fetch_targets(port: u16, timeout: Duration) -> Result<Vec<CdpTarget>> {
    let addr: SocketAddr = ([127, 0, 0, 1], port).into();
    let mut stream = TcpStream::connect_timeout(&addr, timeout)?;
    stream.set_read_timeout(Some(timeout))?;
    stream.set_write_timeout(Some(timeout))?;
    let _ = stream.set_nodelay(true);

    let req = format!(
        "GET /json HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nAccept: application/json\r\nConnection: close\r\n\r\n"
    );
    stream.write_all(req.as_bytes())?;

    let mut raw = Vec::with_capacity(4096);
    let mut tmp = [0u8; 4096];
    let header_end = loop {
        let n = stream.read(&mut tmp)?;
        if n == 0 {
            return Err("CDP /json closed before HTTP headers completed".into());
        }
        raw.extend_from_slice(&tmp[..n]);
        if let Some(pos) = raw.windows(4).position(|w| w == b"\r\n\r\n") {
            break pos;
        }
        if raw.len() > 64 * 1024 {
            return Err("CDP /json HTTP response headers too large".into());
        }
    };

    let headers = String::from_utf8_lossy(&raw[..header_end]).into_owned();
    let status_line = headers.lines().next().unwrap_or("");
    if !status_line.contains(" 200") {
        return Err(format!("CDP /json returned non-200 status: {status_line}").into());
    }

    let content_length: Option<usize> = headers.lines().find_map(|line| {
        let (k, v) = line.split_once(':')?;
        if k.trim().eq_ignore_ascii_case("content-length") {
            v.trim().parse::<usize>().ok()
        } else {
            None
        }
    });

    let is_chunked = headers.lines().any(|line| {
        let lower = line.to_ascii_lowercase();
        lower.starts_with("transfer-encoding:") && lower.contains("chunked")
    });

    let body_start = header_end + 4;
    let body_bytes = if let Some(expected_len) = content_length {
        let mut body = Vec::with_capacity(expected_len);
        let already = &raw[body_start..];
        let take = already.len().min(expected_len);
        body.extend_from_slice(&already[..take]);
        if body.len() < expected_len {
            let cur = body.len();
            body.resize(expected_len, 0);
            stream.read_exact(&mut body[cur..])?;
        }
        body
    } else if is_chunked {
        let mut chunk_buf = raw[body_start..].to_vec();
        while !chunk_buf.windows(5).any(|w| w == b"0\r\n\r\n") {
            let n = stream.read(&mut tmp)?;
            if n == 0 {
                break;
            }
            chunk_buf.extend_from_slice(&tmp[..n]);
        }
        decode_chunked(&chunk_buf)?
    } else {
        let mut body = raw[body_start..].to_vec();
        let _ = stream.read_to_end(&mut body);
        body
    };

    let targets: Vec<CdpTarget> = serde_json::from_slice(&body_bytes)?;
    Ok(targets)
}

pub fn decode_chunked(mut data: &[u8]) -> Result<Vec<u8>> {
    let mut out = Vec::with_capacity(data.len());
    loop {
        let crlf = data
            .windows(2)
            .position(|w| w == b"\r\n")
            .ok_or("Invalid chunked encoding: missing chunk size CRLF")?;
        let size_str = std::str::from_utf8(&data[..crlf])?
            .split(';')
            .next()
            .unwrap_or("")
            .trim();
        let chunk_len = usize::from_str_radix(size_str, 16)?;
        data = &data[crlf + 2..];
        if chunk_len == 0 {
            break;
        }
        if data.len() < chunk_len + 2 {
            return Err("Invalid chunked encoding: truncated chunk".into());
        }
        out.extend_from_slice(&data[..chunk_len]);
        data = &data[chunk_len + 2..];
    }
    Ok(out)
}

pub fn filter_antigravity_pages(targets: Vec<CdpTarget>) -> Vec<CdpTarget> {
    targets
        .into_iter()
        .filter(|t| {
            if t.target_type != "page" || t.web_socket_debugger_url.is_empty() {
                return false;
            }
            if t.url.starts_with("devtools://")
                || t.url.starts_with("chrome-extension://")
                || t.url.starts_with("data:")
            {
                return false;
            }
            // Attach to Antigravity UI (`https://127.0.0.1:`, or `http://127.0.0.1:` on newer
            // Antigravity builds whose title/path identifies the Antigravity app) and Antigravity IDE
            // (`vscode-file://`, `workbench`, `jetski`, `launchpad`), never to unrelated user
            // localhost dev servers (`http://127.0.0.1:3000/`, `http://127.0.0.1:8787/`, etc.).
            let is_local_https = t.url.starts_with("https://127.0.0.1:");
            let is_local_http_agy = t.url.starts_with("http://127.0.0.1:")
                && (t.title.contains("Antigravity")
                    || t.url.contains("/c/")
                    || t.url.contains("project=")
                    || t.url.contains("workbench")
                    || t.url.contains("jetski"));
            let is_vscode_ide = t.url.starts_with("vscode-file://");
            is_local_https
                || is_local_http_agy
                || is_vscode_ide
                || t.url.contains("workbench")
                || t.url.contains("jetski")
                || t.url.contains("launchpad")
        })
        .collect()
}

pub fn connect_ws(ws_url: &str, read_timeout: Duration) -> Result<WsClient> {
    WsClient::connect(ws_url, read_timeout)
}

pub fn evaluate_once(
    ws_url: &str,
    expression: &str,
    return_by_value: bool,
    await_promise: bool,
    timeout: Duration,
) -> Result<Value> {
    let mut ws = connect_ws(ws_url, Duration::from_millis(250))?;
    let payload = json!({
        "id": 1,
        "method": "Runtime.evaluate",
        "params": {
            "expression": expression,
            "returnByValue": return_by_value,
            "awaitPromise": await_promise,
        }
    });
    ws.send_text(&payload.to_string())?;

    let deadline = Instant::now() + timeout;
    while Instant::now() < deadline {
        match ws.read_event()? {
            WsEvent::Text(txt) => {
                if let Ok(msg) = serde_json::from_str::<Value>(&txt) {
                    if msg.get("id").and_then(Value::as_u64) == Some(1) {
                        ws.close();
                        if let Some(err) = msg.get("error") {
                            let err_msg = err
                                .get("message")
                                .and_then(Value::as_str)
                                .unwrap_or("CDP error");
                            return Err(err_msg.into());
                        }
                        if let Some(ex) = msg.pointer("/result/exceptionDetails") {
                            let text = ex
                                .get("text")
                                .and_then(Value::as_str)
                                .unwrap_or("Runtime exception");
                            return Err(text.into());
                        }
                        return Ok(msg
                            .pointer("/result/result/value")
                            .cloned()
                            .unwrap_or(Value::Null));
                    }
                }
            }
            WsEvent::Ping(data) => {
                let _ = ws.send_pong(&data);
            }
            WsEvent::Close => break,
            WsEvent::Timeout | WsEvent::Binary(_) | WsEvent::Pong(_) => continue,
        }
    }

    ws.close();
    Err("CDP evaluation timeout".into())
}

pub fn verify_live() -> Result<VerifyOutcome> {
    let port_infos = read_all_port_infos();
    if port_infos.is_empty() {
        return Err(format!(
            "DevToolsActivePort not found at: {}",
            crate::paths::resolve_port_file().display()
        )
        .into());
    }

    let mut pages_with_port: Vec<(u16, CdpTarget)> = Vec::new();
    let mut active_ports: Vec<u16> = Vec::new();
    let mut last_err: Option<String> = None;

    for info in &port_infos {
        match fetch_targets(info.port, Duration::from_millis(2500)) {
            Ok(targets) => {
                let pages = filter_antigravity_pages(targets);
                if !pages.is_empty() {
                    active_ports.push(info.port);
                    for p in pages {
                        pages_with_port.push((info.port, p));
                    }
                }
            }
            Err(e) => {
                last_err = Some(format!("port {}: {e}", info.port));
            }
        }
    }

    if pages_with_port.is_empty() {
        let ports_list: Vec<String> = port_infos.iter().map(|i| i.port.to_string()).collect();
        let detail = last_err.map(|e| format!(" ({e})")).unwrap_or_default();
        return Err(format!(
            "No Antigravity CDP page targets found on port(s) [{}]{detail}.",
            ports_list.join(", ")
        )
        .into());
    }

    let mut results = Vec::with_capacity(pages_with_port.len());
    let mut themed_count = 0usize;
    let mut has_live_blur = false;
    let mut has_has_selector = false;

    for (port, page) in &pages_with_port {
        let mut report = evaluate_once(
            &page.web_socket_debugger_url,
            INSPECT_EXPR,
            true,
            true,
            Duration::from_secs(4),
        )?;
        let active = report
            .get("themeActive")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        let live_blur = report
            .get("hasLiveBlurRule")
            .and_then(Value::as_bool)
            .unwrap_or(false)
            || report
                .get("styleHasLiveBlur")
                .and_then(Value::as_bool)
                .unwrap_or(false)
            || report
                .get("modalHasLiveBlur")
                .and_then(Value::as_bool)
                .unwrap_or(false);
        let has_count = report
            .get("hasSelectorCount")
            .and_then(Value::as_u64)
            .unwrap_or(0);
        if active {
            themed_count += 1;
            if live_blur {
                has_live_blur = true;
            }
            if has_count > 0 {
                has_has_selector = true;
            }
        }
        if let Some(obj) = report.as_object_mut() {
            obj.insert("id".into(), Value::String(page.id.clone()));
            obj.insert("title".into(), Value::String(page.title.clone()));
            obj.insert("cdpPort".into(), Value::Number((*port).into()));
        }
        results.push(report);
    }

    let primary_port = active_ports.first().copied().unwrap_or(0);
    Ok(VerifyOutcome {
        port: primary_port,
        ports: active_ports,
        results,
        themed_count,
        total_count: pages_with_port.len(),
        has_live_blur,
        has_has_selector,
    })
}

pub fn cleanup_open_pages() -> Result<usize> {
    let port_infos = read_all_port_infos();
    if port_infos.is_empty() {
        return Ok(0);
    }
    let mut cleared = 0usize;
    for info in port_infos {
        let Ok(targets) = fetch_targets(info.port, Duration::from_millis(2000)) else {
            continue;
        };
        let pages = filter_antigravity_pages(targets);
        for page in pages {
            if evaluate_once(
                &page.web_socket_debugger_url,
                REMOVE_THEME_EXPR,
                false,
                false,
                Duration::from_millis(2500),
            )
            .is_ok()
            {
                cleared += 1;
            }
        }
    }
    Ok(cleared)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::ws::compute_accept_key;
    use std::net::TcpListener;
    use std::thread;

    #[test]
    fn filters_only_antigravity_ui_pages() {
        let targets = vec![
            CdpTarget {
                id: "1".into(),
                target_type: "page".into(),
                title: "UI".into(),
                url: "https://127.0.0.1:53265/".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/1".into(),
            },
            CdpTarget {
                id: "2".into(),
                target_type: "page".into(),
                title: "DevServer8787".into(),
                url: "http://127.0.0.1:8787/projection".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/2".into(),
            },
            CdpTarget {
                id: "3".into(),
                target_type: "page".into(),
                title: "DevServer8789".into(),
                url: "http://127.0.0.1:8789/".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/3".into(),
            },
            CdpTarget {
                id: "4".into(),
                target_type: "page".into(),
                title: "DevTools".into(),
                url: "devtools://devtools/bundled/inspector.html".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/4".into(),
            },
            CdpTarget {
                id: "5".into(),
                target_type: "page".into(),
                title: "Workbench".into(),
                url: "vscode-file://vscode-app/workbench.html".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/5".into(),
            },
        ];

        let filtered = filter_antigravity_pages(targets);
        let ids: Vec<&str> = filtered.iter().map(|t| t.id.as_str()).collect();
        assert_eq!(ids, vec!["1", "5"]);
    }

    #[test]
    fn decodes_chunked_body() {
        let raw = b"4\r\nWiki\r\n5\r\npedia\r\n0\r\n\r\n";
        assert_eq!(decode_chunked(raw).unwrap(), b"Wikipedia");
    }

    #[test]
    fn loopback_fetch_targets_and_evaluate_once() {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let port = listener.local_addr().unwrap().port();

        let srv = thread::spawn(move || {
            // 1. Handle GET /json
            {
                let (mut s, _) = listener.accept().unwrap();
                let mut buf = [0u8; 512];
                let _ = s.read(&mut buf);
                let body = format!(
                    r#"[{{"id":"p1","type":"page","title":"AGY","url":"https://127.0.0.1:53265/","webSocketDebuggerUrl":"ws://127.0.0.1:{port}/devtools/page/p1"}}]"#
                );
                let resp = format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{}",
                    body.len(),
                    body
                );
                s.write_all(resp.as_bytes()).unwrap();
            }
            // 2. Handle WS Runtime.evaluate
            {
                let (mut s, _) = listener.accept().unwrap();
                let mut buf = [0u8; 1024];
                let n = s.read(&mut buf).unwrap();
                let req = String::from_utf8_lossy(&buf[..n]);
                let key = req
                    .lines()
                    .find_map(|l| {
                        let (k, v) = l.split_once(':')?;
                        k.trim().eq_ignore_ascii_case("sec-websocket-key").then(|| v.trim().to_string())
                    })
                    .unwrap();
                let accept = compute_accept_key(&key);
                s.write_all(
                    format!("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: {accept}\r\n\r\n").as_bytes(),
                ).unwrap();

                let mut h = [0u8; 2];
                s.read_exact(&mut h).unwrap();
                let len7 = (h[1] & 0x7F) as usize;
                let len = if len7 == 126 {
                    let mut ext = [0u8; 2];
                    s.read_exact(&mut ext).unwrap();
                    u16::from_be_bytes(ext) as usize
                } else {
                    len7
                };
                let mut mask = [0u8; 4];
                s.read_exact(&mut mask).unwrap();
                let mut data = vec![0u8; len];
                s.read_exact(&mut data).unwrap();

                let reply = br#"{"id":1,"result":{"result":{"value":{"ok":true}}}}"#;
                let mut frame = vec![0x81, reply.len() as u8];
                frame.extend_from_slice(reply);
                s.write_all(&frame).unwrap();
            }
        });

        let targets = fetch_targets(port, Duration::from_secs(2)).unwrap();
        assert_eq!(targets.len(), 1);
        let val = evaluate_once(
            &targets[0].web_socket_debugger_url,
            "({ok:true})",
            true,
            false,
            Duration::from_secs(2),
        )
        .unwrap();
        assert_eq!(val.get("ok"), Some(&Value::Bool(true)));
        srv.join().unwrap();
    }
}
