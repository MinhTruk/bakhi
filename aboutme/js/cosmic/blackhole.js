/* =========================================================================
   aboutme/js/cosmic/blackhole.js — hố đen theo hướng tham chiếu SLX.
   Chân trời sự kiện đen tuyệt đối, đĩa bồi tụ trắng bạc nhiều lớp, vòng
   photon, hai cung sáng bị bẻ cong, bụi xoáy và các ngôi sao thông tin
   bay quanh trong không gian 3D. Lensing nằm ở hậu kỳ (stage.js).
   ========================================================================= */

import * as THREE from 'three';
import { glowTexture, hazeTexture } from './textures.js';

var DISK_VERT = [
    'varying vec2 vLocal;',
    'void main() {',
    '  vLocal = position.xy;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
].join('\n');

var DISK_FRAG = [
    'varying vec2 vLocal;',
    'uniform float uTime;',
    'uniform float uGain;',
    'uniform float uInner;',
    'uniform float uOuter;',
    'uniform vec3 uTint;',
    'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float noise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),',
    '             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'float fbm(vec2 p) {',
    '  float v = 0.0; float a = 0.5;',
    '  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }',
    '  return v;',
    '}',
    'void main() {',
    '  float r = length(vLocal);',
    '  float t = (r - uInner) / (uOuter - uInner);',
    '  if (t < 0.0 || t > 1.0) discard;',
    '  float ang = atan(vLocal.y, vLocal.x);',
    '  float swirl = ang + uTime * 0.10 * (3.0 / (t + 0.35)) + 4.2 * (1.0 - t);',
    '  vec2 q = vec2(cos(swirl), sin(swirl)) * (1.5 + t * 6.4);',
    '  float n = fbm(q * 1.8 + vec2(0.0, uTime * 0.06));',
    '  float bands = 0.55 + 0.45 * sin(t * 58.0 - uTime * 1.15 + n * 5.0);',
    '  float radial = smoothstep(0.0, 0.055, t) * (1.0 - smoothstep(0.62, 1.0, t));',
    '  float dop = 0.70 + 0.44 * cos(ang - 0.7);',
    '  float bright = (0.10 + n * 0.78 + bands * 0.20) * dop;',
    '  vec3 col = mix(vec3(0.52, 0.66, 0.96), vec3(1.0), smoothstep(0.12, 0.78, n));',
    '  col += uTint * 0.10;',
    '  col += vec3(0.05, 0.07, 0.12) * bands;',
    '  float a = radial * (0.14 + n * 0.5) * 0.78;',
    '  gl_FragColor = vec4(col * bright * uGain, a);',
    '}'
].join('\n');

var ARC_FRAG = [
    'varying vec2 vLocal;',
    'uniform float uGain;',
    'uniform float uInner;',
    'uniform float uOuter;',
    'void main() {',
    '  float r = length(vLocal);',
    '  float t = (r - uInner) / (uOuter - uInner);',
    '  if (t < 0.0 || t > 1.0) discard;',
    '  float a = smoothstep(0.0, 0.22, t) * (1.0 - smoothstep(0.5, 1.0, t));',
    '  gl_FragColor = vec4(vec3(0.94, 0.97, 1.0) * a * uGain, a * 0.55 * uGain);',
    '}'
].join('\n');

var RING_FRAG = [
    'varying vec2 vUv;',
    'uniform float uGain;',
    'uniform float uR;',
    'void main() {',
    '  vec2 p = (vUv - 0.5) * 2.0;',
    '  float r = length(p);',
    '  float ring = exp(-pow((r - uR) / 0.014, 2.0));',
    '  float bloom = exp(-pow((r - uR) / 0.10, 2.0)) * 0.22;',
    '  float a = (ring * 1.25 + bloom) * uGain;',
    '  gl_FragColor = vec4(vec3(1.0, 0.98, 0.94) * a, a);',
    '}'
].join('\n');
var RING_VERT = [
    'varying vec2 vUv;',
    'void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'
].join('\n');

var DUST_VERT = [
    'attribute float aRadius;',
    'attribute float aAngle;',
    'attribute float aSpeed;',
    'attribute float aY;',
    'attribute float aSize;',
    'attribute float aPhase;',
    'uniform float uTime;',
    'uniform float uPixelRatio;',
    'uniform float uGain;',
    'varying float vAlpha;',
    'void main() {',
    '  float life = mod(aRadius - uTime * aSpeed, 26.0);',
    '  float r = 4.6 + life;',
    '  float ang = aAngle + uTime * aSpeed * 0.42 + life * 0.22;',
    '  vec3 p = vec3(cos(ang) * r, aY * (0.35 + life / 30.0), sin(ang) * r * 0.82);',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
    '  vAlpha = (0.10 + 0.5 * (1.0 - life / 26.0)) * uGain;',
    '  gl_PointSize = clamp(aSize * uPixelRatio * (120.0 / max(1.0, -mv.z)), 0.6, 4.5);',
    '  gl_Position = projectionMatrix * mv;',
    '}'
].join('\n');
var DUST_FRAG = [
    'varying float vAlpha;',
    'void main() {',
    '  vec2 d = gl_PointCoord - 0.5;',
    '  float r = length(d) * 2.0;',
    '  float a = smoothstep(1.0, 0.0, r) * vAlpha;',
    '  if (a < 0.01) discard;',
    '  gl_FragColor = vec4(vec3(0.86, 0.9, 1.0), a);',
    '}'
].join('\n');

function ringMaterial(inner, outer, tint) {
    return new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uGain: { value: 1 },
            uInner: { value: inner },
            uOuter: { value: outer },
            uTint: { value: tint }
        },
        vertexShader: DISK_VERT,
        fragmentShader: DISK_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
    });
}

