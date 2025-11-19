"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadChunks = loadChunks;
exports.cosineSimilarity = cosineSimilarity;
const promises_1 = __importDefault(require("fs/promises"));
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const config_1 = require("../config");
let cache = null;
async function loadChunks() {
    if (cache) {
        return cache;
    }
    const resolvedPath = path_1.default.isAbsolute(config_1.env.DOC_CHUNKS_PATH)
        ? config_1.env.DOC_CHUNKS_PATH
        : path_1.default.resolve(process.cwd(), config_1.env.DOC_CHUNKS_PATH);
    if (!(0, fs_1.existsSync)(resolvedPath)) {
        throw new Error(`Không tìm thấy file chunks ở ${resolvedPath}. Hãy chạy "npm run ingest" trong thư mục server để tạo dữ liệu từ Google Docs.`);
    }
    const raw = await promises_1.default.readFile(resolvedPath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('File chunks không hợp lệ hoặc rỗng. Kiểm tra lại quy trình ingest.');
    }
    cache = parsed;
    return cache;
}
function cosineSimilarity(a, b) {
    if (a.length !== b.length) {
        throw new Error(`Kích thước embedding không trùng khớp (a=${a.length}, b=${b.length}).`);
    }
    const dot = a.reduce((sum, value, idx) => sum + value * b[idx], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, value) => sum + value ** 2, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, value) => sum + value ** 2, 0));
    if (!magnitudeA || !magnitudeB) {
        return 0;
    }
    return dot / (magnitudeA * magnitudeB);
}
//# sourceMappingURL=dataLoader.js.map