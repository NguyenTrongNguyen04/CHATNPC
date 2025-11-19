"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const config_1 = require("./config");
const chatRouter_1 = require("./routes/chatRouter");
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: '*'
}));
app.use(express_1.default.json({ limit: '1mb' }));
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});
app.use('/api/chat', chatRouter_1.chatRouter);
app.use((err, _req, res, _next) => {
    console.error('[unhandled]', err);
    res.status(500).json({ error: 'Đã xảy ra lỗi không mong muốn.' });
});
app.listen(config_1.env.PORT, () => {
    console.log(`⚡ Gemini RAG server running at http://localhost:${config_1.env.PORT}`);
});
//# sourceMappingURL=index.js.map