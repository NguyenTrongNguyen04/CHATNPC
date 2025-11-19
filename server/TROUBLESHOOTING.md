# Hướng dẫn khắc phục sự cố

## Lỗi: "Không thể tạo phản hồi lúc này"

### 1. Kiểm tra tên Model trong `.env`

**Vấn đề:** Model `gemini-2.5-flash` không tồn tại.

**Giải pháp:** Sửa trong file `server/.env` với một trong các tên model sau:

**Các model hợp lệ (thử theo thứ tự):**
1. `gemini-pro` (model ổn định nhất, khuyến nghị)
2. `gemini-1.5-pro-latest` 
3. `gemini-1.5-flash-latest`
4. `gemini-1.5-pro`
5. `gemini-1.5-flash`

**Ví dụ:**
```
GEMINI_TEXT_MODEL=gemini-pro
```

Nếu vẫn lỗi, thử model khác trong danh sách trên.

### 2. Kiểm tra API Key

**Vấn đề:** API key không hợp lệ hoặc hết quota.

**Giải pháp:**
1. Lấy API key mới tại: https://aistudio.google.com/app/apikey
2. Cập nhật trong `server/.env`:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```
3. Khởi động lại server: `npm run dev`

### 3. Kiểm tra file chunks.json

**Vấn đề:** File `data/output/chunks.json` không tồn tại hoặc rỗng.

**Giải pháp:**
1. Chạy lại script ingest:
   ```bash
   cd server
   npm run ingest
   ```
2. Đảm bảo file được tạo tại: `server/data/output/chunks.json`

### 4. Xem log chi tiết

**Cách xem lỗi cụ thể:**
1. Mở terminal chạy server (`npm run dev`)
2. Gửi một câu hỏi từ chatbot
3. Xem log trong terminal để biết lỗi cụ thể:
   - `[chat:error]` - Lỗi tổng quát
   - `[chat:error:details]` - Chi tiết lỗi
   - `[RAG Service Error]` - Lỗi trong RAG service
   - `[embedText Error]` - Lỗi tạo embedding

### 5. Kiểm tra kết nối mạng

**Vấn đề:** Không thể kết nối tới Gemini API.

**Giải pháp:**
- Kiểm tra firewall/proxy
- Thử ping: `googleapis.com`
- Kiểm tra VPN nếu có

### 6. Kiểm tra port

**Vấn đề:** Port 4000 đã được sử dụng.

**Giải pháp:**
1. Đổi port trong `server/.env`:
   ```
   PORT=4001
   ```
2. Cập nhật `client/.env`:
   ```
   VITE_API_BASE_URL=http://localhost:4001
   ```
3. Khởi động lại cả server và client

## Các lỗi thường gặp khác

### "Không tìm thấy file chunks"
→ Chạy `npm run ingest` trong thư mục `server`

### "Lỗi xác thực API"
→ Kiểm tra `GEMINI_API_KEY` trong `.env`

### "Lỗi model: ..."
→ Đổi `GEMINI_TEXT_MODEL` thành `gemini-1.5-flash` hoặc `gemini-1.5-pro`

### Server không khởi động
→ Kiểm tra:
- Đã cài đặt dependencies: `npm install`
- File `.env` tồn tại và có đầy đủ biến
- Port không bị chiếm dụng

