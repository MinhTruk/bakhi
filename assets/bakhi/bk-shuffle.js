/* =========================================================================
   Bá Khí — bk-shuffle.js
   Một mô-đun xáo trộn dùng chung cho mọi trang trắc nghiệm.

   - Fisher-Yates trên bản sao; không bao giờ sửa mảng gốc.
   - Đáp án đi theo phương án: answer dạng id không đổi; answer dạng chỉ số
     (dữ liệu cũ) được tính lại đúng vị trí mới.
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

    function copy(v) {
        if (!v || typeof v !== 'object' || isArray(v)) return v;
        var out = {};
        for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) out[k] = v[k];
        return out;
    }

    /** Fisher-Yates trên bản sao. Trả mảng rỗng khi đầu vào không hợp lệ. */
    function shuffleArray(list) {
        if (!isArray(list)) return [];
        var a = list.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    }

    function copyQuestion(q) {
        var out = copy(q);
        if (out && isArray(q.options)) out.options = q.options.map(copy);
        return out;
    }

    /** Sao chép rồi xáo trộn thứ tự câu. ID và nội dung giữ nguyên. */
    function shuffleQuestions(list) {
        return isArray(list) ? shuffleArray(list.map(copyQuestion)) : [];
    }

    /** Bản sao câu hỏi với thứ tự phương án mới; chỉ số đáp án cũ được dịch theo. */
    function shuffleOptions(question) {
        if (!question || !isArray(question.options)) return null;
        var out = copyQuestion(question);
        var picked = (typeof question.answer === 'number' && question.answer >= 0 && question.answer < question.options.length)
            ? question.options[question.answer] : null;
        out.options = shuffleArray(out.options);
        if (picked !== null && typeof out.answer === 'number') {
            for (var i = 0; i < out.options.length; i++) {
                if (out.options[i] === picked) { out.answer = i; return out; }
            }
        }
        return out;
    }

    global.BKShuffle = {
        shuffleArray: shuffleArray,
        shuffleQuestions: shuffleQuestions,
        shuffleOptions: shuffleOptions
    };
})(typeof window !== 'undefined' ? window : this);
