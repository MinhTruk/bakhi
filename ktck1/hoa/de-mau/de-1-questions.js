/* Ngân hàng câu hỏi — ĐỀ ÔN TẬP CUỐI KÌ I SỐ 1 · Hóa học 11 · 2026–2027.
   Nguồn: "2 ĐỀ ÔN GỞI LỚP.docx" (Trường THPT Huỳnh Ngọc Huệ, tổ Hóa học).
   Tài liệu nguồn không kèm đáp án; đáp án và lời giải dưới đây do người biên soạn
   xây dựng theo chương trình Hóa học 11 hiện hành.
   Hình vẽ là SVG nội tuyến dựng lại từ mô tả trong tài liệu. */

(function () {
  'use strict';

  /* Phổ khối lượng của ethanol (mô phỏng theo phổ thực của C₂H₅OH):
     peak base m/z = 31 (CH₂OH⁺, 100%), peak ion phân tử m/z = 46 (khoảng 25%). */
  var MS_ETHANOL =
    '<svg viewBox="0 0 460 250" role="img" aria-label="Phổ khối lượng của chất X: peak base ở m/z 31, các peak ở m/z 27, 29, 42, 45 và peak ion phân tử có m/z lớn nhất ở 46">' +
    '<g stroke="var(--qz-line-strong)" stroke-width="1">' +
    '<line x1="60" y1="200" x2="440" y2="200"/><line x1="60" y1="200" x2="60" y2="28"/></g>' +
    '<g fill="var(--qz-faint)" font-size="10" text-anchor="middle">' +
    '<text x="60" y="216">10</text><text x="155" y="216">20</text><text x="250" y="216">30</text><text x="345" y="216">40</text><text x="440" y="216">50</text></g>' +
    '<g fill="var(--qz-faint)" font-size="10" text-anchor="end">' +
    '<text x="54" y="203">0</text><text x="54" y="118">50</text><text x="54" y="33">100</text></g>' +
    '<g stroke="var(--qz-accent)" stroke-width="2.2">' +
    '<line x1="107.50" y1="200" x2="107.50" y2="196.6"/>' +
    '<line x1="202.50" y1="200" x2="202.50" y2="198.3"/>' +
    '<line x1="212.00" y1="200" x2="212.00" y2="191.5"/>' +
    '<line x1="221.50" y1="200" x2="221.50" y2="186.4"/>' +
    '<line x1="231.00" y1="200" x2="231.00" y2="189.8"/>' +
    '<line x1="240.50" y1="200" x2="240.50" y2="179.6"/>' +
    '<line x1="250.00" y1="200" x2="250.00" y2="191.5"/>' +
    '<line x1="259.50" y1="200" x2="259.50" y2="30.0"/>' +
    '<line x1="269.00" y1="200" x2="269.00" y2="196.6"/>' +
    '<line x1="354.50" y1="200" x2="354.50" y2="196.6"/>' +
    '<line x1="364.00" y1="200" x2="364.00" y2="186.4"/>' +
    '<line x1="373.50" y1="200" x2="373.50" y2="191.5"/>' +
    '<line x1="383.00" y1="200" x2="383.00" y2="193.2"/>' +
    '<line x1="392.50" y1="200" x2="392.50" y2="179.6"/>' +
    '<line x1="402.00" y1="200" x2="402.00" y2="157.5"/>' +
    '</g>' +
    '<g fill="var(--qz-muted)" font-size="10" text-anchor="middle">' +
    '<text x="240.5" y="173.6">29</text>' +
    '<text x="259.5" y="24.0">31</text>' +
    '<text x="364.0" y="180.4">42</text>' +
    '<text x="392.5" y="173.6">45</text>' +
    '<text x="402.0" y="151.5">46</text>' +
    '</g>' +
    '<text x="250" y="238" fill="var(--qz-faint)" font-size="10" text-anchor="middle">m/z</text>' +
    '<text x="16" y="120" fill="var(--qz-faint)" font-size="10" text-anchor="middle" transform="rotate(-90 16 120)">Cường độ tương đối (%)</text>' +
    '</svg>';

  window.BK_HOA11_DE1 = {
    title: 'Đề ôn tập cuối kì I số 1 · Hóa học 11 · 2026–2027',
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
        prompt: 'Phát biểu nào sau đây đúng khi một hệ ở trạng thái cân bằng hoá học?',
        options: [
          'Phản ứng thuận đã dừng.',
          'Phản ứng nghịch đã dừng.',
          'Nồng độ chất tham gia bằng nồng độ sản phẩm.',
          'Nồng độ của các chất trong hệ không đổi.'
        ],
        answer: 3,
        solution: 'Ở trạng thái cân bằng, phản ứng thuận và phản ứng nghịch vẫn xảy ra nhưng với tốc độ bằng nhau, nên nồng độ mỗi chất trong hệ không đổi theo thời gian.',
        steps: [
          'A và B sai: hai chiều vẫn diễn ra, chỉ có tốc độ bằng nhau.',
          'C sai: nồng độ các chất không nhất thiết bằng nhau, chỉ không đổi.',
          'D đúng: đó là dấu hiệu của cân bằng hoá học.'
        ]
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Chất khí không độc, chiếm khoảng 78% thể tích không khí là',
        options: ['oxygen.', 'ammonia.', 'nitrogen.', 'hydrogen.'],
        answer: 2,
        solution: 'Nitrogen (N₂) chiếm khoảng 78% thể tích không khí, không màu, không mùi, không độc và rất kém hoạt động ở nhiệt độ thường.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Phát biểu nào sau đây không đúng với muối NH₄NO₃?',
        options: ['Bền với nhiệt.', 'Là chất điện li mạnh.', 'Tan tốt trong nước.', 'Được dùng làm phân đạm.'],
        answer: 0,
        solution: 'NH₄NO₃ kém bền với nhiệt: khi đun nóng phân huỷ thành N₂O và H₂O. Ba ý còn lại đúng: muối điện li mạnh, tan tốt, dùng làm phân đạm (cung cấp N).',
        steps: ['NH₄NO₃ → N₂O + 2H₂O (khi đun nóng).']
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Mưa acid chủ yếu do khí SO₂ và khí X gây ra. Khí X là',
        options: ['N₂.', 'NH₃.', 'CO₂.', 'NO₂.'],
        answer: 3,
        solution: 'NO₂ bị oxi hoá và hoà tan trong nước mưa tạo HNO₃, cùng SO₂ tạo H₂SO₄ — hai acid chính của mưa acid. N₂ trơ, NH₃ là base, CO₂ tạo môi trường acid yếu không gây mưa acid.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Phát biểu nào sau đây đúng về hợp chất hữu cơ?',
        options: [
          'Thường có nhiệt độ nóng chảy và nhiệt độ sôi cao.',
          'Thường bền với nhiệt và khó cháy.',
          'Các nguyên tử liên kết với nhau chủ yếu bằng liên kết cộng hoá trị.',
          'Phản ứng thường xảy ra nhanh, theo một hướng nhất định.'
        ],
        answer: 2,
        solution: 'Trong hợp chất hữu cơ, các nguyên tử liên kết với nhau chủ yếu bằng liên kết cộng hoá trị. A, B, D sai: hợp chất hữu cơ thường dễ nóng chảy, dễ bay hơi, kém bền với nhiệt, dễ cháy; phản ứng chậm và theo nhiều hướng.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Chuyển chất lỏng cần tách sang pha hơi, rồi làm lạnh cho hơi ngưng tụ và thu lấy chất lỏng ở khoảng nhiệt độ thích hợp. Đó là phương pháp',
        options: ['chưng cất.', 'chiết.', 'kết tinh.', 'sắc kí cột.'],
        answer: 0,
        solution: 'Chưng cất dựa trên sự khác nhau về nhiệt độ sôi: hoá hơi rồi ngưng tụ để tách chất lỏng ra khỏi hỗn hợp.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Khoảng pH đất thích hợp của một số cây trồng: cây chè 4,5 – 5,5; cà chua 6,0 – 7,0; hành tây 6,4 – 7,9; cải thảo 6,5 – 7,0.\n\nMột mảnh vườn có dung dịch đất đo được pH = 4,8. Khi chưa cải tạo đất, nên chọn trồng',
        options: ['cà chua.', 'cây chè.', 'hành tây.', 'cải thảo.'],
        answer: 1,
        solution: 'pH = 4,8 chỉ nằm trong khoảng thích hợp của cây chè (4,5 – 5,5). Ba cây còn lại cần đất ít chua hơn nên phải cải tạo đất trước.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Sau khi chưng cất sả, người ta thu được lớp tinh dầu sả nổi trên lớp nước. Để lấy riêng tinh dầu, cần dùng phương pháp',
        options: ['kết tinh.', 'sắc kí cột.', 'chưng cất.', 'chiết.'],
        answer: 3,
        solution: 'Tinh dầu không tan trong nước và nhẹ hơn nước nên tách thành hai lớp. Dùng phễu chiết để tách riêng lớp tinh dầu — đó là phương pháp chiết.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Trong máu có cân bằng: Hb(aq) + O₂(aq) ⇌ HbO₂(aq). Hemoglobin (Hb) vận chuyển oxygen dưới dạng HbO₂. Khi leo núi cao, không khí loãng nên nồng độ oxygen hoà tan trong máu giảm, người leo núi dễ mệt, chóng mặt.\n\nPhát biểu nào sau đây giải thích đúng hiện tượng và cách khắc phục?',
        options: [
          'Cân bằng chuyển dịch theo chiều thuận làm HbO₂ tăng; cần hạn chế hít thở sâu.',
          'Cân bằng chuyển dịch theo chiều nghịch làm HbO₂ giảm; thở bình oxygen giúp cân bằng chuyển dịch theo chiều thuận.',
          'Cân bằng không chuyển dịch vì Hb là chất xúc tác; chỉ cần nghỉ ngơi.',
          'Cân bằng chuyển dịch theo chiều nghịch; thở bình oxygen làm cân bằng tiếp tục chuyển dịch theo chiều nghịch.'
        ],
        answer: 1,
        solution: 'Nồng độ O₂ giảm là giảm nồng độ chất tham gia, cân bằng chuyển dịch theo chiều nghịch (chiều làm giảm HbO₂). Thở bình oxygen làm tăng nồng độ O₂, cân bằng chuyển dịch theo chiều thuận để tạo thêm HbO₂.',
        steps: ['Nguyên lí Le Chatelier: tăng nồng độ chất tham gia → cân bằng dịch sang chiều tiêu thụ chất đó.']
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Quanh một trạm quan trắc không khí có bốn khu vực: khu A là trang trại điện gió; khu B là vùng hồ nuôi cá; khu C là cụm lò gạch đốt than đá chứa khoảng 1% sulfur; khu D là vườn cây ăn quả.\n\nNồng độ SO₂ tại trạm tăng cao mỗi khi gió thổi từ một khu vực về phía trạm. Khu vực nhiều khả năng phát thải SO₂ nhất là',
        options: ['khu A.', 'khu B.', 'khu C.', 'khu D.'],
        answer: 2,
        solution: 'Đốt than chứa sulfur sinh SO₂: S + O₂ → SO₂. Ba khu còn lại không đốt nhiên liệu chứa lưu huỳnh nên gần như không phát thải SO₂.'
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Nhãn một chai sulfuric acid ghi: “H₂SO₄ 98%; D = 1,84 g/cm³; tan trong nước và toả nhiệt rất mạnh”.\n\nDựa vào thông tin trên, cách pha loãng nào đúng và được giải thích đúng?',
        options: [
          'Rót từ từ nước vào acid, vì nước nhẹ hơn nên hoà tan dần từ trên xuống.',
          'Rót từ từ acid vào nước và khuấy đều, vì acid nặng hơn sẽ chìm xuống, nhiệt được phân tán trong nước.',
          'Rót nhanh acid vào nước để quá trình toả nhiệt kết thúc sớm.',
          'Đổ đồng thời hai chất vào cốc để nhiệt toả ra ít hơn.'
        ],
        answer: 1,
        solution: 'Phải rót từ từ acid đặc vào nước (không làm ngược lại). Acid nặng hơn nước nên chìm xuống, nhiệt toả ra được nước hấp thụ và phân tán. Làm ngược lại, nước nhẹ nổi lên trên bị đun sôi cục bộ và bắn acid ra ngoài.',
        steps: ['Không rót nước vào acid đặc, không rót nhanh, luôn khuấy đều và đeo kính bảo hộ.']
      },
      {
        part: 0, type: 'mcq', points: 0.25,
        prompt: 'Một phòng kiểm nghiệm đo phổ khối lượng (MS) của chất lỏng X tách được khi chưng cất rượu gạo (hình dưới). Biết peak ion phân tử có giá trị m/z lớn nhất.\n\nPhân tử khối của X là',
        figure: MS_ETHANOL,
        figureNote: 'Phổ khối lượng của X. Các peak không ghi số có cường độ dưới 10%.',
        table: {
          head: ['m/z', 'Cường độ tương đối (%)', 'Ghi chú'],
          body: [
            ['15', '2', 'mảnh nhỏ (CH₃⁺)'],
            ['26', '5', 'mảnh'],
            ['27', '8', 'mảnh (C₂H₃⁺)'],
            ['29', '12', 'mảnh (CHO⁺)'],
            ['31', '100', 'peak base (CH₂OH⁺)'],
            ['42', '8', 'mảnh'],
            ['43', '5', 'mảnh'],
            ['45', '12', 'peak M − 1'],
            ['46', '25', 'peak ion phân tử M⁺ (m/z lớn nhất)']
          ]
        },
        options: ['29.', '31.', '45.', '46.'],
        answer: 3,
        solution: 'Peak ion phân tử là peak có m/z lớn nhất trên phổ: m/z = 46. Peak base ở m/z 31 (CH₂OH⁺) mạnh nhất nhưng không phải peak có m/z lớn nhất. Vậy phân tử khối của X là 46, ứng với ethanol C₂H₅OH (M = 46).',
        steps: [
          'Đọc bảng: m/z lớn nhất là 46 (cường độ 25%), đó là ion phân tử M⁺.',
          'm/z = 45 (12%) là mảnh M − 1; m/z = 31 (100%) là mảnh CH₂OH⁺.',
          'M = 46 phù hợp với ethanol C₂H₅OH (2.12 + 6.1 + 16 = 46).'
        ]
      },

      /* ===== PHẦN II — 2 câu × 4 ý, 0,25 điểm/ý ===== */
      {
        part: 1, type: 'tf', points: 1,
        prompt: 'Xét các phát biểu sau về sulfuric acid:',
        items: [
          { label: 'a)', text: 'Sulfuric acid đặc là chất lỏng sánh như dầu, nặng hơn nước và khó bay hơi.', answer: true,
            why: 'H₂SO₄ đặc có D = 1,84 g/cm³ (nặng hơn nước) và nhiệt độ sôi khoảng 337 °C nên rất khó bay hơi.' },
          { label: 'b)', text: 'Chai đựng sulfuric acid đặc cần đậy kín, để xa các chất như KClO₃, KMnO₄ và vật liệu dễ cháy.', answer: true,
            why: 'Acid đặc là chất oxi hoá mạnh, gặp chất oxi hoá mạnh hoặc chất hữu cơ dễ cháy gây cháy, nổ.' },
          { label: 'c)', text: 'Đinh sắt tan trong dung dịch H₂SO₄ loãng, có khí thoát ra và tạo muối iron(III) sulfate.', answer: false,
            why: 'Với acid loãng, sắt tạo muối iron(II) sulfate và khí H₂: Fe + H₂SO₄ → FeSO₄ + H₂↑. Muối iron(III) chỉ tạo với acid đặc, nóng.' },
          { label: 'd)', text: 'Nhỏ sulfuric acid đặc vào đường saccharose, đường hoá đen do acid đặc lấy nước của đường.', answer: true,
            why: 'Tính háo nước: C₁₂H₂₂O₁₁ → 12C + 11H₂O, khối carbon màu đen được giải phóng.' }
        ],
        solution: 'Ba ý a, b, d đúng; ý c sai vì acid loãng cho muối iron(II).'
      },
      {
        part: 1, type: 'tf', points: 1,
        prompt: 'Cho các chất: CH₃–CH₃ (I); CH₃–CH₂–CH₃ (II); CH₃–CH₂–OH (III); CH₃–O–CH₃ (IV).',
        items: [
          { label: 'a)', text: 'Các chất đồng đẳng có tính chất hoá học tương tự nhau và hơn kém nhau một hay nhiều nhóm CH₂.', answer: true,
            why: 'Đó là định nghĩa đồng đẳng.' },
          { label: 'b)', text: '(I) và (II) thuộc cùng một dãy đồng đẳng.', answer: true,
            why: 'Cả hai là alkane: CH₄, C₂H₆, C₃H₈… cùng công thức chung CₙH₂ₙ₊₂, hơn kém nhau một nhóm CH₂.' },
          { label: 'c)', text: '(III) và (IV) là đồng phân của nhau.', answer: true,
            why: 'Cùng công thức phân tử C₂H₆O nhưng khác công thức cấu tạo: ethanol và dimethyl ether.' },
          { label: 'd)', text: '(III) và (IV) có tính chất hoá học giống nhau vì có cùng công thức phân tử.', answer: false,
            why: 'Đồng phân khác nhóm chức nên tính chất hoá học khác nhau: ethanol có phản ứng với Na, dimethyl ether thì không.' }
        ],
        solution: 'a, b, c đúng; d sai vì đồng phân khác loại nhóm chức có tính chất khác nhau.'
      },

      /* ===== PHẦN III — 4 câu, 0,5 điểm/câu ===== */
      {
        part: 2, type: 'short', points: 0.5,
        prompt: 'Cho các chất: CaCl₂, NO, CH₃COOH, HCl, Na₂CO₃, CH₃COONa. Có bao nhiêu chất là chất điện li?',
        accept: ['5', 'năm', 'nam'],
        answerText: '5 chất.',
        solution: 'Các chất điện li: CaCl₂, CH₃COOH, HCl, Na₂CO₃, CH₃COONa. NO là khí không tan trong nước, không phân li thành ion → 5 chất.',
        placeholder: 'Nhập số chất…',
        inputmode: 'numeric'
      },
      {
        part: 2, type: 'short', points: 0.5,
        prompt: 'Trong phân tử ammonia, có bao nhiêu cặp electron dùng chung giữa nguyên tử nitrogen và các nguyên tử hydrogen?',
        accept: ['3', 'ba'],
        answerText: '3 cặp.',
        solution: 'NH₃ có ba liên kết N–H, mỗi liên kết là một cặp electron dùng chung. Nitrogen còn một cặp electron riêng không liên kết.',
        placeholder: 'Nhập số cặp…',
        inputmode: 'numeric'
      },
      {
        part: 2, type: 'short', points: 0.5,
        prompt: 'Sau đợt bón phân đạm và lân, trời mưa lớn. Vài ngày sau, ao cạnh ruộng chuyển màu xanh đậm, rồi cá chết nhiều vào sáng sớm. Cho các nhận định:\n\n(1) Nước mưa đã cuốn một phần phân bón từ ruộng xuống ao.\n(2) Tảo phát triển mạnh do nước ao có thêm nhiều N và P.\n(3) Lớp tảo dày giúp ánh sáng xuống đáy ao nhiều hơn.\n(4) Vi khuẩn phân huỷ xác tảo làm giảm oxygen hoà tan.\n(5) Cá chết chủ yếu do thiếu oxygen.\n\nLiệt kê các nhận định đúng theo số thứ tự tăng dần (ví dụ: 123).',
        accept: ['1245', '1,2,4,5', '1;2;4;5'],
        answerText: '1245',
        solution: 'Đúng là (1), (2), (4), (5). Nhận định (3) sai: lớp tảo dày chắn ánh sáng, ánh sáng xuống đáy ao ít đi, tảo đáy chết và bị phân huỷ.',
        steps: [
          '(1) đúng: nước mưa rửa trôi N, P xuống ao → hiện tượng phú dưỡng.',
          '(2) đúng: N, P là chất dinh dưỡng làm tảo bùng phát.',
          '(3) sai: tảo dày làm giảm ánh sáng xuống đáy.',
          '(4) đúng: phân huỷ xác tảo tiêu thụ O₂ hoà tan.',
          '(5) đúng: thiếu O₂ về sáng sớm làm cá chết.'
        ],
        placeholder: 'Ví dụ: 1245',
        inputmode: 'numeric'
      },
      {
        part: 2, type: 'short', points: 0.5,
        prompt: 'Một lọ hoá chất trong phòng thí nghiệm bị mất nhãn, chứa một trong ba chất: (1) CH₃CH₂OH; (2) CH₃COCH₃; (3) CH₃COOH. Phổ hồng ngoại (IR) của chất trong lọ có tín hiệu rộng ở vùng 3300 – 2500 cm⁻¹ và tín hiệu mạnh ở 1715 cm⁻¹.\n\nDùng bảng dưới đây, cho biết chất trong lọ là chất số mấy.',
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
        accept: ['3', 'ba', '(3)', 'chất 3'],
        answerText: 'Chất (3) — CH₃COOH.',
        solution: 'Tín hiệu rộng 3300 – 2500 cm⁻¹ là của O–H trong nhóm –COOH; tín hiệu mạnh 1715 cm⁻¹ nằm trong vùng C=O của carboxylic acid (1760 – 1690). Vậy chất trong lọ là CH₃COOH.',
        steps: ['Ketone có C=O nhưng không có O–H rộng. Alcohol có O–H 3500 – 3200, không có C=O.']
      },

      /* ===== PHẦN IV — 3 câu, 1,0 điểm/câu ===== */
      {
        part: 3, type: 'essay', points: 1,
        prompt: 'Câu 1 (1,0 điểm). Khi làm thí nghiệm, một bạn học sinh bị sulfuric acid đặc bắn vào tay. Hãy nêu các bước sơ cứu theo đúng thứ tự.',
        guide: [
          { title: 'Bước 1 — Loại bỏ acid', body: 'Rửa ngay vùng da bị bỏng dưới vòi nước sạch chảy mạnh ít nhất 15 – 20 phút để pha loãng và cuốn acid đi. Không chà xát.' },
          { title: 'Bước 2 — Cởi bỏ quần áo, phụ kiện', body: 'Cởi bỏ trang phục, đồng hồ, vòng tay dính acid khi đang rửa, tránh acid tiếp tục ăn da.' },
          { title: 'Bước 3 — Không trung hoà tuỳ tiện', body: 'Không tự bôi xà phòng, kem đánh răng, dầu ăn hay dung dịch base đặc lên vết bỏng vì phản ứng trung hoà toả nhiệt làm bỏng nặng thêm.' },
          { title: 'Bước 4 — Che phủ và báo người lớn', body: 'Che vết bỏng bằng gạc sạch hoặc khăn mềm, báo ngay giáo viên/người phụ trách phòng thí nghiệm.' },
          { title: 'Bước 5 — Đến cơ sở y tế', body: 'Đưa học sinh tới cơ sở y tế gần nhất; nếu acid bắn vào mắt thì rửa mắt liên tục bằng nước sạch và đi cấp cứu ngay.' }
        ],
        answer: 'Thứ tự đúng: (1) rửa ngay bằng nước sạch chảy mạnh 15 – 20 phút; (2) cởi bỏ quần áo, phụ kiện dính acid; (3) không bôi/thoa chất lạ, không trung hoà bằng base đặc; (4) che gạc sạch và báo giáo viên; (5) đưa tới cơ sở y tế.',
        steps: ['Rửa bằng nước là bước quan trọng nhất, phải làm ngay và đủ lâu.']
      },
      {
        part: 3, type: 'essay', points: 1,
        prompt: 'Câu 2 (1,0 điểm). Một làng nghề mây tre đan đốt sulfur để xông, chống mốc cho sản phẩm. Người dân sống gần đó thường ho, rát họng; sau những cơn mưa, cây cối bị cháy lá và mái tôn nhanh bị gỉ.\n\na) (0,5 điểm) Đề xuất hai biện pháp làm giảm lượng SO₂ thải vào không khí.\nb) (0,5 điểm) Dựa vào thông tin trên, giải thích các tác hại của SO₂.',
        guide: [
          { title: 'Phần a — hai biện pháp', body: 'Nêu hai biện pháp cụ thể, khả thi với làng nghề: thay cách xông (dùng chế phẩm chống mốc không sinh SO₂, xông trong buồng kín có hút khí), hoặc lắp hệ thống xử lí khí thải bằng dung dịch kiềm (Ca(OH)₂, NaOH) trước khi thải ra ngoài.' },
          { title: 'Phần b — đường đi của SO₂', body: 'SO₂ là khí độc, gây ho, rát họng, viêm đường hô hấp. SO₂ trong không khí bị oxi hoá thành SO₃ rồi tan trong nước mưa tạo H₂SO₄ gây mưa acid.' },
          { title: 'Phần b — tác hại', body: 'Mưa acid làm cháy lá, hỏng cây trồng; acid ăn mòn kim loại nên mái tôn nhanh bị gỉ; ngoài ra còn ăn mòn công trình, làm chua đất và nước.' }
        ],
        answer: 'a) Ví dụ: (1) thay sulfur bằng chế phẩm chống mốc không sinh SO₂ hoặc xông trong buồng kín có hút khí; (2) lắp hệ thống hấp thụ SO₂ bằng dung dịch Ca(OH)₂/NaOH trước khi thải.\nb) SO₂ độc với đường hô hấp nên gây ho, rát họng. Trong không khí ẩm, SO₂ bị oxi hoá thành SO₃, tan vào nước mưa tạo H₂SO₄ (mưa acid) làm cháy lá cây và ăn mòn mái tôn.',
        steps: ['Đốt sulfur: S + O₂ → SO₂.', 'Oxi hoá: 2SO₂ + O₂ → 2SO₃.', 'Tạo acid: SO₃ + H₂O → H₂SO₄.']
      },
      {
        part: 3, type: 'essay', points: 1,
        prompt: 'Câu 3 (1,0 điểm). Một loại dung dịch sát khuẩn tay có thành phần chính là hợp chất hữu cơ X. Phân tích nguyên tố cho thấy X có 60,00% C, 13,33% H về khối lượng, còn lại là oxygen. Phổ MS cho biết phân tử khối của X là 60.\n\na) (0,5 điểm) Lập công thức phân tử của X.\nb) (0,5 điểm) Trong phân tử X, nhóm –OH liên kết với nguyên tử carbon ở giữa mạch. Viết công thức cấu tạo của X và của một đồng phân khác loại nhóm chức với X.',
        guide: [
          { title: 'Phần a — lập công thức', body: 'Tính %O = 100 − 60,00 − 13,33 = 26,67%. Lập tỉ lệ số nguyên tử rồi đối chiếu phân tử khối M = 60.' },
          { title: 'Phần b — công thức cấu tạo', body: 'Công thức phân tử C₃H₈O cho hai loại: alcohol và ether. Nhóm –OH gắn với carbon giữa mạch nên X là propan-2-ol.' },
          { title: 'Đồng phân khác loại nhóm chức', body: 'Cần một ether cùng công thức phân tử C₃H₈O: methyl ethyl ether (methoxyethane).' }
        ],
        answer: 'a) C₃H₈O.\nb) X là propan-2-ol: CH₃–CH(OH)–CH₃. Đồng phân khác loại nhóm chức: methyl ethyl ether CH₃–O–CH₂–CH₃ (methoxyethane).',
        steps: [
          'nC : nH : nO = 60,00/12 : 13,33/1 : 26,67/16 = 5,00 : 13,33 : 1,67.',
          'Chia cho 1,67 được 3 : 8 : 1 → công thức đơn giản nhất C₃H₈O (M = 60).',
          'M = 60 trùng với khối lượng của C₃H₈O nên công thức phân tử là C₃H₈O.',
          'X có –OH ở carbon giữa mạch → propan-2-ol; đồng phân ether: CH₃–O–CH₂–CH₃.'
        ]
      }
    ]
  };
})();
