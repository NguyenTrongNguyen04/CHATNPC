import express from 'express';
import cors from 'cors';
import { env } from './config';
import { chatRouter } from './routes/chatRouter';

const app = express();

app.use(
  cors({
    origin: '*'
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/chat', chatRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[unhandled]', err);
  res.status(500).json({ error: 'Đã xảy ra lỗi không mong muốn.' });
});

app.listen(env.PORT, () => {
  console.log(`⚡ Gemini RAG server running at http://localhost:${env.PORT}`);
});

