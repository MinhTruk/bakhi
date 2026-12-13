/* Ma trận và bản đặc tả KTCK1 · Ngữ văn 11 · 2026–2027.
   Nguồn: "Ma trận, bảng đặc tả KTCK1 _Văn 11 (26_27).docx" (giáo viên cung cấp).
   Trang này KHÔNG thay trang hướng dẫn giải đề hiện có (indexvan.html). */
window.BK_SPEC = window.BK_SPEC || {};
window.BK_SPEC.van = {
  subject: 'Ngữ văn',
  subjectKey: 'van',
  grade: 'Lớp 11',
  term: 'Cuối học kỳ I',
  year: '2026–2027',
  lessonTitle: 'Ngữ văn 11 · KTCK1 2026–2027',
  minutes: 90,
  score: 10,
  questions: 7,
  prompts: 7,
  lead: 'Ma trận và bản đặc tả đề kiểm tra cuối học kỳ I môn Ngữ văn 11. Đề gồm hai phần: Đọc hiểu văn bản nghị luận (60%) và Viết văn bản nghị luận xã hội (40%).',
  guideHref: 'indexvan.html',
  guideLabel: '← Hướng dẫn giải KTCK1 2025–2026 (trang cũ)',
  stats: [
    { label: 'Thời gian', value: '90 phút' },
    { label: 'Tổng điểm', value: '10' },
    { label: 'Đọc hiểu', value: '60%' },
    { label: 'Viết', value: '40%' },
    { label: 'Câu hỏi', value: 7 },
    { label: 'Số phần', value: 2 }
  ],
  overviewNote: 'Tỉ trọng điểm và mức độ nhận thức theo bảng đặc tả nguồn.',
  parts: [
    { name: 'Phần I — Đọc hiểu văn bản nghị luận', questions: 6, prompts: 6, score: '6,0', note: '60% · 6 câu' },
    { name: 'Phần II — Viết văn bản nghị luận xã hội', questions: 1, prompts: 1, score: '4,0', note: '40% · 1 bài' }
  ],
  partsTotal: { questions: 7, prompts: 7, score: '10' },
  levels: { nb: 25, th: 45, vd: 30 },
  matrix: {
    note: 'Phần Viết chỉ có một câu nhưng bao gồm cả ba mức độ nhận thức, nên không tách điểm theo mức.',
    chapters: [
      {
        name: 'Phần I — Đọc hiểu văn bản nghị luận',
        rows: [
          { content: 'Nhận biết vấn đề, luận đề, luận điểm, lí lẽ, bằng chứng', form: 'Đọc hiểu', level: 'nb', prompts: 2, score: '1,5' },
          { content: 'Hiểu mục đích, thông điệp, quan hệ lập luận, vai trò yếu tố thuyết minh – miêu tả – tự sự', form: 'Đọc hiểu', level: 'th', prompts: 3, score: '3,0' },
          { content: 'Rút ra bài học; bày tỏ quan điểm đồng tình hoặc không đồng tình', form: 'Đọc hiểu', level: 'vd', prompts: 1, score: '1,5' }
        ]
      },
      {
        name: 'Phần II — Viết văn bản nghị luận xã hội',
        rows: [
          { content: 'Con người với cuộc sống xung quanh', form: 'Tự luận', level: null, prompts: 1, score: '4,0' }
        ]
      }
    ]
  },
  spec: [
    {
      unit: 'Đọc hiểu — Nhận biết',
      level: 'nb',
      form: 'Đọc hiểu',
      prompts: 2,
      need: [
        'Xác định vấn đề nghị luận.',
        'Xác định luận đề và luận điểm.',
        'Xác định lí lẽ, bằng chứng.',
        'Nhận biết yếu tố thuyết minh, miêu tả, tự sự.'
      ]
    },
    {
      unit: 'Đọc hiểu — Thông hiểu',
      level: 'th',
      form: 'Đọc hiểu',
      prompts: 3,
      need: [
        'Xác định mục đích, thái độ và tình cảm người viết.',
        'Xác định thông điệp, tư tưởng.',
        'Phân tích quan hệ giữa luận điểm, lí lẽ và bằng chứng.',
        'Lý giải cách đặt nhan đề.',
        'Phân tích vai trò của các yếu tố thuyết minh, miêu tả, tự sự.',
        'Hiểu đặc điểm cơ bản của ngôn ngữ nói và ngôn ngữ viết.'
      ]
    },
    {
      unit: 'Đọc hiểu — Vận dụng',
      level: 'vd',
      form: 'Đọc hiểu',
      prompts: 1,
      need: [
        'Rút ra bài học hoặc thông điệp.',
        'Bày tỏ quan điểm đồng tình hoặc không đồng tình.'
      ]
    },
    {
      unit: 'Viết — Nhận biết',
      level: 'nb',
      form: 'Tự luận',
      prompts: null,
      need: [
        'Xác định yêu cầu nội dung và hình thức.',
        'Mô tả vấn đề và các biểu hiện.',
        'Xác định mục đích, đối tượng nghị luận.',
        'Đảm bảo cấu trúc bài văn.'
      ]
    },
    {
      unit: 'Viết — Thông hiểu',
      level: 'th',
      form: 'Tự luận',
      prompts: null,
      need: [
        'Giải thích khái niệm.',
        'Trình bày quan điểm, luận điểm.',
        'Sử dụng lí lẽ và dẫn chứng.',
        'Tổ chức bài viết logic, chặt chẽ.',
        'Đảm bảo chính tả và ngữ pháp.'
      ]
    },
    {
      unit: 'Viết — Vận dụng',
      level: 'vd',
      form: 'Tự luận',
      prompts: null,
      need: [
        'Đánh giá ý nghĩa, ảnh hưởng của vấn đề.',
        'Đưa ra bài học và khuyến nghị.',
        'Kết hợp các phương thức biểu đạt.',
        'Vận dụng kiến thức tiếng Việt lớp 11.'
      ]
    }
  ],
  specNote: 'Một câu viết duy nhất được chấm theo cả ba nhóm yêu cầu trên. Tài liệu nguồn chưa có đề và ngữ liệu chính thức.',
  exam: {
    status: 'draft',
    route: 'de-thi/',
    label: 'Đề kiểm tra chính thức · 90 phút · 10 điểm',
    note: 'Trang này chỉ đặc tả phạm vi và yêu cầu cần đạt. Không có văn bản đọc hiểu hay đề nghị luận chính thức, nên nút làm bài bị khoá.'
  },
  sourceNote: 'Bảng ma trận và đặc tả Ngữ văn 11 cuối kì I 2026–2027 do giáo viên cung cấp. Tệp .docx không nằm trong kho mã nguồn.'
};
