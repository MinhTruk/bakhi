/* =========================================================================
   aboutme/js/cosmic/quality.js — ba mức chất lượng nội bộ.
   high / balanced / low điều chỉnh DPR, số sao, bụi, bloom, độ chi tiết đĩa.
   Người dùng có thể ghim mức; mặc định tự hạ khi máy không giữ nổi khung hình.
   ========================================================================= */

export var LEVELS = ['high', 'balanced', 'low'];
var KEY = 'bakhiAboutQuality.v1';

var PRESETS = {
    high: {
        level: 'high', maxDpr: 2, antialias: true,
        stars: 7200, dust: 1200, nebula: 3,
        bloom: true, bloomPasses: 2, bloomScale: .5, bloomStrength: .85,
        diskSegments: 220, diskLayers: 3, orbit: 64, media: 4,
        labels: true, pixelBudget: 3.2e6
    },
    balanced: {
        level: 'balanced', maxDpr: 1.5, antialias: true,
        stars: 4200, dust: 620, nebula: 2,
        bloom: true, bloomPasses: 1, bloomScale: .4, bloomStrength: .7,
        diskSegments: 160, diskLayers: 2, orbit: 40, media: 3,
        labels: true, pixelBudget: 2.2e6
    },
    low: {
        level: 'low', maxDpr: 1, antialias: false,
        stars: 1800, dust: 220, nebula: 1,
        bloom: false, bloomPasses: 0, bloomScale: .3, bloomStrength: 0,
        diskSegments: 96, diskLayers: 1, orbit: 18, media: 2,
        labels: false, pixelBudget: 1.3e6
    }
};

export function preset(level) {
    return PRESETS[level] || PRESETS.high;
}

export function storedLevel() {
    try {
        var v = localStorage.getItem(KEY);
        return LEVELS.indexOf(v) >= 0 ? v : '';
    } catch (e) { return ''; }
}

export function storeLevel(level) {
    try { localStorage.setItem(KEY, level); } catch (e) { /* chế độ riêng tư */ }
}

function deviceGuess() {
    var mem = Number(navigator.deviceMemory) || 0;
    var cores = Number(navigator.hardwareConcurrency) || 0;
    var small = Math.min(window.innerWidth, window.innerHeight) < 500;
    if (mem && mem <= 4) return 'low';
    if (mem && mem <= 6) return 'balanced';
    if (!mem && cores && cores <= 4) return 'balanced';
    if (small && !mem) return 'balanced';
    return 'high';
}

/** Mức ban đầu: ưu tiên lựa chọn đã ghim, sau đó đoán theo thiết bị. */
export function initialLevel() {
    return storedLevel() || deviceGuess();
}

export function nextLevel(level) {
    var i = LEVELS.indexOf(level);
    return LEVELS[(i + 1) % LEVELS.length];
}

export function labelOf(level) {
    return level === 'high' ? 'HIGH' : level === 'balanced' ? 'BALANCED' : 'LOW';
}
