/* =========================================================================
   Bá Khí — aboutme/js/cosmic.js (9.4.0)
   Cosmic Chain 3D: một cảnh WebGL duy nhất, một vòng lặp duy nhất.

   · Cuộn dọc điều khiển hành trình ngang qua chuỗi sao.
   · Mỗi mục đã xuất bản là một ngôi sao thật trong không gian 3D.
   · Cuối chuỗi: chuỗi sụp vào hố đen, camera lùi ra ngắm đĩa bồi tụ.
   · Chế độ hố đen: kéo để xoay, bấm sao để mở, bấm tâm để quay lại đầu.
   · Không có vòng lặp thứ hai, không listener trùng, mọi tài nguyên GPU
     được huỷ khi rời trang hoặc khi đổi mức chất lượng.
   ========================================================================= */

import * as THREE from 'three';
import { loadEntries, mode, startStar } from './cosmic/data.js';
import { initialLevel, preset, nextLevel, labelOf, storeLevel, storedLevel } from './cosmic/quality.js';
import { createStage } from './cosmic/stage.js';
import { createDeepSpace } from './cosmic/deepspace.js';
import { createChain } from './cosmic/chain.js';
import { createBlackHole } from './cosmic/blackhole.js';
import { createMediaField } from './cosmic/media.js';
import { createHud } from './cosmic/hud.js';
import { disposeTextures } from './cosmic/textures.js';
import { clamp, lerp, damp, easeInOutCubic, reducedMotion } from './cosmic/utils.js';

var FOCUS = 30;
var HOLE_VIEW = new THREE.Vector3(0, 7.5, 46);

var canvas = document.getElementById('bkcCanvas');
var stage = null;
var deepspace = null;
var chain = null;
var blackhole = null;
var media = null;
var hud = null;

var S = {
    entries: [],
    phase: 'boot',
    quality: preset(initialLevel()),
    pinned: !!storedLevel(),
    progress: 0,
    target: 0,
    time: 0,
    last: 0,
    raf: 0,
    active: -1,
    selected: -1,
    reduce: reducedMotion(),
    dragging: false,
    pointerId: -1,
    down: null,
    lastPointer: { x: 0, y: 0 },
    yaw: 0,
    pitch: 0,
    yawTarget: 0,
    pitchTarget: 0,
    yawVel: 0,
    panX: 0,
    panY: 0,
    panXTarget: 0,
    panYTarget: 0,
    camPos: new THREE.Vector3(),
    camLook: new THREE.Vector3(),
    transformStart: 0,
    transformFrom: new THREE.Vector3(),
    transformFromLook: new THREE.Vector3(),
    absorbStart: 0,
    absorbFrom: new THREE.Vector3(),
    absorbFromLook: new THREE.Vector3(),
    holeBase: new THREE.Vector3(),
    mediaStar: -1,
    fpsFrames: 0,
    fpsTime: 0,
    destroyed: false,
    preview: false
};

var _v = new THREE.Vector3();
var _v2 = new THREE.Vector3();
var _v3 = new THREE.Vector3();
var _up = new THREE.Vector3(0, 4.4, 0);
var _ray = new THREE.Raycaster();
var _ndc = new THREE.Vector2();

/* --------------------------------------------------------------- WebGL */
function webglAvailable() {
    try {
        var probe = document.createElement('canvas');
        return !!(window.WebGL2RenderingContext && probe.getContext('webgl2'));
    } catch (e) { return false; }
}

/* ------------------------------------------------------------- HUD glue */
function safe(fn) {
    return function () {
        try { return fn.apply(null, arguments); }
        catch (e) { if (window.console) console.warn('[cosmic]', e); }
    };
}

hud = createHud({
    onSelect: safe(function (index) {
        if (S.phase === 'journey' && chain) goToNode(index);
        else if (S.phase === 'hole') selectStar(index);
    }),
    onEnd: safe(function () {
        if (S.phase === 'journey' && chain) goToNode(-1);
        else if (S.phase === 'hole') deselect();
    }),
    onPrev: safe(function () {
        if (S.phase === 'hole') selectStar(Math.max(0, S.selected - 1));
        else if (S.phase === 'journey') goToNode(Math.max(0, S.active - 1));
    }),
    onNext: safe(function () {
        if (S.phase === 'hole') selectStar(Math.min(S.entries.length - 1, S.selected + 1));
        else if (S.phase === 'journey') goToNode(Math.min(S.entries.length - 1, S.active + 1));
    }),
    onClose: safe(function () { deselect(); }),
    onReplay: safe(function () {
        if (S.phase === 'hole') beginAbsorb();
        else if (S.phase === 'journey') goToNode(0);
    }),
    onDevour: safe(function () { if (S.phase === 'hole') beginAbsorb(); }),
    onQuality: safe(function () {
        applyQuality(nextLevel(S.quality.level), false);
    })
});

