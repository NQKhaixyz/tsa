-- V7__seed_data.sql
-- Dữ liệu mẫu cho TSA Master
-- Admin: admin / Admin@123
-- Test user: testuser / Test@123
-- Password hashes generated with BCrypt

-- =====================
-- USERS
-- =====================
INSERT INTO users (username, email, password_hash, full_name, role, subscription_type, balance) VALUES
('admin', 'admin@tsamaster.vn', '$2b$12$dGyPAbCNecQSR.Tg6lb91eiLvtpkQNOaVmhsZPh3n9e2H86BezvNC', 'Quản Trị Viên', 'ADMIN', 'PREMIUM', 999999.00),
('testuser', 'test@tsamaster.vn', '$2b$12$QFS3./mGGcmuaaDq8lFggumJJPKeqlDSi7QnodF7oDw8ohnUGLxMG', 'Nguyễn Văn Test', 'USER', 'FREE', 100000.00),
('premium_user', 'premium@tsamaster.vn', '$2b$12$QFS3./mGGcmuaaDq8lFggumJJPKeqlDSi7QnodF7oDw8ohnUGLxMG', 'Trần Thị Premium', 'USER', 'PREMIUM', 500000.00);

-- =====================
-- SUBJECTS (4 môn)
-- =====================
INSERT INTO subjects (id, name, code, description) VALUES
(1, 'Toán học', 'MATH', 'Kiểm tra khả năng tư duy logic và giải quyết vấn đề toán học'),
(2, 'Đọc hiểu', 'READING', 'Đánh giá năng lực đọc hiểu và phân tích văn bản'),
(3, 'Tư duy phản biện', 'CRITICAL', 'Kiểm tra kỹ năng tư duy phản biện và lập luận logic'),
(4, 'Khoa học tự nhiên', 'SCIENCE', 'Đánh giá kiến thức và tư duy khoa học tự nhiên');

SELECT setval('subjects_id_seq', 4);

-- =====================
-- TOPICS (12 chủ đề, 3 per subject)
-- =====================
INSERT INTO topics (id, name, code, subject_id, description) VALUES
-- Toán học
(1,  'Đại số và phương trình',    'MATH_ALGEBRA',   1, 'Phương trình, bất phương trình, hệ phương trình'),
(2,  'Hình học và đo lường',      'MATH_GEOMETRY',  1, 'Hình học phẳng, hình học không gian, đo lường'),
(3,  'Xác suất và thống kê',      'MATH_STATS',     1, 'Xác suất, thống kê, tổ hợp, hoán vị'),
-- Đọc hiểu
(4,  'Hiểu ý chính',              'READ_MAIN',      2, 'Xác định ý chính và mục đích của đoạn văn'),
(5,  'Suy luận từ văn bản',       'READ_INFER',     2, 'Suy luận, phân tích ngụ ý từ văn bản'),
(6,  'Từ vựng trong ngữ cảnh',   'READ_VOCAB',     2, 'Hiểu nghĩa từ vựng dựa vào ngữ cảnh'),
-- Tư duy phản biện
(7,  'Lập luận logic',            'CRIT_LOGIC',     3, 'Nhận diện và đánh giá các lập luận logic'),
(8,  'Phân tích dữ liệu',        'CRIT_DATA',      3, 'Đọc và phân tích biểu đồ, bảng số liệu'),
(9,  'Giải quyết vấn đề',        'CRIT_PROBLEM',   3, 'Kỹ năng giải quyết vấn đề thực tế'),
-- Khoa học tự nhiên
(10, 'Vật lý cơ bản',             'SCI_PHYSICS',    4, 'Cơ học, nhiệt học, điện từ'),
(11, 'Hóa học cơ bản',            'SCI_CHEMISTRY',  4, 'Cấu tạo nguyên tử, liên kết hóa học, phản ứng'),
(12, 'Sinh học cơ bản',           'SCI_BIOLOGY',    4, 'Tế bào, di truyền, sinh thái');

SELECT setval('topics_id_seq', 12);

-- =====================
-- QUESTIONS (60 câu hỏi - 5 per topic)
-- =====================

