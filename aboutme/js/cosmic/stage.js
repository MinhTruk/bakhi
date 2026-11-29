/* =========================================================================
   aboutme/js/cosmic/stage.js — renderer, camera, vòng hậu kỳ.
   Một WebGLRenderer duy nhất. Hậu kỳ tự viết (không addon): bright pass →
   blur tách hai chiều → ghép ảnh, kèm méo hấp dẫn (lensing), quầng photon,
   vignette và hạt phim. Mọi thứ chạy trong một lần vẽ mỗi khung hình.
   ========================================================================= */

import * as THREE from 'three';
import { clamp } from './utils.js';

var VERT = [
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = uv;',
    '  gl_Position = vec4(position.xy, 0.0, 1.0);',
    '}'
].join('\n');

var BRIGHT_FRAG = [
    'uniform sampler2D tDiffuse;',
    'uniform float uThreshold;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec3 c = texture2D(tDiffuse, vUv).rgb;',
    '  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));',
    '  float w = smoothstep(uThreshold, uThreshold + 0.35, l);',
    '  gl_FragColor = vec4(c * w, 1.0);',
    '}'
].join('\n');

var BLUR_FRAG = [
    'uniform sampler2D tDiffuse;',
    'uniform vec2 uDir;',
    'uniform vec2 uRes;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec2 px = uDir / uRes;',
    '  vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;',
    '  sum += texture2D(tDiffuse, vUv + px * 1.3846).rgb * 0.316216;',
    '  sum += texture2D(tDiffuse, vUv - px * 1.3846).rgb * 0.316216;',
    '  sum += texture2D(tDiffuse, vUv + px * 3.2308).rgb * 0.070270;',
    '  sum += texture2D(tDiffuse, vUv - px * 3.2308).rgb * 0.070270;',
    '  gl_FragColor = vec4(sum, 1.0);',
    '}'
].join('\n');

var COMPOSITE_FRAG = [
    'uniform sampler2D tScene;',
    'uniform sampler2D tBloom;',
    'uniform vec2 uHole;',
    'uniform float uLens;',
    'uniform float uRadius;',
    'uniform float uRing;',
    'uniform float uAspect;',
    'uniform float uBloom;',
    'uniform float uExposure;',
    'uniform float uTime;',
    'uniform float uVignette;',
    'uniform float uGrain;',
    'varying vec2 vUv;',

    'vec2 lensUV(vec2 uv, float k) {',
    '  if (uLens <= 0.0001) return uv;',
    '  vec2 p = (uv - uHole) * vec2(uAspect, 1.0);',
    '  float r = max(length(p), 0.0001);',
    '  float edge = smoothstep(uRadius * 0.94, uRadius * 1.30, r);',
    '  float pull = uLens * (uRadius * uRadius * 0.55) / (r * r + uRadius * uRadius * 0.30);',
    '  pull = min(pull, uRadius * 0.30);',
    '  return uv - (p / r) * pull * edge * k;',
    '}',

    'void main() {',
    '  vec2 uv = lensUV(vUv, 0.5);',
    '  vec3 col;',
    '  col.r = texture2D(tScene, lensUV(vUv, 0.487)).r;',
    '  col.g = texture2D(tScene, uv).g;',
    '  col.b = texture2D(tScene, lensUV(vUv, 0.513)).b;',
    '  vec3 bloom = texture2D(tBloom, uv).rgb;',
    '  vec2 p = (vUv - uHole) * vec2(uAspect, 1.0);',
    '  float r = length(p);',
    '  /* Không để bloom tràn vào chân trời sự kiện: giữ lõi đen tuyệt đối. */',
    '  float holeMask = mix(1.0, smoothstep(uRadius * 0.92, uRadius * 1.3, r), clamp(uLens, 0.0, 1.0));',
    '  col += bloom * uBloom * holeMask;',

    '  if (uLens > 0.0001) {',
    '    float ring = exp(-pow((r - uRadius * 1.015) / (uRadius * 0.045), 2.0));',
    '    float halo = exp(-pow((r - uRadius * 1.05) / (uRadius * 0.30), 2.0)) * 0.22;',
    '    col += vec3(1.0, 0.975, 0.93) * (ring * 1.15 + halo) * uRing;',
    '  }',

    '  col *= uExposure;',
    '  col = col / (col + vec3(1.0)) * 1.32;',
    '  col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));',
    '  float vig = smoothstep(1.15, 0.28, length(vUv - 0.5) * 1.55);',
    '  col *= mix(1.0, vig, uVignette);',
    '  float g = fract(sin(dot(vUv * vec2(1234.5, 987.6) + uTime, vec2(12.9898, 78.233))) * 43758.5453);',
    '  col += (g - 0.5) * uGrain;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
].join('\n');