/* ------------------------------------------------------------- Dựng cảnh */
function buildSceneObjects() {
    if (chain) { stage.scene.remove(chain.group); chain.dispose(); chain = null; }
    if (deepspace) { stage.scene.remove(deepspace.group); deepspace.dispose(); deepspace = null; }
    if (blackhole) { stage.scene.remove(blackhole.root); blackhole.dispose(); blackhole = null; }
    if (media) { media.dispose(); media = null; }

    deepspace = createDeepSpace(S.quality);
    stage.scene.add(deepspace.group);

    chain = createChain(S.entries, S.quality);
    stage.scene.add(chain.group);

    S.holeBase.copy(chain.endPoint);
    blackhole = createBlackHole(S.holeBase, S.entries, S.quality);
    stage.scene.add(blackhole.root);

    media = createMediaField(stage.scene, S.quality);
}

function setupCamera() {
    S.camPos.set(chain.startPoint.x - 12, 5.2, 28);
    S.camLook.set(chain.startPoint.x + FOCUS, 2, -1.4);
    stage.camera.position.copy(S.camPos);
    stage.camera.lookAt(S.camLook);
}

function layout() {
    var h = Math.max(320, window.innerHeight);
    var n = Math.max(1, S.entries.length);
    if (hud.dom.spacer) hud.dom.spacer.style.height = ((n + 2) * h) + 'px';
    if (stage) stage.resize();
}

function maxScroll() {
    return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
}

function readScroll() {
    if (S.phase !== 'journey') return;
    S.target = clamp(window.scrollY / maxScroll(), 0, 1);
    if (hud) hud.setHint(S.target < .015 && S.entries.length > 1);
}

/* ---------------------------------------------------------- Điều hướng */
function progressForIndex(index) {
    if (!chain || !S.entries.length) return 0;
    var x0 = chain.nodePoints[0].x;
    var x1 = chain.endPoint.x;
    var x = index < 0 ? x1 : chain.nodePoints[Math.min(index, chain.nodePoints.length - 1)].x;
    return clamp((x - x0) / Math.max(1, x1 - x0), 0, 1);
}

function goToNode(index) {
    if (S.phase !== 'journey') return;
    hud.finishTyping();
    var p = progressForIndex(index);
    var top = p * maxScroll();
    var behavior = S.reduce ? 'auto' : 'smooth';
    try { window.scrollTo({ top: top, behavior: behavior }); }
    catch (e) { window.scrollTo(0, top); }
    S.target = p;
    if (index >= 0) hud.announce('Đi tới ngôi sao ' + (index + 1) + '.');
}

/* ------------------------------------------------------- Vòng lặp chính */
function startLoop() {
    if (S.raf) cancelAnimationFrame(S.raf);
    S.last = 0;
    S.raf = requestAnimationFrame(frame);
}

function frame(now) {
    if (S.destroyed) return;
    S.raf = requestAnimationFrame(frame);
    if (document.hidden || !stage) { S.last = now; return; }

    var dt = S.last ? Math.min(.05, (now - S.last) / 1000) : .016;
    S.last = now;
    S.time += dt;

    if (S.phase === 'journey') updateJourney(dt);
    else if (S.phase === 'transform') updateTransform(now, dt);
    else if (S.phase === 'hole') updateHole(dt);
    else if (S.phase === 'absorb') updateAbsorb(now, dt);

    stage.render(S.time);
    governor(dt);
}

