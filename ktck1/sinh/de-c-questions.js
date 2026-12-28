/* Dữ liệu đề luyện tập C — Sinh học 11, cuối kì I 2026–2027.
   Nguồn: BO_CAU_HOI_ON_TAP_SINH_11_CUOI_KI_I_2026_2027 (biến thể C) và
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
    mcq('I.1C', 'Trong chuyển hóa năng lượng ở sinh giới, giai đoạn nào giải phóng năng lượng từ chất hữu cơ?',
      ['Tổng hợp.', 'Hấp thụ nước.', 'Huy động năng lượng.', 'Phân giải.'], 3,
      'Hô hấp tế bào là ví dụ phân giải chất hữu cơ để giải phóng năng lượng. Tổng hợp tích lũy năng lượng; huy động sử dụng năng lượng đã giải phóng.'),

    mcq('I.2C', 'Yếu tố nào giúp duy trì cột nước liên tục trong mạch gỗ?',
      ['Lực liên kết giữa các phân tử nước.', 'Sự tích lũy tinh bột trong lá.',
        'Sự phân giải sucrose trong ống rây.', 'Hoạt động co bóp của tế bào mạch gỗ.'], 0,
      'Liên kết hydrogen tạo tính liên kết của nước, giúp duy trì cột nước liên tục.'),

    mcq('I.3C', 'Trong sản xuất nông nghiệp, vật liệu nào trực tiếp bổ sung nitrogen cho đất?',
      ['Phân kali chloride.', 'Phân urê.',
        'Vôi calcium carbonate tinh khiết.', 'Cát thạch anh tinh khiết.'], 1,
      'Urê chứa nitrogen; qua chuyển hóa trong đất, cây hấp thụ được dạng nitrogen vô cơ.'),

    mcq('I.4C', 'Sản phẩm hữu cơ của quang hợp có ý nghĩa gì đối với phần lớn chuỗi thức ăn trên cạn?',
      ['Thay thế hoàn toàn nhu cầu nước của động vật.',
        'Tiêu diệt trực tiếp mọi sinh vật phân giải.',
        'Cung cấp vật chất và năng lượng cho sinh vật tiêu thụ.',
        'Làm sinh vật tiêu thụ không cần hô hấp.'], 2,
      'Sinh vật sản xuất tạo sinh khối, truyền vật chất và năng lượng qua chuỗi thức ăn.'),

    mcq('I.5C', 'Động vật nào dưới đây có ống tiêu hóa?',
      ['Thủy tức.', 'Bọt biển.', 'Sứa.', 'Giun đất.'], 3,
      'Ống tiêu hóa có miệng, các đoạn chuyên hóa và hậu môn; giun đất có ống tiêu hóa.'),

    mcq('I.6C', 'Pepsin trong dạ dày người tham gia tiêu hóa chất nào?',
      ['Protein.', 'Muối khoáng.', 'Tinh bột.', 'Cellulose.'], 0,
      'Pepsin thủy phân liên kết peptide của protein trong môi trường acid.'),

    mcq('I.7C', 'Cặp động vật nào đều trao đổi khí chủ yếu bằng mang?',
      ['Cá voi và cá chép.', 'Cá trắm và cua đồng.',
        'Chim sẻ và tôm sú.', 'Thỏ và cá rô phi.'], 1,
      'Cá trắm và cua đồng đều có mang. Cá voi, chim sẻ, thỏ trao đổi khí bằng phổi.'),

    mcq('I.8C', 'Động vật nào có hệ tuần hoàn đơn?',
      ['Chim bồ câu.', 'Thỏ.', 'Cá chép.', 'Ếch trưởng thành.'], 2,
      'Ở cá chép, mỗi vòng tuần hoàn máu chỉ đi qua tim một lần.'),

    mcq('I.9C', 'Ngăn tim nào trực tiếp đẩy máu vào động mạch chủ?',
      ['Tâm nhĩ trái.', 'Tâm nhĩ phải.', 'Tâm thất phải.', 'Tâm thất trái.'], 3,
      'Tâm thất trái bơm máu vào động mạch chủ để đi vòng tuần hoàn hệ thống.'),

    mcq('I.10C', 'Trong pha tâm nhĩ co, máu chủ yếu được đẩy từ',
      ['tâm nhĩ xuống tâm thất.', 'động mạch vào tâm thất.',
        'tâm thất lên tâm nhĩ.', 'tâm thất vào động mạch.'], 0,
      'Van nhĩ thất mở; nhĩ co bổ sung máu cho thất.'),

    mcq('I.11C', 'Chất nào do tuyến thượng thận tiết vào máu có thể làm tăng nhịp tim trong phản ứng stress?',
      ['Amylase.', 'Adrenaline.', 'Pepsin.', 'Insulin.'], 1,
      'Adrenaline kích thích thụ thể adrenergic ở tim, làm tăng nhịp tim. Insulin chủ yếu điều hòa glucose máu.'),

    mcq('I.12C', 'Bệnh nào thuộc nhóm bệnh tim mạch?',
      ['Viêm xoang.', 'Viêm ruột thừa.', 'Bệnh mạch vành.', 'Viêm amidan.'], 2,
      'Bệnh mạch vành liên quan đến mạch cấp máu nuôi cơ tim.'),

    /* ---------- Phần II ---------- */
    tf('II.1C', 'Các lô hạt lúa giống nhau về khối lượng hạt khô ban đầu được đặt trong điều kiện đủ oxygen. Thể tích CO₂ đo được sau 1 giờ như bảng (số liệu giả định).',
      [{ label: 'a)', text: 'Hạt hút nước có điều kiện thuận lợi hơn để các phản ứng chuyển hóa diễn ra.', answer: true, why: 'Nước hỗ trợ hòa tan, vận chuyển chất và hoạt động enzyme.' },
        { label: 'b)', text: 'Hạ nhiệt độ trong giới hạn sinh lý thường làm các phản ứng hô hấp diễn ra nhanh hơn.', answer: false, why: 'Từ nhiệt độ thấp đến nhiệt độ thích hợp, hạ nhiệt thường làm phản ứng chậm đi.' },
        { label: 'c)', text: 'Khi hạt đều đã hút nước, B thải CO₂ nhiều hơn A.', answer: true, why: 'B = 9 mL, A = 4 mL; hai mẫu chỉ khác nhau về nhiệt độ.' },
        { label: 'd)', text: 'Ở 25 °C, hạt đã hút nước thải CO₂ gấp 9 lần hạt khô.', answer: true, why: 'B / C = 9 / 1 = 9 lần.' }],
      { table: { head: ['Mẫu', 'Trạng thái hạt', 'Nhiệt độ (°C)', 'CO₂ (mL)'], body: [['A', 'Đã hút nước', '15', '4'], ['B', 'Đã hút nước', '25', '9'], ['C', 'Khô', '25', '1']] },
        figureNote: 'Số liệu giả định theo tệp nguồn.' }),

    tf('II.2C', 'Đồ thị dưới đây mô tả huyết áp và vận tốc tại ba đoạn của hệ mạch trong một mô hình tuần hoàn người.',
      [{ label: 'a)', text: 'Thành động mạch lớn có lớp cơ trơn và mô đàn hồi.', answer: true, why: 'Thành động mạch thích nghi với áp lực máu cao và dao động.' },
        { label: 'b)', text: 'Mọi tĩnh mạch đều có thành dày hơn động mạch tương ứng.', answer: false, why: 'Tĩnh mạch thường có thành mỏng hơn động mạch tương ứng.' },
        { label: 'c)', text: 'Trong ba đoạn, vận tốc ở mao mạch là nhỏ nhất.', answer: true, why: '0,05 cm/s nhỏ hơn 25 và 8 cm/s.' },
        { label: 'd)', text: 'Huyết áp ở mao mạch thấp hơn động mạch 70 mmHg.', answer: true, why: '100 − 30 = 70 mmHg.' }],
      { table: { head: ['Đoạn mạch', 'Huyết áp (mmHg)', 'Vận tốc (cm/s)'], body: [['Động mạch', '100', '25'], ['Mao mạch', '30', '0,05'], ['Tĩnh mạch', '—', '8']] },
        figureNote: 'Số liệu mô hình. Ô “—” là giá trị không in trong tệp nguồn; hình gốc không đính kèm trang này.' }),

    /* ---------- Phần III ---------- */
    short('III.1C', 'Ba mẫu thực vật có cơ chế cố định CO₂: (1) bước đầu dùng PEP ở mô giậu, chu trình Calvin ở bao bó mạch; (2) khí khổng mở ban đêm, CO₂ được dự trữ dưới dạng acid hữu cơ; (3) CO₂ được cố định trực tiếp bởi Rubisco, sản phẩm ổn định đầu tiên có 3 carbon. Mẫu thực vật C₃ mang số nào?',
      ['3'], '3',
      '(3) là C₃ vì CO₂ được Rubisco cố định trực tiếp, sản phẩm ổn định đầu tiên có 3 carbon. (1) là C₄, (2) là CAM.'),

    short('III.2C', 'Ở động vật có ống tiêu hóa, cho các mô tả: (1) thức ăn di chuyển qua các đoạn có chức năng khác nhau; (2) enzyme được tiết vào lòng ống tiêu hóa; (3) sản phẩm tiêu hóa hấp thụ qua thành ruột; (4) tất cả thức ăn được tiêu hóa trong không bào của từng tế bào. Có bao nhiêu mô tả phù hợp với kiểu tiêu hóa này?',
      ['3'], '3',
      '(1), (2), (3) đúng với tiêu hóa trong ống tiêu hóa. (4) sai: phần lớn tiêu hóa ngoại bào trong lòng ống, không phải toàn bộ nội bào.'),

    short('III.3C', 'Cơ quan trao đổi khí của một loài có hệ thống phiến mang, nước đi qua bề mặt trao đổi khí và máu vận chuyển oxygen tới mô. Cho các loài: (1) cá trắm; (2) cá rô phi; (3) chim sẻ; (4) cá heo. Những loài nào có cơ quan trao đổi khí phù hợp? Ghi các số thứ tự theo thứ tự tăng dần, liền nhau.',
      ['12'], '12',
      'Cá trắm (1) và cá rô phi (2) trao đổi khí bằng mang. Chim sẻ và cá heo trao đổi khí bằng phổi.'),

    short('III.4C', 'Quan sát ba sơ đồ tuần hoàn dưới đây. Sơ đồ nào thể hiện hệ tuần hoàn kép? Ghi số thứ tự sơ đồ.',
      ['1'], '1',
      'Sơ đồ 1 có hai vòng (phổi và cơ thể), máu qua tim hai lần; sơ đồ 2 là hệ hở; sơ đồ 3 là tuần hoàn đơn.',
      { figureNote: 'Ba sơ đồ nằm trong tệp nguồn và không đính kèm trang này. Dùng mô tả trong lời giải để đối chiếu.' }),

    /* ---------- Phần IV ---------- */
    essay('IV.1C', 'Sau một buổi sinh hoạt tập thể, học sinh dùng chung thức ăn chưa được che đậy, một số bạn ho và vẫn sinh hoạt trong phòng kín đông người.\na) Đề xuất hai biện pháp hạn chế bệnh tiêu hóa liên quan đến thức ăn và giải thích.\nb) Đề xuất hai biện pháp hạn chế lây nhiễm bệnh hô hấp trong phòng và giải thích.',
      [{ title: 'a) Tiêu hóa', body: 'Che đậy, bảo quản thức ăn hợp vệ sinh: hạn chế côn trùng, bụi và vi sinh vật. Dùng dụng cụ sạch, rửa tay trước khi ăn: giảm lây truyền mầm bệnh qua đường miệng.' },
        { title: 'b) Hô hấp', body: 'Tăng thông khí với không khí sạch: giảm nồng độ hạt hô hấp chứa tác nhân lây nhiễm. Người có triệu chứng đeo khẩu trang, che miệng khi ho hoặc nghỉ ở nhà: giảm phát tán tác nhân gây bệnh.' }],
      'a) Hai biện pháp: che đậy và bảo quản thức ăn hợp vệ sinh; dùng dụng cụ sạch, rửa tay trước khi ăn. Cơ sở: giảm vi sinh vật và mầm bệnh xâm nhập qua đường miệng.\nb) Hai biện pháp: mở cửa, tăng thông khí phòng; người ho đeo khẩu trang hoặc nghỉ ở nhà. Cơ sở: giảm nồng độ tác nhân lây nhiễm trong không khí và giảm phát tán mầm bệnh.',
      ['Thang điểm 1,5: mỗi ý 0,75 điểm.', 'Mỗi biện pháp đúng được 0,25 điểm; giải thích đúng cơ sở sinh học của cả hai biện pháp được 0,25 điểm.', 'Chấp nhận biện pháp tương đương.']),

    essay('IV.2C', 'Trong giờ thể dục, nhịp tim và lưu lượng máu đến cơ hoạt động tăng. Hãy giải thích vì sao duy trì tập luyện thể thao vừa sức lâu dài có lợi cho tim và hệ mạch; đề xuất một thói quen luyện tập thích hợp.',
      [{ title: 'Hiệu quả bơm máu', body: 'Tim bơm nhiều máu khi vận động để đáp ứng nhu cầu oxygen; tập đều tạo thích nghi giúp bơm máu hiệu quả hơn ở cùng mức công việc.' },
        { title: 'Lợi cho hệ mạch', body: 'Hoạt động thể lực thường xuyên hỗ trợ chức năng nội mô, điều hòa huyết áp và giảm nguy cơ xơ vữa.' },
        { title: 'Thói quen', body: 'Chọn hoạt động vừa sức như đi bộ nhanh, chạy nhẹ hoặc đạp xe; duy trì đều và tăng dần.' }],
      'Khi vận động, tim bơm nhiều máu hơn để cung cấp oxygen cho cơ. Tập đều giúp cơ tim thích nghi nên cùng một mức hoạt động tim làm việc hiệu quả hơn. Tập luyện cũng hỗ trợ chức năng nội mô, điều hòa huyết áp và giảm nguy cơ xơ vữa. Thói quen phù hợp: đi bộ nhanh hoặc chạy nhẹ 20–30 phút mỗi ngày, tăng dần cường độ.',
      ['Thang điểm 1,5: ba ý, mỗi ý 0,5 điểm.', 'Chấp nhận cách diễn đạt tương đương, không yêu cầu số liệu sinh lý cụ thể.'])
  ];

  window.BK_SINH11_DE_C = {
    title: 'Đề luyện tập C — Sinh học 11',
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