-- Topic 1: Đại số và phương trình
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(1, 'Giải phương trình: $2x + 5 = 13$', 'SINGLE_CHOICE', 1,
 '["$x = 3$", "$x = 4$", "$x = 5$", "$x = 9$"]', 'B',
 '$2x + 5 = 13 \Rightarrow 2x = 8 \Rightarrow x = 4$', 1),
(2, 'Tìm nghiệm của phương trình: $x^2 - 5x + 6 = 0$', 'SINGLE_CHOICE', 2,
 '["$x = 1$ hoặc $x = 6$", "$x = 2$ hoặc $x = 3$", "$x = -2$ hoặc $x = -3$", "$x = 1$ hoặc $x = 5$"]', 'B',
 'Phân tích: $(x-2)(x-3) = 0 \Rightarrow x = 2$ hoặc $x = 3$', 1),
(3, 'Cho $f(x) = 3x^2 - 12x + 9$. Tìm giá trị nhỏ nhất của $f(x)$.', 'SINGLE_CHOICE', 3,
 '["$-3$", "$0$", "$3$", "$9$"]', 'A',
 '$f(x) = 3(x^2 - 4x + 3) = 3(x-2)^2 - 3$. Giá trị nhỏ nhất là $-3$ khi $x = 2$', 1),
(4, 'Hệ phương trình $\begin{cases} x + y = 7 \\ 2x - y = 5 \end{cases}$ có nghiệm $(x, y)$ là:', 'SINGLE_CHOICE', 2,
 '["$(3, 4)$", "$(4, 3)$", "$(5, 2)$", "$(2, 5)$"]', 'B',
 'Cộng hai vế: $3x = 12 \Rightarrow x = 4$, thay vào: $y = 3$', 1),
(5, 'Cho dãy số $a_n = 3n - 1$. Tổng 10 số hạng đầu tiên bằng:', 'SINGLE_CHOICE', 3,
 '["$155$", "$160$", "$165$", "$170$"]', 'A',
 '$S_{10} = \sum_{n=1}^{10}(3n-1) = 3 \cdot \frac{10 \cdot 11}{2} - 10 = 165 - 10 = 155$', 1);

-- Topic 2: Hình học và đo lường
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(6, 'Diện tích hình tròn có bán kính $r = 5$ cm là bao nhiêu?', 'SINGLE_CHOICE', 1,
 '["$25\pi$ cm²", "$10\pi$ cm²", "$50\pi$ cm²", "$5\pi$ cm²"]', 'A',
 '$S = \pi r^2 = \pi \cdot 5^2 = 25\pi$ cm²', 2),
(7, 'Tam giác vuông có hai cạnh góc vuông là 3 và 4. Cạnh huyền bằng:', 'SINGLE_CHOICE', 1,
 '["$5$", "$6$", "$7$", "$\\sqrt{7}$"]', 'A',
 'Theo định lý Pythagore: $c = \\sqrt{3^2 + 4^2} = \\sqrt{25} = 5$', 2),
(8, 'Thể tích khối cầu có bán kính $R = 3$ là:', 'SINGLE_CHOICE', 3,
 '["$36\\pi$", "$27\\pi$", "$108\\pi$", "$12\\pi$"]', 'A',
 '$V = \\frac{4}{3}\\pi R^3 = \\frac{4}{3}\\pi \\cdot 27 = 36\\pi$', 2),
(9, 'Góc nội tiếp chắn nửa đường tròn có số đo bằng:', 'SINGLE_CHOICE', 2,
 '["$45°$", "$90°$", "$180°$", "$60°$"]', 'B',
 'Góc nội tiếp chắn nửa đường tròn (cung 180°) luôn bằng 90°', 2),
(10, 'Chu vi hình chữ nhật có chiều dài 8cm, chiều rộng 5cm là:', 'SINGLE_CHOICE', 1,
 '["$26$ cm", "$40$ cm", "$13$ cm", "$30$ cm"]', 'A',
 '$P = 2(8 + 5) = 26$ cm', 2);

-- Topic 3: Xác suất và thống kê
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(11, 'Tung một đồng xu 3 lần. Xác suất được đúng 2 mặt sấp là:', 'SINGLE_CHOICE', 2,
 '["$1/8$", "$3/8$", "$1/4$", "$1/2$"]', 'B',
 '$P = C_3^2 \\cdot (1/2)^2 \\cdot (1/2)^1 = 3/8$', 3),