function updateJourney(dt) {
    S.progress = damp(S.progress, S.target, 5.2, dt);
    var bob = S.reduce ? 0 : 1;
    var wide = window.innerWidth > 900;
    /* Camera chạy ngang song song chuỗi, nhìn vuông góc: các ngôi sao
       trôi từ phải sang trái thay vì dồn vào điểm tụ. */
    var camX = lerp(chain.nodePoints[0].x, chain.endPoint.x, S.progress);
    S.camPos.set(camX, 6.0 + Math.sin(S.time * .33) * .45 * bob, 46 + Math.sin(S.time * .24) * 1.2 * bob);
    /* Bù chỗ cho panel bên phải (desktop) hoặc sheet dưới (mobile). */
    S.camLook.set(
        camX + (wide ? 6.8 : 0),
        2.1 - (wide ? 0 : 3.2) + Math.sin(S.time * .41) * .3 * bob,
        -3
    );
    stage.camera.position.copy(S.camPos);
    stage.camera.lookAt(S.camLook);

    var focusX = camX;
    var span = Math.max(1, chain.endPoint.x - chain.nodePoints[0].x);
    chain.setReveal(clamp((focusX - chain.nodePoints[0].x) / span, 0, 1));

    var best = -1;
    var bestW = 0;
    for (var i = 0; i < chain.nodes.length; i++) {
        var d = Math.abs(chain.nodePoints[i].x - focusX);
        var w = clamp(1 - d / 26, 0, 1);
        chain.setActivation(i, w, w > .55);
        if (w > bestW) { bestW = w; best = i; }
    }
    if (bestW < .04) best = -1;
    setActive(best);

    chain.setActive(best);
    chain.update(S.time);
    deepspace.update(dt, S.time);
    stage.setLens({ strength: 0, ring: 0 });
    hud.setProgress(S.progress);
    hud.setPhase('CHAIN');

    if (S.target > .985 || S.progress > .985) beginTransform();
}

function setActive(index) {
    if (index === S.active) return;
    S.active = index;
    if (index >= 0) {
        hud.showPanel(S.entries[index], index, S.entries.length, false);
        hud.paintDockActive(index, false);
    } else {
        hud.hidePanel();
    }
}

/* ----------------------------------------------------- Chuỗi → hố đen */
function beginTransform() {
    if (S.phase !== 'journey' || !S.entries.length) return;
    S.phase = 'transform';
    S.transformStart = performance.now();
    S.transformFrom.copy(stage.camera.position);
    S.transformFromLook.copy(S.camLook);
    S.selected = -1;
    S.mediaStar = -1;
    hud.finishTyping();
    hud.hidePanel();
    hud.setHint(false);
    hud.setPhase('SINGULARITY');
    hud.dom.dock.hidden = true;
    document.documentElement.classList.add('bkc-locked');
}

function updateTransform(now, dt) {
    var dur = S.reduce ? 1.1 : 4.6;
    var t = clamp((now - S.transformStart) / (dur * 1000), 0, 1);
    var ease = easeInOutCubic(t);
    var collapse = clamp((t - .06) / .72, 0, 1);
    var reveal = clamp((t - .28) / .62, 0, 1);

    chain.setCollapse(easeInOutCubic(collapse));
    chain.update(S.time);
    blackhole.setReveal(clamp(reveal * 1.15, 0, 1));
    blackhole.root.position.copy(S.holeBase);

    var target = _v.copy(S.holeBase).add(HOLE_VIEW);
    S.camPos.lerpVectors(S.transformFrom, target, ease);
    S.camLook.lerpVectors(S.transformFromLook, S.holeBase, ease);
    stage.camera.position.copy(S.camPos);
    stage.camera.lookAt(S.camLook);

    deepspace.update(dt, S.time);
    blackhole.update(dt, S.reduce ? 0 : S.time, stage.camera);
    updateLens(clamp((t - .35) / .5, 0, 1));
    hud.setProgress(1);

    if (t >= 1) enterHole();
}

function enterHole() {
    S.phase = 'hole';
    chain.group.visible = false;
    blackhole.setReveal(1);
    blackhole.root.position.copy(S.holeBase);
    S.panX = S.panY = S.panXTarget = S.panYTarget = 0;
    S.yaw = S.yawTarget = 0;
    S.pitch = S.pitchTarget = 0;
    S.yawVel = 0;
    S.selected = -1;
    S.mediaStar = -1;

    S.camPos.copy(S.holeBase).add(HOLE_VIEW);
    S.camLook.copy(S.holeBase);
    stage.camera.position.copy(S.camPos);
    stage.camera.lookAt(S.camLook);

    hud.setHoleMode(true);
    hud.setPhase('SINGULARITY');
    hud.setHint(false);
    hud.setDockVisible(true);
    hud.paintDockActive(-1, true);
    hud.setLabelsVisible(true);
    hud.tip('Kéo để xoay · bấm một ngôi sao để mở · bấm tâm để đi vào', false);
    document.documentElement.classList.add('bkc-locked');
}

