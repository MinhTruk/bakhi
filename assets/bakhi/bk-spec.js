/* ---------------------------------------------------------------------------
   bk-spec — khung trang "Ma trận & bản đặc tả KTCK1" dùng chung cho Hóa, Văn, Tin.
   Dữ liệu mỗi môn nằm ở <môn>-spec.js → window.BK_SPEC[key]. Trang chỉ cần
   BKSpec.mount('hoa') và một <div id="bkSpec">.
   Không tự tạo dữ liệu: mọi con số hiển thị lấy từ cfg, ô thiếu ghi "—".
   --------------------------------------------------------------------------- */
(function () {
  'use strict';

  var D = document;
  var LEVELS = { nb: 'Nhận biết', th: 'Thông hiểu', vd: 'Vận dụng' };
  var LEVEL_CLASS = { nb: 'nb', th: 'th', vd: 'vd' };

  function el(tag, attrs, kids) {
    var node = D.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'text') { node.textContent = v; return; }
        if (k === 'class') { node.className = v; return; }
        if (k === 'html') { node.innerHTML = v; return; }
        node.setAttribute(k, v === true ? '' : String(v));
      });
    }
    (kids || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      node.appendChild(typeof c === 'string' ? D.createTextNode(c) : c);
    });
    return node;
  }

  function num(v) { return v === null || v === undefined || v === '' ? '—' : String(v); }

  function lockIcon() {
    var s = el('span', { class: 'bks-lock-ico', 'aria-hidden': 'true' });
    s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
    return s;
  }

  function levelTag(level) {
    if (!level || !LEVELS[level]) return el('span', { class: 'bks-tag', text: '—' });
    return el('span', { class: 'bks-tag bks-tag--' + LEVEL_CLASS[level], text: LEVELS[level] });
  }

  /* ------------------------------- hero -------------------------------- */
  function hero(cfg) {
    var meta = el('ul', { class: 'bks-meta' });
    [
      ['Khối', cfg.grade],
      ['Kỳ', cfg.term],
      ['Năm học', cfg.year],
      ['Thời gian', cfg.minutes + ' phút'],
      ['Tổng điểm', String(cfg.score)]
    ].forEach(function (row) {
      if (!row[1]) return;
      meta.appendChild(el('li', null, [row[0] + ': ', el('b', { text: row[1] })]));
    });

    return el('header', { class: 'bks-hero' }, [
      el('p', { class: 'bks-eyebrow', text: 'KTCK1 · Ma trận & bản đặc tả' }),
      el('h1', { class: 'bks-title' }, [cfg.subject + ' ', el('em', { text: cfg.grade })]),
      el('p', { class: 'bks-lead', text: cfg.lead || '' }),
      cfg.guideHref ? el('p', { class: 'bks-guide' }, [
        el('a', { href: cfg.guideHref, text: cfg.guideLabel || 'Trang hướng dẫn' })
      ]) : null,
      meta
    ]);
  }

  /* ----------------------------- tổng quan ------------------------------ */
  function overview(cfg) {
    var stats = el('div', { class: 'bks-stats' });
    (cfg.stats || []).forEach(function (s) {
      stats.appendChild(el('div', { class: 'bks-stat' }, [
        el('b', { text: num(s.value) }),
        el('span', { text: s.label })
      ]));
    });

    var kids = [
      el('div', { class: 'bks-sec__head' }, [
        el('h2', { class: 'bks-h2' }, ['Tổng quan đề', el('small', { text: cfg.overviewNote || '' })])
      ]),
      stats
    ];

    if (cfg.parts && cfg.parts.length) {
      kids.push(el('div', { class: 'bks-tablewrap', style: 'margin-top:12px' }, [
        el('table', { class: 'bks-table' }, [
          el('caption', { text: 'Cấu trúc đề theo hình thức' }),
          el('thead', null, [el('tr', null, [
            el('th', { text: 'Hình thức' }),
            el('th', { class: 'num', text: 'Số câu' }),
            el('th', { class: 'num', text: 'Lệnh hỏi' }),
            el('th', { class: 'num', text: 'Điểm' }),
            el('th', { text: 'Ghi chú' })
          ])]),
          el('tbody', null, cfg.parts.map(function (p) {
            return el('tr', null, [
              el('td', { text: p.name }),
              el('td', { class: 'num', text: num(p.questions) }),
              el('td', { class: 'num', text: num(p.prompts) }),
              el('td', { class: 'num', text: num(p.score) }),
              el('td', { class: 'bks-dim', text: p.note || '' })
            ]);
          })),
          cfg.partsTotal ? el('tfoot', null, [el('tr', null, [
            el('td', { text: 'Tổng' }),
            el('td', { class: 'num', text: num(cfg.partsTotal.questions) }),
            el('td', { class: 'num', text: num(cfg.partsTotal.prompts) }),
            el('td', { class: 'num', text: num(cfg.partsTotal.score) }),
            el('td', { text: '' })
          ])]) : null
        ])
      ]));
      kids.push(el('p', { class: 'bks-hint', text: 'Vuốt ngang trong bảng để xem đủ cột.' }));
    }

    if (cfg.levels) {
      var box = el('div', { class: 'bks-levels', style: 'margin-top:16px' });
      [['nb', 'Nhận biết'], ['th', 'Thông hiểu'], ['vd', 'Vận dụng']].forEach(function (row) {
        var pct = cfg.levels[row[0]];
        if (pct === undefined || pct === null) return;
        box.appendChild(el('div', { class: 'bks-level bks-level--' + row[0] }, [
          el('span', { text: row[1] }),
          el('span', { class: 'bks-level__track' }, [
            el('span', { class: 'bks-level__fill', style: 'width:' + pct + '%' })
          ]),
          el('b', { text: pct + '%' })
        ]));
      });
      kids.push(box);
    }

    if (cfg.topics && cfg.topics.length) {
      kids.push(el('div', { class: 'bks-tablewrap', style: 'margin-top:14px' }, [
        el('table', { class: 'bks-table' }, [
          el('caption', { text: cfg.topicsNote || 'Phân bổ nội dung' }),
          el('thead', null, [el('tr', null, [
            el('th', { text: 'Nội dung' }),
            el('th', { class: 'num', text: 'Lệnh hỏi' }),
            el('th', { class: 'num', text: 'Tỉ lệ' })
          ])]),
          el('tbody', null, cfg.topics.map(function (t) {
            return el('tr', null, [
              el('td', { text: t.name }),
              el('td', { class: 'num', text: num(t.prompts) }),
              el('td', { class: 'num', text: t.percent ? t.percent + '%' : '—' })
            ]);
          })),
          el('tfoot', null, [el('tr', null, [
            el('td', { text: 'Tổng' }),
            el('td', { class: 'num', text: num(cfg.prompts) }),
            el('td', { class: 'num', text: '100%' })
          ])])
        ])
      ]));
    }

    return el('section', { class: 'bks-sec', 'aria-labelledby': 'bksOverview' }, kids);
  }

  /* ------------------------------- ma trận ------------------------------ */
  function matrix(cfg) {
    var data = cfg.matrix || { chapters: [] };
    var filter = el('div', { class: 'bks-filters', role: 'group', 'aria-label': 'Lọc theo mức độ nhận thức' });
    var body = el('div');

    function chaptersNode(level) {
      body.textContent = '';
      var shown = 0;
      data.chapters.forEach(function (ch) {
        var rows = (ch.rows || []).filter(function (r) { return !level || r.level === level; });
        if (!rows.length) return;
        shown += rows.length;

        var table = el('table', { class: 'bks-table' }, [
          el('thead', null, [el('tr', null, [
            el('th', { text: 'Nội dung / đơn vị kiến thức' }),
            el('th', { text: 'Hình thức' }),
            el('th', { text: 'Mức độ' }),
            el('th', { class: 'num', text: 'Lệnh hỏi' }),
            el('th', { class: 'num', text: 'Điểm' })
          ])]),
          el('tbody', null, rows.map(function (r) {
            return el('tr', { 'data-level': r.level || '' }, [
              el('td', { text: r.content }),
              el('td', { class: 'bks-dim', text: r.form || '—' }),
              el('td', null, [levelTag(r.level)]),
              el('td', { class: 'num', text: num(r.prompts) }),
              el('td', { class: 'num', text: num(r.score) })
            ]);
          }))
        ]);

        body.appendChild(el('details', { class: 'bks-chapter', open: data.chapters.length <= 4 }, [
          el('summary', null, [
            el('span', { text: ch.name }),
            el('span', { class: 'bks-chapter__count', text: rows.length + ' nội dung' })
          ]),
          el('div', { class: 'bks-chapter__body' }, [el('div', { class: 'bks-tablewrap' }, [table])])
        ]));
      });

      if (!shown) body.appendChild(el('p', { class: 'bks-note', text: 'Không có nội dung ở mức độ này.' }));
    }

    [['', 'Tất cả'], ['nb', 'Nhận biết'], ['th', 'Thông hiểu'], ['vd', 'Vận dụng']].forEach(function (f, i) {
      var b = el('button', {
        class: 'bks-chip', type: 'button', 'aria-pressed': i === 0 ? 'true' : 'false', text: f[1]
      });
      b.addEventListener('click', function () {
        filter.querySelectorAll('.bks-chip').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        chaptersNode(f[0]);
      });
      filter.appendChild(b);
    });

    chaptersNode('');

    var legend = el('p', { class: 'bks-note' }, [
      el('b', { text: 'Chú giải: ' }),
      'Nhận biết — nhớ, nhận ra được kiến thức đã học. ',
      'Thông hiểu — giải thích, so sánh, liên hệ được. ',
      'Vận dụng — dùng kiến thức để giải quyết tình huống mới. ',
      '“—” nghĩa là tài liệu nguồn không công bố số liệu cho ô đó; không tự điền.'
    ]);

    var kids = [
      el('div', { class: 'bks-sec__head' }, [
        el('h2', { class: 'bks-h2' }, ['Ma trận đề', el('small', { text: 'Mở từng chương để xem chi tiết; lọc theo mức độ nhận thức' })])
      ]),
      filter,
      body,
      el('p', { class: 'bks-hint', text: 'Vuốt ngang trong bảng để xem đủ cột.' }),
      legend
    ];
    if (data.note) kids.push(el('p', { class: 'bks-note' }, [el('b', { text: 'Ghi chú: ' }), data.note]));

    return el('section', { class: 'bks-sec', id: 'ma-tran' }, kids);
  }

  /* ----------------------------- bản đặc tả ----------------------------- */
  function spec(cfg) {
    var items = cfg.spec || [];
    var kids = [
      el('div', { class: 'bks-sec__head' }, [
        el('h2', { class: 'bks-h2' }, ['Bản đặc tả', el('small', { text: 'Yêu cầu cần đạt theo từng đơn vị kiến thức' })])
      ])
    ];

    items.forEach(function (s, idx) {
      var tags = el('span', { class: 'bks-acc__tags' }, [
        s.level ? levelTag(s.level) : null,
        s.form ? el('span', { class: 'bks-tag', text: s.form }) : null,
        s.prompts !== null && s.prompts !== undefined ? el('span', { class: 'bks-tag', text: s.prompts + ' lệnh hỏi' }) : null
      ]);

      var inner = [];
      if (s.need && s.need.length) {
        inner.push(el('ul', null, s.need.map(function (n) { return el('li', { text: n }); })));
      }
      if (s.detail) inner.push(el('p', { text: s.detail }));

      if (window.BKAITutor) {
        var ask = el('button', { class: 'bks-btn bks-btn--sm bks-acc__ai', type: 'button', text: 'Hỏi AI về phần này' });
        ask.addEventListener('click', function () {
          window.BKAITutor.explain({
            subject: cfg.subject + ' ' + cfg.grade,
            topic: s.unit || s.topic || s.title,
            lesson: cfg.lessonTitle || (cfg.subject + ' · ' + cfg.term),
            question: 'Giải thích yêu cầu cần đạt: ' + (s.unit || s.title),
            context: (s.need || []).join('; ')
          }, 'explain');
        });
        inner.push(ask);
      }

      kids.push(el('details', { class: 'bks-acc', open: idx === 0 }, [
        el('summary', null, [
          el('span', { class: 'bks-acc__title', text: s.unit || s.title }),
          tags
        ]),
        el('div', { class: 'bks-acc__body' }, inner)
      ]));
    });

    if (cfg.specNote) kids.push(el('p', { class: 'bks-note' }, [el('b', { text: 'Ghi chú: ' }), cfg.specNote]));
    return el('section', { class: 'bks-sec', id: 'dac-ta' }, kids);
  }

  /* --------------------------- khu vực làm bài --------------------------- */
  function examGate(cfg) {
    var exam = cfg.exam || { status: 'draft' };
    var published = exam.status === 'published';
    var closed = exam.status === 'closed';

    var title, text;
    if (published) {
      title = 'Đề đã phát hành';
      text = 'Bạn có thể bắt đầu làm bài. Không có giới hạn thời gian.';
    } else if (closed) {
      title = 'Đề đã đóng';
      text = 'Đề này đã đóng, không nhận lượt làm bài mới.';
    } else {
      title = 'Hiện chưa có đề kiểm tra được phát hành.';
      text = 'Đề đang ở trạng thái nháp. Khi giáo viên phát hành, nút làm bài sẽ mở.';
    }

    var btn;
    if (published) {
      btn = el('a', { class: 'bks-btn bks-btn--primary', href: exam.route, text: 'Bắt đầu làm bài' });
    } else {
      btn = el('button', {
        class: 'bks-btn bks-btn--primary', type: 'button', disabled: true,
        'aria-disabled': 'true', title: title
      }, [lockIcon(), title === 'Đề đã đóng' ? 'Đề đã đóng' : 'Chưa phát hành đề']);
    }

    var kids = [
      el('div', { class: 'bks-sec__head' }, [
        el('h2', { class: 'bks-h2' }, ['Làm bài', el('small', { text: exam.label || 'Đề kiểm tra chính thức' })])
      ]),
      el('div', { class: 'bks-gate' }, [
        el('div', { class: 'bks-gate__text' }, [
          el('b', { text: title }),
          el('p', { text: text })
        ]),
        btn
      ])
    ];

    (cfg.extraExams || []).forEach(function (x) {
      var b = x.status === 'published'
        ? el('a', { class: 'bks-btn bks-btn--sm', href: x.route, text: 'Mở ' + x.label })
        : el('button', { class: 'bks-btn bks-btn--sm', type: 'button', disabled: true, 'aria-disabled': 'true', title: x.message || '' }, [lockIcon(), x.label + ' — chưa có nội dung']);
      kids.push(el('div', { class: 'bks-gate' }, [
        el('div', { class: 'bks-gate__text' }, [
          el('b', { text: x.label }),
          el('p', { text: x.message || '' })
        ]),
        b
      ]));
    });

    if (exam.note) kids.push(el('p', { class: 'bks-note' }, [el('b', { text: 'Lưu ý: ' }), exam.note]));
    if (cfg.sourceNote) kids.push(el('p', { class: 'bks-note' }, [el('b', { text: 'Nguồn: ' }), cfg.sourceNote]));

    return el('section', { class: 'bks-sec', id: 'lam-bai' }, kids);
  }

  /* ------------------------------ ghi tiến độ ---------------------------- */
  function recordOpen(cfg) {
    try {
      if (window.BK && BK.addHistory) {
        BK.addHistory({
          kind: 'lesson',
          title: cfg.subject + ' ' + cfg.grade + ' · Ma trận & bản đặc tả KTCK1',
          url: location.pathname + location.search,
          subject: cfg.subjectKey || cfg.subject,
          meta: 'KTCK1 ' + cfg.year
        });
      }
    } catch (e) { /* không chặn trang đọc */ }
  }

  function mount(key) {
    var host = D.getElementById('bkSpec');
    if (!host) return;
    var cfg = (window.BK_SPEC || {})[key];
    if (!cfg) {
      host.appendChild(el('p', { class: 'bks-note', text: 'Thiếu dữ liệu môn học (' + key + '-spec.js).' }));
      return;
    }
    host.classList.add('bks');
    var wrap = el('div', { class: 'bks-wrap' }, [
      el('div', { class: 'bks-top' }, [
        el('a', { class: 'bks-back', href: '../../index.html' }, ['← ', 'Trang chủ']),
        el('span', { class: 'bks-crumb', text: cfg.subject + ' 11 · KTCK1 · ' + cfg.year })
      ]),
      hero(cfg),
      overview(cfg),
      matrix(cfg),
      spec(cfg),
      examGate(cfg)
    ]);
    host.appendChild(wrap);
    recordOpen(cfg);
  }

  window.BKSpec = { mount: mount };
})();