(12, 'Trung bình cộng của dãy số 2, 4, 6, 8, 10 là:', 'SINGLE_CHOICE', 1,
 '["$5$", "$6$", "$7$", "$8$"]', 'B',
 'Trung bình = $(2+4+6+8+10)/5 = 30/5 = 6$', 3),
(13, 'Trong hộp có 5 bi đỏ, 3 bi xanh. Lấy ngẫu nhiên 1 bi. Xác suất lấy được bi đỏ là:', 'SINGLE_CHOICE', 1,
 '["$3/8$", "$5/8$", "$1/2$", "$5/3$"]', 'B',
 '$P = 5/8$', 3),
(14, 'Số cách chọn 3 học sinh từ 5 học sinh là:', 'SINGLE_CHOICE', 2,
 '["$10$", "$15$", "$20$", "$60$"]', 'A',
 '$C_5^3 = \\frac{5!}{3!2!} = 10$', 3),
(15, 'Phương sai của tập dữ liệu {2, 4, 4, 4, 5, 5, 7, 9} là:', 'SINGLE_CHOICE', 4,
 '["$4$", "$5$", "$4.5$", "$3.5$"]', 'A',
 'Trung bình = 5. Phương sai = $\\frac{(2-5)^2 + 3(4-5)^2 + 2(5-5)^2 + (7-5)^2 + (9-5)^2}{8} = 4$', 3);

-- Topic 4: Hiểu ý chính
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(16, 'Đọc đoạn văn: "Biến đổi khí hậu đang ảnh hưởng nghiêm trọng đến đa dạng sinh học. Nhiều loài động vật phải di cư, thay đổi tập tính hoặc đối mặt với nguy cơ tuyệt chủng." Ý chính của đoạn văn là gì?', 'SINGLE_CHOICE', 1,
 '["Động vật thích di cư", "Biến đổi khí hậu tác động đến đa dạng sinh học", "Nhiều loài đang tuyệt chủng", "Khí hậu đang thay đổi"]', 'B',
 'Đoạn văn nói về tác động của biến đổi khí hậu đến đa dạng sinh học', 4),
(17, 'Đoạn văn: "Giáo dục STEM không chỉ dạy kiến thức khoa học mà còn phát triển tư duy sáng tạo, kỹ năng giải quyết vấn đề và khả năng làm việc nhóm." Mục đích chính của đoạn văn?', 'SINGLE_CHOICE', 2,
 '["Phê phán giáo dục truyền thống", "Giải thích lợi ích đa chiều của giáo dục STEM", "Quảng cáo khóa học STEM", "Mô tả chương trình STEM"]', 'B',
 'Đoạn văn nhấn mạnh STEM không chỉ về kiến thức mà còn phát triển nhiều kỹ năng', 4),
(18, 'Đoạn văn nào sau đây có ý chính về bảo vệ môi trường?', 'SINGLE_CHOICE', 1,
 '["Việt Nam có 54 dân tộc anh em", "Rừng Amazon đang bị phá hủy với tốc độ đáng báo động, đe dọa hệ sinh thái toàn cầu", "Dân số thế giới đạt 8 tỷ người", "Công nghệ AI phát triển nhanh chóng"]', 'B',
 'Chỉ đáp án B nói về vấn đề môi trường (phá rừng)', 4),
(19, 'Đoạn: "Nghiên cứu cho thấy học sinh ngủ đủ 8 tiếng có kết quả học tập tốt hơn 30% so với nhóm ngủ ít hơn 6 tiếng." Ý chính?', 'SINGLE_CHOICE', 2,
 '["Học sinh cần học nhiều hơn", "Giấc ngủ ảnh hưởng tích cực đến kết quả học tập", "Tất cả học sinh nên ngủ 8 tiếng", "Nghiên cứu khoa học rất quan trọng"]', 'B',
 'Đoạn văn nêu mối quan hệ giữa giấc ngủ và kết quả học tập', 4),