/* ---------------------------------------------------------- Chế độ hố */
function updateHole(dt) {
    S.yawTarget += S.yawVel * dt;
    S.yawVel *= Math.exp(-3.2 * dt);
    S.yaw = damp(S.yaw, S.yawTarget, 6, dt);
    S.pitch = damp(S.pitch, S.pitchTarget, 6, dt);
    S.panX = damp(S.panX, S.panXTarget, 5, dt);
    S.panY = damp(S.panY, S.panYTarget, 5, dt);
    blackhole.pivot.rotation.set(S.pitch, S.yaw, 0);
    blackhole.root.position.set(S.holeBase.x + S.panX, S.holeBase.y + S.panY, S.holeBase.z);

    var time = S.reduce ? 0 : S.time;
    blackhole.update(dt, time, stage.camera);
    media.update(dt, time, stage.camera);
    deepspace.update(dt, time);

    var target = _v;
    var look = _v2;
    if (S.selected >= 0 && S.mediaStar >= 0) {
        var star = blackhole.infoWorldPosition(S.selected, _v3);
        if (star) {
            target.copy(star);
            var outward = _v3.copy(star).sub(blackhole.root.position);
            outward.y = 0;
            if (outward.lengthSq() < .01) outward.set(0, 0, 1);
            outward.normalize();
            target.addScaledVector(outward, 17).add(new THREE.Vector3(0, 3.4, 0));
            look.copy(star);
        }
    } else {
        target.copy(blackhole.root.position).add(HOLE_VIEW);
        if (!S.reduce) {
            target.x += Math.sin(S.time * .18) * 1.4;
            target.y += Math.sin(S.time * .23) * .9;
        }
        look.copy(blackhole.root.position).add(new THREE.Vector3(0, .8, 0));
    }

    S.camPos.x = damp(S.camPos.x, target.x, 2.4, dt);
    S.camPos.y = damp(S.camPos.y, target.y, 2.4, dt);
    S.camPos.z = damp(S.camPos.z, target.z, 2.4, dt);
    S.camLook.x = damp(S.camLook.x, look.x, 3.2, dt);
    S.camLook.y = damp(S.camLook.y, look.y, 3.2, dt);
    S.camLook.z = damp(S.camLook.z, look.z, 3.2, dt);
    stage.camera.position.copy(S.camPos);
    stage.camera.lookAt(S.camLook);

    updateLens(1);
    hud.setProgress(1);
    updateLabels();
}

function updateLabels() {
    if (!blackhole || !hud || hud.dom.labels.hidden) return;
    var w = window.innerWidth;
    var h = window.innerHeight;
    var list = [];
    for (var i = 0; i < blackhole.infos.length; i++) {
        var star = blackhole.infoWorldPosition(i, _v3);
        if (!star) { list.push({ visible: false }); continue; }
        _v.copy(star).project(stage.camera);
        var visible = _v.z < 1 && Math.abs(_v.x) < 1.15 && Math.abs(_v.y) < 1.15;
        list.push({
            visible: visible,
            x: (_v.x * .5 + .5) * w,
            y: (-_v.y * .5 + .5) * h,
            alpha: S.selected >= 0 ? (S.selected === i ? 1 : .22) : .8,
            active: S.selected === i
        });
    }
    hud.setLabelPositions(list);
}

function selectStar(index) {
    if (S.phase !== 'hole' || !blackhole || index < 0 || index >= S.entries.length) return;
    S.selected = index;
    blackhole.select(index);
    hud.paintDockActive(index, true);
    hud.setLabelsVisible(true);
    hud.tip('Bấm nút × để quay lại hố đen · kéo để xoay', false);

    var star = blackhole.infoWorldPosition(index, _v3);
    if (star) {
        media.show(S.entries[index], star, stage.camera);
        S.mediaStar = index;
    }
    hud.showPanel(S.entries[index], index, S.entries.length, true);
    hud.announce('Đã mở: ' + S.entries[index].title + '.');
}

function deselect() {
    if (S.phase !== 'hole') return;
    S.selected = -1;
    S.mediaStar = -1;
    blackhole.select(-1);
    media.hide();
    hud.hidePanel();
    hud.paintDockActive(-1, true);
    hud.setLabelsVisible(true);
    hud.tip('Kéo để xoay · bấm một ngôi sao để mở · bấm tâm để đi vào', false);
}

