/* =========================================================================
   aboutme/js/cosmic/textures.js — texture sinh bằng canvas, dùng lại.
   Không tải ảnh ngoài cho hiệu ứng: chỉ ba texture gradient nhỏ.
   ========================================================================= */

import * as THREE from 'three';

var cache = {};

function canvas(size) {
    var c = document.createElement('canvas');
    c.width = c.height = size;
    return c;
}

function finish(c, srgb) {
    var t = new THREE.CanvasTexture(c);
    if (srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    return t;
}

/** Quầng sáng tròn: lõi trắng đặc, tan dần ra rìa. */
export function glowTexture() {
    if (cache.glow) return cache.glow;
    var c = canvas(256);
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(.08, 'rgba(255,255,255,.98)');
    g.addColorStop(.2, 'rgba(244,248,255,.6)');
    g.addColorStop(.42, 'rgba(210,224,255,.18)');
    g.addColorStop(.7, 'rgba(170,190,235,.045)');
    g.addColorStop(1, 'rgba(130,150,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    cache.glow = finish(c);
    return cache.glow;
}

/** Đĩa mờ rất rộng cho không khí quanh hố đen. */
export function hazeTexture() {
    if (cache.haze) return cache.haze;
    var c = canvas(256);
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,.5)');
    g.addColorStop(.25, 'rgba(220,232,255,.16)');
    g.addColorStop(.6, 'rgba(160,185,235,.04)');
    g.addColorStop(1, 'rgba(120,145,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    cache.haze = finish(c);
    return cache.haze;
}

/** Tinh vân: một đám mây màu rất nhạt, chỉ để phá nền đen tuyền. */
export function nebulaTexture(hue) {
    var key = 'nebula' + hue;
    if (cache[key]) return cache[key];
    var c = canvas(256);
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'hsla(' + hue + ', 45%, 62%, .22)');
    g.addColorStop(.35, 'hsla(' + hue + ', 42%, 52%, .1)');
    g.addColorStop(.72, 'hsla(' + hue + ', 40%, 44%, .03)');
    g.addColorStop(1, 'hsla(' + hue + ', 40%, 40%, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    cache[key] = finish(c);
    return cache[key];
}

/** Chấm sao bốn cánh mảnh, dùng cho các ngôi sao lớn. */
export function glintTexture() {
    if (cache.glint) return cache.glint;
    var c = canvas(256);
    var ctx = c.getContext('2d');
    ctx.translate(128, 128);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 128);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(.12, 'rgba(255,255,255,.45)');
    g.addColorStop(.45, 'rgba(220,232,255,.06)');
    g.addColorStop(1, 'rgba(200,220,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-128, -128, 256, 256);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-122, 0); ctx.lineTo(122, 0);
    ctx.moveTo(0, -122); ctx.lineTo(0, 122);
    ctx.stroke();
    cache.glint = finish(c);
    return cache.glint;
}

export function disposeTextures() {
    Object.keys(cache).forEach(function (k) {
        try { cache[k].dispose(); } catch (e) { /* đã huỷ */ }
        delete cache[k];
    });
}
