/* =========================================================================
   aboutme/js/cosmic/deepspace.js — trường sao xa, bụi gần và tinh vân.
   Tất cả là hình học GPU thật (Points + Sprite) trong cùng một cảnh.
   ========================================================================= */

import * as THREE from 'three';
import { glowTexture, nebulaTexture } from './textures.js';

var STAR_VERT = [
    'attribute float aSize;',
    'attribute float aPhase;',
    'attribute vec3 aColor;',
    'uniform float uTime;',
    'uniform float uPixelRatio;',
    'varying vec3 vColor;',
    'varying float vAlpha;',
    'void main() {',
    '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
    '  float tw = 0.72 + 0.28 * sin(uTime * (0.35 + aPhase * 0.9) + aPhase * 31.4);',
    '  vColor = aColor;',
    '  vAlpha = tw;',
    '  float size = aSize * uPixelRatio * (300.0 / max(1.0, -mv.z));',
    '  gl_PointSize = clamp(size, 0.7, 7.5);',
    '  gl_Position = projectionMatrix * mv;',
    '}'
].join('\n');

var STAR_FRAG = [
    'varying vec3 vColor;',
    'varying float vAlpha;',
    'void main() {',
    '  vec2 d = gl_PointCoord - 0.5;',
    '  float r = length(d) * 2.0;',
    '  float core = smoothstep(1.0, 0.0, r);',
    '  float a = pow(core, 2.1) * vAlpha;',
    '  if (a < 0.008) discard;',
    '  gl_FragColor = vec4(vColor * (0.85 + vAlpha * 0.6), a);',
    '}'
].join('\n');

var DUST_VERT = [
    'attribute float aSize;',
    'attribute float aPhase;',
    'attribute float aSpeed;',
    'uniform float uTime;',
    'uniform float uPixelRatio;',
    'uniform float uSpan;',
    'varying float vAlpha;',
    'void main() {',
    '  vec3 p = position;',
    '  p.x = mod(p.x + uTime * aSpeed * 2.4 + 60.0, uSpan) - 60.0;',
    '  p.y += sin(uTime * 0.25 + aPhase * 6.28) * 1.2;',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
    '  vAlpha = 0.16 + 0.3 * (0.5 + 0.5 * sin(uTime * 0.8 + aPhase * 6.28));',
    '  gl_PointSize = clamp(aSize * uPixelRatio * (120.0 / max(1.0, -mv.z)), 0.6, 4.0);',
    '  gl_Position = projectionMatrix * mv;',
    '}'
].join('\n');

var DUST_FRAG = [
    'varying float vAlpha;',
    'void main() {',
    '  vec2 d = gl_PointCoord - 0.5;',
    '  float r = length(d) * 2.0;',
    '  float a = smoothstep(1.0, 0.0, r) * vAlpha;',
    '  if (a < 0.008) discard;',
    '  gl_FragColor = vec4(vec3(0.78, 0.84, 0.96), a);',
    '}'
].join('\n');

function starLayer(count, quality, wide) {
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(count * 3);
    var col = new Float32Array(count * 3);
    var size = new Float32Array(count);
    var phase = new Float32Array(count);
    var palette = [
        new THREE.Color(0xffffff),
        new THREE.Color(0xdfe8ff),
        new THREE.Color(0xc7d6f2),
        new THREE.Color(0xf5efe4),
        new THREE.Color(0xaec4e8)
    ];
    var c = new THREE.Color();
    for (var i = 0; i < count; i++) {
        var x, y, z;
        if (wide) {
            x = -260 + Math.random() * 1700;
            y = -320 + Math.random() * 640;
            z = -760 + Math.random() * 820;
        } else {
            x = -140 + Math.random() * 1460;
            y = -150 + Math.random() * 300;
            z = -420 + Math.random() * 460;
        }
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
        c.copy(palette[i % palette.length]);
        c.multiplyScalar(wide ? .7 + Math.random() * .45 : .85 + Math.random() * .55);
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        size[i] = wide ? .5 + Math.random() * 1.7 : .8 + Math.random() * 3.4;
        phase[i] = Math.random();
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));

    var mat = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, quality.maxDpr) }
        },
        vertexShader: STAR_VERT,
        fragmentShader: STAR_FRAG,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending
    });
    var points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    return { points: points, mat: mat };
}

function dustLayer(count, quality) {
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(count * 3);
    var size = new Float32Array(count);
    var phase = new Float32Array(count);
    var speed = new Float32Array(count);
    var span = 1600;
    for (var i = 0; i < count; i++) {
        pos[i * 3] = Math.random() * span;
        pos[i * 3 + 1] = -22 + Math.random() * 44;
        pos[i * 3 + 2] = -26 + Math.random() * 48;
        size[i] = .5 + Math.random() * 1.6;
        phase[i] = Math.random();
        speed[i] = .3 + Math.random() * 1.4;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1));

    var mat = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, quality.maxDpr) },
            uSpan: { value: span }
        },
        vertexShader: DUST_VERT,
        fragmentShader: DUST_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    var points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    return { points: points, mat: mat };
}

export function createDeepSpace(quality) {
    var group = new THREE.Group();
    group.name = 'deepspace';

    var far = starLayer(quality.stars, quality, true);
    var near = starLayer(Math.round(quality.stars * .22), quality, false);
    var dust = dustLayer(quality.dust, quality);
    group.add(far.points, near.points, dust.points);

    var nebulas = [];
    var hues = [222, 250, 198];
    for (var i = 0; i < quality.nebula; i++) {
        var mat = new THREE.SpriteMaterial({
            map: nebulaTexture(hues[i % hues.length]),
            transparent: true,
            depthWrite: false,
            depthTest: false,
            blending: THREE.AdditiveBlending,
            opacity: .5
        });
        var sp = new THREE.Sprite(mat);
        sp.position.set(120 + i * 380, -40 + i * 60, -520 - i * 60);
        sp.scale.setScalar(760 + i * 180);
        sp.renderOrder = -5;
        group.add(sp);
        nebulas.push(sp);
    }

    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture(),
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        opacity: .12
    }));
    glow.scale.setScalar(900);
    glow.position.set(300, 0, -700);
    glow.renderOrder = -6;
    group.add(glow);

    function update(dt, time) {
        far.mat.uniforms.uTime.value = time;
        near.mat.uniforms.uTime.value = time;
        dust.mat.uniforms.uTime.value = time;
        for (var i = 0; i < nebulas.length; i++) {
            nebulas[i].material.opacity = .34 + .1 * Math.sin(time * .12 + i * 1.7);
            nebulas[i].material.rotation = time * .004 * (i % 2 ? 1 : -1);
        }
    }

    function setPixelRatio(pr) {
        far.mat.uniforms.uPixelRatio.value = pr;
        near.mat.uniforms.uPixelRatio.value = pr;
        dust.mat.uniforms.uPixelRatio.value = pr;
    }

    function dispose() {
        [far, near, dust].forEach(function (layer) {
            layer.points.geometry.dispose();
            layer.mat.dispose();
        });
        nebulas.forEach(function (s) { s.material.dispose(); });
        glow.material.dispose();
    }

    return { group: group, update: update, setPixelRatio: setPixelRatio, dispose: dispose };
}
