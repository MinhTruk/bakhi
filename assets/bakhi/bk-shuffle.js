/* =========================================================================
   Bá Khí — bk-shuffle.js
   MỘT module xáo trộn dùng chung cho mọi trang trắc nghiệm.

   - Fisher-Yates (không dùng sort(() => Math.random() - 0.5)).
   - Không bao giờ sửa mảng/đối tượng gốc: luôn trả bản sao.
   - Đáp án đúng đi theo phương án: mỗi phương án có id riêng, nên xáo trộn
     không làm sai đáp án. Với ngân hàng cũ dùng chỉ số (answer: 2) thì
     shuffleOptions() chuyển chỉ số sang đúng vị trí mới.
   - Không phụ thuộc DOM. Không tự xáo trộn khi render.

   Công khai: window.BKShuffle
     .shuffleArray(list)        → mảng mới đã xáo trộn
     .shuffleQuestions(list)    → mảng câu hỏi mới + options đã sao chép
     .shuffleOptions(question)  → bản sao câu hỏi với options đã xáo trộn
   ========================================================================= */
(function (global) {
    'use strict';

    if (global.BKShuffle) return;

    function isArray(v) { return Object.prototype.toString.call(v) === '[object Array]'; }

    /** Fisher-Yates trên bản sao. Trả mảng rỗng khi đầu vào không hợp lệ. */
    function shuffleArray(list) {
        if (!isArray(list)) return [];
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
        return a;
    }

    function copyQuestion(q) {
        var out = {};
        for (var k in q) if (Object.prototype.hasOwnProperty.call(q, k)) out[k] = q[k];
        if (isArray(q.options)) {
            out.options = q.options.map(function (o) {
                if (o && typeof o === 'object') {
                    var c = {};
                    for (var kk in o) if (Object.prototype.hasOwnProperty.call(o, kk)) c[kk] = o[kk];
                    return c;
                }
                return o;
            });
        }
        return out;
    }

    /** Sao chép rồi xáo trộn thứ tự câu. ID và nội dung giữ nguyên. */
    function shuffleQuestions(list) {
        if (!isArray(list)) return [];
        return shuffleArray(list.map(copyQuestion));
    }

    /**
     * Bản sao câu hỏi với thứ tự phương án mới.
     * - answer là id phương án → không cần đổi gì.
     * - answer là chỉ số (dữ liệu cũ) → tính lại chỉ số theo vị trí mới.
     */
    function shuffleOptions(question) {
        if (!question || !isArray(question.options)) return null;
        var out = copyQuestion(question);
        var old = question.options;
        var picked = null;
        if (typeof question.answer === 'number' && question.answer >= 0 && question.answer < old.length) {
            picked = old[question.answer];
        }
        out.options = shuffleArray(out.options);
        if (picked !== null && typeof out.answer === 'number') {
            var at = -1;
            for (var i = 0; i < out.options.length; i++) if (out.options[i] === picked) { at = i; break; }
            out.answer = at < 0 ? out.answer : at;
        }
        return out;
    }

    global.BKShuffle = {
        shuffleArray: shuffleArray,
        shuffleQuestions: shuffleQuestions,
        shuffleOptions: shuffleOptions
    };
})(typeof window !== 'undefined' ? window : this);
