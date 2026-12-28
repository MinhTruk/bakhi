/* Dữ liệu đề luyện tập B — Sinh học 11, cuối kì I 2026–2027.
   Nguồn: BO_CAU_HOI_ON_TAP_SINH_11_CUOI_KI_I_2026_2027 (biến thể B) và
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
    mcq('I.1B', 'Giai đoạn nào chuyển năng lượng ánh sáng thành năng lượng hóa học tích lũy trong chất hữu cơ ở cây xanh?',
      ['Tổng hợp.', 'Huy động năng lượng.', 'Thải nhiệt.', 'Phân giải.'], 0,
      'Quang hợp (giai đoạn tổng hợp) tạo chất hữu cơ và tích lũy năng lượng hóa học. Huy động là sử dụng năng lượng, phân giải là giải phóng năng lượng.'),

    mcq('I.2B', 'Động lực trực tiếp của dòng dịch mạch rây từ cơ quan nguồn đến cơ quan chứa là',
      ['sự co của các ống rây.',
        'chênh lệch áp suất thủy tĩnh giữa nguồn và nơi chứa.',
        'lực hút do thoát hơi nước ở lá.',
        'áp suất khí quyển ở mặt đất.'], 1,
      'Nạp và dỡ đường tạo chênh lệch áp suất thủy tĩnh đẩy dịch trong ống rây từ nguồn đến nơi chứa.'),

    mcq('I.3B', 'Nguồn nitrogen nào được bổ sung cho đất nhờ hoạt động cố định nitrogen sinh học?',
      ['Carbon dioxide trong khí quyển.', 'Nước mưa tinh khiết.',
        'Nitrogen phân tử trong khí quyển.', 'Oxygen trong khí quyển.'], 2,
      'Vi sinh vật cố định N₂ thành dạng nitrogen khử có thể tham gia dinh dưỡng cây.'),

    mcq('I.4B', 'Quang hợp ở thực vật góp phần duy trì thành phần khí quyển bằng cách',
      ['hấp thụ CO₂ và giải phóng N₂.', 'hấp thụ O₂ và giải phóng CO₂.',
        'hấp thụ N₂ và giải phóng CO₂.', 'hấp thụ CO₂ và giải phóng O₂.'], 3,
      'Quang hợp sử dụng CO₂ và giải phóng O₂ từ nước.'),

    mcq('I.5B', 'Động vật nào có túi tiêu hóa với một lỗ thông ra ngoài?',
      ['Thủy tức.', 'Châu chấu.', 'Giun đất.', 'Ếch.'], 0,
      'Túi tiêu hóa của thủy tức có một lỗ vừa nhận thức ăn vừa thải bã.'),

    mcq('I.6B', 'Ở người, bộ phận hấp thụ phần lớn chất dinh dưỡng sau tiêu hóa là',
      ['ruột già.', 'ruột non.', 'dạ dày.', 'thực quản.'], 1,
      'Ruột non có nếp gấp, lông ruột và vi nhung mao làm tăng diện tích hấp thụ.'),

    mcq('I.7B', 'Động vật nào trao đổi khí bằng phổi?',
      ['Cá rô phi.', 'Tôm sú.', 'Cá heo.', 'Trai sông.'], 2,
      'Cá heo là thú, lấy oxygen từ không khí bằng phổi.'),

    mcq('I.8B', 'Động vật nào có hệ tuần hoàn kín?',
      ['Ốc sên.', 'Tôm sú.', 'Châu chấu.', 'Giun đất.'], 3,
      'Ở giun đất, máu lưu thông trong hệ thống mạch kín.'),

    mcq('I.9B', 'Máu từ tâm nhĩ trái đi xuống tâm thất trái qua van nào?',
      ['Van hai lá.', 'Van động mạch phổi.', 'Van ba lá.', 'Van động mạch chủ.'], 0,
      'Van hai lá nằm giữa nhĩ trái và thất trái.'),

    mcq('I.10B', 'Trong pha tâm thất co, khi áp suất thất vượt áp suất động mạch, van nào mở để máu ra khỏi tim?',
      ['Không van nào.', 'Van bán nguyệt.', 'Van nhĩ thất.', 'Cả van nhĩ thất và van bán nguyệt.'], 1,
      'Van động mạch chủ và van động mạch phổi (van bán nguyệt) mở khi chênh lệch áp suất thích hợp; van nhĩ thất đóng trong pha tống máu.'),

    mcq('I.11B', 'Khi kích thích hệ thần kinh giao cảm tới tim, tác động thường gặp là',
      ['đóng vĩnh viễn các van tim.', 'giảm nhịp tim.', 'tăng nhịp tim.', 'ngừng hoàn toàn sự co của tim.'], 2,
      'Giao cảm làm tăng tần số phát xung của nút xoang nên nhịp tim tăng.'),

    mcq('I.12B', 'Bệnh nào liên quan trực tiếp đến cấu trúc và chức năng động mạch?',
      ['Sâu răng.', 'Viêm gan virus.', 'Hen phế quản.', 'Xơ vữa động mạch.'], 3,
      'Mảng xơ vữa hình thành trong thành động mạch, làm hẹp và giảm đàn hồi thành mạch.'),

    /* ---------- Phần II ---------- */
    tf('II.1B', 'Một thí nghiệm dùng các lô hạt ngô cùng khối lượng hạt khô ban đầu, đủ oxygen. Bảng cho biết lượng CO₂ thu được sau 20 phút (số liệu giả định).',
      [{ label: 'a)', text: 'Nhiệt độ không ảnh hưởng đến hoạt tính enzyme hô hấp.', answer: false, why: 'Hoạt tính enzyme phụ thuộc nhiệt độ trong giới hạn sinh lý.' },
        { label: 'b)', text: 'Nhiệt độ ảnh hưởng đến hoạt tính enzyme hô hấp.', answer: true, why: 'Trong giới hạn sinh lý, nhiệt độ làm thay đổi hoạt tính enzyme hô hấp.' },
        { label: 'c)', text: 'Ở 25 °C, lượng CO₂ của B lớn hơn A đúng 6 mL.', answer: true, why: '8 − 2 = 6 mL, so hai mẫu cùng nhiệt độ.' },
        { label: 'd)', text: 'Ở hạt đã hút nước, mẫu C có lượng CO₂ bằng một nửa mẫu B.', answer: false, why: '12 / 8 = 1,5 lần, không phải một nửa.' }],
      { table: { head: ['Mẫu', 'Trạng thái hạt', 'Nhiệt độ (°C)', 'CO₂ (mL)'], body: [['A', 'Khô', '25', '2'], ['B', 'Đã hút nước', '25', '8'], ['C', 'Đã hút nước', '35', '12']] },
        figureNote: 'Số liệu giả định theo tệp nguồn.' }),

    tf('II.2B', 'Sơ đồ đường máu: Tim → động mạch → mao mạch → tĩnh mạch → tim. Đồ thị mô hình cho thấy tổng tiết diện và vận tốc máu ở ba đoạn (cùng lưu lượng thể tích).',
      [{ label: 'a)', text: 'Tĩnh mạch dẫn máu về tim.', answer: true, why: 'Tĩnh mạch được định nghĩa theo chiều dòng máu hướng về tim.' },
        { label: 'b)', text: 'Mao mạch là nơi diễn ra trao đổi chất chủ yếu giữa máu và mô.', answer: true, why: 'Thành mỏng và mạng mao mạch rộng tạo điều kiện trao đổi chất.' },
        { label: 'c)', text: 'Mao mạch có tổng tiết diện lớn nhất và vận tốc nhỏ nhất trong đồ thị.', answer: true, why: 'Tổng tiết diện 2500 cm² là lớn nhất; vận tốc 0,04 cm/s là nhỏ nhất.' },
        { label: 'd)', text: 'Vận tốc máu ở động mạch chỉ bằng một nửa vận tốc ở tĩnh mạch.', answer: false, why: '20 / 10 = 2, tức vận tốc ở động mạch gấp đôi vận tốc ở tĩnh mạch.' }],
      { table: { head: ['Đoạn mạch', 'Tổng tiết diện (cm²)', 'Vận tốc (cm/s)'], body: [['Động mạch', '—', '20'], ['Mao mạch', '2500', '0,04'], ['Tĩnh mạch', '—', '10']] },
        figureNote: 'Số liệu mô hình. Ô “—” là giá trị không in trong tệp nguồn; hình gốc không đính kèm trang này.' }),

    /* ---------- Phần III ---------- */
    short('III.1B', 'Ba con đường được mô tả: (1) PEP nhận CO₂ ban đêm, acid hữu cơ tích lũy trong không bào; (2) CO₂ được Rubisco cố định trực tiếp, sản phẩm ổn định đầu tiên là 3-PGA; (3) CO₂ được cố định ban đầu ở mô giậu rồi chuyển dạng hợp chất 4 carbon vào bao bó mạch. Con đường CAM mang số nào?',
      ['1'], '1',
      '(1) là CAM vì cố định CO₂ ban đêm; (2) là C₃; (3) là C₄ vì tách biệt không gian.'),

    short('III.2B', 'Xét các hoạt động trong ống tiêu hóa: (1) co bóp dạ dày nhào trộn thức ăn; (2) lipase thủy phân lipid; (3) răng nghiền thức ăn; (4) pepsin thủy phân protein. Có bao nhiêu hoạt động thuộc tiêu hóa cơ học?',
      ['2'], '2',
      '(1) và (3) là tiêu hóa cơ học; (2) và (4) là tiêu hóa hóa học do enzyme thủy phân.'),

    short('III.3B', 'Một cơ quan trao đổi khí có các phế nang với thành mỏng, mạng mao mạch bao quanh, được thông khí nhờ hoạt động của cơ hô hấp. Cho các loài: (1) cá chép; (2) thỏ; (3) cá rô phi; (4) chó. Những loài nào phù hợp với mô tả? Ghi các số thứ tự theo thứ tự tăng dần, liền nhau.',
      ['24'], '24',
      'Phổi có phế nang: thỏ (2) và chó (4). Cá chép và cá rô phi trao đổi khí bằng mang.'),

    short('III.4B', 'Quan sát ba sơ đồ tuần hoàn dưới đây. Sơ đồ nào thể hiện hệ tuần hoàn hở? Ghi số thứ tự sơ đồ.',
      ['3'], '3',
      'Sơ đồ 1 là tuần hoàn đơn; sơ đồ 2 là tuần hoàn kép; sơ đồ 3 có dịch tuần hoàn vào xoang cơ thể, đặc trưng hệ hở.',
      { figureNote: 'Ba sơ đồ nằm trong tệp nguồn và không đính kèm trang này. Dùng mô tả trong lời giải để đối chiếu.' }),

    /* ---------- Phần IV ---------- */
    essay('IV.1B', 'Gia đình một học sinh thường để thức ăn đã chế biến ở nhiệt độ phòng nhiều giờ; khi quét dọn nhà kho nhiều bụi, học sinh không dùng biện pháp bảo vệ hô hấp.\na) Đề xuất hai biện pháp phòng bệnh đường tiêu hóa trong tình huống này và giải thích.\nb) Đề xuất hai biện pháp hạn chế nguy cơ bệnh đường hô hấp khi dọn kho và giải thích.',
      [{ title: 'a) Tiêu hóa', body: 'Bảo quản thức ăn đúng điều kiện, làm lạnh kịp thời: hạn chế vi sinh vật tăng sinh. Loại bỏ thức ăn có dấu hiệu hư hỏng hoặc bảo quản không an toàn: giảm nguy cơ ngộ độc và nhiễm khuẩn.' },
        { title: 'b) Hô hấp', body: 'Dùng khẩu trang lọc bụi phù hợp: giảm hít hạt bụi. Vệ sinh ẩm và thông khí phù hợp: giảm bụi phát tán, hạn chế kích thích đường hô hấp.' }],
      'a) Hai biện pháp: làm lạnh và bảo quản thức ăn đúng cách; loại bỏ thức ăn hư hỏng. Cơ sở: vi sinh vật gây bệnh khó tăng sinh khi bảo quản lạnh và bị loại bỏ cùng thức ăn hỏng.\nb) Hai biện pháp: đeo khẩu trang lọc bụi; vệ sinh ẩm, thông khí khi dọn kho. Cơ sở: giảm lượng bụi đi vào đường hô hấp và giảm bụi phát tán trong không khí.',
      ['Thang điểm 1,5: mỗi ý 0,75 điểm.', 'Mỗi biện pháp đúng được 0,25 điểm; giải thích đúng cơ sở sinh học của cả hai biện pháp được 0,25 điểm.', 'Chấp nhận biện pháp tương đương.']),

    essay('IV.2B', 'Một học sinh ít vận động muốn cải thiện khả năng đi bộ nhanh và leo cầu thang mà không chóng mệt. Hãy giải thích vai trò của tập luyện thể dục phù hợp đối với hiệu quả bơm máu của tim và khả năng cung cấp máu cho cơ; nêu một nguyên tắc tập an toàn.',
      [{ title: 'Hiệu quả bơm máu', body: 'Luyện tập hiếu khí đều đặn giúp tim thích nghi, có thể tăng thể tích tâm thu; cùng mức hoạt động, tim cung cấp đủ máu với nhịp thấp hơn.' },
        { title: 'Cung cấp máu cho cơ', body: 'Tăng khả năng điều hòa dòng máu và mạng mao mạch ở cơ được tập luyện, hỗ trợ cung cấp oxygen và chất dinh dưỡng.' },
        { title: 'Nguyên tắc an toàn', body: 'Bắt đầu vừa sức, tăng thời gian và cường độ từ từ, khởi động và nghỉ phù hợp.' }],
      'Luyện tập đều giúp tim thích nghi: thể tích tâm thu tăng, nhịp tim khi nghỉ và khi vận động cùng mức giảm, nên đi bộ nhanh hay leo cầu thang đỡ mệt. Mạng mao mạch ở cơ được tập luyện phát triển, tăng cung cấp oxygen. Nguyên tắc an toàn: tập vừa sức, tăng dần, khởi động và nghỉ hợp lý.',
      ['Thang điểm 1,5: ba ý, mỗi ý 0,5 điểm.', 'Chấp nhận cách diễn đạt tương đương, không yêu cầu số liệu sinh lý cụ thể.'])
  ];

  window.BK_SINH11_DE_B = {
    title: 'Đề luyện tập B — Sinh học 11',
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