(20, 'Đoạn: "Trí tuệ nhân tạo đang thay đổi cách chúng ta làm việc, từ tự động hóa quy trình đến hỗ trợ ra quyết định phức tạp. Tuy nhiên, cần có quy định để đảm bảo AI được sử dụng có trách nhiệm." Tóm tắt ý chính?', 'SINGLE_CHOICE', 3,
 '["AI sẽ thay thế con người", "AI mang lại lợi ích nhưng cần được quản lý", "Cần cấm AI", "AI chỉ dùng cho tự động hóa"]', 'B',
 'Đoạn văn nêu cả lợi ích và nhu cầu quản lý AI', 4);

-- Topic 5: Suy luận từ văn bản
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(21, '"Mặc dù doanh thu tăng 20%, lợi nhuận ròng của công ty lại giảm 5%." Có thể suy ra điều gì?', 'SINGLE_CHOICE', 2,
 '["Công ty kinh doanh rất tốt", "Chi phí hoạt động đã tăng đáng kể", "Công ty nên giảm giá sản phẩm", "Doanh thu không quan trọng"]', 'B',
 'Doanh thu tăng nhưng lợi nhuận giảm cho thấy chi phí đã tăng mạnh', 5),
(22, '"Số lượng sinh viên đăng ký ngành CNTT tăng 50% trong 3 năm qua, trong khi ngành văn học giảm 30%." Suy luận hợp lý nhất?', 'SINGLE_CHOICE', 2,
 '["Ngành văn học sẽ biến mất", "Có sự chuyển dịch xu hướng nghề nghiệp sang công nghệ", "Sinh viên ngành CNTT giỏi hơn", "Không ai thích văn học nữa"]', 'B',
 'Xu hướng số liệu cho thấy sự chuyển dịch sang ngành công nghệ', 5),
(23, '"Tỷ lệ người dân sử dụng phương tiện công cộng tăng sau khi giá xăng tăng 30%." Nguyên nhân chính có thể là gì?', 'SINGLE_CHOICE', 2,
 '["Xe buýt mới và đẹp hơn", "Chi phí đi lại bằng phương tiện cá nhân tăng", "Người dân thích đi xe buýt", "Chính phủ bắt buộc"]', 'B',
 'Giá xăng tăng khiến chi phí đi xe cá nhân cao hơn, thúc đẩy chuyển sang phương tiện công cộng', 5),
(24, '"Khu vực A có lượng mưa trung bình 2000mm/năm và thảm thực vật dày đặc. Khu vực B có lượng mưa 200mm/năm." Suy luận về khu vực B?', 'SINGLE_CHOICE', 3,
 '["Khu vực B có rừng rậm", "Khu vực B có thảm thực vật thưa thớt hoặc sa mạc", "Khu vực B có nhiều sông", "Không thể suy luận"]', 'B',
 'Lượng mưa thấp (200mm) cho thấy khí hậu khô, thảm thực vật ít', 5),
(25, '"Sau khi áp dụng chính sách làm việc từ xa, năng suất nhân viên tăng 15% nhưng mức độ gắn kết giảm 20%." Kết luận nào phù hợp?', 'SINGLE_CHOICE', 3,
 '["Nên bỏ làm việc từ xa", "Làm việc từ xa có cả ưu và nhược điểm", "Năng suất là thứ duy nhất quan trọng", "Nhân viên lười biếng"]', 'B',
 'Dữ liệu cho thấy cả mặt tích cực (năng suất) và tiêu cực (gắn kết)', 5);

-- Topic 6: Từ vựng trong ngữ cảnh
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(26, '"Chính sách mới đã có tác động sâu rộng đến nền kinh tế." Từ "sâu rộng" ở đây nghĩa là gì?', 'SINGLE_CHOICE', 1,
 '["Rất sâu", "Toàn diện và mạnh mẽ", "Chậm chạp", "Nhỏ bé"]', 'B',
 '"Sâu rộng" trong ngữ cảnh này mang nghĩa toàn diện, ảnh hưởng lớn', 6),
(27, '"Dự án này đang ở giai đoạn thai nghén." Từ "thai nghén" nghĩa là:', 'SINGLE_CHOICE', 2,
 '["Đang hoàn thành", "Đang ở giai đoạn đầu, hình thành ý tưởng", "Đang gặp khó khăn", "Đã thất bại"]', 'B',
 '"Thai nghén" dùng theo nghĩa bóng: giai đoạn đầu hình thành', 6),
