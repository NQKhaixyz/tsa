Chào Khai, dựa trên bản kế hoạch kinh doanh rất chi tiết và bài bản mà bạn đã cung cấp, kết hợp với thế mạnh kỹ thuật của bạn (Java Spring Boot, thuật toán, tư duy thống kê), tôi xin phác thảo Bản thiết kế kỹ thuật (Technical Blueprint) chi tiết cho dự án TSA Master (OpenTSA).

Bản thiết kế này tập trung vào giai đoạn MVP (Minimum Viable Product) nhưng được thiết kế "mở" để dễ dàng nâng cấp lên các tính năng cao cấp (Adaptive Learning, Gamification) trong giai đoạn sau.

BLUEPRINT KỸ THUẬT: HỆ THỐNG TSA MASTER
1. Kiến Trúc Hệ Thống (System Architecture)
Chúng ta sẽ sử dụng kiến trúc Modular Monolith (Một khối nhưng chia module rõ ràng). Lý do: Bạn là dev chính, microservices lúc này sẽ quá cồng kềnh và tốn chi phí server.

Client (Frontend): Next.js (React) - Tối ưu SEO cho các bài blog/đề thi public và trải nghiệm SPA mượt mà khi thi.

API Gateway / Load Balancer: Nginx (Reverse Proxy).

Backend: Java (Spring Boot 3.x).

Database: PostgreSQL (Dữ liệu quan hệ bền vững).

Cache: Redis (Lưu session thi, đếm ngược thời gian, cache bảng xếp hạng).

File Storage: MinIO hoặc AWS S3 (Lưu ảnh/PDF đề thi).

2. Thiết Kế Cơ Sở Dữ Liệu (Database Schema - ERD)
Đây là xương sống của hệ thống. Dựa trên yêu cầu "Phân tích số liệu", chúng ta cần cấu trúc dữ liệu kỹ càng ngay từ đầu.

Các bảng chính (Entities):
Users (Người dùng)

id, username, email, password_hash, role (ADMIN, USER), subscription_type (FREE, PREMIUM), balance (số dư xu).

Subjects / Domains (Lĩnh vực)

Ví dụ: Toán học, Đọc hiểu, Khoa học, Tư duy giải quyết vấn đề.

Topics (Chuyên đề con)

Ví dụ: Hàm số, Quy nạp, Vật lý hạt nhân (Dùng để phân tích điểm yếu sau này).

Questions (Kho câu hỏi)

id, content (HTML/Markdown/LaTeX), type (MCQ, Fill-in-blank, Drag-drop), difficulty_level (dùng cho thuật toán IRT sau này), topic_id.

explanation: Lời giải chi tiết (chỉ hiện khi xem lại).

Exams (Đề thi)

id, title, duration (phút), status (DRAFT, PUBLISHED), price (0 = free), exam_type (TSA, HSA).

Exam_Questions (Liên kết Đề - Câu hỏi)

Sắp xếp thứ tự câu hỏi trong đề.

Test_Sessions (Phiên thi - Quan trọng)

id, user_id, exam_id, start_time, end_time, score, status (ONGOING, COMPLETED).

Answers (Câu trả lời của user)

session_id, question_id, user_answer, is_correct (boolean), time_spent (thời gian làm câu này - dùng để phân tích "Vua tốc độ").

3. Thiết Kế API (RESTful Endpoints)
Sử dụng Spring Boot Controller.

Nhóm Auth & User
POST /api/v1/auth/login: Trả về JWT Token.

GET /api/v1/user/profile: Lấy thông tin, gói VIP, lịch sử thi.

Nhóm Exam (Thi cử)
GET /api/v1/exams: Lấy danh sách đề (có lọc theo Free/Premium).

GET /api/v1/exams/{id}: Lấy thông tin chi tiết đề (chưa có nội dung câu hỏi).

POST /api/v1/exams/{id}/start: Bắt đầu thi.

Backend Logic: Tạo Test_Session, lưu trạng thái vào Redis. Trả về danh sách câu hỏi (ẩn đáp án đúng).

POST /api/v1/exams/submit-answer: Gửi đáp án từng câu (Auto-save).

Logic: Lưu vào Redis để tránh mất điện/mất mạng.

POST /api/v1/exams/{id}/finish: Nộp bài.

Logic: Tính điểm, lưu vào PostgreSQL, xóa cache Redis, trả về kết quả sơ bộ.

Nhóm Analytics (Phân tích - "Selling Point")
GET /api/v1/analytics/overview: Trả về biểu đồ radar (Toán: 80%, Đọc: 50%...).

GET /api/v1/analytics/history: Lịch sử tiến bộ theo thời gian.

4. Logic Xử Lý & Thuật Toán (Core Business Logic)
Với background về xác suất thống kê và thuật toán của bạn, đây là nơi bạn tỏa sáng:

A. Hệ thống chấm điểm & Time-tracking
Redis Key: exam:session:{userId}:{examId} -> Lưu endTime.

Chống gian lận thời gian: Server là nguồn thời gian chuẩn (Source of Truth). Khi user nộp bài, so sánh server_time với endTime trong Redis.

Xử lý công thức Toán: Frontend dùng thư viện KaTeX hoặc MathJax để render LaTeX trả về từ API.

B. Logic Phân tích điểm yếu (MVP)
Thay vì chỉ báo điểm tổng, hệ thống sẽ query Group By theo Topic.

Query: SELECT topic.name, COUNT(*) as total, SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct FROM answers ... GROUP BY topic.name

Output: "Bạn làm sai 80% các câu thuộc phần Điện xoay chiều. Đề xuất ôn lại chương này." -> Đây chính là tính năng Adaptive Learning sơ khai.

C. Logic Thanh toán (Business Model)
Tích hợp cổng thanh toán (Momo/VNPAY QR hoặc đơn giản là chuyển khoản check nội dung bằng Casso/SePay cho bản MVP tiết kiệm chi phí).

Khi có webhook báo tiền về -> Trigger Event cập nhật subscription_type = PREMIUM cho user.

5. Tech Stack & Công Cụ Phát Triển (Dev Tools)
Backend (Spring Boot)
Framework: Spring Boot 3.2.

ORM: Spring Data JPA (Hibernate).

Security: Spring Security + JWT.

Utility: Lombok, MapStruct (DTO mapping).

Build Tool: Maven hoặc Gradle.

Frontend (Next.js)
UI Library: Tailwind CSS (Nhanh, nhẹ, dễ tùy biến giao diện giống Bách Khoa).

State Management: Zustand hoặc Redux Toolkit (Quản lý trạng thái bài thi: câu nào đã làm, câu nào chưa).

Charts: Chart.js hoặc Recharts (Vẽ biểu đồ phân tích).

Infrastructure (Triển khai giá rẻ)
Giai đoạn 1 (Tiết kiệm tối đa):

Mua 1 VPS giá rẻ (khoảng 150k/tháng) tại Việt Nam (để tốc độ nhanh) hoặc DigitalOcean.

Dùng Docker Compose để chạy cả: App + Postgres + Redis trên cùng 1 VPS.

Domain: Mua tên miền .com hoặc .vn (~300k - 700k).

SSL: Let's Encrypt (Miễn phí).