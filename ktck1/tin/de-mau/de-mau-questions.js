/* =========================================================================
   Bá Khí — Đề kiểm tra mẫu cuối học kì I · Tin học 11 · 2026–2027.

   Nguồn: "MA TRẬN, ĐẶC TẢ KTCKI 26-27 TIN 11" + đề cương ôn tập, mục III.
   Hai câu 9 và 10 dùng phương án đã điều chỉnh trong đáp án nguồn: câu 9 thuộc
   Bài 11, câu 10 thuộc Bài 13 (không phải Bài 12) để khớp ma trận 12 câu.

   Cấu trúc một câu:
     part         0 = phần I (trắc nghiệm), 1 = phần II (đúng – sai), 2 = phần III (tự luận)
     type         'mcq' (chọn một phương án) hoặc 'essay' (tự luận)
     prompt       nội dung câu hỏi
     options      mảng phương án (chỉ mcq)
     answer       chỉ số phương án đúng (chỉ mcq)
     solution     lời giải ngắn (chỉ mcq)
     guide        [{ title, body }] gợi ý trả lời (chỉ essay)

   Phần II (Đúng – Sai) tách thành từng ý, mỗi ý là một câu hai phương án.
   ========================================================================= */
window.BK_TIN11_DEMAU = [
  /* ------------------------- Phần I — Trắc nghiệm ------------------------ */
  {
    part: 0,
    type: 'mcq',
    prompt: 'Phần mềm nguồn mở có đặc điểm nào sau đây?',
    options: [
      'Người dùng không được phép xem mã nguồn.',
      'Mã nguồn được công khai theo giấy phép tương ứng.',
      'Chỉ được sử dụng khi không có Internet.',
      'Luôn phải trả phí khi sử dụng.'
    ],
    answer: 1,
    solution: 'Phần mềm nguồn mở công bố mã nguồn kèm giấy phép, nên người dùng được xem, sửa và chia sẻ lại theo giấy phép đó. Phần mềm thương mại thường chỉ cấp quyền sử dụng và có thể phải trả phí.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Điểm khác biệt cơ bản của phần mềm chạy trên Internet là gì?',
    options: [
      'Chỉ hoạt động trên một máy tính.',
      'Không cần thiết bị truy cập.',
      'Người dùng có thể sử dụng thông qua mạng Internet.',
      'Không cần cập nhật phần mềm.'
    ],
    answer: 2,
    solution: 'Phần mềm chạy trên Internet được dùng qua trình duyệt và mạng, không phải cài đặt riêng trên từng máy như phần mềm truyền thống.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Dịch vụ nào sau đây được sử dụng để lưu trữ và chia sẻ tệp tin trực tuyến?',
    options: ['Google Drive.', 'Paint.', 'Notepad.', 'Calculator.'],
    answer: 0,
    solution: 'Google Drive là ổ đĩa trực tuyến: lưu tệp trên Internet và chia sẻ được cho người khác. Paint, Notepad, Calculator là phần mềm trên máy, không phải dịch vụ lưu trữ.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Khi nào nên sử dụng ổ đĩa trực tuyến?',
    options: [
      'Khi muốn lưu trữ và truy cập dữ liệu qua Internet.',
      'Khi muốn tắt kết nối mạng.',
      'Khi không muốn chia sẻ dữ liệu.',
      'Khi chỉ cần lưu dữ liệu trên giấy.'
    ],
    answer: 0,
    solution: 'Ổ đĩa trực tuyến phù hợp khi cần lưu dữ liệu trên Internet để truy cập từ nhiều thiết bị và chia sẻ cho người khác.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Thu thập dữ liệu tự động là gì?',
    options: [
      'Nhập dữ liệu bằng tay vào máy tính.',
      'Ghi nhận dữ liệu tự động thông qua thiết bị hoặc hệ thống.',
      'Xóa toàn bộ dữ liệu trong máy tính.',
      'Sao chép dữ liệu vào USB.'
    ],
    answer: 1,
    solution: 'Thu thập tự động là dữ liệu được thiết bị hoặc hệ thống ghi nhận mà không cần nhập tay, ví dụ máy quét thẻ, cảm biến, camera.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Thao tác nào sau đây thuộc hoạt động cập nhật dữ liệu?',
    options: [
      'Tìm kiếm một bản ghi.',
      'Xem báo cáo thống kê.',
      'Thêm một học sinh mới vào danh sách.',
      'In danh sách học sinh.'
    ],
    answer: 2,
    solution: 'Cập nhật dữ liệu gồm thêm, sửa, xóa dữ liệu. Tìm kiếm là truy xuất dữ liệu; xem và in báo cáo là khai thác thông tin.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Cơ sở dữ liệu là gì?',
    options: [
      'Tập hợp các chương trình máy tính.',
      'Tập hợp dữ liệu có liên quan với nhau, được tổ chức và lưu trữ để khai thác.',
      'Một thiết bị lưu trữ thông tin.',
      'Một phần mềm soạn thảo văn bản.'
    ],
    answer: 1,
    solution: 'Cơ sở dữ liệu là tập hợp dữ liệu có liên quan, được tổ chức và lưu trữ để đáp ứng nhu cầu khai thác thông tin.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Mục đích của việc cập nhật cơ sở dữ liệu là gì?',
    options: [
      'Làm cho dữ liệu ngày càng cũ.',
      'Xóa bỏ tất cả thông tin.',
      'Bảo đảm dữ liệu phản ánh đúng thực tế.',
      'Ngăn cản việc khai thác dữ liệu.'
    ],
    answer: 2,
    solution: 'Thực tế thay đổi thì dữ liệu phải được thêm, sửa, xóa để phản ánh đúng thực tế và đáp ứng nhu cầu quản lí.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Thuộc tính toàn vẹn của cơ sở dữ liệu nhằm mục đích gì?',
    options: [
      'Bảo đảm dữ liệu thỏa mãn các ràng buộc đã xác định.',
      'Làm tăng số lượng bản ghi.',
      'Xóa các dữ liệu cũ.',
      'Thay đổi cấu trúc máy tính.'
    ],
    answer: 0,
    solution: 'Tính toàn vẹn bảo đảm dữ liệu thỏa mãn các ràng buộc đã đặt ra, ví dụ điểm phải nằm trong khoảng 0 đến 10, mã học sinh không được trùng.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Cơ sở dữ liệu quan hệ là cơ sở dữ liệu được tổ chức chủ yếu dưới dạng nào?',
    options: [
      'Các tệp văn bản riêng lẻ.',
      'Các hình ảnh.',
      'Các bảng có mối liên hệ với nhau.',
      'Các thư mục độc lập.'
    ],
    answer: 2,
    solution: 'Cơ sở dữ liệu quan hệ tổ chức dữ liệu thành các bảng, mỗi bảng gồm hàng và cột, các bảng liên kết với nhau qua khóa.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Trong cơ sở dữ liệu quan hệ, hàng của bảng được gọi là gì?',
    options: ['Trường.', 'Bản ghi.', 'Khóa chính.', 'Khóa ngoài.'],
    answer: 1,
    solution: 'Hàng là bản ghi, chứa thông tin về một đối tượng. Cột là trường, biểu diễn một thuộc tính.'
  },
  {
    part: 0,
    type: 'mcq',
    prompt: 'Khóa chính của một bảng có vai trò gì?',
    options: [
      'Dùng để trang trí bảng.',
      'Dùng để xác định duy nhất mỗi bản ghi trong bảng.',
      'Dùng để xóa toàn bộ dữ liệu.',
      'Dùng để thay đổi tên bảng.'
    ],
    answer: 1,
    solution: 'Khóa chính là trường hoặc nhóm trường có giá trị xác định duy nhất mỗi bản ghi, nhờ đó phân biệt được các bản ghi trong bảng.'
  },

  /* ---------------------- Phần II — Đúng – Sai --------------------------- */
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 9 — Giao tiếp an toàn trên Internet\nMột nhóm học sinh lớp 11 dùng mạng xã hội để trao đổi bài tập và nhận nhiều thông tin, hình ảnh, đường liên kết từ người khác.\nPhát biểu a): Khi tham gia mạng xã hội, học sinh cần sử dụng ngôn ngữ lịch sự và tôn trọng người khác.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Giao tiếp lịch sự, tôn trọng người khác là quy tắc ứng xử bắt buộc trong môi trường số.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 9 — Giao tiếp an toàn trên Internet\nPhát biểu b): Có thể chia sẻ mọi thông tin nhận được mà không cần kiểm chứng nguồn gốc.',
    options: ['Đúng', 'Sai'],
    answer: 1,
    solution: 'Sai. Phải kiểm chứng thông tin trước khi chia sẻ, nếu không sẽ phát tán tin sai sự thật.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 9 — Giao tiếp an toàn trên Internet\nPhát biểu c): Khi nhận được thông tin chưa rõ độ tin cậy, cần kiểm chứng trước khi chia sẻ.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Kiểm chứng giúp tránh lan truyền thông tin sai và hạn chế ảnh hưởng xấu tới người khác.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 9 — Giao tiếp an toàn trên Internet\nPhát biểu d): Khi phát hiện một bạn bị xúc phạm trên mạng, em nên tiếp tục chia sẻ bài viết đó để nhiều người biết đến.',
    options: ['Đúng', 'Sai'],
    answer: 1,
    solution: 'Sai. Chia sẻ thêm là tiếp tay cho bắt nạt trực tuyến. Nên báo cáo bài viết và giúp bạn bị ảnh hưởng.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 10 — Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí\nMột trường THPT dùng hệ thống quản lí học sinh để lưu thông tin cá nhân, điểm số và kết quả học tập. Giáo viên chủ nhiệm thường xuyên cập nhật thông tin và khai thác dữ liệu để lập báo cáo.\nPhát biểu a): Thu thập dữ liệu là quá trình thu nhận dữ liệu từ các nguồn khác nhau.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Thu thập dữ liệu là quá trình thu nhận dữ liệu từ nhiều nguồn khác nhau.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 10 — Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí\nPhát biểu b): Thêm thông tin của một học sinh mới vào hệ thống là thao tác cập nhật dữ liệu.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Cập nhật dữ liệu gồm thêm, sửa, xóa; thêm học sinh mới là thao tác bổ sung dữ liệu.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 10 — Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí\nPhát biểu c): Truy xuất dữ liệu là hoạt động tìm kiếm và lấy dữ liệu cần thiết từ hệ thống.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Truy xuất dữ liệu là tìm và lấy ra dữ liệu cần dùng từ hệ thống lưu trữ.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 10 — Lưu trữ dữ liệu và khai thác thông tin phục vụ quản lí\nPhát biểu d): Khi thông tin của học sinh thay đổi, nhà trường không cần cập nhật vì dữ liệu đã được lưu trữ.',
    options: ['Đúng', 'Sai'],
    answer: 1,
    solution: 'Sai. Dữ liệu đã lưu vẫn có thể cũ. Phải cập nhật để dữ liệu phản ánh đúng thực tế.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 11 — Cơ sở dữ liệu\nMột thư viện trường học xây dựng cơ sở dữ liệu để quản lí sách, bạn đọc và việc mượn trả sách.\nPhát biểu a): Cơ sở dữ liệu là tập hợp dữ liệu có liên quan với nhau, được tổ chức và lưu trữ để khai thác.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Đây là định nghĩa cơ sở dữ liệu.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 11 — Cơ sở dữ liệu\nPhát biểu b): Cơ sở dữ liệu có thể được sử dụng để hỗ trợ công tác quản lí thư viện.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Cơ sở dữ liệu giúp quản lí sách, bạn đọc và việc mượn trả thuận tiện, chính xác hơn.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 11 — Cơ sở dữ liệu\nPhát biểu c): Cập nhật cơ sở dữ liệu không có tác dụng bảo đảm dữ liệu phù hợp với thực tế.',
    options: ['Đúng', 'Sai'],
    answer: 1,
    solution: 'Sai. Cập nhật cơ sở dữ liệu chính là để dữ liệu phản ánh đúng thực tế.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 11 — Cơ sở dữ liệu\nPhát biểu d): Trong cơ sở dữ liệu quản lí thư viện, khi thông tin sách thay đổi thì cần cập nhật để dữ liệu phản ánh đúng thực tế.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Sách thêm, mất hoặc đổi thông tin thì phải cập nhật cơ sở dữ liệu.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 12 — Hệ QTCSDL và hệ CSDL\nMột công ty có nhiều chi nhánh ở các địa phương khác nhau, xây dựng hệ thống quản lí dữ liệu để các chi nhánh trao đổi và khai thác thông tin.\nPhát biểu a): Hệ quản trị cơ sở dữ liệu là phần mềm hỗ trợ tạo lập, cập nhật và khai thác cơ sở dữ liệu.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Hệ quản trị cơ sở dữ liệu là phần mềm hỗ trợ tạo lập, cập nhật, lưu trữ và khai thác cơ sở dữ liệu.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 12 — Hệ QTCSDL và hệ CSDL\nPhát biểu b): Hệ quản trị cơ sở dữ liệu có ba nhóm chức năng chính.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Ba nhóm chức năng: tạo lập cơ sở dữ liệu; cập nhật và khai thác dữ liệu; kiểm soát và điều khiển việc truy cập.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 12 — Hệ QTCSDL và hệ CSDL\nPhát biểu c): Hệ cơ sở dữ liệu tập trung có dữ liệu được lưu trữ tập trung tại một địa điểm hoặc hệ thống trung tâm.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Hệ tập trung lưu dữ liệu tại một địa điểm và quản lí tập trung.'
  },
  {
    part: 1,
    type: 'mcq',
    prompt: 'Bài 12 — Hệ QTCSDL và hệ CSDL\nPhát biểu d): Một công ty có nhiều chi nhánh ở các địa phương khác nhau có thể lựa chọn hệ cơ sở dữ liệu phân tán để quản lí dữ liệu.',
    options: ['Đúng', 'Sai'],
    answer: 0,
    solution: 'Đúng. Hệ phân tán lưu dữ liệu tại nhiều địa điểm và phối hợp khai thác, phù hợp với tổ chức có nhiều chi nhánh.'
  },

  /* ------------------- Phần III — Tự luận và thực hành ------------------- */
  {
    part: 2,
    type: 'essay',
    prompt: 'Bài 9 — Giao tiếp an toàn trên Internet (1,0 điểm)\nMột học sinh phát hiện trên mạng xã hội có bài viết đăng tải thông tin chưa được kiểm chứng về một bạn cùng lớp. Nhiều người vào bình luận và chia sẻ bài viết với những lời lẽ xúc phạm.\nEm hãy trả lời:\na) Nêu hai việc học sinh cần làm để giao tiếp văn minh và an toàn trên Internet.\nb) Vì sao cần kiểm chứng thông tin trước khi chia sẻ trên mạng xã hội?\nc) Em sẽ làm gì khi phát hiện bài viết có nội dung sai sự thật và xúc phạm bạn học? Nêu hai cách xử lí phù hợp.\nd) Giải thích vì sao không nên bình luận hoặc chia sẻ những nội dung xúc phạm người khác.',
    guide: [
      {
        title: 'a) Hai việc cần làm để giao tiếp văn minh, an toàn',
        body: 'Dùng ngôn ngữ lịch sự, tôn trọng người khác; không xúc phạm hay bắt nạt trên mạng.\nBảo vệ thông tin cá nhân của mình và của người khác; không tùy tiện chia sẻ mật khẩu, ảnh, thông tin riêng tư.\nCó thể nêu thêm: kiểm chứng thông tin trước khi chia sẻ, báo cáo nội dung xấu độc hại.'
      },
      {
        title: 'b) Vì sao cần kiểm chứng thông tin',
        body: 'Thông tin trên mạng lan truyền rất nhanh và không phải nguồn nào cũng đáng tin.\nChia sẻ tin chưa kiểm chứng dễ phát tán tin sai sự thật, gây hiểu lầm, ảnh hưởng danh dự người khác và có thể vi phạm pháp luật.'
      },
      {
        title: 'c) Hai cách xử lí khi gặp bài viết sai sự thật, xúc phạm bạn',
        body: 'Không chia sẻ, không bình luận theo; báo cáo bài viết với nền tảng mạng xã hội để gỡ bỏ.\nThông báo cho giáo viên chủ nhiệm, phụ huynh hoặc người có trách nhiệm; động viên, hỗ trợ bạn bị ảnh hưởng.'
      },
      {
        title: 'd) Vì sao không nên bình luận hoặc chia sẻ nội dung xúc phạm',
        body: 'Lời lẽ xúc phạm làm tổn thương danh dự, nhân phẩm người khác và ảnh hưởng tâm lí của họ.\nHành vi bắt nạt trực tuyến có thể bị xử lí theo quy định của nhà trường và pháp luật; chia sẻ làm nội dung xấu lan rộng thêm.'
      }
    ]
  },
  {
    part: 2,
    type: 'essay',
    prompt: 'Bài 12 — Hệ QTCSDL và hệ CSDL (1,0 điểm)\nMột hệ thống trường học có nhiều cơ sở ở các địa phương khác nhau. Mỗi cơ sở cần quản lí dữ liệu học sinh, giáo viên và kết quả học tập.\na) Xác định loại hệ cơ sở dữ liệu phù hợp nếu dữ liệu được lưu trữ ở nhiều địa điểm và các cơ sở cần trao đổi dữ liệu với nhau.\nb) Nêu hai đặc điểm của hệ cơ sở dữ liệu phân tán.\nc) Nêu một điểm khác nhau giữa hệ cơ sở dữ liệu tập trung và hệ cơ sở dữ liệu phân tán.\nd) Giải thích vì sao hệ cơ sở dữ liệu phân tán phù hợp với tình huống trên.',
    guide: [
      {
        title: 'a) Loại hệ cơ sở dữ liệu phù hợp',
        body: 'Hệ cơ sở dữ liệu phân tán, vì dữ liệu nằm ở nhiều địa điểm và các cơ sở cần trao đổi, khai thác dữ liệu của nhau.'
      },
      {
        title: 'b) Hai đặc điểm của hệ phân tán',
        body: 'Dữ liệu được lưu trữ tại nhiều địa điểm khác nhau.\nCó sự phối hợp giữa các địa điểm để khai thác dữ liệu; người dùng có thể truy cập dữ liệu ở các địa điểm khác nhau.'
      },
      {
        title: 'c) Một điểm khác nhau',
        body: 'Hệ tập trung lưu dữ liệu tại một địa điểm hoặc hệ thống trung tâm, quản lí tập trung.\nHệ phân tán lưu dữ liệu tại nhiều địa điểm và có sự phối hợp giữa các địa điểm.'
      },
      {
        title: 'd) Vì sao phù hợp',
        body: 'Các cơ sở ở nhiều địa phương vẫn giữ được dữ liệu tại chỗ để làm việc hằng ngày, đồng thời phối hợp trao đổi dữ liệu với nhau.\nCách này phù hợp với hệ thống có nhiều địa điểm và giảm phụ thuộc vào một điểm trung tâm duy nhất.'
      }
    ]
  },
  {
    part: 2,
    type: 'essay',
    prompt: 'Bài 13 — Cơ sở dữ liệu quan hệ (1,0 điểm)\nCho hai bảng dữ liệu sau.\nBảng HOCSINH (MaHS, HoTen, Lop): HS01 | Nguyễn An | 11A1; HS02 | Trần Bình | 11A2; HS03 | Lê Minh | 11A1.\nBảng KETQUA (MaHS, MaMon, Diem): HS01 | TH | 8; HS02 | TH | 9; HS03 | TH | 7.\nHãy trả lời:\na) Trong cơ sở dữ liệu quan hệ, bảng được tổ chức gồm những thành phần cơ bản nào?\nb) Phân biệt bản ghi và trường trong bảng dữ liệu.\nc) Xác định khóa chính của bảng HOCSINH và khóa ngoài của bảng KETQUA.\nd) Xác định mối liên kết giữa hai bảng trên.',
    guide: [
      {
        title: 'a) Thành phần cơ bản của bảng',
        body: 'Bảng gồm các hàng và các cột.'
      },
      {
        title: 'b) Phân biệt bản ghi và trường',
        body: 'Bản ghi là một hàng của bảng, chứa thông tin về một đối tượng, ví dụ thông tin của một học sinh.\nTrường là một cột của bảng, biểu diễn một thuộc tính chung, ví dụ MaHS, HoTen, Lop.'
      },
      {
        title: 'c) Khóa chính và khóa ngoài',
        body: 'Khóa chính của bảng HOCSINH là MaHS, vì mỗi học sinh có một mã riêng.\nKhóa ngoài của bảng KETQUA là MaHS, vì trường này tham chiếu đến khóa chính của bảng HOCSINH.'
      },
      {
        title: 'd) Mối liên kết giữa hai bảng',
        body: 'Hai bảng liên kết với nhau qua trường MaHS.\nMỗi bản ghi của bảng KETQUA ứng với đúng một bản ghi của bảng HOCSINH, nhờ đó biết điểm thuộc về học sinh nào.'
      }
    ]
  }
];
