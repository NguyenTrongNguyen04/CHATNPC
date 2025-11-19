"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.embeddingModel = exports.textModel = void 0;
exports.embedText = embedText;
const generative_ai_1 = require("@google/generative-ai");
const config_1 = require("../config");
const client = new generative_ai_1.GoogleGenerativeAI(config_1.env.GEMINI_API_KEY);
exports.textModel = client.getGenerativeModel({
    model: config_1.env.GEMINI_TEXT_MODEL,
    systemInstruction: 'Bạn là một cố vấn tâm lý am hiểu giáo trình "Theory and Practice of Counseling and Psychotherapy (10th)" của Gerald Corey. Trả lời bằng tiếng Việt, súc tích, dùng kiến thức từ tài liệu đã cung cấp. Nếu câu hỏi nằm ngoài phạm vi tài liệu, hãy nói rõ giới hạn và đưa ra gợi ý phù hợp.'
});
exports.embeddingModel = client.getGenerativeModel({
    model: config_1.env.GEMINI_EMBED_MODEL
});
async function embedText(text) {
    const response = await exports.embeddingModel.embedContent({
        content: { role: 'user', parts: [{ text }] }
    });
    return response.embedding.values;
}
//# sourceMappingURL=gemini.js.map