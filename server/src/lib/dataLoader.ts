import fs from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { env } from '../config';
import { DocumentChunk } from '../types';

let cache: DocumentChunk[] | null = null;

export async function loadChunks(): Promise<DocumentChunk[]> {
  if (cache) {
    return cache;
  }

  const resolvedPath = path.isAbsolute(env.DOC_CHUNKS_PATH)
    ? env.DOC_CHUNKS_PATH
    : path.resolve(process.cwd(), env.DOC_CHUNKS_PATH);

  if (!existsSync(resolvedPath)) {
    throw new Error(
      `Không tìm thấy file chunks ở ${resolvedPath}. Hãy chạy "npm run ingest" trong thư mục server để tạo dữ liệu từ Google Docs.`
    );
  }

  const raw = await fs.readFile(resolvedPath, 'utf-8');
  const parsed = JSON.parse(raw) as DocumentChunk[];

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error(
      'File chunks không hợp lệ hoặc rỗng. Kiểm tra lại quy trình ingest.'
    );
  }

  cache = parsed;
  return cache;
}

export function cosineSimilarity(a: number[], b: number[]) {
  if (a.length !== b.length) {
    throw new Error(
      `Kích thước embedding không trùng khớp (a=${a.length}, b=${b.length}).`
    );
  }

  const dot = a.reduce((sum, value, idx) => sum + value * (b[idx] ?? 0), 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, value) => sum + value ** 2, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, value) => sum + value ** 2, 0));

  if (!magnitudeA || !magnitudeB) {
    return 0;
  }

  return dot / (magnitudeA * magnitudeB);
}

