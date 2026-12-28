/* Dữ liệu đề luyện tập D — Sinh học 11, cuối kì I 2026–2027.
   Nguồn: BO_CAU_HOI_ON_TAP_SINH_11_CUOI_KI_I_2026_2027 (biến thể D) và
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
    mcq('I.1D', 'Khi tế bào sử dụng ATP để vận chuyển chủ động ion qua màng, hoạt động này thuộc giai đoạn nào của chuyển hóa năng lượng?',
      ['Phân giải chất hữu cơ để tạo ATP.', 'Tổng hợp chất hữu cơ tích lũy năng lượng.',
        'Huy động năng lượng.', 'Tiếp nhận năng lượng ánh sáng.'], 2,
      'ATP cung cấp năng lượng thực hiện công vận chuyển; đây là giai đoạn huy động năng lượng để làm việc sống.'),

    mcq('I.2D', 'Áp suất rễ góp phần thúc đẩy dòng nước trong hệ thống nào?',
      ['Khí khổng.', 'Lục lạp.', 'Mạch rây.', 'Mạch gỗ.'], 3,
      'Áp suất rễ tạo lực đẩy nước vào và lên mạch gỗ.'),

    mcq('I.3D', 'Nguồn nitrogen hữu cơ trong xác sinh vật có thể trở thành nguồn nitrogen vô cơ cho cây nhờ',
      ['hoạt động phân giải và khoáng hóa của vi sinh vật.',
        'sự thoát hơi nước qua khí khổng.',
        'sự vận chuyển đường trong mạch rây.',
        'sự quang phân li nước ở lục lạp.'], 0,
      'Vi sinh vật chuyển nitrogen hữu cơ thành ammonium; sau đó có thể tiếp tục nitrate hóa.'),

    mcq('I.4D', 'Đối với cây trồng, quang hợp đóng góp trực tiếp vào năng suất sinh học bằng cách',
      ['ngăn hoàn toàn sự mất nước.', 'tạo chất hữu cơ cho tích lũy sinh khối.',
        'chuyển mọi chất khoáng thành ATP.', 'làm giảm tuyệt đối mọi thất thoát năng lượng.'], 1,
      'Chất hữu cơ quang hợp là nguyên liệu tạo sinh khối, tức năng suất sinh học.'),

    mcq('I.5D', 'Động vật nào có cả tiêu hóa ngoại bào trong túi tiêu hóa và tiêu hóa nội bào?',
      ['Bọt biển.', 'Chim bồ câu.', 'Thủy tức.', 'Giun đất.'], 2,
      'Ở thủy tức, enzyme phân giải thức ăn trong khoang; tế bào tiếp tục tiêu hóa các phần thức ăn đã được phân giải một phần.'),

    mcq('I.6D', 'Dịch mật có vai trò trực tiếp nào trong tiêu hóa lipid ở ruột non?',
      ['Trực tiếp thủy phân triglyceride bằng lipase của mật.',
        'Thủy phân protein thành amino acid.',
        'Phân giải tinh bột thành glucose.',
        'Nhũ tương hóa lipid.'], 3,
      'Muối mật phân tán lipid thành giọt nhỏ, tăng diện tích tiếp xúc với lipase. Mật không chứa lipase.'),

    mcq('I.7D', 'Cặp động vật nào đều trao đổi khí bằng phổi?',
      ['Chim bồ câu và thằn lằn.', 'Cá heo và cá rô phi.',
        'Trai sông và thỏ.', 'Cá chép và tôm.'], 0,
      'Chim và bò sát trao đổi khí bằng phổi. Cá rô phi, trai sông, cá chép, tôm trao đổi khí bằng mang.'),

    mcq('I.8D', 'Động vật nào có hệ tuần hoàn kép?',
      ['Cá chép.', 'Chim bồ câu.', 'Châu chấu.', 'Ốc sên.'], 1,
      'Chim có hai vòng tuần hoàn: vòng phổi và vòng hệ thống.'),

    mcq('I.9D', 'Ở tim người, ngăn nào nhận máu trực tiếp từ tĩnh mạch phổi?',
      ['Tâm thất phải.', 'Tâm thất trái.', 'Tâm nhĩ trái.', 'Tâm nhĩ phải.'], 2,
      'Tĩnh mạch phổi đưa máu từ phổi về tâm nhĩ trái.'),

    mcq('I.10D', 'Vai trò của các van tim trong chu kì tim là',
      ['tăng số lượng hồng cầu.', 'tạo xung điện chủ nhịp.',
        'trao đổi khí với tế bào cơ tim.', 'bảo đảm máu vận chuyển theo một chiều.'], 3,
      'Van đóng mở thụ động theo chênh lệch áp suất, hạn chế dòng máu chảy ngược.'),

    mcq('I.11D', 'Kích thích dây thần kinh phế vị tới tim thường gây',
      ['giảm nhịp tim.', 'ngừng hoàn toàn tuần hoàn vĩnh viễn.',
        'tăng trực tiếp số hồng cầu.', 'tăng nhịp tim.'], 0,
      'Dây phế vị thuộc phó giao cảm, làm giảm tần số phát xung của nút xoang nên nhịp tim giảm.'),

    mcq('I.12D', 'Tình trạng bệnh lý nào liên quan trực tiếp đến van tim?',
      ['Viêm phổi.', 'Hẹp van hai lá.', 'Viêm da tiếp xúc.', 'Viêm đại tràng.'], 1,
      'Hẹp van hai lá là bệnh của van giữa nhĩ trái và thất trái.'),

    /* ---------- Phần II ---------- */
    tf('II.1D', 'Người ta đặt các mẫu hạt cải có cùng khối lượng hạt khô ban đầu trong bình đủ oxygen. Sau 40 phút đo lượng CO₂ như sau (số liệu giả định).',
      [{ label: 'a)', text: 'Nhiệt độ thấp luôn làm hô hấp ở mọi hạt bằng 0.', answer: false, why: 'Nhiệt độ thấp thường làm chậm hô hấp, không nhất thiết triệt tiêu.' },
        { label: 'b)', text: 'Hô hấp của hạt khô thường yếu do hàm lượng nước thấp.', answer: true, why: 'Thiếu nước hạn chế hoạt động enzyme và chuyển hóa.' },
        { label: 'c)', text: 'Kết quả B và C chứng tỏ giảm nhiệt từ 20 °C xuống 10 °C làm tăng hô hấp.', answer: false, why: 'Lượng CO₂ giảm từ 10 xuống 5 mL, tức hô hấp chậm lại.' },
        { label: 'd)', text: 'Ở 20 °C, B thải CO₂ bằng A.', answer: false, why: 'B = 10 mL còn A = 2 mL, B lớn gấp 5 lần.' }],
      { table: { head: ['Mẫu', 'Trạng thái hạt', 'Nhiệt độ (°C)', 'CO₂ (mL)'], body: [['A', 'Khô', '20', '2'], ['B', 'Đã hút nước', '20', '10'], ['C', 'Đã hút nước', '10', '5']] },
        figureNote: 'Số liệu giả định theo tệp nguồn.' }),

    tf('II.2D', 'Đồ thị mô hình mô tả sự thay đổi của tổng tiết diện và vận tốc trên đường máu từ động mạch qua mao mạch đến tĩnh mạch (cùng lưu lượng thể tích).',
      [{ label: 'a)', text: 'Mao mạch có nhiệm vụ chính là đẩy máu ra khỏi tim.', answer: false, why: 'Tim đẩy máu vào động mạch; mao mạch chủ yếu trao đổi chất.' },
        { label: 'b)', text: 'Một số tĩnh mạch ở chi có van giúp hạn chế máu chảy ngược.', answer: true, why: 'Van tĩnh mạch hỗ trợ dòng máu về tim.' },
        { label: 'c)', text: 'Từ mao mạch đến tĩnh mạch, vận tốc tiếp tục giảm.', answer: false, why: 'Vận tốc tăng từ 0,05 lên 5 cm/s khi ra khỏi mao mạch.' },
        { label: 'd)', text: 'Từ động mạch đến mao mạch, vận tốc tăng.', answer: false, why: 'Vận tốc giảm từ 25 xuống 0,05 cm/s.' }],
      { table: { head: ['Đoạn mạch', 'Tổng tiết diện (cm²)', 'Vận tốc (cm/s)'], body: [['Động mạch', '—', '25'], ['Mao mạch', '—', '0,05'], ['Tĩnh mạch', '—', '5']] },
        figureNote: 'Số liệu mô hình. Ô “—” là giá trị không in trong tệp nguồn; hình gốc không đính kèm trang này.' }),

    /* ---------- Phần III ---------- */
    short('III.1D', 'Ba sơ đồ mô tả con đường đồng hóa CO₂: (1) CO₂ → chu trình Calvin ở mô giậu; (2) CO₂ ban đêm → acid hữu cơ → CO₂ ban ngày → Calvin trong cùng tế bào; (3) CO₂ → hợp chất 4C ở mô giậu → CO₂ tại bao bó mạch → Calvin. Con đường C₄ được thể hiện ở sơ đồ số mấy?',
      ['3'], '3',
      '(3) là C₄ vì phân ly không gian giữa mô giậu và bao bó mạch. (1) là C₃, (2) là CAM do phân ly thời gian.'),

    short('III.2D', 'Ở một động vật có ống tiêu hóa, xét các hiện tượng: (1) dạ dày nghiền và trộn thức ăn; (2) enzyme dịch tiêu hóa cắt liên kết hóa học của phân tử thức ăn; (3) răng xé thức ăn thành phần nhỏ; (4) enzyme ruột tiếp tục thủy phân peptide. Có bao nhiêu hiện tượng trực tiếp làm biến đổi hóa học chất hữu cơ trong thức ăn?',
      ['2'], '2',
      '(2) và (4) là biến đổi hóa học do enzyme. (1) và (3) là biến đổi cơ học.'),

    short('III.3D', 'Ở một nhóm động vật, không khí được đưa qua khí quản đến phổi có phế nang, oxygen khuếch tán qua bề mặt phế nang vào máu. Cho các loài: (1) cá chép; (2) tôm sú; (3) mèo; (4) cá heo. Những loài nào phù hợp với mô tả? Ghi các số thứ tự theo thứ tự tăng dần, liền nhau.',
      ['34'], '34',
      'Mèo (3) và cá heo (4) là thú, hô hấp bằng phổi có phế nang. Cá chép và tôm sú trao đổi khí bằng mang.'),

    short('III.4D', 'Quan sát ba sơ đồ tuần hoàn dưới đây. Có bao nhiêu sơ đồ mô tả hệ tuần hoàn kín? Ghi số lượng.',
      ['2'], '2',
      'Sơ đồ 1 là hệ hở; sơ đồ 2 (kín, kép) và sơ đồ 3 (kín, đơn) đều là hệ kín, máu luôn lưu thông trong mạch.',
      { figureNote: 'Ba sơ đồ nằm trong tệp nguồn và không đính kèm trang này. Dùng mô tả trong lời giải để đối chiếu.' }),

    /* ---------- Phần IV ---------- */
    essay('IV.1D', 'Một học sinh có thói quen uống nước chưa qua xử lý an toàn khi đi dã ngoại và đốt rác, đứng gần khói trong thời gian dài.\na) Đề xuất hai biện pháp phòng bệnh đường tiêu hóa liên quan đến nước uống và giải thích.\nb) Đề xuất hai biện pháp phòng bệnh đường hô hấp liên quan đến khói và giải thích.',
      [{ title: 'a) Tiêu hóa', body: 'Sử dụng nước uống an toàn hoặc xử lý nước theo hướng dẫn: giảm mầm bệnh. Đựng nước trong bình sạch có nắp: tránh tái nhiễm bẩn.' },
        { title: 'b) Hô hấp', body: 'Không đốt rác, xử lý rác đúng cách: loại bỏ nguồn tạo khói độc. Tránh tiếp xúc vùng có khói, đến nơi không khí sạch: giảm chất kích thích và hạt bụi vào đường hô hấp.' }],
      'a) Hai biện pháp: dùng nước uống an toàn hoặc đun sôi, lọc nước; bảo quản nước trong bình sạch có nắp. Cơ sở: giảm và hạn chế tái nhiễm mầm bệnh gây bệnh đường tiêu hóa.\nb) Hai biện pháp: không đốt rác, xử lý rác đúng cách; tránh xa vùng có khói. Cơ sở: loại bỏ nguồn khói độc và giảm lượng chất kích thích, hạt bụi đi vào đường hô hấp.',
      ['Thang điểm 1,5: mỗi ý 0,75 điểm.', 'Mỗi biện pháp đúng được 0,25 điểm; giải thích đúng cơ sở sinh học của cả hai biện pháp được 0,25 điểm.', 'Chấp nhận biện pháp tương đương.']),

    essay('IV.2D', 'Một học sinh cho rằng chỉ cần tập thật nặng một lần mỗi tuần thì tim mạch chắc chắn khỏe hơn. Hãy vận dụng kiến thức tuần hoàn để giải thích hai lợi ích của luyện tập đều đặn và vì sao cần lựa chọn cường độ phù hợp.',
      [{ title: 'Lợi ích 1', body: 'Tập đều tạo thích nghi của cơ tim và hệ tuần hoàn, có thể cải thiện thể tích tâm thu và hiệu quả cung cấp máu.' },
        { title: 'Lợi ích 2', body: 'Tập đều hỗ trợ điều hòa chức năng mạch và huyết áp, giảm nguy cơ bệnh tim mạch.' },
        { title: 'Vì sao cần cường độ phù hợp', body: 'Tập quá sức đột ngột có thể gây tải quá mức; cường độ phải phù hợp thể trạng, tăng dần và kết hợp nghỉ. Một buổi tập nặng không bảo đảm tim khỏe hơn.' }],
      'Tập đều giúp cơ tim thích nghi, tăng thể tích tâm thu và hiệu quả bơm máu. Tập đều cũng hỗ trợ điều hòa mạch, huyết áp và giảm nguy cơ bệnh tim mạch. Một buổi tập nặng mỗi tuần không thay được luyện tập đều; tập quá sức đột ngột có thể gây tải quá mức, nên chọn cường độ phù hợp thể trạng, tăng dần và có nghỉ.',
      ['Thang điểm 1,5: ba ý, mỗi ý 0,5 điểm.', 'Chấp nhận cách diễn đạt tương đương, không yêu cầu số liệu sinh lý cụ thể.'])
  ];

  window.BK_SINH11_DE_D = {
    title: 'Đề luyện tập D — Sinh học 11',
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
