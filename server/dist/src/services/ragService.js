"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.answerWithRag = answerWithRag;
const gemini_1 = require("../lib/gemini");
const dataLoader_1 = require("../lib/dataLoader");
const MAX_HISTORY = 8;
const TOP_K = 4;
function formatHistory(history) {
    if (!history.length) {
        return 'Chưa có lịch sử trao đổi.';
    }
    return history
        .slice(-MAX_HISTORY)
        .map((item) => `${item.role === 'user' ? 'Người dùng' : 'Cố vấn'}: ${item.content}`)
        .join('\n');
}
function buildPrompt(question, history, contexts) {
    const contextBlock = contexts
        .map((chunk, idx) => `Đoạn ${idx + 1} (${chunk.source}):\n${chunk.text}`)
        .join('\n\n');
    return [
        'Bạn đang hỗ trợ tư vấn tâm lý dựa trên giáo trình đã cung cấp.',
        '1. Luôn trả lời bằng tiếng Việt tự nhiên, giàu cảm thông.',
        '2. Trích dẫn hoặc nhắc lại nguồn (ví dụ: "Chương 2 - Counselor Values").',
        '3. Nếu tài liệu không nói tới câu hỏi, hãy thừa nhận và gợi ý hướng nghiên cứu hoặc chuyên gia phù hợp.',
        '---',
        'Tài liệu tham khảo:',
        contextBlock || 'Không có đoạn liên quan nào, hãy xin thêm thông tin.',
        '---',
        'Lịch sử hội thoại (giữ văn phong nhất quán):',
        formatHistory(history),
        '---',
        `Câu hỏi mới nhất: ${question}`,
        'Soạn câu trả lời chi tiết (3-5 đoạn ngắn) + gạch đầu dòng hành động khi cần.'
    ].join('\n\n');
}
async function answerWithRag(question, history) {
    const chunks = await (0, dataLoader_1.loadChunks)();
    const queryEmbedding = await (0, gemini_1.embedText)(question);
    const ranked = chunks
        .map((chunk) => ({
        ...chunk,
        score: (0, dataLoader_1.cosineSimilarity)(queryEmbedding, chunk.embedding)
    }))
        .sort((a, b) => b.score - a.score)
        .slice(0, TOP_K);
    const prompt = buildPrompt(question, history, ranked);
    const response = await gemini_1.textModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });
    const answer = response.response?.text() ?? 'Xin lỗi, tôi chưa thể phản hồi.';
    return {
        answer,
        sources: ranked
    };
}
//# sourceMappingURL=ragService.js.map