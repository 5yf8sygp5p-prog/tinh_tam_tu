// worker/index.js
// Cloudflare Worker backend for Tịnh Tâm Tự:
// - GET/POST /api/leaderboard
// - GET/POST /api/save
// Uses env.TEMPLE_KV with a safe in-memory Map fallback when KV is not bound yet,
// and falls through to env.ASSETS.fetch(request) for all static frontend routes.

const LEADERBOARD_KEY = 'leaderboard:v1';
const SAVE_KEY_PREFIX = 'save:v1:';
const MAX_LEADERBOARD_STORED = 100;
const MAX_LEADERBOARD_RETURNED = 50;
const MAX_SAVE_BYTES = 200 * 1024;

const memoryKV = new Map();

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS
    }
  });
}

function sanitizeCode(raw) {
  const clean = String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
  if (clean.length < 4 || clean.length > 12) return '';
  return clean;
}

async function kvGetJson(env, key, fallback = null) {
  try {
    if (env && env.TEMPLE_KV && typeof env.TEMPLE_KV.get === 'function') {
      const raw = await env.TEMPLE_KV.get(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    }
    const raw = memoryKV.get(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

async function kvPutJson(env, key, value) {
  const serialized = JSON.stringify(value);
  if (env && env.TEMPLE_KV && typeof env.TEMPLE_KV.put === 'function') {
    await env.TEMPLE_KV.put(key, serialized);
  } else {
    memoryKV.set(key, serialized);
  }
}

async function handleGetLeaderboard(env) {
  const list = await kvGetJson(env, LEADERBOARD_KEY, []);
  const entries = Array.isArray(list)
    ? list
        .slice()
        .sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0))
        .slice(0, MAX_LEADERBOARD_RETURNED)
    : [];

  return jsonResponse({
    ok: true,
    entries,
    storage: env && env.TEMPLE_KV ? 'kv' : 'memory'
  });
}

async function handlePostLeaderboard(request, env) {
  let body;
  try {
    body = await request.json();
  } catch (_) {
    return jsonResponse({ ok: false, reason: 'invalid_json' }, 400);
  }

  const code = sanitizeCode(body?.code);
  if (!code) {
    return jsonResponse({ ok: false, reason: 'invalid_code' }, 400);
  }

  const name = String(body?.name || 'Tiểu Sa Di').trim().slice(0, 22) || 'Tiểu Sa Di';
  const score = Math.max(0, Math.floor(Number(body?.score) || 0));
  const rankTitle = String(body?.rankTitle || 'Tiểu Sa Di').trim().slice(0, 36) || 'Tiểu Sa Di';
  const xaLoiCount = Math.max(0, Math.floor(Number(body?.xaLoiCount) || 0));

  const entry = {
    code,
    name,
    score,
    rankTitle,
    xaLoiCount,
    updatedAt: new Date().toISOString()
  };

  const existing = await kvGetJson(env, LEADERBOARD_KEY, []);
  const map = new Map();
  if (Array.isArray(existing)) {
    existing.forEach((item) => {
      const c = sanitizeCode(item?.code);
      if (c) map.set(c, item);
    });
  }
  map.set(code, entry);

  const sorted = Array.from(map.values())
    .sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0))
    .slice(0, MAX_LEADERBOARD_STORED);

  await kvPutJson(env, LEADERBOARD_KEY, sorted);

  return jsonResponse({
    ok: true,
    entry,
    entries: sorted.slice(0, MAX_LEADERBOARD_RETURNED),
    storage: env && env.TEMPLE_KV ? 'kv' : 'memory'
  });
}

async function handleGetSave(url, env) {
  const code = sanitizeCode(url.searchParams.get('code'));
  if (!code) {
    return jsonResponse({ ok: false, reason: 'invalid_code' }, 400);
  }

  const record = await kvGetJson(env, `${SAVE_KEY_PREFIX}${code}`, null);
  if (!record || !record.snapshot) {
    return jsonResponse({ ok: false, reason: 'not_found' }, 404);
  }

  return jsonResponse({
    ok: true,
    code,
    snapshot: record.snapshot,
    savedAt: record.savedAt || null,
    storage: env && env.TEMPLE_KV ? 'kv' : 'memory'
  });
}

async function handlePostSave(request, env) {
  let rawText;
  try {
    rawText = await request.text();
  } catch (_) {
    return jsonResponse({ ok: false, reason: 'read_error' }, 400);
  }

  if (rawText.length > MAX_SAVE_BYTES) {
    return jsonResponse({ ok: false, reason: 'payload_too_large' }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawText);
  } catch (_) {
    return jsonResponse({ ok: false, reason: 'invalid_json' }, 400);
  }

  const code = sanitizeCode(body?.code);
  const snapshot = body?.snapshot;
  if (!code) {
    return jsonResponse({ ok: false, reason: 'invalid_code' }, 400);
  }
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
    return jsonResponse({ ok: false, reason: 'invalid_snapshot' }, 400);
  }

  const savedAt = new Date().toISOString();
  await kvPutJson(env, `${SAVE_KEY_PREFIX}${code}`, {
    code,
    snapshot,
    savedAt
  });

  return jsonResponse({
    ok: true,
    code,
    savedAt,
    storage: env && env.TEMPLE_KV ? 'kv' : 'memory'
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }
      if (url.pathname === '/api/leaderboard') {
        if (request.method === 'GET') return handleGetLeaderboard(env);
        if (request.method === 'POST') return handlePostLeaderboard(request, env);
        return jsonResponse({ ok: false, reason: 'method_not_allowed' }, 405);
      }
      if (url.pathname === '/api/save') {
        if (request.method === 'GET') return handleGetSave(url, env);
        if (request.method === 'POST') return handlePostSave(request, env);
        return jsonResponse({ ok: false, reason: 'method_not_allowed' }, 405);
      }
      return jsonResponse({ ok: false, reason: 'not_found' }, 404);
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  }
};