function arcMaterial(inner, outer) {
    return new THREE.ShaderMaterial({
        uniforms: {
            uGain: { value: 1 },
            uInner: { value: inner },
            uOuter: { value: outer }
        },
        vertexShader: DISK_VERT,
        fragmentShader: ARC_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
    });
}

export function createBlackHole(position, entries, quality) {
    var root = new THREE.Group();
    root.name = 'blackhole';
    root.position.copy(position);
    root.visible = false;

    var pivot = new THREE.Group();
    root.add(pivot);

    var HORIZON = 4.4;
    var horizon = new THREE.Mesh(
        new THREE.SphereGeometry(HORIZON, 48, 32),
        new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    horizon.renderOrder = 2;
    pivot.add(horizon);

    /* Đĩa bồi tụ: nhiều lớp mỏng, mỗi lớp một quỹ đạo hơi khác nhau. */
    var diskGroup = new THREE.Group();
    diskGroup.rotation.x = .22;
    pivot.add(diskGroup);
    var disks = [];
    var layers = quality.diskLayers;
    for (var i = 0; i < layers; i++) {
        var inner = 5.3 + i * .35;
        var outer = 13.5 + i * 1.1;
        var tint = new THREE.Color(i % 2 ? 0x9fc4ff : 0xffffff).multiplyScalar(.55);
        var mat = ringMaterial(inner, outer, tint);
        mat.uniforms.uGain.value = i === 0 ? .85 : .42;
        var geo = new THREE.RingGeometry(inner, outer, quality.diskSegments, 1);
        var mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.y = (i - (layers - 1) / 2) * .38;
        mesh.renderOrder = 1;
        diskGroup.add(mesh);
        disks.push(mesh);

        if (i === 0) {
            var rim = new THREE.Mesh(
                new THREE.RingGeometry(5.22, 5.72, quality.diskSegments, 1),
                new THREE.MeshBasicMaterial({
                    color: 0xf2f7ff, transparent: true, opacity: .34,
                    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
                })
            );
            rim.rotation.x = -Math.PI / 2;
            rim.position.y = -.02;
            rim.renderOrder = 2;
            diskGroup.add(rim);
        }
    }

    /* Hai cung bị bẻ cong phía trên và dưới chân trời. */
    var arcs = [];
    [[Math.PI / 2, 1.15], [-Math.PI / 2, 1.05]].forEach(function (cfg, idx) {
        var geo = new THREE.RingGeometry(6.1, 10.2, 110, 1, cfg[0] - cfg[1] / 2, cfg[1]);
        var mat = arcMaterial(6.1, 10.2);
        mat.uniforms.uGain.value = .32;
        var mesh = new THREE.Mesh(geo, mat);
        mesh.position.z = .6 + idx * .02;
        mesh.renderOrder = 3;
        pivot.add(mesh);
        arcs.push(mesh);

        var wideGeo = new THREE.RingGeometry(5.9, 11.6, 110, 1, cfg[0] - cfg[1] * .7, cfg[1] * 1.4);
        var wideMat = arcMaterial(5.9, 11.6);
        wideMat.uniforms.uGain.value = .08;
        var wide = new THREE.Mesh(wideGeo, wideMat);
        wide.position.z = .4;
        wide.renderOrder = 2;
        pivot.add(wide);
        arcs.push(wide);
    });

    /* Vòng photon: luôn hướng về camera. */
    var ringMat = new THREE.ShaderMaterial({
        uniforms: { uGain: { value: 0 }, uR: { value: 0.36 } },
        vertexShader: RING_VERT,
        fragmentShader: RING_FRAG,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending
    });
    var photon = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), ringMat);
    photon.renderOrder = 5;
    photon.frustumCulled = false;
    pivot.add(photon);

    var haze = new THREE.Sprite(new THREE.SpriteMaterial({
        map: hazeTexture(),
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
        opacity: 0
    }));
    haze.scale.setScalar(34);
    haze.renderOrder = 0;
    pivot.add(haze);

    /* Bụi xoáy vào chân trời. */
    var dustCount = Math.round(quality.dust * 1.4);
    var dpos = new Float32Array(dustCount * 3);
    var dRadius = new Float32Array(dustCount);
    var dAngle = new Float32Array(dustCount);
    var dSpeed = new Float32Array(dustCount);
    var dY = new Float32Array(dustCount);
    var dSize = new Float32Array(dustCount);
    var dPhase = new Float32Array(dustCount);
    for (var d = 0; d < dustCount; d++) {
        dRadius[d] = Math.random() * 26;
        dAngle[d] = Math.random() * Math.PI * 2;
        dSpeed[d] = .5 + Math.random() * 1.6;
        dY[d] = (Math.random() - .5) * 7;
        dSize[d] = .6 + Math.random() * 1.6;
        dPhase[d] = Math.random();
    }
    var dgeo = new THREE.BufferGeometry();
    dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
    dgeo.setAttribute('aRadius', new THREE.BufferAttribute(dRadius, 1));
    dgeo.setAttribute('aAngle', new THREE.BufferAttribute(dAngle, 1));
    dgeo.setAttribute('aSpeed', new THREE.BufferAttribute(dSpeed, 1));
    dgeo.setAttribute('aY', new THREE.BufferAttribute(dY, 1));
    dgeo.setAttribute('aSize', new THREE.BufferAttribute(dSize, 1));
    dgeo.setAttribute('aPhase', new THREE.BufferAttribute(dPhase, 1));
    var dmat = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, quality.maxDpr) },
            uGain: { value: 0 }
        },
        vertexShader: DUST_VERT,
        fragmentShader: DUST_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    var dust = new THREE.Points(dgeo, dmat);
    dust.frustumCulled = false;
    dust.renderOrder = 4;
    pivot.add(dust);

    /* Ngôi sao thông tin bay quanh hố đen. */
    var map = glowTexture();
    var infos = [];
    var infoHits = [];
    var n = entries.length;
    for (var s = 0; s < n; s++) {
        var entry = entries[s];
        var accent = entry.accent ? new THREE.Color(entry.accent) : new THREE.Color(0xe9f0ff);
        var g = new THREE.Group();
        var size = Math.min(1.5, entry.star_size || 1);

        var halo = new THREE.Sprite(new THREE.SpriteMaterial({
            map: map, color: accent.clone().lerp(new THREE.Color(0xffffff), .4),
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            opacity: .5
        }));
        halo.scale.setScalar(4.4 * size);
        g.add(halo);

        var coreMat = new THREE.MeshBasicMaterial({
            color: accent.clone().lerp(new THREE.Color(0xffffff), .55),
            transparent: true,
            opacity: 1
        });
        var core = new THREE.Mesh(new THREE.IcosahedronGeometry(.5 * size, 1), coreMat);
        g.add(core);

        var hit = new THREE.Mesh(
            new THREE.SphereGeometry(2.6 * size, 8, 6),
            new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.userData.infoIndex = s;
        g.add(hit);
        infoHits.push(hit);

        var moons = [];
        var moonCount = quality.level === 'low' ? 0 : (quality.level === 'high' ? 4 : 2);
        for (var m = 0; m < moonCount; m++) {
            var moon = new THREE.Sprite(new THREE.SpriteMaterial({
                map: map, color: 0xdfe8ff, transparent: true, depthWrite: false,
                blending: THREE.AdditiveBlending, opacity: .35
            }));
            moon.scale.setScalar(.9 + Math.random() * .6);
            g.add(moon);
            moons.push({
                sprite: moon,
                radius: 2 + Math.random() * 1.6,
                phase: Math.random() * Math.PI * 2,
                speed: .4 + Math.random() * .8,
                tilt: Math.random() * Math.PI
            });
        }

        var radius = 15 + (s % 3) * 5 + (s % 2) * 2.5;
        var baseAngle = (s / Math.max(1, n)) * Math.PI * 2 + .4;
        pivot.add(g);

        infos.push({
            index: s,
            group: g,
            halo: halo,
            core: core,
            moons: moons,
            radius: radius,
            baseAngle: baseAngle,
            height: Math.sin(s * 1.9) * 7.5,
            speed: .045 + (s % 4) * .012,
            phase: s * 1.37,
            selected: false
        });
    }

    var reveal = 0;
    var selected = -1;

    function setReveal(t) {
        reveal = Math.max(0, Math.min(1, t));
        root.visible = reveal > .001;
        root.scale.setScalar(.62 + reveal * .38);
        disks.forEach(function (mesh) {
            var base = mesh.userData.gain || (mesh.material.uniforms.uGain.value > .7 ? 1 : .55);
            mesh.userData.gain = base;
            mesh.material.uniforms.uGain.value = base * reveal;
        });
        arcs.forEach(function (mesh) {
            if (mesh.userData.baseGain == null) mesh.userData.baseGain = mesh.material.uniforms.uGain.value;
            mesh.material.uniforms.uGain.value = mesh.userData.baseGain * reveal;
        });
        dmat.uniforms.uGain.value = reveal;
        haze.material.opacity = .07 * reveal;
        ringMat.uniforms.uGain.value = reveal;
        infos.forEach(function (info) {
            info.halo.material.opacity = .5 * reveal;
            info.core.material.opacity = reveal;
            info.moons.forEach(function (m) { m.sprite.material.opacity = .35 * reveal; });
        });
    }

    function select(index) {
        selected = index;
        infos.forEach(function (info) {
            info.selected = info.index === index;
            info.halo.material.opacity = (info.selected ? .95 : .42) * reveal;
            info.core.scale.setScalar(info.selected ? 1.7 : 1);
            info.halo.scale.setScalar((info.selected ? 7.5 : 4.4) * Math.min(1.5, (entries[info.index] && entries[info.index].star_size) || 1));
        });
    }

    function update(dt, time, camera) {
        if (!root.visible) return;
        dmat.uniforms.uTime.value = time;
        disks.forEach(function (mesh) { mesh.material.uniforms.uTime.value = time; });
        photon.quaternion.copy(camera.quaternion);

        for (var i = 0; i < infos.length; i++) {
            var info = infos[i];
            if (!info.selected) {
                var ang = info.baseAngle + time * info.speed;
                info.group.position.set(
                    Math.cos(ang) * info.radius,
                    info.height + Math.sin(time * .32 + info.phase) * 1.1,
                    Math.sin(ang) * info.radius
                );
            }
            for (var m = 0; m < info.moons.length; m++) {
                var moon = info.moons[m];
                var ma = moon.phase + time * moon.speed;
                moon.sprite.position.set(
                    Math.cos(ma) * moon.radius,
                    Math.sin(ma) * moon.radius * Math.cos(moon.tilt) * .6,
                    Math.sin(ma) * moon.radius
                );
            }
            if (info.selected) {
                var pulse = 1.6 + Math.sin(time * 2.2) * .18;
                info.core.scale.setScalar(pulse);
            }
        }
    }

    function infoWorldPosition(index, target) {
        var info = infos[index];
        if (!info) return null;
        info.group.getWorldPosition(target);
        return target;
    }

    function setPixelRatio(pr) { dmat.uniforms.uPixelRatio.value = pr; }

    function dispose() {
        root.traverse(function (obj) {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        });
    }

    return {
        root: root,
        pivot: pivot,
        horizon: horizon,
        infoHits: infoHits,
        infos: infos,
        setReveal: setReveal,
        select: select,
        update: update,
        infoWorldPosition: infoWorldPosition,
        setPixelRatio: setPixelRatio,
        dispose: dispose
    };
}
