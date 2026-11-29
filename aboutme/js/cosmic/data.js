/* =========================================================================
   aboutme/js/cosmic/data.js — nguồn nội dung của Cosmic Chain.
   Chỉ đọc bảng about_entries với status = 'published'.
   Chế độ xem trước (?preview=1) đọc sessionStorage do Founder Dashboard đặt,
   không ghi gì lên máy chủ và không làm lộ bản nháp cho người khác.
   ========================================================================= */

export var PREVIEW_KEY = 'bakhiAboutPreview.v1';
var FIELDS = 'id,title,category,subtitle,summary,body,tags,status,sort_order,star_size,glow,accent,media';

export function hasPreview() {
    try { return new URLSearchParams(location.search).get('preview') === '1'; }
    catch (e) { return false; }
}

export function readPreview() {
    try {
        var raw = sessionStorage.getItem(PREVIEW_KEY);
        if (!raw) return [];
        var arr = JSON.parse(raw);
        if (!Array.isArray(arr)) return [];
        return arr.map(normalize).filter(function (e) { return !!e.title; });
    } catch (e) { return []; }
}

export function supabaseConfig() {
    var c = window.BK_SUPABASE || {};
    var url = String(c.url || '').replace(/\/+$/, '');
    var key = String(c.key || '');
    return url && key ? { url: url, key: key } : null;
}

export function normalize(row) {
    var media = Array.isArray(row && row.media) ? row.media : [];
    return {
        id: String((row && row.id) || ''),
        title: String((row && row.title) || 'Không tên'),
        category: String((row && row.category) || ''),
        subtitle: String((row && row.subtitle) || ''),
        summary: String((row && row.summary) || ''),
        body: String((row && row.body) || ''),
        tags: Array.isArray(row && row.tags) ? row.tags.map(String) : [],
        accent: /^#[0-9a-fA-F]{6}$/.test(String((row && row.accent) || '')) ? String(row.accent) : '',
        star_size: Math.min(2, Math.max(.5, Number(row && row.star_size) || 1)),
        glow: Math.min(2, Math.max(0, Number(row && row.glow) || 1)),
        media: media.map(function (m) {
            return {
                kind: m && m.kind === 'video' ? 'video' : 'image',
                path: String((m && m.path) || ''),
                url: String((m && m.url) || ''),
                alt: String((m && m.alt) || ''),
                caption: String((m && m.caption) || ''),
                width: Number(m && m.width) || 0,
                height: Number(m && m.height) || 0
            };
        }).filter(function (m) { return /^https:\/\//.test(m.url); })
    };
}

export function loadEntries() {
    if (hasPreview()) {
        var preview = readPreview();
        if (preview.length) return Promise.resolve({ entries: preview, preview: true });
    }
    var cfg = supabaseConfig();
    if (!cfg) return Promise.reject(new Error('Thiếu cấu hình Supabase.'));
    var url = cfg.url + '/rest/v1/about_entries?select=' + encodeURIComponent(FIELDS) +
        '&status=eq.published&order=sort_order.asc,created_at.asc';
    return fetch(url, {
        headers: { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key },
        cache: 'no-store'
    }).then(function (res) {
        if (!res.ok) throw new Error('Không tải được nội dung (HTTP ' + res.status + ').');
        return res.json();
    }).then(function (rows) {
        return {
            entries: (Array.isArray(rows) ? rows : []).map(normalize),
            preview: false
        };
    });
}

export function mode() {
    try { return new URLSearchParams(location.search).get('mode') || ''; }
    catch (e) { return ''; }
}

export function startStar() {
    try {
        var n = Number(new URLSearchParams(location.search).get('star'));
        return Number.isFinite(n) && n > 0 ? Math.floor(n) - 1 : -1;
    } catch (e) { return -1; }
}