/* ------------------------------------------------------------- Hút vào */
function beginAbsorb() {
    if (S.phase !== 'hole' || !blackhole) return;
    S.phase = 'absorb';
    S.absorbStart = performance.now();
    S.absorbFrom.copy(stage.camera.position);
    S.absorbFromLook.copy(S.camLook);
    hud.finishTyping();
    hud.hidePanel();
    hud.setHoleMode(false);
    hud.setLabelsVisible(false);
    hud.dom.dock.hidden = true;
    hud.setPhase('EVENT HORIZON');
    hud.tip('', false);
}

function updateAbsorb(now, dt) {
    var dur = S.reduce ? 1.0 : 2.1;
    var t = clamp((now - S.absorbStart) / (dur * 1000), 0, 1);
    var ease = easeInOutCubic(t);
    var target = _v.copy(blackhole.root.position);
    S.camPos.lerpVectors(S.absorbFrom, target, ease);
    S.camLook.lerpVectors(S.absorbFromLook, target, ease);
    stage.camera.position.copy(S.camPos);
    stage.camera.lookAt(S.camLook);
    blackhole.update(dt, S.reduce ? 0 : S.time, stage.camera);
    blackhole.pivot.rotation.y += dt * 1.4;

    hud.dom.absorb.style.opacity = (Math.sin(Math.PI * Math.min(1, t * 1.05)) * .92).toFixed(3);
    if (stage.setExposure) stage.setExposure(1.05 + t * 1.6);

    if (t >= 1) resetToStart();
}

function resetToStart() {
    if (!stage) return;
    S.phase = 'journey';
    S.progress = 0;
    S.target = 0;
    S.active = -1;
    S.selected = -1;
    S.mediaStar = -1;
    S.yaw = S.yawTarget = S.pitch = S.pitchTarget = S.yawVel = 0;
    S.panX = S.panY = S.panXTarget = S.panYTarget = 0;

    document.documentElement.classList.remove('bkc-locked');
    try { window.scrollTo(0, 0); } catch (e) { /* trình duyệt cũ */ }
    hud.dom.absorb.style.opacity = '0';
    if (stage.setExposure) stage.setExposure(1.05);

    chain.reset();
    chain.group.visible = true;
    chain.setReveal(0);
    chain.setActive(-1);
    blackhole.setReveal(0);
    blackhole.root.visible = false;
    media.hide();

    hud.setHoleMode(false);
    hud.setLabelsVisible(false);
    hud.hidePanel();
    hud.dom.dock.hidden = false;
    hud.paintDockActive(-1, false);
    hud.setPhase('CHAIN');
    hud.setHint(S.entries.length > 1);
    hud.setProgress(0);
    hud.setDockVisible(true);

    setupCamera();
    setActive(0);
    startLoop();
}

/* ---------------------------------------------------------------- Lens */
function updateLens(strength) {
    if (!stage) return;
    if (!blackhole || strength <= .001) {
        stage.setLens({ strength: 0, ring: 0 });
        return;
    }
    _v.copy(blackhole.root.position).project(stage.camera);
    if (_v.z > 1) { stage.setLens({ strength: 0, ring: 0 }); return; }
    _v2.copy(blackhole.root.position).add(_up).project(stage.camera);
    var radius = Math.max(.02, Math.abs(_v2.y - _v.y) / 2);
    stage.setLens({
        screen: { x: _v.x * .5 + .5, y: _v.y * .5 + .5 },
        radius: radius,
        strength: strength,
        ring: 0
    });
}

/* ------------------------------------------------------------- Chất lượng */
function applyQuality(level, auto) {
    S.quality = preset(level);
    if (!auto) { storeLevel(level); S.pinned = true; }
    hud.setQualityLabel(labelOf(level));
    document.body.setAttribute('data-bk-perf', level);
    if (!stage) return;
    stage.setQuality(S.quality);
    buildSceneObjects();
    if (S.phase === 'hole') {
        chain.group.visible = false;
        chain.setCollapse(1);
        blackhole.setReveal(1);
        if (S.selected >= 0) {
            blackhole.select(S.selected);
            var star = blackhole.infoWorldPosition(S.selected, _v3);
            if (star) media.show(S.entries[S.selected], star, stage.camera);
        }
    } else if (S.phase === 'transform') {
        chain.setCollapse(1);
        blackhole.setReveal(1);
    }
    layout();
    if (S.active >= 0 && S.phase === 'journey') {
        chain.setActive(S.active);
    }
}

