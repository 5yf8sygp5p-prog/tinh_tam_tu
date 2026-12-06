// src/services/cloudSync.js
// Cloudflare Workers + KV online leaderboard & cloud save client.
// Gracefully handles offline/local dev/404 responses so local play never breaks.

const DEFAULT_TIMEOUT_MS = 6000;

export class CloudSyncService {
  constructor({ gameState, apiBase = '' } = {}) {
    this.gameState = gameState || null;
    this.apiBase = typeof apiBase === 'string' ? apiBase.replace(/\/$/, '') : '';
  }

  async _requestJson(path, options = {}) {
    const url = `${this.apiBase}${path}`;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS) : null;

    try {
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        },
        signal: controller ? controller.signal : undefined
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        return {
          ok: false,
          status: res.status,
          reason: res.status === 404 ? 'api_unavailable' : `invalid_content_type_${res.status}`
        };
      }

      const data = await res.json();
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          reason: (data && data.reason) || `http_${res.status}`,
          data
        };
      }
      return { ok: true, status: res.status, data };
    } catch (err) {
      const reason =
        err && err.name === 'AbortError'
          ? 'timeout'
          : typeof navigator !== 'undefined' && navigator.onLine === false
            ? 'offline'
            : 'network_error';
      return { ok: false, reason };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async fetchOnlineLeaderboard() {
    const res = await this._requestJson('/api/leaderboard', { method: 'GET' });
    if (!res.ok) {
      return { ok: false, reason: res.reason };
    }
    const entries = Array.isArray(res.data?.entries)
      ? res.data.entries
      : Array.isArray(res.data)
        ? res.data
        : [];
    if (this.gameState && typeof this.gameState.setOnlineLeaderboard === 'function') {
      this.gameState.setOnlineLeaderboard(entries);
    }
    return { ok: true, entries, storage: res.data?.storage || 'remote' };
  }

  async submitScore() {
    if (!this.gameState) {
      return { ok: false, reason: 'missing_game_state' };
    }
    const rankInfo = this.gameState.getCurrentRankInfo();
    const payload = {
      code: this.gameState.cloudSyncCode,
      name: this.gameState.playerName,
      score: Math.floor(this.gameState.totalMerit),
      rankTitle: rankInfo ? rankInfo.title : 'Tiểu Sa Di',
      xaLoiCount: this.gameState.xaLoiCount || 0
    };

    const res = await this._requestJson('/api/leaderboard', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      return { ok: false, reason: res.reason };
    }
    if (
      Array.isArray(res.data?.entries) &&
      typeof this.gameState.setOnlineLeaderboard === 'function'
    ) {
      this.gameState.setOnlineLeaderboard(res.data.entries);
    }
    return { ok: true, entry: res.data?.entry || payload, entries: res.data?.entries || [] };
  }

  async saveToCloud() {
    if (!this.gameState) {
      return { ok: false, reason: 'missing_game_state' };
    }
    const code = String(this.gameState.cloudSyncCode || '').trim().toUpperCase();
    if (!code) {
      return { ok: false, reason: 'invalid_code' };
    }

    const payload = {
      code,
      snapshot: this.gameState.exportCloudSnapshot()
    };
    const res = await this._requestJson('/api/save', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      return { ok: false, reason: res.reason };
    }
    return {
      ok: true,
      code: res.data?.code || code,
      savedAt: res.data?.savedAt || new Date().toISOString()
    };
  }

  async loadFromCloud(code) {
    if (!this.gameState) {
      return { ok: false, reason: 'missing_game_state' };
    }
    const cleanCode = String(code || '').trim().toUpperCase();
    if (cleanCode.length < 4) {
      return { ok: false, reason: 'invalid_code' };
    }

    const res = await this._requestJson(
      `/api/save?code=${encodeURIComponent(cleanCode)}`,
      { method: 'GET' }
    );
    if (!res.ok) {
      return { ok: false, reason: res.reason };
    }
    const snapshot = res.data?.snapshot;
    if (!snapshot || typeof snapshot !== 'object') {
      return { ok: false, reason: 'empty_snapshot' };
    }

    if (typeof this.gameState.importCloudSnapshot === 'function') {
      this.gameState.importCloudSnapshot({ ...snapshot, cloudSyncCode: cleanCode });
    }
    return {
      ok: true,
      code: cleanCode,
      snapshot,
      savedAt: res.data?.savedAt || snapshot.updatedAt || null
    };
  }
}
