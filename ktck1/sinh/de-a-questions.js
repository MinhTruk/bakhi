/* Dữ liệu đề luyện tập A — Sinh học 11, cuối kì I 2026–2027.
   Nguồn: BO_CAU_HOI_ON_TAP_SINH_11_CUOI_KI_I_2026_2027 (biến thể A) và
   HUONG_DAN_GIAI_CHI_TIET_SINH_11_CUOI_KI_I_2026_2027 (đáp án + giải thích).
   Câu hỏi, phương án, đáp án giữ nguyên theo tệp nguồn. */
(function () {
  'use strict';

  var I = 0, II = 1, III = 2, IV = 3;

  function mcq(n, prompt, options, answer, solution) {
    return { part: I, type: 'mcq', points: 0.25, n: n, prompt: prompt, options: options, answer: answer, solution: solution };
  }

  function tf(n, prompt, items, extra) {
    var o = { part: II, type: 'tf', points: 1, n: n, prompt: prompt, items: items };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k];
    return o;
  }

  function short(n, prompt, accept, answerText, solution, extra) {
    var o = { part: III, type: 'short', points: 0.5, n: n, prompt: prompt, accept: accept, answerText: answerText, solution: solution, inputmode: 'numeric', placeholder: 'Nhập đáp số…' };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k];
    return o;
  }

  function essay(n, prompt, guide, answer, steps) {
    return { part: IV, type: 'essay', points: 1.5, n: n, prompt: prompt, guide: guide, answer: answer, steps: steps };
  }

  var questions = [
    /* ---------- Phần I ---------- */
    mcq('I.1A', 'Trình tự các giai đoạn chuyển hóa năng lượng trong sinh giới là',
      ['Phân giải, tổng hợp, huy động năng lượng.',
        'Tổng hợp, phân giải, huy động năng lượng.',
        'Tổng hợp, huy động, phân giải năng lượng.',
        'Huy động, tổng hợp, phân giải năng lượng.'], 1,
      'Năng lượng được tích lũy trong chất hữu cơ (tổng hợp), giải phóng (phân giải) rồi mới sử dụng cho hoạt động sống (huy động).'),

    mcq('I.2A', 'Động lực chủ yếu kéo nước từ rễ lên lá ở cây đang thoát hơi nước là',
      ['lực đẩy do quang hợp tạo oxygen.',
        'sự co bóp của tế bào mạch gỗ.',
        'lực hút do thoát hơi nước ở lá.',
        'chênh lệch áp suất thẩm thấu giữa nguồn và nơi chứa của mạch rây.'], 2,
      'Thoát hơi nước tạo sức căng trong cột nước của mạch gỗ, kéo nước từ rễ lên lá.'),

    mcq('I.3A', 'Trong đất, rễ cây thường hấp thụ nitrogen chủ yếu dưới dạng',
      ['N₂ và glucose.', 'N₂ và O₂.', 'CO₂ và H₂O.', 'NO₃⁻ và NH₄⁺.'], 3,
      'NO₃⁻ và NH₄⁺ là hai dạng nitrogen vô cơ cây thường hấp thụ. N₂ trong khí quyển phần lớn cây không dùng trực tiếp.'),

    mcq('I.4A', 'Vai trò trực tiếp của quang hợp đối với cây xanh là',
      ['tổng hợp chất hữu cơ và tích lũy năng lượng hóa học.',
        'phân giải chất hữu cơ để tạo ATP cho mọi hoạt động.',
        'hấp thụ ion khoáng trực tiếp từ đất.',
        'chuyển nitrogen phân tử thành ammonium.'], 0,
      'Quang hợp tổng hợp chất hữu cơ và tích lũy năng lượng hóa học để cây sinh trưởng.'),

    mcq('I.5A', 'Động vật nào tiêu hóa thức ăn chủ yếu trong không bào tiêu hóa?',
      ['Giun đất.', 'Bọt biển.', 'Thủy tức.', 'Cá chép.'], 1,
      'Bọt biển chưa có cơ quan tiêu hóa; tế bào chuyên hóa bắt và tiêu hóa thức ăn trong không bào.'),

    mcq('I.6A', 'Ở người, enzyme trong nước bọt bắt đầu phân giải chất nào?',
      ['DNA.', 'Cellulose.', 'Tinh bột.', 'Protein.'], 2,
      'Amylase nước bọt thủy phân liên kết trong tinh bột.'),

    mcq('I.7A', 'Động vật nào trao đổi khí chủ yếu qua mang?',
      ['Chim sẻ.', 'Cá voi.', 'Thỏ.', 'Cá chép.'], 3,
      'Mang là cơ quan trao đổi khí chính với nước ở cá chép.'),

    mcq('I.8A', 'Động vật nào có hệ tuần hoàn hở?',
      ['Châu chấu.', 'Cá chép.', 'Giun đất.', 'Thỏ.'], 0,
      'Ở châu chấu, dịch tuần hoàn tràn vào khoang cơ thể rồi trở về tim.'),

    mcq('I.9A', 'Tim người bình thường có bao nhiêu ngăn?',
      ['3 ngăn.', '4 ngăn.', '1 ngăn.', '2 ngăn.'], 1,
      'Tim người có hai tâm nhĩ và hai tâm thất.'),

    mcq('I.10A', 'Bộ phận phát xung điện tự phát chủ yếu điều khiển nhịp tim bình thường ở người là',
      ['tĩnh mạch phổi.', 'van hai lá.', 'nút xoang nhĩ.', 'động mạch chủ.'], 2,
      'Nút xoang nhĩ là chủ nhịp sinh lý của tim.'),

    mcq('I.11A', 'Hoạt động tim mạch ở người được điều hòa chủ yếu bằng các cơ chế nào?',
      ['Tiêu hóa và bài tiết.', 'Quang hợp và hô hấp.', 'Miễn dịch và sinh sản.', 'Thần kinh và thể dịch.'], 3,
      'Hệ thần kinh tự chủ và các tín hiệu hóa học trong máu phối hợp điều hòa tim mạch.'),

    mcq('I.12A', 'Bệnh nào thuộc nhóm bệnh hệ tuần hoàn?',
      ['Tăng huyết áp.', 'Viêm phế quản.', 'Viêm kết mạc.', 'Viêm dạ dày.'], 0,
      'Tăng huyết áp liên quan đến áp lực máu trong hệ động mạch.'),

    /* ---------- Phần II ---------- */
    tf('II.1A', 'Một nhóm học sinh khảo sát hô hấp của hạt đậu cùng giống, cùng khối lượng hạt khô ban đầu, trong điều kiện đủ oxygen. Lượng CO₂ thải ra trong 30 phút được ghi trong bảng (số liệu giả định).',
      [{ label: 'a)', text: 'Nước cần thiết cho hoạt động trao đổi chất của hạt.', answer: true, why: 'Nước tạo môi trường cho các phản ứng enzyme, giúp hạt hoạt động trao đổi chất.' },
        { label: 'b)', text: 'Nhiệt độ càng cao thì hô hấp luôn càng mạnh, không có giới hạn.', answer: false, why: 'Enzyme chỉ hoạt động trong khoảng nhiệt độ thích hợp; quá cao làm giảm hoạt tính hoặc gây tổn thương hạt.' },
        { label: 'c)', text: 'Ở 20 °C, hạt đã hút nước thải CO₂ gấp 6 lần hạt khô.', answer: true, why: 'So A với B cùng nhiệt độ: 6 / 1 = 6 lần.' },
        { label: 'd)', text: 'So sánh B và C cho thấy tăng nhiệt độ từ 20 °C đến 30 °C làm giảm lượng CO₂ thải ra.', answer: false, why: 'CO₂ tăng từ 6 lên 10 mL trong cùng thời gian.' }],
      { table: { head: ['Mẫu', 'Trạng thái hạt', 'Nhiệt độ (°C)', 'CO₂ (mL)'], body: [['A', 'Khô', '20', '1'], ['B', 'Đã hút nước', '20', '6'], ['C', 'Đã hút nước', '30', '10']] },
        figureNote: 'Số liệu giả định theo tệp nguồn.' }),

    tf('II.2A', 'Sơ đồ hệ mạch máu người: Tim → động mạch → mao mạch → tĩnh mạch → tim. Đồ thị biểu thị huyết áp trung bình và vận tốc máu ở một số đoạn mạch (số liệu mô hình).',
      [{ label: 'a)', text: 'Động mạch dẫn máu từ tim đi.', answer: true, why: 'Động mạch được định nghĩa theo chiều máu đi ra khỏi tim, không theo hàm lượng oxygen.' },
        { label: 'b)', text: 'Thành mao mạch có nhiều lớp cơ trơn dày như động mạch lớn.', answer: false, why: 'Thành mao mạch chủ yếu gồm một lớp tế bào nội mô và màng đáy.' },
        { label: 'c)', text: 'Trong đồ thị, huyết áp giảm dần từ động mạch đến tĩnh mạch.', answer: true, why: 'Huyết áp 90 → 25 → 8 mmHg, giảm dần theo chiều dòng máu.' },
        { label: 'd)', text: 'Vận tốc ở tĩnh mạch nhỏ hơn ở mao mạch.', answer: false, why: 'Vận tốc nhỏ nhất ở mao mạch (0,05 cm/s); ở tĩnh mạch vận tốc tăng trở lại.' }],
      { table: { head: ['Đoạn mạch', 'Huyết áp (mmHg)', 'Vận tốc (cm/s)'], body: [['Động mạch', '90', '12'], ['Mao mạch', '25', '0,05'], ['Tĩnh mạch', '8', '—']] },
        figureNote: 'Số liệu mô hình. Ô “—” là giá trị không in trong tệp nguồn; hình gốc không đính kèm trang này.' }),

    /* ---------- Phần III ---------- */
    short('III.1A', 'Xét các mô tả về cố định CO₂: (1) CO₂ được Rubisco cố định trực tiếp vào RuBP trong tế bào mô giậu; (2) cố định CO₂ ban đầu bằng PEP ở mô giậu, giải phóng CO₂ tại tế bào bao bó mạch; (3) cố định CO₂ vào ban đêm, giải phóng CO₂ vào ban ngày trong cùng tế bào. Mô tả nào tương ứng với thực vật C₄? Ghi số thứ tự.',
      ['2'], '2',
      '(1) là C₃ vì sản phẩm ổn định đầu tiên có 3 carbon; (2) là C₄ vì hai bước cố định tách biệt không gian; (3) là CAM vì tách biệt thời gian.'),

    short('III.2A', 'Ở một động vật có ống tiêu hóa, thức ăn đi qua các cơ quan chuyên hóa. Xét các quá trình: (1) nhai làm nhỏ thức ăn; (2) amylase thủy phân tinh bột; (3) nhu động đẩy thức ăn; (4) protease thủy phân protein. Có bao nhiêu quá trình thuộc tiêu hóa hóa học?',
      ['2'], '2',
      '(1) và (3) là tiêu hóa cơ học và vận chuyển; (2), (4) là tiêu hóa hóa học do enzyme thủy phân.'),

    short('III.3A', 'Một cơ quan trao đổi khí có các phiến mỏng giàu mao mạch, nước chảy liên tục qua các phiến và oxygen hòa tan khuếch tán vào máu. Cho các động vật: (1) cá chép; (2) chim bồ câu; (3) thỏ; (4) cá rô phi. Những loài nào có cơ quan trao đổi khí phù hợp với mô tả? Ghi các số thứ tự theo thứ tự tăng dần, liền nhau.',
      ['14'], '14',
      'Mô tả là mang có phiến mang: cá chép (1) và cá rô phi (4). Chim bồ câu và thỏ trao đổi khí bằng phổi.'),

    short('III.4A', 'Quan sát ba sơ đồ tuần hoàn dưới đây. Sơ đồ nào thể hiện hệ tuần hoàn đơn? Ghi số thứ tự sơ đồ.',
      ['2'], '2',
      'Sơ đồ 1 là hệ kín, kép; sơ đồ 2 là hệ kín, đơn (tim → mang → cơ thể → tim); sơ đồ 3 là hệ hở.',
      { figureNote: 'Ba sơ đồ nằm trong tệp nguồn và không đính kèm trang này. Dùng mô tả trong lời giải để đối chiếu.' }),

    /* ---------- Phần IV ---------- */
    essay('IV.1A', 'Trong lớp, một số học sinh có thói quen ăn thức ăn đường phố chưa bảo đảm vệ sinh và thường xuyên tiếp xúc khói thuốc lá thụ động.\na) Đề xuất hai biện pháp giúp phòng bệnh đường tiêu hóa liên quan đến thói quen ăn uống này; giải thích cơ sở của mỗi biện pháp.\nb) Đề xuất hai biện pháp hạn chế nguy cơ bệnh đường hô hấp do khói thuốc; giải thích cơ sở của mỗi biện pháp.',
      [{ title: 'a) Tiêu hóa', body: 'Chọn thức ăn được nấu chín, bảo quản an toàn: giảm nguy cơ nhiễm vi sinh vật gây bệnh. Rửa tay bằng xà phòng trước khi ăn: hạn chế đưa mầm bệnh từ tay vào miệng.' },
        { title: 'b) Hô hấp', body: 'Tránh nơi có khói thuốc, đề nghị không hút thuốc ở không gian chung: giảm tiếp xúc chất kích thích và chất độc. Giữ môi trường sống không khói thuốc và thông khí phù hợp: hạn chế tích tụ chất ô nhiễm.' }],
      'a) Hai biện pháp: ăn thức ăn nấu chín và bảo quản an toàn; rửa tay trước khi ăn. Cơ sở: giảm vi sinh vật gây bệnh trong thức ăn và trên tay.\nb) Hai biện pháp: tránh không gian có khói thuốc; giữ môi trường không khói thuốc, thông khí tốt. Cơ sở: giảm lượng chất kích thích và chất độc đi vào đường hô hấp.',
      ['Thang điểm 1,5: mỗi ý 0,75 điểm.', 'Mỗi biện pháp đúng được 0,25 điểm; giải thích đúng cơ sở sinh học của cả hai biện pháp được 0,25 điểm.', 'Chấp nhận biện pháp tương đương.']),

    essay('IV.2A', 'Hai học sinh có sức khỏe tương đương. Một bạn thường xuyên luyện tập thể dục phù hợp, bạn còn lại ít vận động. Hãy giải thích hai lợi ích của việc luyện tập đều đặn đối với hệ tuần hoàn và đề xuất cách tập phù hợp với học sinh.',
      [{ title: 'Lợi ích 1', body: 'Tim thích nghi, thể tích máu tống ra mỗi nhịp có thể tăng, hiệu quả cung cấp máu khi hoạt động cao hơn.' },
        { title: 'Lợi ích 2', body: 'Tăng chức năng nội mô và khả năng điều hòa mạch máu, góp phần duy trì huyết áp khỏe mạnh và giảm nguy cơ bệnh tim mạch.' },
        { title: 'Cách tập', body: 'Tập đều đặn, cường độ tăng dần phù hợp thể trạng; khởi động và nghỉ hợp lý; không cố gắng khi có triệu chứng bất thường.' }],
      'Luyện tập đều giúp tim thích nghi: thể tích tâm thu tăng nên tim bơm máu hiệu quả hơn. Luyện tập cũng cải thiện chức năng nội mô, điều hòa huyết áp và giảm nguy cơ xơ vữa. Cách tập phù hợp: chọn hoạt động vừa sức, tập đều, tăng dần, khởi động và nghỉ hợp lý.',
      ['Thang điểm 1,5: ba ý, mỗi ý 0,5 điểm.', 'Chấp nhận cách diễn đạt tương đương, không yêu cầu số liệu sinh lý cụ thể.'])
  ];

  window.BK_SINH11_DE_A = {
    title: 'Đề luyện tập A — Sinh học 11',
    minutes: 45,
    parts: [
      { key: 'I', full: 'Phần I · Trắc nghiệm' },
      { key: 'II', full: 'Phần II · Đúng – Sai' },
      { key: 'III', full: 'Phần III · Trả lời ngắn' },
      { key: 'IV', full: 'Phần IV · Tự luận' }
    ],
    questions: questions
  };
})();