function governor(dt) {
    if (S.pinned || !stage) return;
    /* Bỏ qua 3 giây đầu: lần đầu biên dịch shader luôn chậm. */
    if (S.time < 3) return;
    S.fpsFrames += 1;
    S.fpsTime += dt;
    if (S.fpsTime < 3) return;
    var fps = S.fpsFrames / S.fpsTime;
    S.fpsFrames = 0;
    S.fpsTime = 0;
    if (fps < 30) S.slowRuns = (S.slowRuns || 0) + 1;
    else S.slowRuns = 0;
    if (S.slowRuns < 2) return;
    S.slowRuns = 0;
    if (S.quality.level === 'high') applyQuality('balanced', true);
    else if (S.quality.level === 'balanced') applyQuality('low', true);
}

/* ----------------------------------------------------------- Tương tác */
function canvasNDC(x, y) {
    var r = canvas.getBoundingClientRect();
    _ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    return _ndc;
}

function pickInfoStar(x, y) {
    if (!blackhole) return -1;
    _ray.setFromCamera(canvasNDC(x, y), stage.camera);
    var hits = _ray.intersectObjects(blackhole.infoHits, false);
    if (hits.length) return hits[0].object.userData.infoIndex;
    return -1;
}

function pickChainStar(x, y) {
    if (!chain) return null;
    _ray.setFromCamera(canvasNDC(x, y), stage.camera);
    var hits = _ray.intersectObjects(chain.hits, false);
    if (hits.length) return hits[0].object.userData.nodeIndex;
    return null;
}

function hitHorizon(x, y) {
    if (!blackhole) return false;
    _ray.setFromCamera(canvasNDC(x, y), stage.camera);
    return _ray.intersectObject(blackhole.horizon, false).length > 0;
}

function onPointerDown(e) {
    if (!stage) return;
    if (e.button != null && e.button !== 0) return;
    S.down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
    S.lastPointer.x = e.clientX;
    S.lastPointer.y = e.clientY;
    if (S.phase === 'hole') {
        S.dragging = true;
        S.pointerId = e.pointerId;
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* trình duyệt cũ */ }
        S.yawVel = 0;
    }
}

function onPointerMove(e) {
    if (!S.down) return;
    var dx = e.clientX - S.lastPointer.x;
    var dy = e.clientY - S.lastPointer.y;
    S.down.moved += Math.abs(dx) + Math.abs(dy);
    S.lastPointer.x = e.clientX;
    S.lastPointer.y = e.clientY;

    if (S.phase === 'hole' && S.dragging) {
        S.yawTarget += dx * .0038;
        S.pitchTarget = clamp(S.pitchTarget + dy * .0028, -.5, .5);
        S.yawVel = dx * .09;
        S.panXTarget = clamp(S.panXTarget - dx * .012, -7, 7);
        S.panYTarget = clamp(S.panYTarget + dy * .01, -4.5, 4.5);
        if (S.selected >= 0) deselect();
    }
}

function onPointerUp(e) {
    if (!S.down) return;
    var moved = S.down.moved;
    var elapsed = performance.now() - S.down.t;
    var tap = moved < 8 && elapsed < 650;
    var x = e.clientX;
    var y = e.clientY;
    S.down = null;

    if (S.dragging) {
        S.dragging = false;
        try { canvas.releasePointerCapture(S.pointerId); } catch (err) { /* chưa giữ */ }
        S.pointerId = -1;
    }
    if (!tap) return;

    if (S.phase === 'hole') {
        var info = pickInfoStar(x, y);
        if (info >= 0) { selectStar(info); return; }
        if (hitHorizon(x, y)) { beginAbsorb(); return; }
        if (S.selected >= 0) deselect();
        return;
    }
    if (S.phase === 'journey') {
        var idx = pickChainStar(x, y);
        if (idx !== null) goToNode(idx);
    }
}

function onKey(e) {
    var t = e.target;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (t && t.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (S.phase === 'hole') selectStar(Math.min(S.entries.length - 1, (S.selected < 0 ? -1 : S.selected) + 1));
        else if (S.phase === 'journey') goToNode(Math.min(S.entries.length - 1, S.active < 0 ? 0 : S.active + 1));
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (S.phase === 'hole') selectStar(Math.max(0, S.selected < 0 ? 0 : S.selected - 1));
        else if (S.phase === 'journey') goToNode(Math.max(0, S.active - 1));
    } else if (e.key === 'Escape') {
        if (S.phase === 'hole' && S.selected >= 0) { e.preventDefault(); deselect(); }
    } else if (e.key === 'Home') {
        if (S.phase === 'journey') { e.preventDefault(); goToNode(0); }
    }
}

