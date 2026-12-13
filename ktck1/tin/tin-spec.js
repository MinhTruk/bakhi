/* Ma trận, đặc tả và đề cương KTCK1 · Tin học 11 · 2026–2027.
   Nguồn: "MA TRẬN, ĐẶC TẢ KTCKI 26-27 TIN 11.pdf" + "Đề ôn tập Tin học.docx".
   Ghi chú đối chiếu: cấu trúc phần cộng 36 lệnh (12+16+8) nhưng bảng phân bổ
   theo bài cộng 40 lệnh; giữ cả hai con số, không tự sửa. */
window.BK_SPEC = window.BK_SPEC || {};
window.BK_SPEC.tin = {
  subject: 'Tin học',
  subjectKey: 'tin',
  grade: 'Lớp 11',
  term: 'Cuối học kỳ I',
  year: '2026–2027',
  lessonTitle: 'Tin học 11 · KTCK1 2026–2027',
  minutes: 45,
  score: 10,
  questions: 19,
  prompts: 40,
  lead: 'Ma trận, bản đặc tả và đề cương ôn tập cuối học kỳ I môn Tin học 11. Trắc nghiệm khách quan 70%, tự luận 30%.',
  stats: [
    { label: 'Thời gian', value: '45 phút' },
    { label: 'Tổng điểm', value: '10' },
    { label: 'Câu hỏi', value: 19 },
    { label: 'Lệnh hỏi (ma trận)', value: 40 },
    { label: 'Trắc nghiệm', value: '70%' },
    { label: 'Tự luận', value: '30%' }
  ],
  overviewNote: 'Cấu trúc phần theo tài liệu; lệnh hỏi theo bảng phân bổ bài học.',
  parts: [
    { name: 'Phần I — Trắc nghiệm nhiều lựa chọn', questions: 12, prompts: 12, score: '3,0', note: '0,25 đ/câu · 8 nhận biết, 4 thông hiểu' },
    { name: 'Phần II — Trắc nghiệm Đúng – Sai', questions: 4, prompts: 16, score: '4,0', note: '4 câu × 4 ý · 0,25 đ/ý · 8 NB, 4 TH, 4 VD' },
    { name: 'Phần III — Tự luận và thực hành ứng dụng', questions: 3, prompts: 8, score: '3,0', note: '4 thông hiểu, 8 vận dụng (tài liệu ghi 8 lệnh)' }
  ],
  partsTotal: { questions: 19, prompts: 36, score: '10' },
  levels: { nb: 40, th: 30, vd: 30 },
  topicsNote: 'Phân bổ 40 lệnh hỏi theo ma trận',
  topics: [
    { name: 'Bài 3 — Phần mềm nguồn mở và phần mềm chạy trên Internet', prompts: 2, percent: '5' },
    { name: 'Bài 6 — Lưu trữ và chia sẻ tệp tin trên Internet', prompts: 2, percent: '5' },
    { name: 'Bài 9 — Giao tiếp an toàn trên Internet', prompts: 8, percent: '20' },
    { name: 'Bài 10 — Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí', prompts: 6, percent: '15' },
    { name: 'Bài 11 — Cơ sở dữ liệu', prompts: 7, percent: '17,5' },
    { name: 'Bài 12 — Hệ QTCSDL và hệ CSDL', prompts: 8, percent: '20' },
    { name: 'Bài 13 — CSDL quan hệ', prompts: 7, percent: '17,5' }
  ],
  matrix: {
    note: 'Hai cách đếm lệnh hỏi trong tài liệu nguồn không khớp: cộng theo phần được 36 (12 + 16 + 8), cộng theo bảng phân bổ bài được 40. Trang giữ nguyên cả hai, không tự sửa số.',
    chapters: [
      {
        name: 'Chủ đề 1 — Máy tính và xã hội tri thức',
        rows: [
          { content: 'Bài 3 — Phần mềm nguồn mở và phần mềm chạy trên Internet', form: null, level: null, prompts: 2, score: null }
        ]
      },
      {
        name: 'Chủ đề 2 — Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin',
        rows: [
          { content: 'Bài 6 — Lưu trữ và chia sẻ tệp tin trên Internet', form: null, level: null, prompts: 2, score: null }
        ]
      },
      {
        name: 'Chủ đề 3 — Đạo đức, pháp luật và văn hóa trong môi trường số',
        rows: [
          { content: 'Bài 9 — Giao tiếp an toàn trên Internet', form: null, level: null, prompts: 8, score: null }
        ]
      },
      {
        name: 'Chủ đề 4 — Giới thiệu các hệ cơ sở dữ liệu',
        rows: [
          { content: 'Bài 10 — Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí', form: null, level: null, prompts: 6, score: null },
          { content: 'Bài 11 — Cơ sở dữ liệu', form: null, level: null, prompts: 7, score: null },
          { content: 'Bài 12 — Hệ QTCSDL và hệ CSDL', form: null, level: null, prompts: 8, score: null },
          { content: 'Bài 13 — CSDL quan hệ', form: null, level: null, prompts: 7, score: null }
        ]
      }
    ]
  },
  spec: [
    {
      unit: 'Chủ đề 1 — Máy tính và xã hội tri thức',
      level: null,
      form: null,
      prompts: 2,
      need: ['Bài 3: Phần mềm nguồn mở và phần mềm chạy trên Internet.']
    },
    {
      unit: 'Chủ đề 2 — Tổ chức lưu trữ, tìm kiếm và trao đổi thông tin',
      level: null,
      form: null,
      prompts: 2,
      need: ['Bài 6: Lưu trữ và chia sẻ tệp tin trên Internet.']
    },
    {
      unit: 'Chủ đề 3 — Đạo đức, pháp luật và văn hóa trong môi trường số',
      level: null,
      form: null,
      prompts: 8,
      need: ['Bài 9: Giao tiếp an toàn trên Internet.']
    },
    {
      unit: 'Chủ đề 4 — Giới thiệu các hệ cơ sở dữ liệu',
      level: null,
      form: null,
      prompts: 24,
      need: [
        'Bài 10: Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí.',
        'Bài 11: Cơ sở dữ liệu.',
        'Bài 12: Hệ QTCSDL và hệ CSDL.',
        'Bài 13: CSDL quan hệ.'
      ]
    }
  ],
  specNote: 'Đề cương nguồn chỉ nêu chủ đề và bài; chưa có yêu cầu cần đạt chi tiết cho từng bài.',
  exam: {
    status: 'draft',
    route: 'de-thi/',
    label: 'Đề kiểm tra chính thức · 45 phút · 10 điểm',
    note: 'Theo ghi chú trong tài liệu ôn tập, câu 9 thuộc Bài 11 và câu 10 thuộc Bài 13 (không phải Bài 12) để khớp ma trận. Trang dùng phương án đã điều chỉnh này.'
  },
  extraExams: [
    {
      label: 'Đề mẫu ôn tập',
      status: 'missing',
      route: 'de-mau/',
      message: 'Tài liệu nguồn có đề mẫu nhưng tệp đề chưa nằm trong kho mã nguồn. Ma trận và đề cương đã có; đề mẫu sẽ mở khi tệp được thêm.'
    }
  ],
  sourceNote: 'Ma trận, đặc tả và đề cương Tin học 11 cuối kì I 2026–2027 do giáo viên cung cấp. Tệp .pdf và .docx không nằm trong kho mã nguồn.'
};
