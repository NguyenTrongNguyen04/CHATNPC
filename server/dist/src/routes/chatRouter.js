"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const ragService_1 = require("../services/ragService");
const router = (0, express_1.Router)();
const requestSchema = zod_1.z.object({
    message: zod_1.z.string().min(3),
    history: zod_1.z
        .array(zod_1.z.object({
        role: zod_1.z.enum(['user', 'assistant']),
        content: zod_1.z.string().min(1)
    }))
        .default([])
});
router.post('/', async (req, res) => {
    try {
        const { message, history } = requestSchema.parse(req.body);
        const safeHistory = history.slice(-8);
        const payload = await (0, ragService_1.answerWithRag)(message, safeHistory);
        res.json(payload);
    }
    catch (error) {
        console.error('[chat:error]', error);
        const statusCode = error instanceof zod_1.z.ZodError ? 400 : 500;
        res.status(statusCode).json({
            error: error instanceof zod_1.z.ZodError
                ? error.flatten()
                : {
                    message: 'Không thể tạo phản hồi lúc này. Hãy kiểm tra lại cấu hình Gemini và dữ liệu tài liệu.'
                }
        });
    }
});
exports.chatRouter = router;
//# sourceMappingURL=chatRouter.js.map