(28, '"Nhà khoa học đã đi tiên phong trong lĩnh vực nghiên cứu này." "Tiên phong" có nghĩa là:', 'SINGLE_CHOICE', 1,
 '["Đi theo sau", "Là người đầu tiên, mở đường", "Bỏ cuộc", "Phản đối"]', 'B',
 '"Tiên phong" = đi đầu, là người đầu tiên trong một lĩnh vực', 6),
(29, '"Lạm phát đã bào mòn sức mua của người tiêu dùng." "Bào mòn" ở đây nghĩa là:', 'SINGLE_CHOICE', 2,
 '["Tăng lên", "Làm giảm dần, xói mòn", "Giữ nguyên", "Cải thiện"]', 'B',
 '"Bào mòn" mang nghĩa làm giảm dần theo thời gian', 6),
(30, '"Cuộc đàm phán đã đi vào bế tắc." "Bế tắc" có nghĩa là:', 'SINGLE_CHOICE', 1,
 '["Thành công", "Không thể tiến triển", "Đang diễn ra tốt", "Kết thúc"]', 'B',
 '"Bế tắc" = tình trạng không thể tiếp tục, không có lối thoát', 6);

-- Topic 7: Lập luận logic
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(31, 'Nếu trời mưa thì đường ướt. Đường không ướt. Kết luận gì?', 'SINGLE_CHOICE', 1,
 '["Trời mưa", "Trời không mưa", "Đường khô", "Không kết luận được"]', 'B',
 'Modus tollens: Nếu P thì Q. Không Q. Vậy không P.', 7),
(32, '"Tất cả sinh viên giỏi đều chăm học. An là sinh viên giỏi." Kết luận?', 'SINGLE_CHOICE', 1,
 '["An không chăm học", "An chăm học", "An là sinh viên kém", "Không biết"]', 'B',
 'Tam đoạn luận: Mọi A là B. X là A. Vậy X là B.', 7),
(33, '"Hoặc An đi xe buýt, hoặc An đi xe đạp. An không đi xe buýt." Kết luận?', 'SINGLE_CHOICE', 1,
 '["An đi bộ", "An đi xe đạp", "An đi taxi", "Không biết"]', 'B',
 'Phép loại trừ: A hoặc B. Không A. Vậy B.', 7),
(34, 'Lỗi logic nào trong lập luận: "Anh ấy là bác sĩ nên chắc chắn anh ấy giàu"?', 'SINGLE_CHOICE', 3,
 '["Khái quát hóa vội vàng", "Lập luận hoàn hảo", "Lỗi nhân quả", "Lỗi thẩm quyền"]', 'A',
 'Đây là lỗi khái quát hóa: không phải mọi bác sĩ đều giàu', 7),
(35, '"Nếu A > B và B > C thì..." Kết luận đúng nhất?', 'SINGLE_CHOICE', 2,
 '["A < C", "A > C", "A = C", "Không so sánh được"]', 'B',
 'Tính chất bắc cầu: A > B > C nên A > C', 7);

-- Topic 8: Phân tích dữ liệu
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(36, 'Bảng: Doanh thu Q1=100, Q2=120, Q3=90, Q4=150. Quý nào có doanh thu cao nhất?', 'SINGLE_CHOICE', 1,
 '["Q1", "Q2", "Q3", "Q4"]', 'D',
 'Q4 có doanh thu 150, cao nhất trong 4 quý', 8),
(37, 'Biểu đồ cho thấy: 2020: 1000 SV, 2021: 1200 SV, 2022: 1500 SV, 2023: 1350 SV. Tỷ lệ tăng từ 2020 đến 2022 là:', 'SINGLE_CHOICE', 2,
 '["20%", "35%", "50%", "25%"]', 'C',
 'Tỷ lệ tăng = $(1500 - 1000)/1000 \\times 100 = 50\\%$', 8),
(38, 'Bảng chi tiêu hàng tháng: Ăn uống 40%, Nhà ở 30%, Đi lại 15%, Khác 15%. Thu nhập 20 triệu. Chi phí nhà ở là:', 'SINGLE_CHOICE', 1,
 '["4 triệu", "6 triệu", "8 triệu", "3 triệu"]', 'B',
 '$20 \\times 30\\% = 6$ triệu', 8),
