# Chatbot Tư Vấn Gemini

Chatbot hiện đại sử dụng Gemini để trả lời các câu hỏi về tư vấn tâm lý dựa trên tài liệu Google Docs của sách *Theory and Practice of Counseling and Psychotherapy (10th)*. Hệ thống gồm front-end React/Vite và back-end Express tích hợp RAG với Gemini.

## Điểm nổi bật
- Giao diện chat hiện đại, có animation gõ phím và hiển thị nguồn trích dẫn
- Pipeline Retrieval-Augmented Generation với Gemini `text-embedding-004` + `gemini-2.5-flash`
- Script ingest tự động tải/chia nhỏ tài liệu Google Docs và lưu embedding cục bộ

## Cấu trúc
```
client/   # Ứng dụng React (Vite SPA)
server/   # Dịch vụ Express + Gemini RAG
```

## Yêu cầu
- Node.js 18+
- Gemini API key (`https://aistudio.google.com/app/apikey`)
- Quyền truy cập Google Doc `12f_4YioTIlArW2gezfa0DNXqMLaGPyBSfYi-dT8uLrg`

## Hướng dẫn cài đặt
1. **Cài dependencies**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. **Tạo file môi trường**
   - Sao chép `server/env.example` → `server/.env`
   - Sao chép `client/env.example` → `client/.env`
   - Điền giá trị `GEMINI_API_KEY`, `GOOGLE_DOC_ID` (nếu muốn fetch trực tiếp) và `VITE_API_BASE_URL`

3. **Chuẩn bị dữ liệu kiến thức**
   ```bash
   cd server
   # Cách A: tải trực tiếp từ Google Docs (tài liệu phải bật chia sẻ xem)
   set GOOGLE_DOC_ID=12f_4YioTIlArW2gezfa0DNXqMLaGPyBSfYi-dT8uLrg
   npm run ingest

   # Cách B: xuất tài liệu ra file TXT thủ công
   # đặt file vào data/raw/theory-and-practice.txt rồi chạy:
   npm run ingest
   ```
   Script tạo file `data/output/chunks.json`, back-end sẽ load file này khi khởi động.

4. **Chạy dự án (2 terminal)**
   ```bash
   # Terminal 1
   cd server && npm run dev

   # Terminal 2
   cd client && npm run dev
   ```
   Vite sẽ proxy các request `/api` sang server Express (port 4000).

## Triển khai
- Front-end: `npm run build` rồi deploy thư mục `client/dist` (Vercel, Netlify,...)
- Back-end: `npm run build && npm start`, deploy lên Railway/Render/Cloud Run...
- Lưu `chunks.json` ở bộ nhớ bền vững (S3, GCS) và cập nhật `DOC_CHUNKS_PATH`.

## Bảo mật & vận hành
- Không bao giờ nhúng Gemini API key vào bundle front-end.
- Đảm bảo Google Doc đã chia sẻ đúng quyền trước khi chạy ingest.
- Khi tối ưu prompt, nên ẩn thông tin nhạy cảm trong log để tuân thủ bảo mật.

