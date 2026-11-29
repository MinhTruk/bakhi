/* =========================================================================
   aboutme/js/cosmic/chain.js — chuỗi sao ngang trong không gian 3D.
   Đường cong Catmull-Rom, ống sáng chạy dọc chuỗi, mỗi mục là một ngôi sao
   thật (lõi + quầng + hạt bay quanh). Số ngôi sao = số mục đã xuất bản.
   Toàn bộ quá trình sụp vào hố đen diễn ra bằng shader + phép nội suy,
   không dựng lại cảnh.
   ========================================================================= */

import * as THREE from 'three';
import { glowTexture, glintTexture } from './textures.js';

export var SPACING = 16;

var TUBE_VERT = [
    'varying vec2 vUv;',
    'varying vec3 vWorld;',
    'uniform float uCollapse;',
    'uniform vec3 uHole;',
    'void main() {',
    '  vUv = uv;',
    '  vec3 p = position;',
    '  float c = uCollapse;',
    '  vec3 d = uHole - p;',
    '  p += d * c * 0.9;',
    '  float ang = c * 4.6;',
    '  float s = sin(ang), co = cos(ang);',
    '  vec3 q = p - uHole;',
    '  p = uHole + vec3(q.x * co - q.z * s, q.y * (1.0 - c * 0.86), q.x * s + q.z * co);',
    '  vWorld = p;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
    '}'
].join('\n');

var TUBE_FRAG = [
    'varying vec2 vUv;',
    'uniform float uTime;',
    'uniform float uReveal;',
    'uniform float uOpacity;',
    'uniform vec3 uAccent;',
    'void main() {',
    '  float passed = smoothstep(uReveal + 0.004, uReveal - 0.004, vUv.x);',
    '  float base = mix(0.08, 0.68, passed);',
    '  float head = exp(-pow((vUv.x - uReveal) * 110.0, 2.0));',
    '  float flow = 0.55 + 0.45 * sin(vUv.x * 260.0 - uTime * 5.0);',
    '  vec3 col = mix(vec3(0.62, 0.70, 0.90), vec3(1.0), 0.6);',
    '  col = mix(col, uAccent, 0.16);',
    '  float a = (base * (0.35 + flow * 0.55) + head * 0.85) * uOpacity;',
    '  gl_FragColor = vec4(col * (0.45 + flow * 0.65) + head * 1.4, a);',
    '}'
].join('\n');

var PART_VERT = [
    'attribute vec3 aCenter;',
    'attribute float aRadius;',
    'attribute float aAngle;',
    'attribute float aSpeed;',
    'attribute float aSize;',
    'attribute float aPhase;',
    'attribute float aNode;',
    'uniform float uTime;',
    'uniform float uPixelRatio;',
    'uniform float uActive;',
    'uniform float uCollapse;',
    'uniform vec3 uHole;',
    'varying float vAlpha;',
    'void main() {',
    '  float ang = aAngle + uTime * aSpeed * (1.0 + uCollapse * 7.0);',
    '  float rad = aRadius * (1.0 - uCollapse) * (1.0 + 0.09 * sin(uTime * 0.8 + aPhase * 6.28));',
    '  vec3 p = aCenter + vec3(cos(ang) * rad, sin(ang * 1.31 + aPhase * 6.28) * rad * 0.45, sin(ang) * rad);',
    '  p = mix(p, uHole, uCollapse);',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
    '  float boost = (abs(aNode - uActive) < 0.5) ? 1.7 : 1.0;',
    '  float fade = 1.0 - uCollapse * 0.9;',
    '  vAlpha = boost * fade * (0.4 + 0.6 * (0.5 + 0.5 * sin(uTime * 1.3 + aPhase * 6.28)));',
    '  gl_PointSize = clamp(aSize * boost * uPixelRatio * (150.0 / max(1.0, -mv.z)), 0.7, 6.0);',
    '  gl_Position = projectionMatrix * mv;',
    '}'
].join('\n');

var PART_FRAG = [
    'varying float vAlpha;',
    'void main() {',
    '  vec2 d = gl_PointCoord - 0.5;',
    '  float r = length(d) * 2.0;',
    '  float a = smoothstep(1.0, 0.0, r) * vAlpha;',
    '  if (a < 0.01) discard;',
    '  gl_FragColor = vec4(vec3(0.92, 0.95, 1.0), a);',
    '}'
].join('\n');

function accentOf(entry) {
    return entry && entry.accent ? new THREE.Color(entry.accent) : new THREE.Color(0xf4f7ff);
}

