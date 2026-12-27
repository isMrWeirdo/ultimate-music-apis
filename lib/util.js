/**
 * Small HTTP + response helpers (zero dependencies, Node >= 18 global fetch).
 */

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

/** GET a URL and parse JSON, with browser-like headers and a timeout. */
async function getJSON(url, timeoutMs = 15000) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json, text/plain, */*' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
  return res.json();
}

/** POST JSON (used for InnerTube calls). */
async function postJSON(url, body, headers = {}, timeoutMs = 15000) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'User-Agent': UA, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
  return res.json();
}

/** JioSaavn embeds HTML entities in titles - decode the common ones. */
function decodeEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

/** Upgrade cover art to the best available size. */
function upgradeImage(url) {
  if (!url) return null;
  return String(url).replace('50x50', '500x500').replace('150x150', '500x500');
}

/** Attach CORS + JSON headers and send. */
function sendJSON(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=120');
  res.end(JSON.stringify(payload));
}

function ok(res, data, meta = {}) {
  sendJSON(res, 200, { status: 'SUCCESS', timestamp: new Date().toISOString(), ...meta, data });
}

function fail(res, status, message, extra = {}) {
  sendJSON(res, status, { status: 'FAILED', timestamp: new Date().toISOString(), message, ...extra });
}

/** Handle CORS preflight; returns true when the request is OPTIONS. */
function preflight(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

module.exports = { UA, getJSON, postJSON, decodeEntities, upgradeImage, sendJSON, ok, fail, preflight };
