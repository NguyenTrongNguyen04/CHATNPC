import { textModel } from '../lib/gemini';
import { ChatMessage, ChatResponsePayload } from '../types';

const MAX_HISTORY = 10;

export async function answerQuestion(
  question: string,
  history: ChatMessage[]
): Promise<ChatResponsePayload> {
  try {
    // Xây dựng conversation history cho Gemini API
    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    
    // Thêm lịch sử hội thoại (tối đa MAX_HISTORY messages)
    const recentHistory = history.slice(-MAX_HISTORY);
    for (const msg of recentHistory) {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      });
    }
    
    // Thêm câu hỏi mới nhất
    contents.push({
      role: 'user',
      parts: [{ text: question }]
    });

    // Gọi Gemini API với conversation history
    // System prompt đã được set trong gemini.ts, không cần thêm vào đây
    const response = await textModel.generateContent({
      contents: contents
    });

    const answer = response.response?.text() ?? 'Xin lỗi, tôi chưa thể phản hồi lúc này. Vui lòng thử lại sau.';

    return {
      answer,
      sources: [] // Không còn sources khi dùng prompting trực tiếp
    };
  } catch (error) {
    console.error('[Chat Service Error]', error);
    throw error;
  }
}