export function createChain(entries, quality) {
    var n = entries.length;
    var group = new THREE.Group();
    group.name = 'chain';

    var nodePoints = [];
    for (var i = 0; i < n; i++) {
        nodePoints.push(new THREE.Vector3(
            (i + 1) * SPACING,
            Math.sin(i * .82 + .4) * 3.4 + Math.sin(i * 2.1) * 1.3,
            Math.cos(i * .63 + .2) * 5.2 - 3.0
        ));
    }
    var endPoint = new THREE.Vector3(
        (n + 1) * SPACING + 16,
        Math.sin(n * .82) * 1.4,
        Math.cos(n * .63) * 2.4 - 4.0
    );
    var startPoint = new THREE.Vector3(-SPACING * 1.35, 2.0, 6.0);

    var curvePoints = [startPoint].concat(nodePoints, [endPoint]);
    var curve = new THREE.CatmullRomCurve3(curvePoints, false, 'catmullrom', .36);

    var tubeGeo = new THREE.TubeGeometry(curve, Math.max(180, n * 32), .12, 5, false);
    var tubeMat = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uReveal: { value: 0 },
            uOpacity: { value: 1 },
            uCollapse: { value: 0 },
            uHole: { value: endPoint.clone() },
            uAccent: { value: new THREE.Color(0x9fb4dc) }
        },
        vertexShader: TUBE_VERT,
        fragmentShader: TUBE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    var tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.frustumCulled = false;
    group.add(tube);

    /* Quầng mờ quanh dây sáng, giúp đường nối có độ dày trong không gian. */
    var tubeGlow = new THREE.Mesh(
        new THREE.TubeGeometry(curve, Math.max(120, n * 20), .42, 4, false),
        new THREE.MeshBasicMaterial({
            color: 0x93a9d6, transparent: true, opacity: .055,
            blending: THREE.AdditiveBlending, depthWrite: false
        })
    );
    tubeGlow.frustumCulled = false;
    group.add(tubeGlow);

    var glowMap = glowTexture();
    var glintMap = glintTexture();
    var nodes = [];
    var hits = [];

    function makeNode(index, point, entry) {
        var node = new THREE.Group();
        node.position.copy(point);
        var accent = accentOf(entry);
        var size = entry ? entry.star_size : 1;
        var strength = entry ? entry.glow : 1;

        var halo = new THREE.Sprite(new THREE.SpriteMaterial({
            map: glowMap, color: accent.clone().lerp(new THREE.Color(0xffffff), .45),
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            opacity: .12 * strength
        }));
        halo.scale.setScalar(10 * size);
        halo.renderOrder = 1;
        node.add(halo);

        var glow = new THREE.Sprite(new THREE.SpriteMaterial({
            map: glowMap, color: accent.clone().lerp(new THREE.Color(0xffffff), .35),
            transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
            opacity: .9 * strength
        }));
        glow.scale.setScalar(3.2 * size);
        glow.renderOrder = 2;
        node.add(glow);

        var coreMat = new THREE.MeshBasicMaterial({ color: accent.clone().lerp(new THREE.Color(0xffffff), .6) });
        var core = new THREE.Mesh(new THREE.IcosahedronGeometry(.78 * size, 1), coreMat);
        core.renderOrder = 3;
        node.add(core);

        var glint = new THREE.Sprite(new THREE.SpriteMaterial({
            map: glintMap, color: 0xffffff, transparent: true, depthWrite: false,
            blending: THREE.AdditiveBlending, opacity: .22 * strength
        }));
        glint.scale.setScalar(4.4 * size);
        glint.renderOrder = 4;
        node.add(glint);

        var hit = new THREE.Mesh(
            new THREE.SphereGeometry(2.6 * size, 8, 6),
            new THREE.MeshBasicMaterial({ visible: false })
        );
        hit.userData.nodeIndex = index;
        node.add(hit);
        hits.push(hit);

        group.add(node);
        return {
            index: index,
            group: node,
            halo: halo,
            glow: glow,
            glint: glint,
            core: core,
            base: point.clone(),
            size: size,
            strength: strength,
            accent: accent,
            baseOp: {
                halo: halo.material.opacity,
                glow: glow.material.opacity,
                glint: glint.material.opacity
            }
        };
    }

    for (var k = 0; k < n; k++) nodes.push(makeNode(k, nodePoints[k], entries[k]));

    /* Nút END: ngôi sao cuối sẽ trở thành hố đen. */
    var endNode = makeNode(-1, endPoint, { star_size: 1.35, glow: 1.2, accent: '' });
    endNode.group.name = 'end-node';

    /* Hạt bay quanh từng ngôi sao — một Points duy nhất cho cả chuỗi. */
    var perNode = Math.max(8, quality.orbit);
    var total = n * perNode;
    var center = new Float32Array(total * 3);
    var radius = new Float32Array(total);
    var angle = new Float32Array(total);
    var speed = new Float32Array(total);
    var psize = new Float32Array(total);
    var pphase = new Float32Array(total);
    var pnode = new Float32Array(total);
    var at = 0;
    for (var a = 0; a < n; a++) {
        for (var b = 0; b < perNode; b++) {
            var pnt = nodePoints[a];
            center[at * 3] = pnt.x; center[at * 3 + 1] = pnt.y; center[at * 3 + 2] = pnt.z;
            radius[at] = 1.8 + Math.random() * (2.4 + nodes[a].size * 2.4);
            angle[at] = Math.random() * Math.PI * 2;
            speed[at] = (.18 + Math.random() * .5) * (b % 2 ? 1 : -1);
            psize[at] = .8 + Math.random() * 1.8;
            pphase[at] = Math.random();
            pnode[at] = a;
            at++;
        }
    }
    var partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    partGeo.setAttribute('aCenter', new THREE.BufferAttribute(center, 3));
    partGeo.setAttribute('aRadius', new THREE.BufferAttribute(radius, 1));
    partGeo.setAttribute('aAngle', new THREE.BufferAttribute(angle, 1));
    partGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1));
    partGeo.setAttribute('aSize', new THREE.BufferAttribute(psize, 1));
    partGeo.setAttribute('aPhase', new THREE.BufferAttribute(pphase, 1));
    partGeo.setAttribute('aNode', new THREE.BufferAttribute(pnode, 1));
    partGeo.boundingSphere = new THREE.Sphere(endPoint.clone().multiplyScalar(.5), 4000);

    var partMat = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, quality.maxDpr) },
            uActive: { value: -1 },
            uCollapse: { value: 0 },
            uHole: { value: endPoint.clone() }
        },
        vertexShader: PART_VERT,
        fragmentShader: PART_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    var particles = new THREE.Points(partGeo, partMat);
    particles.frustumCulled = false;
    group.add(particles);

    var activation = new Array(n).fill(0);
    var collapseNodes = [];

    function setActivation(index, weight, active) {
        if (index < 0 || index >= nodes.length) return;
        activation[index] = weight;
        var node = nodes[index];
        var b = weight;
        node.glow.scale.setScalar(3.2 * node.size * (.75 + b * .95));
        node.glow.material.opacity = Math.min(1, (.16 + b * .84) * node.strength);
        node.halo.scale.setScalar(10 * node.size * (.8 + b * .5));
        node.halo.material.opacity = Math.min(.4, (.02 + b * .22) * node.strength);
        node.glint.scale.setScalar(4.4 * node.size * (.7 + b * .65));
        node.glint.material.opacity = Math.min(.8, (.04 + b * .5) * node.strength);
        node.core.scale.setScalar(.75 + b * .8);
    }

    function setActive(index) { partMat.uniforms.uActive.value = index; }

    function setReveal(value) { tubeMat.uniforms.uReveal.value = value; }

    function setCollapse(t) {
        var c = Math.min(1, Math.max(0, t));
        tubeMat.uniforms.uCollapse.value = c;
        tubeMat.uniforms.uOpacity.value = 1 - c * .55;
        partMat.uniforms.uCollapse.value = c;

        collapseNodes.length = 0;
        for (var i = 0; i < nodes.length; i++) collapseNodes.push(nodes[i]);
        collapseNodes.push(endNode);

        for (var j = 0; j < collapseNodes.length; j++) {
            var node = collapseNodes[j];
            var e = Math.min(1, Math.max(0, (c - j * .012) / .9));
            var from = node.base;
            var dir = endPoint.clone().sub(from);
            var swirl = new THREE.Vector3(
                Math.cos(e * 6 + j) * 4,
                Math.sin(e * 5 + j) * 3,
                Math.sin(e * 6 + j) * 4
            ).multiplyScalar(e);
            node.group.position.copy(from).addScaledVector(dir, e * e).add(swirl);
            var s = 1 - e * .82;
            node.group.scale.setScalar(Math.max(.05, s));
            node.glow.material.opacity = node.baseOp.glow * (1 - e);
            node.halo.material.opacity = node.baseOp.halo * (1 - e);
            node.glint.material.opacity = node.baseOp.glint * (1 - e);
        }
    }

    function reset() {
        for (var i = 0; i < nodes.length; i++) {
            nodes[i].group.position.copy(nodes[i].base);
            nodes[i].group.scale.setScalar(1);
            setActivation(i, 0, false);
        }
        endNode.group.position.copy(endNode.base);
        endNode.group.scale.setScalar(1);
        var all = nodes.concat([endNode]);
        for (var j = 0; j < all.length; j++) {
            all[j].glow.material.opacity = all[j].baseOp.glow;
            all[j].halo.material.opacity = all[j].baseOp.halo;
            all[j].glint.material.opacity = all[j].baseOp.glint;
        }
        tubeMat.uniforms.uCollapse.value = 0;
        tubeMat.uniforms.uOpacity.value = 1;
        partMat.uniforms.uCollapse.value = 0;
    }

    function update(time) {
        tubeMat.uniforms.uTime.value = time;
        partMat.uniforms.uTime.value = time;
    }

    function setPixelRatio(pr) {
        partMat.uniforms.uPixelRatio.value = pr;
    }

    function dispose() {
        group.traverse(function (obj) {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        });
    }

    return {
        group: group,
        nodes: nodes,
        hits: hits,
        endNode: endNode,
        endPoint: endPoint,
        startPoint: startPoint,
        nodePoints: nodePoints,
        update: update,
        setActivation: setActivation,
        setActive: setActive,
        setReveal: setReveal,
        setCollapse: setCollapse,
        reset: reset,
        setPixelRatio: setPixelRatio,
        dispose: dispose
    };
}
