/* =========================================================================
   aboutme/js/cosmic/media.js — media của ngôi sao thành vật thể 3D.
   Ảnh/GIF/video nằm trên các mặt phẳng có texture, giữ đúng tỉ lệ gốc,
   luôn hướng về camera, chỉ tải khi ngôi sao được mở và được huỷ khi đóng.
   GIF được vẽ lại qua canvas để giữ hoạt ảnh; nếu canvas bị chặn CORS thì
   dùng khung hình tĩnh (GIF vẫn chạy trong khung thông tin HTML).
   ========================================================================= */

import * as THREE from 'three';

export function createMediaField(scene, quality) {
    var group = new THREE.Group();
    group.name = 'media-field';
    group.visible = false;
    scene.add(group);

    var loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    var frameGeo = new THREE.PlaneGeometry(1, 1);
    var frameMat = new THREE.MeshBasicMaterial({ color: 0x05070d, transparent: true, opacity: .9, side: THREE.DoubleSide });
    var edgeMat = new THREE.MeshBasicMaterial({ color: 0x8fa6cf, transparent: true, opacity: .22, side: THREE.DoubleSide });

    var items = [];
    var token = 0;

    function clear() {
        token++;
        items.forEach(function (item) {
            group.remove(item.root);
            if (item.video) {
                try { item.video.pause(); } catch (e) { /* chưa phát */ }
                item.video.removeAttribute('src');
                try { item.video.load(); } catch (e) { /* trình duyệt cũ */ }
                if (item.video.parentNode) item.video.parentNode.removeChild(item.video);
            }
            if (item.canvas) {
                if (item.gifTimer) clearInterval(item.gifTimer);
                item.canvas.width = item.canvas.height = 1;
            }
            if (item.texture) item.texture.dispose();
            if (item.material) item.material.dispose();
            if (item.frame) item.frame.material.dispose();
            if (item.edge) item.edge.material.dispose();
        });
        items = [];
        group.visible = false;
        group.clear();
    }

    function boundsFor(width, height) {
        var aspect = width > 0 && height > 0 ? width / height : 4 / 3;
        var h = 6.0;
        var w = h * aspect;
        if (w > 9.4) { w = 9.4; h = w / aspect; }
        if (w < 3.2) { w = 3.2; h = w / aspect; }
        if (h > 7.2) { h = 7.2; w = h * aspect; }
        return { w: w, h: h };
    }

    function makeItem(entry, media, index, camera, anchor, offsetX) {
        var root = new THREE.Group();
        var size = boundsFor(media.width, media.height);

        var frame = new THREE.Mesh(frameGeo, frameMat.clone());
        frame.scale.set(size.w + .34, size.h + .34, 1);
        frame.position.z = -.03;
        root.add(frame);

        var edge = new THREE.Mesh(frameGeo, edgeMat.clone());
        edge.scale.set(size.w + .5, size.h + .5, 1);
        edge.position.z = -.06;
        root.add(edge);

        var material = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        var plane = new THREE.Mesh(frameGeo, material);
        plane.scale.set(size.w, size.h, 1);
        root.add(plane);

        root.quaternion.copy(camera.quaternion);
        root.scale.setScalar(.001);
        group.add(root);

        var item = {
            root: root,
            plane: plane,
            frame: frame,
            edge: edge,
            material: material,
            texture: null,
            video: null,
            canvas: null,
            gifTimer: 0,
            born: performance.now(),
            index: index,
            anchor: anchor.clone(),
            offsetX: offsetX,
            offsetY: 4.6 + (index % 2) * .35
        };
        items.push(item);

        if (media.kind === 'video') {
            attachVideo(item, media.url);
        } else if (/\.gif(\?|#|$)/i.test(media.url)) {
            attachGif(item, media.url);
        } else {
            attachImage(item, media.url);
        }
        return item;
    }

    function applyTexture(item, texture) {
        if (!texture) return;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        item.texture = texture;
        item.material.map = texture;
        item.material.needsUpdate = true;
    }

    function attachImage(item, url) {
        var mine = token;
        loader.load(url, function (tex) {
            if (mine !== token) { tex.dispose(); return; }
            applyTexture(item, tex);
        }, undefined, function () {
            item.material.opacity = 0;
        });
    }

    function attachVideo(item, url) {
        var video = document.createElement('video');
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.crossOrigin = 'anonymous';
        video.preload = 'metadata';
        video.className = 'bkc-video-src';
        video.setAttribute('aria-hidden', 'true');
        video.src = url;
        document.body.appendChild(video);
        item.video = video;
        try {
            var tex = new THREE.VideoTexture(video);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            applyTexture(item, tex);
        } catch (e) { /* không có video texture */ }
        var play = video.play();
        if (play && play.catch) play.catch(function () { /* chờ người dùng */ });
    }

    function attachGif(item, url) {
        var img = new Image();
        img.crossOrigin = 'anonymous';
        var mine = token;
        img.onload = function () {
            if (mine !== token) return;
            var scale = Math.min(1, 640 / Math.max(1, img.naturalWidth));
            var canvas = document.createElement('canvas');
            canvas.width = Math.max(2, Math.round(img.naturalWidth * scale));
            canvas.height = Math.max(2, Math.round(img.naturalHeight * scale));
            var ctx = canvas.getContext('2d');
            try {
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                ctx.getImageData(0, 0, 1, 1);
            } catch (e) {
                /* canvas bị nhiễm CORS: dùng texture tĩnh */
                attachImage(item, url);
                return;
            }
            var tex = new THREE.CanvasTexture(canvas);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            applyTexture(item, tex);
            item.canvas = canvas;
            item.gifTimer = setInterval(function () {
                if (!item.canvas) return;
                try {
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    tex.needsUpdate = true;
                } catch (e) { /* dừng cập nhật */ }
            }, 90);
        };
        img.onerror = function () { /* giữ khung trống */ };
        img.src = url;
    }

    function show(entry, anchor, camera) {
        clear();
        var media = entry && Array.isArray(entry.media) ? entry.media.slice(0, quality.media) : [];
        if (!media.length) return;
        group.visible = true;
        var widths = media.map(function (m) {
            var b = boundsFor(m.width, m.height);
            return b.w + 1.3;
        });
        var total = widths.reduce(function (a, b) { return a + b; }, 0);
        var cursor = -total / 2;
        for (var i = 0; i < media.length; i++) {
            makeItem(entry, media[i], i, camera, anchor, cursor + widths[i] / 2);
            cursor += widths[i];
        }
    }

    function hide() {
        clear();
    }

    var _right = new THREE.Vector3();
    var _up = new THREE.Vector3();
    var _dir = new THREE.Vector3();

    function update(dt, time, camera) {
        if (!group.visible) return;
        var now = performance.now();
        _right.setFromMatrixColumn(camera.matrixWorld, 0);
        _up.setFromMatrixColumn(camera.matrixWorld, 1);
        camera.getWorldDirection(_dir);
        for (var i = 0; i < items.length; i++) {
            var item = items[i];
            var age = (now - item.born) / 1000;
            var e = Math.min(1, age / .5);
            var ease = 1 - Math.pow(1 - e, 3);
            var s = .82 + .18 * ease + Math.sin(time * .8 + i) * .006;
            item.root.scale.setScalar(ease * s);
            item.material.opacity = Math.min(1, ease * 1.1);
            item.root.quaternion.copy(camera.quaternion);
            item.root.position.copy(item.anchor)
                .addScaledVector(_right, item.offsetX)
                .addScaledVector(_up, item.offsetY + Math.sin(time * .55 + i * 1.3) * .14)
                .addScaledVector(_dir, -1.6);
        }
    }

    function setPixelRatio() { /* texture không phụ thuộc DPR */ }

    function dispose() {
        clear();
        frameGeo.dispose();
        frameMat.dispose();
        edgeMat.dispose();
        if (group.parent) group.parent.remove(group);
    }

    return {
        group: group,
        show: show,
        hide: hide,
        update: update,
        setPixelRatio: setPixelRatio,
        dispose: dispose
    };
}
