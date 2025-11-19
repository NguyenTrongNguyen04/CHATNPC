import { textModel, embedText } from '../lib/gemini';
import { cosineSimilarity, loadChunks } from '../lib/dataLoader';
import { ChatMessage, ChatResponsePayload, RankedChunk } from '../types';

const MAX_HISTORY = 8;
const TOP_K = 4;

function formatHistory(history: ChatMessage[]) {
  if (!history.length) {
    return 'Chưa có lịch sử trao đổi.';
  }

  return history
    .slice(-MAX_HISTORY)
    .map((item) => `${item.role === 'user' ? 'Người dùng' : 'Cố vấn'}: ${item.content}`)
    .join('\n');
}

function buildPrompt(question: string, history: ChatMessage[], contexts: RankedChunk[]) {
  const contextBlock = contexts
    .map(
      (chunk, idx) =>
        `Đoạn ${idx + 1} (${chunk.source}):\n${chunk.text}`
    )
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

export async function answerWithRag(
  question: string,
  history: ChatMessage[]
): Promise<ChatResponsePayload> {
  try {
    const chunks = await loadChunks();
    const queryEmbedding = await embedText(question);

    const ranked: RankedChunk[] = chunks
      .map((chunk) => ({
        ...chunk,
        score: cosineSimilarity(queryEmbedding, chunk.embedding)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, TOP_K);

    const prompt = buildPrompt(question, history, ranked);

    const response = await textModel.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });

    const answer = response.response?.text() ?? 'Xin lỗi, tôi chưa thể phản hồi.';

    return {
      answer,
      sources: ranked
    };
  } catch (error) {
    console.error('[RAG Service Error]', error);
    throw error;
  }
}

