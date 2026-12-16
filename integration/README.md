# KMTrend – nhận yêu cầu tư vấn

1. Trong Apps Script tạo dự án riêng, dán Code.gs. Trong Script Properties đặt SHEET_ID là ID bảng và SHEETS_SECRET là chuỗi ngẫu nhiên riêng ít nhất 32 ký tự. Kiểm tra tên tab KMTrend.com và sáu tiêu đề theo Code.gs. Cột C dùng văn bản. Triển khai Web app chạy bằng tài khoản chủ bảng, quyền gọi Anyone. Sao chép URL /exec. Giữ bảng riêng tư.
2. Tạo Turnstile cho kmtrend.com và www.kmtrend.com. Tạo Worker từ worker.mjs. Trong Settings → Variables and Secrets đặt APPS_SCRIPT_URL (Apps Script URL), SHEETS_SECRET (Mã bí mật Sheets, giống Script Properties), TURNSTILE_SECRET_KEY ở dạng Secret. Đặt TURNSTILE_SITE_KEY là khóa công khai. Không ghi giá trị thật vào GitHub. Đặt tên Worker kmtrend-leads, bật workers.dev và kiểm tra địa chỉ https://kmtrend-leads.quangcaoads2025.workers.dev/api/leads từ KMTrend. Không đổi DNS.
3. Trước khi hợp nhất, kiểm tra GET /api/leads, thử với bản xem trước trên hostname được phép và dữ liệu giả, xác nhận ghi đúng 6 cột, giữ số 0 và chặn gửi trùng. Chỉ sau khi xác minh trên cả bốn trang mới ngừng nhận phản hồi ở Google Form cũ để chặn gửi trực tiếp. Không xóa dữ liệu cũ.

## Kiểm thử trước khi chuyển đổi

- Chạy `node .github/tests/leads.mjs` để kiểm tra Worker và Code.gs bằng dữ liệu mô phỏng. Bộ kiểm tra Chrome trong .github/tests/forms.cjs chặn mọi yêu cầu ra ngoài.
- Cột F (Ghi chú) của dòng mới chứa URL nguồn, không có chuỗi truy vấn. Cột A dùng thời gian máy chủ. Không sửa các dòng cũ.
- Cập nhật đúng bản triển khai Apps Script hiện có. Worker chỉ trả thành công nếu Apps Script đọc lại đủ sáu giá trị khớp, không có công thức và trả ok cùng verified. Không đưa bí mật vào mã hoặc log.
- Kiểm thử thật trên bốn trang với bốn số thử được phép sử dụng. Xác nhận thủ công các cột A–F và thử lại cùng số trong 5 phút. Chưa hợp nhất khi thiếu bằng chứng. Không tắt Google Forms trong quá trình thử.