(39, 'Dữ liệu: Lớp A trung bình 7.5 (30 HS), Lớp B trung bình 8.0 (20 HS). Trung bình chung cả hai lớp?', 'SINGLE_CHOICE', 3,
 '["$7.75$", "$7.7$", "$7.8$", "$7.5$"]', 'B',
 'TB chung = $(7.5 \\times 30 + 8.0 \\times 20)/(30+20) = (225+160)/50 = 7.7$', 8),
(40, 'Biểu đồ tròn: Sản phẩm A chiếm 35%, B chiếm 25%, C chiếm 20%, D chiếm 20%. Tổng doanh thu 2 tỷ. Doanh thu A là:', 'SINGLE_CHOICE', 2,
 '["500 triệu", "600 triệu", "700 triệu", "800 triệu"]', 'C',
 '$2000 \\times 35\\% = 700$ triệu', 8);

-- Topic 9: Giải quyết vấn đề
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(41, 'Một công nhân hoàn thành công việc trong 6 giờ, người khác trong 4 giờ. Cùng làm mất bao lâu?', 'SINGLE_CHOICE', 2,
 '["$2$ giờ", "$2.4$ giờ", "$3$ giờ", "$5$ giờ"]', 'B',
 'Năng suất: $1/6 + 1/4 = 5/12$. Thời gian: $12/5 = 2.4$ giờ', 9),
(42, 'Tàu A đi từ Hà Nội lúc 8h, vận tốc 60 km/h. Tàu B đi từ Hà Nội lúc 10h, vận tốc 80 km/h. Tàu B đuổi kịp tàu A lúc mấy giờ?', 'SINGLE_CHOICE', 3,
 '["14h", "16h", "18h", "12h"]', 'B',
 'Khoảng cách tàu A khi B xuất phát: $60 \\times 2 = 120$ km. Thời gian B đuổi kịp: $120/(80-60) = 6$ giờ. Vậy lúc 16h.', 9),
(43, 'Một cửa hàng giảm giá 20%, sau đó giảm thêm 10% trên giá đã giảm. Tổng giảm giá thực tế là:', 'SINGLE_CHOICE', 2,
 '["$28\\%$", "$30\\%$", "$25\\%$", "$32\\%$"]', 'A',
 'Giá sau giảm: $0.8 \\times 0.9 = 0.72$. Giảm $1 - 0.72 = 28\\%$', 9),
(44, 'Lãi suất gửi ngân hàng 6%/năm. Gửi 100 triệu. Sau 2 năm (lãi kép) được bao nhiêu?', 'SINGLE_CHOICE', 3,
 '["$112$ triệu", "$112.36$ triệu", "$106$ triệu", "$118$ triệu"]', 'B',
 '$100 \\times (1.06)^2 = 100 \\times 1.1236 = 112.36$ triệu', 9),
(45, 'Nếu 5 máy in mất 3 giờ để in 1000 trang, thì 3 máy in mất bao lâu?', 'SINGLE_CHOICE', 2,
 '["$4$ giờ", "$5$ giờ", "$6$ giờ", "$4.5$ giờ"]', 'B',
 'Tổng: $5 \\times 3 = 15$ máy-giờ. Với 3 máy: $15/3 = 5$ giờ', 9);

-- Topic 10: Vật lý cơ bản
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(46, 'Đơn vị đo lực trong hệ SI là:', 'SINGLE_CHOICE', 1,
 '["Joule", "Newton", "Watt", "Pascal"]', 'B',
 'Newton (N) là đơn vị đo lực trong hệ SI', 10),
(47, 'Vật có khối lượng 10 kg trượt trên mặt phẳng ngang với gia tốc $2 m/s^2$. Lực tác dụng (bỏ qua ma sát):', 'SINGLE_CHOICE', 2,
 '["$5$ N", "$10$ N", "$20$ N", "$40$ N"]', 'C',
 '$F = ma = 10 \\times 2 = 20$ N', 10),