/* ---------------------------------------------------------------- Khởi động */
function bindEvents() {
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', layout);
    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('pagehide', destroy, { once: true });
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) S.last = 0;
    });
}

function destroy() {
    if (S.destroyed) return;
    S.destroyed = true;
    if (S.raf) cancelAnimationFrame(S.raf);
    S.raf = 0;
    if (media) media.dispose();
    if (chain) chain.dispose();
    if (blackhole) blackhole.dispose();
    if (deepspace) deepspace.dispose();
    if (stage) stage.dispose();
    disposeTextures();
}

function jumpToHole(startIndex) {
    S.phase = 'hole';
    chain.setCollapse(1);
    chain.group.visible = false;
    blackhole.root.visible = true;
    blackhole.root.position.copy(S.holeBase);
    blackhole.setReveal(1);
    document.documentElement.classList.add('bkc-locked');
    hud.setHoleMode(true);
    hud.setPhase('SINGULARITY');
    hud.setDockVisible(true);
    hud.setLabelsVisible(true);
    hud.setHint(false);
    S.camPos.copy(S.holeBase).add(HOLE_VIEW);
    S.camLook.copy(S.holeBase);
    stage.camera.position.copy(S.camPos);
    stage.camera.lookAt(S.camLook);
    if (hud.dom.spacer) hud.dom.spacer.style.height = window.innerHeight + 'px';
    try { window.scrollTo(0, 0); } catch (e) { /* trình duyệt cũ */ }
    blackhole.update(0, 0, stage.camera);
    if (startIndex >= 0 && startIndex < S.entries.length) selectStar(startIndex);
    else hud.tip('Kéo để xoay · bấm một ngôi sao để mở · bấm tâm để đi vào', false);
}

async function main() {
    hud.setQualityLabel(labelOf(S.quality.level));
    document.body.setAttribute('data-bk-perf', S.quality.level);

    var loaded;
    try {
        loaded = await loadEntries();
    } catch (err) {
        hud.showState('Không tải được nội dung', err && err.message ? err.message : 'Hãy thử tải lại trang.');
        return;
    }
    S.entries = loaded.entries || [];
    S.preview = !!loaded.preview;

    if (!S.entries.length) {
        hud.showState(
            S.preview ? 'Bản xem trước trống' : 'Chưa có ngôi sao nào',
            S.preview
                ? 'Chưa có nội dung nào trong bản xem trước. Hãy quay lại Founder Dashboard và lưu ngôi sao trước.'
                : 'Người sáng lập chưa công bố thông tin nào. Hãy quay lại sau.'
        );
        return;
    }

    if (!webglAvailable()) {
        hud.showFallback(S.entries);
        return;
    }

    hud.entries(S.entries);
    hud.buildDock(S.entries);
    hud.buildLabels(S.entries);
    layout();

    stage = createStage(canvas, S.quality);
    buildSceneObjects();
    setupCamera();
    bindEvents();

    if (mode() === 'hole') {
        hud.hideLoading();
        jumpToHole(startStar());
        startLoop();
        return;
    }

    S.phase = 'journey';
    S.progress = clamp(window.scrollY / maxScroll(), 0, 1);
    S.target = S.progress;
    hud.setPhase('CHAIN');
    hud.setDockVisible(true);
    hud.hideLoading();
    setActive(0);
    hud.setHint(S.entries.length > 1);
    layout();
    readScroll();
    startLoop();

    var wanted = startStar();
    if (wanted >= 0 && wanted < S.entries.length) {
        setTimeout(function () { goToNode(wanted); }, 350);
    }
}

function boot() {
    main().catch(function (err) {
        hud.showState('Có lỗi khi dựng vũ trụ', (err && err.message) || 'Hãy tải lại trang.');
    });
}

if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();

/* Điểm quan sát khi kiểm thử giao diện (không chứa dữ liệu, chỉ đọc). */
window.__bkCosmic = {
    state: S,
    get stage() { return stage; },
    get chain() { return chain; },
    get blackhole() { return blackhole; },
    get media() { return media; }
};
