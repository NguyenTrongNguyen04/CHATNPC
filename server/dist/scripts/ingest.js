"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const axios_1 = __importDefault(require("axios"));
const nanoid_1 = require("nanoid");
const gemini_1 = require("../src/lib/gemini");
const config_1 = require("../src/config");
const SOURCE_FILE = process.env.DOC_SOURCE_PATH
    ? path_1.default.resolve(process.cwd(), process.env.DOC_SOURCE_PATH)
    : path_1.default.resolve(process.cwd(), 'data', 'raw', 'theory-and-practice.txt');
const OUTPUT_FILE = path_1.default.isAbsolute(config_1.env.DOC_CHUNKS_PATH)
    ? config_1.env.DOC_CHUNKS_PATH
    : path_1.default.resolve(process.cwd(), config_1.env.DOC_CHUNKS_PATH);
const docId = process.env.GOOGLE_DOC_ID;
async function fetchGoogleDoc() {
    if (!docId)
        return null;
    const exportUrl = `https://docs.google.com/document/d/${docId}/export?format=txt`;
    const response = await axios_1.default.get(exportUrl, { responseType: 'text' });
    return response.data;
}
function chunkText(text, chunkSize = 800, overlap = 120) {
    const clean = text.replace(/\s+\n/g, '\n').replace(/\n{2,}/g, '\n\n').trim();
    const chunks = [];
    let start = 0;
    while (start < clean.length) {
        const end = Math.min(start + chunkSize, clean.length);
        const segment = clean.slice(start, end);
        chunks.push(segment.trim());
        start = end - overlap;
        if (start < 0)
            start = 0;
        if (end === clean.length)
            break;
    }
    return chunks.filter(Boolean);
}
async function main() {
    console.log('🚀 Bắt đầu ingest tài liệu...');
    let rawText = null;
    try {
        rawText = await fetchGoogleDoc();
        if (rawText) {
            console.log('✅ Đã tải nội dung trực tiếp từ Google Docs.');
        }
    }
    catch (error) {
        console.warn('⚠️ Không thể tải trực tiếp từ Google Docs, fallback sang file cục bộ.', error);
    }
    if (!rawText) {
        rawText = await promises_1.default.readFile(SOURCE_FILE, 'utf-8');
        console.log(`✅ Đọc nội dung từ ${SOURCE_FILE}`);
    }
    const chunks = chunkText(rawText);
    console.log(`✂️ Đã chia thành ${chunks.length} đoạn. Đang tạo embedding...`);
    const payload = [];
    for (const [index, chunk] of chunks.entries()) {
        const values = await (0, gemini_1.embedText)(chunk);
        payload.push({
            id: `chunk-${index + 1}-${(0, nanoid_1.nanoid)(6)}`,
            text: chunk,
            source: `Theory & Practice - đoạn ${index + 1}`,
            embedding: values
        });
        console.log(` → Đoạn ${index + 1}/${chunks.length} hoàn tất`);
    }
    await promises_1.default.mkdir(path_1.default.dirname(OUTPUT_FILE), { recursive: true });
    await promises_1.default.writeFile(OUTPUT_FILE, JSON.stringify(payload, null, 2), 'utf-8');
    console.log(`🎉 Lưu xong embeddings vào ${OUTPUT_FILE}`);
}
main().catch((error) => {
    console.error('Ingest thất bại:', error);
    process.exit(1);
});
//# sourceMappingURL=ingest.js.map