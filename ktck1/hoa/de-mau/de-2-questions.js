/* Ngân hàng câu hỏi — ĐỀ KIỂM TRA CUỐI KÌ I · Hóa học 11 · 2025–2026 (mã đề 1209).
   Nguồn: "2 ĐỀ ÔN GỞI LỚP.docx" (Sở GD&ĐT TP Đà Nẵng, THPT Huỳnh Ngọc Huệ).
   Tài liệu nguồn không kèm đáp án; đáp án và lời giải dưới đây do người biên soạn
   xây dựng theo chương trình Hóa học 11 hiện hành.
   Hình vẽ là SVG nội tuyến dựng lại từ mô tả trong tài liệu. */

(function () {
  'use strict';

  /* Sắc kí cột: Z đi xa nhất (bị hấp phụ kém, tan tốt trong dung môi), X đi ngắn nhất. */
  var COLUMN =
    '<svg viewBox="0 0 340 250" role="img" aria-label="Sắc kí cột: chất X nằm trên cùng, Y ở giữa, Z ở dưới cùng gần chỗ dung môi chảy ra">' +
    '<rect x="132" y="26" width="76" height="196" rx="8" fill="none" stroke="var(--qz-line-strong)" stroke-width="2"/>' +
    '<path d="M132 222 L170 244 L208 222" fill="none" stroke="var(--qz-line-strong)" stroke-width="2"/>' +
    '<rect x="136" y="30" width="68" height="26" fill="var(--qz-accent-soft)" stroke="var(--qz-accent-line)"/>' +
    '<rect x="136" y="86" width="68" height="16" fill="rgba(224,138,134,.55)"/>' +
    '<rect x="136" y="126" width="68" height="16" fill="rgba(120,155,255,.5)"/>' +
    '<rect x="136" y="172" width="68" height="16" fill="rgba(95,211,154,.55)"/>' +
    '<g stroke="var(--qz-faint)" stroke-width="1" stroke-dasharray="3 3">' +
    '<line x1="208" y1="94" x2="248" y2="70"/><line x1="208" y1="134" x2="248" y2="126"/><line x1="208" y1="180" x2="248" y2="182"/></g>' +
    '<g fill="var(--qz-text)" font-size="13" font-weight="600">' +
    '<text x="252" y="74">X</text><text x="252" y="130">Y</text><text x="252" y="186">Z</text></g>' +
    '<text x="170" y="18" fill="var(--qz-muted)" font-size="11" text-anchor="middle">pha động (dung môi)</text>' +
    '<line x1="132" y1="62" x2="208" y2="62" stroke="var(--qz-muted)" stroke-width="1" stroke-dasharray="4 3"/>' +
    '<text x="170" y="242" fill="var(--qz-muted)" font-size="11" text-anchor="middle">dịch rửa giải chảy ra</text>' +
    '<text x="170" y="216" fill="var(--qz-faint)" font-size="9" text-anchor="middle">pha tĩnh</text>' +
    '<path d="M96 40 L96 210" stroke="var(--qz-accent)" stroke-width="2" stroke-dasharray="5 4"/>' +
    '<path d="M96 214 L90 202 L102 202 Z" fill="var(--qz-accent)"/>' +
    '<text x="86" y="130" fill="var(--qz-accent)" font-size="11" text-anchor="middle" transform="rotate(-90 86 130)">chiều chảy</text>' +
    '</svg>';

  /* Phổ hồng ngoại: O–H rộng 3300–2500 cm⁻¹ và C=O mạnh ở 1710 cm⁻¹ (nhóm –COOH). */
  var IR_ACID =
    '<svg viewBox="0 0 460 250" role="img" aria-label="Phổ hồng ngoại của X: dải hấp thụ rộng từ 3300 đến 2500 xăng-ti-mét nghịch đảo và đỉnh hấp thụ mạnh ở 1710 xăng-ti-mét nghịch đảo">' +
    '<rect x="60" y="28" width="380" height="172" fill="none" stroke="var(--qz-line)" stroke-width="1"/>' +
    '<rect x="160" y="28" width="128" height="172" fill="var(--qz-accent-soft)" opacity=".5"/>' +
    '<path d="M60 62 L160 64 Q196 146 227 150 Q258 146 288 64 L392 62 L401 62 L408 148 L415 62 L440 62" fill="none" stroke="var(--qz-accent)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<g fill="var(--qz-faint)" font-size="10" text-anchor="end"><text x="54" y="40">100</text><text x="54" y="200">0</text></g>' +
    '<g fill="var(--qz-faint)" font-size="10" text-anchor="middle">' +
    '<text x="60" y="216">4000</text><text x="212" y="216">3000</text><text x="364" y="216">2000</text><text x="440" y="216">1500</text></g>' +
    '<g fill="var(--qz-muted)" font-size="10">' +
    '<text x="227" y="46" text-anchor="middle">3300 – 2500 (O–H)</text>' +
    '<text x="408" y="52" text-anchor="middle">1710 (C=O)</text></g>' +
    '<text x="250" y="238" fill="var(--qz-faint)" font-size="10" text-anchor="middle">Số sóng (cm⁻¹)</text>' +
    '<text x="18" y="114" fill="var(--qz-faint)" font-size="10" text-anchor="middle" transform="rotate(-90 18 114)">Độ truyền qua (%)</text>' +
    '</svg>';

  /* Phổ khối lượng của X dựng lại theo ảnh đề gốc: thang m/z 20 – 100,
     peak ion phân tử m/z = 93 (100%), peak m/z = 92 khoảng 47%. */
  var MS_ANILINE =
    '<svg viewBox="0 0 460 250" role="img" aria-label="Phổ khối lượng của hợp chất hữu cơ X: các peak ở m/z 28, 30, 39, 41, 46, 52, 63, 66, 74, 78 và peak ion phân tử lớn nhất ở m/z 93">' +
    '<g stroke="var(--qz-line-strong)" stroke-width="1">' +
    '<line x1="60" y1="200" x2="440" y2="200"/><line x1="60" y1="200" x2="60" y2="28"/></g>' +
    '<g fill="var(--qz-faint)" font-size="10" text-anchor="middle">' +
    '<text x="60" y="216">20</text><text x="155" y="216">40</text><text x="250" y="216">60</text><text x="345" y="216">80</text><text x="440" y="216">100</text></g>' +
    '<g fill="var(--qz-faint)" font-size="10" text-anchor="end">' +
    '<text x="54" y="203">0</text><text x="54" y="118">50</text><text x="54" y="33">100</text></g>' +
    '<g stroke="var(--qz-accent)" stroke-width="2.2">' + '<line x1="88.50" y1="200" x2="88.50" y2="193.2"/>' +
    '<line x1="98.00" y1="200" x2="98.00" y2="191.5"/>' +
    '<line x1="107.50" y1="200" x2="107.50" y2="193.2"/>' +
    '<line x1="131.25" y1="200" x2="131.25" y2="191.5"/>' +
    '<line x1="145.50" y1="200" x2="145.50" y2="189.8"/>' +
    '<line x1="150.25" y1="200" x2="150.25" y2="149.0"/>' +
    '<line x1="155.00" y1="200" x2="155.00" y2="186.4"/>' +
    '<line x1="159.75" y1="200" x2="159.75" y2="169.4"/>' +
    '<line x1="164.50" y1="200" x2="164.50" y2="189.8"/>' +
    '<line x1="169.25" y1="200" x2="169.25" y2="184.7"/>' +
    '<line x1="174.00" y1="200" x2="174.00" y2="191.5"/>' +
    '<line x1="178.75" y1="200" x2="178.75" y2="188.1"/>' +
    '<line x1="183.50" y1="200" x2="183.50" y2="193.2"/>' +
    '<line x1="188.25" y1="200" x2="188.25" y2="189.8"/>' +
    '<line x1="202.50" y1="200" x2="202.50" y2="191.5"/>' +
    '<line x1="212.00" y1="200" x2="212.00" y2="174.5"/>' +
    '<line x1="226.25" y1="200" x2="226.25" y2="189.8"/>' +
    '<line x1="235.75" y1="200" x2="235.75" y2="191.5"/>' +
    '<line x1="250.00" y1="200" x2="250.00" y2="191.5"/>' +
    '<line x1="259.50" y1="200" x2="259.50" y2="188.1"/>' +
    '<line x1="264.25" y1="200" x2="264.25" y2="183.0"/>' +
    '<line x1="269.00" y1="200" x2="269.00" y2="186.4"/>' +
    '<line x1="273.75" y1="200" x2="273.75" y2="179.6"/>' +
    '<line x1="278.50" y1="200" x2="278.50" y2="89.5"/>' +
    '<line x1="283.25" y1="200" x2="283.25" y2="186.4"/>' +
    '<line x1="297.50" y1="200" x2="297.50" y2="191.5"/>' +
    '<line x1="316.50" y1="200" x2="316.50" y2="186.4"/>' +
    '<line x1="330.75" y1="200" x2="330.75" y2="189.8"/>' +
    '<line x1="335.50" y1="200" x2="335.50" y2="188.1"/>' +
    '<line x1="340.25" y1="200" x2="340.25" y2="191.5"/>' +
    '<line x1="402.00" y1="200" x2="402.00" y2="120.1"/>' +
    '<line x1="406.75" y1="200" x2="406.75" y2="30.0"/>' + '</g>' +
    '<g fill="var(--qz-muted)" font-size="10" text-anchor="middle">' + '<text x="89.0" y="185.5">28</text>' +
    '<text x="116.5" y="187.2">30</text>' +
    '<text x="147.2" y="143.0">39</text>' +
    '<text x="164.8" y="163.4">41</text>' +
    '<text x="189.5" y="187.2">46</text>' +
    '<text x="212.0" y="168.5">52</text>' +
    '<text x="264.2" y="177.0">63</text>' +
    '<text x="278.5" y="83.5">66</text>' +
    '<text x="313.5" y="180.4">74</text>' +
    '<text x="338.5" y="182.1">78</text>' +
    '<text x="406.8" y="24.0">93</text>' + '</g>' +
    '<text x="250" y="238" fill="var(--qz-faint)" font-size="10" text-anchor="middle">m/z</text>' +
    '<text x="16" y="120" fill="var(--qz-faint)" font-size="10" text-anchor="middle" transform="rotate(-90 16 120)">Cường độ tương đối (%)</text>' +
    '</svg>';

  /* Cấu tạo khung của Y: propanoic acid (CH₃–CH₂–COOH) — mạch 3 carbon,
     đầu mạch bên phải là nhóm –COOH. */
  var SKELETON_Y =
    '<svg viewBox="0 0 460 190" role="img" aria-label="Cấu tạo khung của hợp chất hữu cơ Y: mạch ba nguyên tử carbon, đầu mạch bên phải là nhóm carboxyl gồm một liên kết đôi C=O và một nhóm OH">' +
    '<g stroke="var(--qz-text)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
    '<path d="M150 122 L235 156 L320 114"/>' +
    '<path d="M320 114 L320 64"/><path d="M332 114 L332 64"/>' +
    '<path d="M320 114 L392 148"/>' +
    '</g>' +
    '<g fill="var(--qz-text)" font-size="18" font-weight="600">' +
    '<text x="326" y="56" text-anchor="middle">O</text>' +
    '<text x="398" y="156">OH</text>' +
    '</g>' +
    '</svg>';

  window.BK_HOA11_DE2 = {
    title: 'Đề kiểm tra cuối kì I · Hóa học 11 · 2025–2026 (mã đề 1209)',
    minutes: 45,
    score: 10,
    parts: [
      { key: 'I', full: 'Phần I — Trắc nghiệm' },
      { key: 'II', full: 'Phần II — Đúng – Sai' },
      { key: 'III', full: 'Phần III — Trả lời ngắn' },
      { key: 'IV', full: 'Phần IV — Tự luận' }
    ],
    questions: [
      /* ===== PHẦN I — 12 câu, 0,25 điểm/câu ===== */
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Cho vài giọt dung dịch phenolphtalein vào bình tam giác đựng dung dịch sodium acetate (CH₃COONa) loãng, lắc đều thấy dung dịch có màu hồng nhạt do cân bằng:\n\nCH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻.\n\nĐun nóng bình ở 70 °C đến 80 °C một thời gian thì thấy màu của dung dịch đậm hơn. Chứng tỏ:',
        options: [
          'Phenolphthalein tạo ra nhiều hơn.',
          'Phản ứng dịch chuyển sang chiều nghịch.',
          'Phản ứng dịch chuyển sang chiều thuận.',
          'Phản ứng chuyển thành phản ứng một chiều.'
        ],
        answer: 2,
        solution: 'Màu hồng đậm hơn nghĩa là nồng độ OH⁻ tăng, tức cân bằng chuyển dịch sang chiều thuận (chiều tạo thêm OH⁻). Chất chỉ thị không tự sinh ra thêm, và cân bằng thuận nghịch không chuyển thành một chiều.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Khi trời mưa giông thường xảy ra phản ứng: N₂(g) + O₂(g) ⇌ 2NO(g).\n\nTrong phản ứng trên, nitrogen thể hiện tính chất nào sau đây?',
        options: ['tính base.', 'tính oxi hoá.', 'tính khử.', 'tính acid.'],
        answer: 2,
        solution: 'Số oxi hoá của N tăng từ 0 (N₂) lên +2 (NO): nitrogen nhường electron nên thể hiện tính khử. N₂ không có tính acid hay base trong phản ứng này.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Để tách các chất có hàm lượng nhỏ và khó tách ra khỏi hỗn hợp, người ta sử dụng phương pháp sắc kí cột. Thực hiện tách các chất X, Y, Z ra khỏi hỗn hợp bằng phương pháp trên cho hình ảnh mô phỏng bên.\n\nDựa theo hình ảnh mô phỏng bên, chất bị hấp phụ kém trên bề mặt pha tĩnh và tan tốt trong dung môi nhất là',
        figure: COLUMN,
        figureNote: 'Cột sắc kí sau một thời gian chạy dung môi.',
        options: ['Z.', 'Y.', 'X và Z.', 'X.'],
        answer: 0,
        solution: 'Chất bị hấp phụ kém và tan tốt trong pha động sẽ di chuyển nhanh nhất, nên đi xa nhất về phía cuối cột. Trong hình, Z nằm dưới cùng — gần chỗ dịch rửa giải chảy ra nhất — nên Z là chất đó.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Phương tiện giao thông sử dụng động cơ đốt trong là một trong những nguồn tạo oxide của nitrogen (NOₓ) trong không khí. Nhà sản xuất đã cải tiến như thế nào có tính khả thi để giảm thải NOₓ vào không khí?',
        options: [
          'Hạ nhiệt độ cháy, đánh lửa ở thời điểm phù hợp.',
          'Lọc bỏ nitrogen trước khi cho vào buồng đốt.',
          'Tăng nhiên liệu vào buồng đốt.',
          'Tăng dung tích buồng đốt.'
        ],
        answer: 0,
        solution: 'Phản ứng N₂ + O₂ → 2NO chỉ thuận lợi ở nhiệt độ rất cao. Hạ nhiệt độ cháy và đánh lửa đúng thời điểm làm giảm lượng NO sinh ra. Không thể lọc bỏ nitrogen khỏi không khí nạp vào động cơ.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Hợp chất nào sau đây không phải là hợp chất hữu cơ?',
        options: ['CO₂.', 'CH₃Cl.', 'CH₄O.', 'C₂H₇N.'],
        answer: 0,
        solution: 'CO₂ là hợp chất vô cơ (oxide của carbon). Ba chất còn lại đều chứa carbon liên kết cộng hoá trị với hydrogen hoặc nguyên tử khác và là hợp chất hữu cơ.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Ứng dụng nào sau đây không phải của sulfur?',
        options: ['Sản xuất sulfuric acid.', 'Sản xuất nitric acid.', 'Sản xuất thuốc trừ sâu, diệt nấm mốc.', 'Lưu hoá cao su.'],
        answer: 1,
        solution: 'Nitric acid được sản xuất từ ammonia, không từ sulfur. Sulfur dùng để sản xuất H₂SO₄, thuốc trừ sâu — diệt nấm mốc và lưu hoá cao su.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Ammonia là một base yếu và là chất khử mạnh. Dựa vào cơ sở nào sau đây giải thích cho tính khử mạnh của ammonia?',
        options: ['cặp electron trên N.', 'liên kết hydrogen.', 'chất khí.', 'số oxi hoá -3 của N.'],
        answer: 3,
        solution: 'Tính khử gắn với số oxi hoá thấp nhất của nitrogen trong NH₃ là −3: N có thể nhường electron để lên số oxi hoá cao hơn (0, +2, +4…). Cặp electron trên N giải thích tính base, không giải thích tính khử.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Cho các phát biểu sau:\n\n(a) Trong điều kiện thời tiết có giông sét, sulfur dioxide trong khí quyển được oxi hoá thành sulfur trioxide với tốc độ lớn hơn.\n(b) Sulfur dioxide là một trong những tác nhân chính gây ra hiện tượng mưa acid.\n(c) Quá trình hô hấp của sinh vật là nguồn phát sinh chính SO₂ trong khí quyển.\n(d) Sử dụng nhiên liệu ít lưu huỳnh, năng lượng tái tạo và lắp đặt hệ thống xử lí SO₂ trong khí thải là các biện pháp hiệu quả để giảm phát thải SO₂.\n\nSố phát biểu đúng là',
        options: ['3.', '1.', '2.', '4.'],
        answer: 0,
        solution: 'Đúng là (a), (b), (d) — ba phát biểu. (c) sai: nguồn SO₂ chính là đốt nhiên liệu hoá thạch chứa lưu huỳnh và luyện kim, không phải hô hấp của sinh vật.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Cho dung dịch NaOH lần lượt vào 4 ống nghiệm riêng biệt chứa 4 muối có nguyên tố nitrogen rồi đun nóng nhẹ. Muối không giải phóng khí làm xanh quì tím ẩm là',
        options: ['NH₄Cl.', 'NH₄NO₃.', 'NH₄HCO₃.', 'KNO₃.'],
        answer: 3,
        solution: 'KNO₃ không phản ứng với NaOH nên không sinh NH₃. Ba muối ammonium còn lại tác dụng với kiềm, giải phóng NH₃ làm xanh quì tím ẩm.',
        steps: ['NH₄⁺ + OH⁻ → NH₃↑ + H₂O.']
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Xác định nước của một cái ao trong làng có giá trị pH = 7,6. Nước trong ao đó có môi trường gì?',
        options: ['không xác định.', 'acid.', 'base.', 'trung tính.'],
        answer: 2,
        solution: 'pH = 7,6 > 7 nên nước có môi trường base (kiềm yếu).'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Rượu là thức uống được biết đến từ rất lâu đời. Trong quá trình làm rượu từ tinh bột (gạo, nếp, sắn…), người ta tiến hành qua các giai đoạn: nấu chín tinh bột → ủ men → nấu rượu.\n\nGiai đoạn nấu rượu người ta sử dụng phương pháp tách, tinh chế nào?',
        options: ['chưng cất.', 'chiết.', 'sắc kí cột.', 'kết tinh.'],
        answer: 0,
        solution: 'Nấu rượu là đun hỗn hợp lên men cho ethanol bay hơi rồi ngưng tụ, thu ethanol — đó là chưng cất.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Cho phổ hồng ngoại IR của chất hữu cơ X và bảng số sóng hấp thụ đặc trưng trên phổ hồng ngoại của một số nhóm chức (bảng dưới).\n\nChất X có chứa nhóm chức nào sau đây?',
        figure: IR_ACID,
        figureNote: 'Phổ IR của chất X.',
        table: {
          head: ['Nhóm chức', 'Số sóng hấp thụ (cm⁻¹)'],
          body: [
            ['O–H (alcohol)', '3500 – 3200'],
            ['N–H (amine)', '3300 – 3000'],
            ['–CHO (aldehyde)', 'C–H: 2830 – 2695; C=O: 1740 – 1685'],
            ['C=O (ketone)', '1715 – 1666'],
            ['–COOH (carboxylic acid)', 'O–H: 3300 – 2500; C=O: 1760 – 1690'],
            ['–COO– (ester)', 'C=O: 1750 – 1715']
          ]
        },
        options: ['alcohol.', 'carboxylic acid.', 'ketone.', 'aldehyde.'],
        answer: 1,
        solution: 'Phổ có dải hấp thụ rộng 3300 – 2500 cm⁻¹ (O–H của nhóm –COOH) và đỉnh mạnh ở 1710 cm⁻¹ (C=O nằm trong vùng 1760 – 1690). Vậy X chứa nhóm –COOH.',
        steps: ['Ketone chỉ có C=O, không có O–H rộng. Alcohol có O–H 3500 – 3200 nhưng không có C=O.']
      },

      /* ===== PHẦN II — 2 câu × 4 ý, 0,25 điểm/ý ===== */
      {
        part: 1, type: 'tf', points: 1,
        prompt: 'Một trong những ứng dụng của sodium carbonate (Na₂CO₃) là chất điều chỉnh nhanh giá trị pH của nước trong hồ bơi sau một thời gian sử dụng về mức tiêu chuẩn cho phép. Quá trình xử lí thể hiện qua các phản ứng chính:\n\n(1) Na₂CO₃ → 2Na⁺ + CO₃²⁻\n(2) CO₃²⁻ + H₂O ⇌ HCO₃⁻ + OH⁻\n(3) OH⁻ + H⁺ → H₂O',
        items: [
          { label: 'a)', text: 'Sử dụng Na₂CO₃ cho hồ bơi nhằm mục đích điều chỉnh giá trị pH của hồ hạ xuống thấp hơn.', answer: false,
            why: 'Na₂CO₃ tạo OH⁻ nên làm pH tăng lên về mức tiêu chuẩn, không phải hạ xuống.' },
          { label: 'b)', text: 'Theo thuyết Bronsted – Lowry: trong phản ứng (2), CO₃²⁻ là một base.', answer: true,
            why: 'CO₃²⁻ nhận H⁺ từ nước để tạo HCO₃⁻, tức là chất nhận proton — một base.' },
          { label: 'c)', text: 'Phản ứng (1) chứng tỏ sodium carbonate (Na₂CO₃) là chất điện li mạnh.', answer: true,
            why: 'Na₂CO₃ phân li hoàn toàn thành ion trong nước nên là chất điện li mạnh.' },
          { label: 'd)', text: 'Cả 3 phản ứng trên đều có trạng thái cân bằng ở một thời điểm xác định.', answer: false,
            why: 'Chỉ phản ứng (2) là thuận nghịch. Phản ứng (1) là điện li hoàn toàn và (3) là phản ứng trung hoà gần như một chiều.' }
        ],
        solution: 'a sai, b đúng, c đúng, d sai.'
      },
      {
        part: 1, type: 'tf', points: 1,
        prompt: 'Trên cơ sở cấu tạo phân tử, sulfuric acid có nhiều tính chất đặc biệt như: không bay hơi, có tính acid, tính oxi hoá và tính háo nước. Sulfuric acid là một trong những hoá chất quan trọng nhất trong công nghiệp.',
        items: [
          { label: 'a)', text: 'Sulfur trong sulfuric acid có số oxi hoá bằng +5.', answer: false,
            why: 'Trong H₂SO₄, sulfur có số oxi hoá +6: (+1).2 + x + (−2).4 = 0 → x = +6.' },
          { label: 'b)', text: 'Việc sử dụng sulfuric acid đặc phải đúng mục đích, đúng liều lượng, tuân thủ quy tắc an toàn và biết các nguyên tắc sơ cứu khi bị bỏng acid đặc.', answer: true,
            why: 'Acid đặc gây bỏng nặng và ăn mòn nên đây là yêu cầu an toàn bắt buộc.' },
          { label: 'c)', text: 'Sau khi cho sulfuric acid đặc vào cốc đựng saccharose (C₁₂H₂₂O₁₁), thấy xuất hiện chất rắn màu vàng.', answer: false,
            why: 'Acid đặc hút nước của đường, tạo khối carbon màu đen và có khí thoát ra. Màu vàng là mô tả sai.' },
          { label: 'd)', text: 'Tại tháp tiếp xúc: 2SO₂(g) + O₂(g) ⇌ 2SO₃(g), ΔᵣH₂₉₈° = −197,6 kJ. Cho hỗn hợp qua nhiều tầng xúc tác V₂O₅ để phản ứng ưu tiên diễn ra theo chiều thuận và giảm phát thải SO₂.', answer: true,
            why: 'Phản ứng toả nhiệt và có xúc tác; cho qua nhiều tầng giúp giữ nhiệt độ mỗi tầng thích hợp, chuyển dịch cân bằng theo chiều thuận và tăng hiệu suất.' }
        ],
        solution: 'a sai (S có số oxi hoá +6), b đúng, c sai (chất rắn màu đen), d đúng.'
      },

      /* ===== PHẦN III — 4 câu, 0,5 điểm/câu ===== */
      {
        part: 2, type: 'short', points: 0.5,
        prompt: 'Cho dãy các hợp chất: C₆H₆; C₃H₇Br; C₂H₄O; C₂H₅O₂N; CH₄; CH₅N; C₄H₁₀.\n\nCó bao nhiêu hợp chất là dẫn xuất của hydrocarbon trong dãy chất trên?',
        accept: ['4', 'bốn', 'bon'],
        answerText: '4 chất.',
        solution: 'Dẫn xuất của hydrocarbon: C₃H₇Br, C₂H₄O, C₂H₅O₂N, CH₅N. Còn C₆H₆, CH₄, C₄H₁₀ chỉ gồm C và H nên là hydrocarbon.',
        placeholder: 'Nhập số chất…',
        inputmode: 'numeric'
      },
      {
        part: 2, type: 'short', points: 0.5,
        prompt: 'Cho các ý sau:\n\n(1) Trong hợp chất hữu cơ, các nguyên tử liên kết với nhau theo đúng hoá trị và theo một trật tự nhất định.\n(2) Phản ứng hữu cơ thường xảy ra chậm, không hoàn toàn và không theo một hướng nhất định.\n(3) Trong hợp chất hữu cơ, các nguyên tử carbon có thể liên kết với nhau tạo thành mạch carbon.\n(4) Các chất hữu cơ thường dễ bay hơi và hầu như không tan trong nước.\n\nHãy liệt kê các ý liên quan đến nội dung thuyết cấu tạo hoá học của A.M. Butlerov (theo số tăng dần).',
        accept: ['13', '1,3', '1;3'],
        answerText: '13 (ý 1 và ý 3).',
        solution: 'Thuyết cấu tạo hoá học gồm: (1) liên kết theo đúng hoá trị và trật tự nhất định; (3) các nguyên tử carbon tạo thành mạch. Ý (2) và (4) nói về tính chất của hợp chất hữu cơ, không thuộc nội dung thuyết.',
        placeholder: 'Ví dụ: 13',
        inputmode: 'numeric'
      },
      {
        part: 2, type: 'short', points: 0.5,
        prompt: 'Trong phổ khối lượng MS, ion phân tử (M⁺) có giá trị m/z xấp xỉ phân tử khối.\n\nCho ba chất:\n(1) Benzene có CTPT C₆H₆.\n(2) Acetone có CTPT C₃H₆O.\n(3) Toluen có CTPT C₇H₈.\n\nHãy sắp xếp theo thứ tự tăng dần m/z của ion phân tử (M⁺) các chất trên (ghi kí hiệu số của chất).',
        accept: ['213', '2,1,3', '2;1;3'],
        answerText: '213 (acetone 58 < benzene 78 < toluen 92).',
        solution: 'Phân tử khối: C₃H₆O = 58; C₆H₆ = 78; C₇H₈ = 92. Thứ tự tăng dần m/z là (2) → (1) → (3), viết là 213.',
        placeholder: 'Ví dụ: 213',
        inputmode: 'numeric'
      },
      {
        part: 2, type: 'short', points: 0.5,
        prompt: 'Cho 4 chất hữu cơ có công thức cấu tạo như sau:\n(1) CH₃–CH₂–OH; (2) CH₃OH; (3) CH₃–O–CH₃; (4) CH₃–CHO.\n\nHãy liệt kê các chất là đồng phân của nhau (ghi theo số tăng dần).',
        accept: ['13', '1,3', '1;3'],
        answerText: '13 — chất (1) và chất (3).',
        solution: '(1) ethanol C₂H₆O và (3) dimethyl ether C₂H₆O cùng công thức phân tử, khác công thức cấu tạo nên là đồng phân của nhau. (2) là CH₄O, (4) là C₂H₄O — khác công thức phân tử.',
        placeholder: 'Ví dụ: 13',
        inputmode: 'numeric'
      },

      /* ===== PHẦN IV — 3 câu, 0,75 + 1,25 + 1,0 điểm ===== */
      {
        part: 3, type: 'essay', points: 0.75,
        prompt: 'Câu 1 (0,75 điểm).\na) Hoàn thành phương trình phản ứng sau (ghi rõ điều kiện phản ứng): S + Hg → …\nb) Trình bày hai ứng dụng của sulfur dioxide trong đời sống và sản xuất.',
        guide: [
          { title: 'Phần a', body: 'Sulfur tác dụng với thuỷ ngân ngay ở nhiệt độ thường, tạo muối mercury(II) sulfide rắn màu đen. Phản ứng này dùng để xử lí thuỷ ngân bị đổ.' },
          { title: 'Phần b', body: 'Chọn hai ứng dụng quen thuộc: khí SO₂ dùng chống nấm mốc cho sản phẩm khô và tẩy trắng giấy, bột giấy (hoặc sản xuất H₂SO₄, bảo quản rượu vang).' }
        ],
        answer: 'a) S + Hg → HgS (xảy ra ở nhiệt độ thường, không cần đun nóng).\nb) Hai ứng dụng: (1) chống nấm mốc, bảo quản sản phẩm khô; (2) tẩy trắng giấy, bột giấy (ngoài ra: sản xuất H₂SO₄).',
        steps: ['Số oxi hoá: S 0 → −2; Hg 0 → +2. Sulfur thể hiện tính oxi hoá.']
      },
      {
        part: 3, type: 'essay', points: 1.25,
        prompt: 'Câu 2 (1,25 điểm). Cho phổ khối lượng của hợp chất hữu cơ X (hình dưới).\na) Dựa vào phổ khối lượng MS, xác định phân tử khối của hợp chất X.\nb) Phân tích nguyên tố của hợp chất X cho kết quả về khối lượng: C là 77,42%; H là 7,53%; còn lại là N. Lập công thức phân tử của hợp chất X.',
        figure: MS_ANILINE,
        figureNote: 'Phổ khối lượng của hợp chất hữu cơ X. Các peak không ghi số có cường độ dưới 10%.',
        table: {
          head: ['m/z', 'Cường độ tương đối (%)', 'Ghi chú'],
          body: [
            ['28', '5', 'mảnh nhỏ'],
            ['30', '4', 'mảnh nhỏ'],
            ['39', '30', 'peak mạnh vùng m/z thấp'],
            ['41', '18', 'mảnh']
,
            ['46', '4', 'mảnh nhỏ'],
            ['52', '15', 'mảnh'],
            ['63', '10', 'mảnh'],
            ['66', '65', 'peak mạnh thứ hai trên phổ'],
            ['74', '8', 'mảnh nhỏ'],
            ['78', '7', 'mảnh nhỏ'],
            ['92', '47', 'peak M − 1'],
            ['93', '100', 'peak ion phân tử M⁺ (peak có m/z lớn nhất)']
          ]
        },
        guide: [
          { title: 'Phần a', body: 'Peak ion phân tử là peak có m/z lớn nhất trên phổ: đọc giá trị đó là phân tử khối.' },
          { title: 'Phần b — lập tỉ lệ', body: 'Tính %N rồi lập tỉ lệ số nguyên tử C : H : N, chia cho số nhỏ nhất để được tỉ lệ nguyên tối giản.' },
          { title: 'Phần b — kiểm tra', body: 'So khối lượng công thức tìm được với phân tử khối ở phần a để chốt công thức phân tử.' }
        ],
        answer: 'a) Peak có m/z lớn nhất trên phổ (cũng là peak mạnh nhất) là m/z = 93, ứng với ion phân tử M⁺. Vậy phân tử khối của X bằng 93.\nb) C₆H₇N (M = 93): %N = 100 − 77,42 − 7,53 = 15,05%.',
        steps: [
          'Đọc phổ: m/z = 93 có cường độ 100% (peak ion phân tử); m/z = 92 khoảng 47% là mảnh M − 1.',
          'nC : nH : nN = 77,42/12 : 7,53/1 : 15,05/14 = 6,45 : 7,53 : 1,075.',
          'Chia cho 1,075 được 6 : 7 : 1 → công thức đơn giản nhất C₆H₇N, M = 93.',
          'M = 93 trùng phân tử khối ở phần a nên công thức phân tử là C₆H₇N.'
        ]
      },
      {
        part: 3, type: 'essay', points: 1,
        prompt: 'Câu 3 (1,00 điểm). Cho cấu tạo khung phân tử của hợp chất hữu cơ Y (hình dưới).\na) Chất hữu cơ Y có tính chất của loại nhóm chức nào?\nb) Xác định công thức phân tử của Y trên cơ sở cấu tạo khung phân tử của nó và đề xuất đúng hai chất hữu cơ mạch hở là đồng phân cấu tạo của Y (dạng thu gọn).',
        figure: SKELETON_Y,
        figureNote: 'Cấu tạo khung phân tử của Y.',
        guide: [
          { title: 'Phần a — nhận diện nhóm chức', body: 'Đầu mạch bên phải có một nguyên tử oxygen liên kết đôi với carbon (C=O) và một nhóm –OH gắn cùng carbon đó. C=O và –OH trên cùng một carbon tạo thành nhóm carboxyl –COOH.' },
          { title: 'Phần b — lập công thức phân tử', body: 'Đếm nguyên tử trên khung: mạch có 3 carbon; nhóm –COOH chiếm 2 oxygen; mỗi carbon no hoá trị 4 nên số hydrogen là 6. Công thức phân tử là C₃H₆O₂ (M = 74).' },
          { title: 'Phần b — hai đồng phân mạch hở', body: 'Cùng C₃H₆O₂, mạch hở: một ester HCOOC₂H₅ (ethyl formate) và một hydroxy aldehyde HOCH₂–CH₂–CHO (3-hydroxypropanal). Cũng có thể chọn CH₃–CH(OH)–CHO (2-hydroxypropanal).' }
        ],
        answer: 'a) Y là propanoic acid CH₃–CH₂–COOH, có nhóm chức carboxyl –COOH nên có tính acid (làm đỏ quỳ tím, tác dụng với kim loại, base, muối carbonate).\nb) Công thức phân tử: C₃H₆O₂. Hai đồng phân cấu tạo mạch hở: HCOO–CH₂–CH₃ (ethyl formate) và HO–CH₂–CH₂–CHO (3-hydroxypropanal).',
        steps: [
          'Khung có 3 nguyên tử carbon, 1 nhóm –COOH ở đầu mạch → C₃H₆O₂.',
          'Kiểm tra: M(C₃H₆O₂) = 3.12 + 6.1 + 2.16 = 74.',
          'Đồng phân ester: HCOOC₂H₅; đồng phân vừa có –OH vừa có –CHO: HOCH₂CH₂CHO.',
          'Cả hai đều mạch hở, cùng công thức phân tử C₃H₆O₂ nên là đồng phân cấu tạo của Y.'
        ]
      }
    ]
  };
})();
