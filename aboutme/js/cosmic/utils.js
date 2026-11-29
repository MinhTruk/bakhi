/* =========================================================================
   aboutme/js/cosmic/utils.js — tiện ích dùng chung cho cảnh 3D.
   ========================================================================= */

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

export function lerp(a, b, t) { return a + (b - a) * t; }

/** Nội suy khung hình độc lập, không giật khi tab bị treo. */
export function damp(current, target, lambda, dt) {
    return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export function easeInOutCubic(t) {
    return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

export function reducedMotion() {
    try {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mq && mq.matches) return true;
    } catch (e) { /* trình duyệt cũ */ }
    try { return document.documentElement.classList.contains('bk-a11y-reduce-motion'); } catch (e) { return false; }
}

export function coarsePointer() {
    try { return window.matchMedia('(hover: none)').matches || window.matchMedia('(pointer: coarse)').matches; }
    catch (e) { return false; }
}

/** Tạo phần tử DOM gọn, luôn dùng textContent (không innerHTML). */
export function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
}
