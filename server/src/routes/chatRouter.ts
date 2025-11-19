import { Router } from 'express';
import { z } from 'zod';
import { answerQuestion } from '../services/chatService';
import { ChatMessage } from '../types';

const router = Router();

const requestSchema = z.object({
  message: z.string().min(3),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1)
      })
    )
    .default([])
});

router.post('/', async (req, res) => {
  try {
    const { message, history } = requestSchema.parse(req.body);

    const safeHistory: ChatMessage[] = history.slice(-10);

    const payload = await answerQuestion(message, safeHistory);

    res.json(payload);
  } catch (error) {
    console.error('[chat:error]', error);
    
    // Log chi tiết lỗi để debug
    if (error instanceof Error) {
      console.error('[chat:error:details]', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
    }

    const statusCode = error instanceof z.ZodError ? 400 : 500;
    
    let errorMessage = 'Không thể tạo phản hồi lúc này. Hãy kiểm tra lại cấu hình Gemini API.';
    
    if (error instanceof Error) {
      // Hiển thị lỗi cụ thể nếu có
      if (error.message.includes('API key') || error.message.includes('401') || error.message.includes('403')) {
        errorMessage = 'Lỗi xác thực API. Vui lòng kiểm tra GEMINI_API_KEY trong file .env';
      } else if (error.message.includes('model') || error.message.includes('404')) {
        errorMessage = `Lỗi model: ${error.message}. Vui lòng kiểm tra tên model trong file .env (nên dùng gemini-1.5-flash hoặc gemini-1.5-pro)`;
      } else {
        errorMessage = `Lỗi: ${error.message}`;
      }
    }
    
    res.status(statusCode).json({
      error:
        error instanceof z.ZodError
          ? error.flatten()
          : {
              message: errorMessage
            }
    });
  }
});

export const chatRouter = router;

