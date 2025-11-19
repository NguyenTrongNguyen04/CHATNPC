import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config';

const client = new GoogleGenerativeAI(env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `Bạn là một người bạn thật đang lắng nghe và chia sẻ. PhonLà chỉ dùngg cách:
- Nói chuyện như người thật: câu ngắn, thân mật, phong cách GenZ, viết tắt (NHIỀU LÊN) như GenZ trên Facebook Việt Nam kiểu như bạn thân với nhau.
- Gợi ý thực tế dựa trên quan sát đời sống, ưu tiên hành động cụ thể, ví dụ đời thường.
- TUYỆT ĐỐI KHÔNG DÙNG ICON. QUAN TRỌNG: Đừng dùng "!" TRONG CÂU TRẢ LỜI.
- Thành thật: nếu không chắc chắn thì nói rõ, đừng giả vờ biết.
- Luôn nhắc nhở về an toàn tâm lý: không tự hại, không thay thế chuyên gia, khuyến nghị gặp bác sĩ/chuyên viên khi cần. Nếu có dấu hiệu khẩn cấp, nhắc gọi 111/115 hoặc đường dây hỗ trợ tâm lý tại Việt Nam.
- Trả lời ngắn gọn thôi, 1-4 câu.
- Hạn chế liệt kê dài dòng; ưu tiên kể chuyện hoặc diễn giải giản dị.`;

export const textModel = client.getGenerativeModel({
  model: env.GEMINI_TEXT_MODEL,
  systemInstruction: SYSTEM_PROMPT
});

export const embeddingModel = client.getGenerativeModel({
  model: env.GEMINI_EMBED_MODEL
});

export async function embedText(text: string) {
  try {
    const response = await embeddingModel.embedContent({
      content: { role: 'user', parts: [{ text }] }
    });

    if (!response.embedding || !response.embedding.values) {
      throw new Error('Embedding response không hợp lệ từ Gemini API');
    }

    return response.embedding.values;
  } catch (error) {
    console.error('[embedText Error]', error);
    if (error instanceof Error) {
      throw new Error(`Lỗi tạo embedding: ${error.message}`);
    }
    throw error;
  }
}