(48, 'Công suất tiêu thụ của bóng đèn 220V - 100W. Dòng điện qua bóng đèn xấp xỉ:', 'SINGLE_CHOICE', 2,
 '["$0.22$ A", "$0.45$ A", "$2.2$ A", "$1$ A"]', 'B',
 '$I = P/U = 100/220 \\approx 0.45$ A', 10),
(49, 'Nước sôi ở bao nhiêu độ Celsius ở áp suất tiêu chuẩn?', 'SINGLE_CHOICE', 1,
 '["$50°C$", "$100°C$", "$150°C$", "$200°C$"]', 'B',
 'Nước sôi ở $100°C$ ở áp suất 1 atm', 10),
(50, 'Vận tốc ánh sáng trong chân không xấp xỉ:', 'SINGLE_CHOICE', 1,
 '["$3 \\times 10^6$ m/s", "$3 \\times 10^8$ m/s", "$3 \\times 10^{10}$ m/s", "$3 \\times 10^5$ m/s"]', 'B',
 '$c \\approx 3 \\times 10^8$ m/s', 10);

-- Topic 11: Hóa học cơ bản
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(51, 'Ký hiệu hóa học của vàng là:', 'SINGLE_CHOICE', 1,
 '["Ag", "Au", "Fe", "Cu"]', 'B',
 'Au (Aurum) là ký hiệu hóa học của vàng', 11),
(52, 'Phản ứng nào sau đây là phản ứng oxi hóa khử?', 'SINGLE_CHOICE', 2,
 '["NaCl + AgNO₃ → NaNO₃ + AgCl", "Fe + CuSO₄ → FeSO₄ + Cu", "NaOH + HCl → NaCl + H₂O", "BaCl₂ + Na₂SO₄ → BaSO₄ + 2NaCl"]', 'B',
 'Fe thay thế Cu: Fe bị oxi hóa, Cu²⁺ bị khử', 11),
(53, 'pH = 7 nghĩa là dung dịch có tính:', 'SINGLE_CHOICE', 1,
 '["Axit", "Bazơ", "Trung tính", "Kiềm mạnh"]', 'C',
 'pH = 7 là dung dịch trung tính', 11),
(54, 'Liên kết hóa học trong phân tử NaCl là loại liên kết gì?', 'SINGLE_CHOICE', 2,
 '["Cộng hóa trị", "Ion", "Kim loại", "Hydrogen"]', 'B',
 'NaCl tạo thành bởi liên kết ion giữa Na⁺ và Cl⁻', 11),
(55, 'Số electron tối đa ở lớp thứ 2 (L) là:', 'SINGLE_CHOICE', 2,
 '["$2$", "$8$", "$18$", "$32$"]', 'B',
 'Lớp thứ n chứa tối đa $2n^2$ electron. Lớp 2: $2 \\times 4 = 8$', 11);

-- Topic 12: Sinh học cơ bản
INSERT INTO questions (id, content, type, difficulty_level, options, correct_answer, explanation, topic_id) VALUES
(56, 'Bào quan nào là "nhà máy năng lượng" của tế bào?', 'SINGLE_CHOICE', 1,
 '["Nhân", "Ti thể", "Ribosome", "Lục lạp"]', 'B',
 'Ti thể (mitochondria) thực hiện hô hấp tế bào, tạo ATP', 12),
(57, 'ADN có cấu trúc:', 'SINGLE_CHOICE', 1,
 '["Chuỗi đơn", "Xoắn kép", "Vòng", "Thẳng"]', 'B',
 'ADN có cấu trúc xoắn kép (double helix) được Watson và Crick phát hiện', 12),
(58, 'Quá trình quang hợp diễn ra chủ yếu ở đâu trong tế bào thực vật?', 'SINGLE_CHOICE', 1,
 '["Ti thể", "Nhân", "Lục lạp", "Ribosome"]', 'C',
 'Quang hợp diễn ra ở lục lạp (chloroplast)', 12),
(59, 'Theo Mendel, tỷ lệ kiểu hình ở F2 trong phép lai một tính trạng trội hoàn toàn là:', 'SINGLE_CHOICE', 2,
 '["$1:1$", "$3:1$", "$1:2:1$", "$9:3:3:1$"]', 'B',
 'Phép lai Aa x Aa cho F2 với tỷ lệ kiểu hình 3 trội : 1 lặn', 12),