function pixelRatio(quality) {
    var dpr = Math.min(window.devicePixelRatio || 1, quality.maxDpr);
    var w = Math.max(1, window.innerWidth);
    var h = Math.max(1, window.innerHeight);
    var budget = Math.sqrt(quality.pixelBudget / (w * h));
    return clamp(Math.min(dpr, budget), .75, quality.maxDpr);
}

export function createStage(canvas, quality) {
    var renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: !!quality.antialias,
        alpha: false,
        stencil: false,
        powerPreference: 'high-performance'
    });
    renderer.setClearColor(0x02030a, 1);
    renderer.autoClear = false;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(52, 1, .3, 4000);
    camera.position.set(0, 4, 26);

    var quadScene = new THREE.Scene();
    var quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
    quad.frustumCulled = false;
    quadScene.add(quad);

    var rtScene = null;
    var rtBloomA = null;
    var rtBloomB = null;
    var width = 1;
    var height = 1;
    var q = quality;

    var brightMat = new THREE.ShaderMaterial({
        uniforms: { tDiffuse: { value: null }, uThreshold: { value: .62 } },
        vertexShader: VERT, fragmentShader: BRIGHT_FRAG,
        depthTest: false, depthWrite: false
    });

    var blurMat = new THREE.ShaderMaterial({
        uniforms: {
            tDiffuse: { value: null },
            uDir: { value: new THREE.Vector2(1, 0) },
            uRes: { value: new THREE.Vector2(1, 1) }
        },
        vertexShader: VERT, fragmentShader: BLUR_FRAG,
        depthTest: false, depthWrite: false
    });

    var compositeMat = new THREE.ShaderMaterial({
        uniforms: {
            tScene: { value: null },
            tBloom: { value: null },
            uHole: { value: new THREE.Vector2(.5, .5) },
            uLens: { value: 0 },
            uRadius: { value: .12 },
            uRing: { value: 0 },
            uAspect: { value: 1 },
            uBloom: { value: q.bloomStrength },
            uExposure: { value: 1.05 },
            uTime: { value: 0 },
            uVignette: { value: .9 },
            uGrain: { value: .022 }
        },
        vertexShader: VERT, fragmentShader: COMPOSITE_FRAG,
        depthTest: false, depthWrite: false
    });

    function drawQuad(material, target) {
        quad.material = material;
        renderer.setRenderTarget(target);
        renderer.clear(true, false, false);
        renderer.render(quadScene, quadCam);
    }

    function buildTargets() {
        var pr = pixelRatio(q);
        renderer.setPixelRatio(pr);
        width = Math.max(1, Math.floor(window.innerWidth));
        height = Math.max(1, Math.floor(window.innerHeight));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        disposeTargets();

        var opts = {
            type: THREE.HalfFloatType,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            depthBuffer: true,
            stencilBuffer: false
        };
        if (q.antialias) opts.samples = 2;
        rtScene = new THREE.WebGLRenderTarget(
            Math.floor(width * pr), Math.floor(height * pr), opts);

        var bw = Math.max(1, Math.floor(width * pr * q.bloomScale));
        var bh = Math.max(1, Math.floor(height * pr * q.bloomScale));
        var bloomOpts = {
            type: THREE.HalfFloatType,
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            depthBuffer: false,
            stencilBuffer: false
        };
        rtBloomA = new THREE.WebGLRenderTarget(bw, bh, bloomOpts);
        rtBloomB = new THREE.WebGLRenderTarget(bw, bh, bloomOpts);
        blurMat.uniforms.uRes.value.set(bw, bh);
        compositeMat.uniforms.uAspect.value = width / height;
    }

    function disposeTargets() {
        if (rtScene) { rtScene.dispose(); rtScene = null; }
        if (rtBloomA) { rtBloomA.dispose(); rtBloomA = null; }
        if (rtBloomB) { rtBloomB.dispose(); rtBloomB = null; }
    }

    buildTargets();

    var lens = { strength: 0, radius: .12, ring: 0 };
    var blob = new THREE.Vector2(.5, .5);

    function setLens(next) {
        if (!next) return;
        if (next.screen) blob.set(next.screen.x, next.screen.y);
        if (typeof next.strength === 'number') lens.strength = next.strength;
        if (typeof next.radius === 'number') lens.radius = next.radius;
        if (typeof next.ring === 'number') lens.ring = next.ring;
    }

    function render(time) {
        renderer.setRenderTarget(rtScene);
        renderer.clear(true, true, true);
        renderer.render(scene, camera);

        var bloomTexture = rtScene.texture;
        if (q.bloom && q.bloomPasses > 0) {
            brightMat.uniforms.tDiffuse.value = rtScene.texture;
            drawQuad(brightMat, rtBloomA);

            for (var i = 0; i < q.bloomPasses; i++) {
                blurMat.uniforms.tDiffuse.value = rtBloomA.texture;
                blurMat.uniforms.uDir.value.set(1, 0);
                drawQuad(blurMat, rtBloomB);
                blurMat.uniforms.tDiffuse.value = rtBloomB.texture;
                blurMat.uniforms.uDir.value.set(0, 1);
                drawQuad(blurMat, rtBloomA);
            }
            bloomTexture = rtBloomA.texture;
        }

        compositeMat.uniforms.tScene.value = rtScene.texture;
        compositeMat.uniforms.tBloom.value = bloomTexture;
        compositeMat.uniforms.uBloom.value = q.bloom ? q.bloomStrength : 0;
        compositeMat.uniforms.uHole.value.copy(blob);
        compositeMat.uniforms.uLens.value = lens.strength;
        compositeMat.uniforms.uRadius.value = lens.radius;
        compositeMat.uniforms.uRing.value = lens.ring;
        compositeMat.uniforms.uAspect.value = camera.aspect;
        compositeMat.uniforms.uTime.value = time;

        drawQuad(compositeMat, null);
    }

    function setQuality(next) {
        q = next;
        buildTargets();
    }

    function setExposure(value) {
        compositeMat.uniforms.uExposure.value = value;
    }

    function resize() {
        buildTargets();
    }

    function dispose() {
        disposeTargets();
        quad.geometry.dispose();
        brightMat.dispose();
        blurMat.dispose();
        compositeMat.dispose();
        renderer.dispose();
    }

    return {
        renderer: renderer,
        scene: scene,
        camera: camera,
        render: render,
        resize: resize,
        setLens: setLens,
        setQuality: setQuality,
        setExposure: setExposure,
        dispose: dispose
    };
}

/** Huỷ hình học, vật liệu và texture của một nhánh cảnh. */
export function disposeTree(root) {
    if (!root) return;
    root.traverse(function (obj) {
        if (obj.geometry) { try { obj.geometry.dispose(); } catch (e) { /* đã huỷ */ } }
        var mats = obj.material ? (Array.isArray(obj.material) ? obj.material : [obj.material]) : [];
        mats.forEach(function (m) {
            if (!m) return;
            Object.keys(m).forEach(function (k) {
                var v = m[k];
                if (v && v.isTexture) { try { v.dispose(); } catch (e) { /* đã huỷ */ } }
            });
            try { m.dispose(); } catch (e) { /* đã huỷ */ }
        });
    });
}