(60, 'Hệ sinh thái bao gồm:', 'SINGLE_CHOICE', 1,
 '["Chỉ sinh vật", "Chỉ môi trường", "Sinh vật và môi trường sống", "Chỉ động vật"]', 'C',
 'Hệ sinh thái = quần xã sinh vật + môi trường sống (sinh cảnh)', 12);

SELECT setval('questions_id_seq', 60);

-- =====================
-- EXAMS (4 đề thi)
-- =====================
INSERT INTO exams (id, title, description, duration, status, price, exam_type, total_questions) VALUES
(1, 'Đề thi TSA mẫu số 1 - Cơ bản', 'Đề thi mẫu TSA dành cho người mới bắt đầu. Bao gồm các câu hỏi toán, đọc hiểu và tư duy phản biện ở mức độ cơ bản.', 60, 'PUBLISHED', 0.00, 'TSA', 15),
(2, 'Đề thi TSA mẫu số 2 - Nâng cao', 'Đề thi TSA với độ khó nâng cao, phù hợp cho thí sinh đã ôn tập kỹ. Có các dạng câu hỏi tương tự đề thi thật.', 90, 'PUBLISHED', 0.00, 'TSA', 15),
(3, 'Đề thi TSA Premium - Toàn diện', 'Đề thi TSA toàn diện dành cho thành viên Premium. Bao gồm cả 4 lĩnh vực với độ khó đa dạng.', 120, 'PUBLISHED', 49000.00, 'TSA', 20),
(4, 'Đề thi HSA mẫu - Khoa học tự nhiên', 'Đề thi HSA tập trung vào đánh giá năng lực khoa học tự nhiên, bao gồm Vật lý, Hóa học và Sinh học.', 60, 'PUBLISHED', 0.00, 'HSA', 15);

SELECT setval('exams_id_seq', 4);

-- =====================
-- EXAM_QUESTIONS (gán câu hỏi vào đề thi)
-- =====================

-- Đề 1: TSA Cơ bản (15 câu: 5 Toán + 5 Đọc hiểu + 5 Tư duy)
INSERT INTO exam_questions (exam_id, question_id, order_index) VALUES
(1, 1, 1), (1, 2, 2), (1, 6, 3), (1, 7, 4), (1, 10, 5),
(1, 16, 6), (1, 17, 7), (1, 18, 8), (1, 26, 9), (1, 27, 10),
(1, 31, 11), (1, 32, 12), (1, 33, 13), (1, 36, 14), (1, 38, 15);

-- Đề 2: TSA Nâng cao (15 câu: 5 Toán + 5 Đọc hiểu + 5 Tư duy)
INSERT INTO exam_questions (exam_id, question_id, order_index) VALUES
(2, 3, 1), (2, 4, 2), (2, 5, 3), (2, 8, 4), (2, 9, 5),
(2, 19, 6), (2, 20, 7), (2, 21, 8), (2, 22, 9), (2, 23, 10),
(2, 34, 11), (2, 35, 12), (2, 37, 13), (2, 39, 14), (2, 41, 15);

-- Đề 3: TSA Premium (20 câu: đa dạng)
INSERT INTO exam_questions (exam_id, question_id, order_index) VALUES
(3, 3, 1), (3, 5, 2), (3, 8, 3), (3, 11, 4), (3, 14, 5),
(3, 15, 6), (3, 20, 7), (3, 21, 8), (3, 24, 9), (3, 25, 10),
(3, 29, 11), (3, 30, 12), (3, 34, 13), (3, 35, 14), (3, 37, 15),
(3, 39, 16), (3, 42, 17), (3, 43, 18), (3, 44, 19), (3, 45, 20);

-- Đề 4: HSA Khoa học (15 câu: Vật lý + Hóa + Sinh)
INSERT INTO exam_questions (exam_id, question_id, order_index) VALUES
(4, 46, 1), (4, 47, 2), (4, 48, 3), (4, 49, 4), (4, 50, 5),
(4, 51, 6), (4, 52, 7), (4, 53, 8), (4, 54, 9), (4, 55, 10),
(4, 56, 11), (4, 57, 12), (4, 58, 13), (4, 59, 14), (4, 60, 15);
