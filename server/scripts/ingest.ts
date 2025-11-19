import fs from 'fs/promises';
import path from 'path';
import axios from 'axios';
import { nanoid } from 'nanoid';
import { embedText } from '../src/lib/gemini';
import { env } from '../src/config';
import { DocumentChunk } from '../src/types';

const SOURCE_FILE = process.env.DOC_SOURCE_PATH
  ? path.resolve(process.cwd(), process.env.DOC_SOURCE_PATH)
  : path.resolve(process.cwd(), 'data', 'raw', 'theory-and-practice.txt');

const OUTPUT_FILE = path.isAbsolute(env.DOC_CHUNKS_PATH)
  ? env.DOC_CHUNKS_PATH
  : path.resolve(process.cwd(), env.DOC_CHUNKS_PATH);

const docId = process.env.GOOGLE_DOC_ID;

async function fetchGoogleDoc(): Promise<string | null> {
  if (!docId) return null;

  const exportUrl = `https://docs.google.com/document/d/${docId}/export?format=txt`;
  const response = await axios.get(exportUrl, { responseType: 'text' });
  return response.data as string;
}

function chunkText(text: string, chunkSize = 800, overlap = 120) {
  const clean = text.replace(/\s+\n/g, '\n').replace(/\n{2,}/g, '\n\n').trim();
  const chunks: string[] = [];

  let start = 0;
  while (start < clean.length) {
    const end = Math.min(start + chunkSize, clean.length);
    const segment = clean.slice(start, end);
    chunks.push(segment.trim());
    start = end - overlap;
    if (start < 0) start = 0;
    if (end === clean.length) break;
  }

  return chunks.filter(Boolean);
}

async function main() {
  console.log('🚀 Bắt đầu ingest tài liệu...');

  let rawText: string | null = null;
  try {
    rawText = await fetchGoogleDoc();
    if (rawText) {
      console.log('✅ Đã tải nội dung trực tiếp từ Google Docs.');
    }
  } catch (error) {
    console.warn('⚠️ Không thể tải trực tiếp từ Google Docs, fallback sang file cục bộ.', error);
  }

  if (!rawText) {
    rawText = await fs.readFile(SOURCE_FILE, 'utf-8');
    console.log(`✅ Đọc nội dung từ ${SOURCE_FILE}`);
  }

  const chunks = chunkText(rawText);

  console.log(`✂️ Đã chia thành ${chunks.length} đoạn. Đang tạo embedding...`);

  const payload: DocumentChunk[] = [];

  for (const [index, chunk] of chunks.entries()) {
    const values = await embedText(chunk);
    payload.push({
      id: `chunk-${index + 1}-${nanoid(6)}`,
      text: chunk,
      source: `Theory & Practice - đoạn ${index + 1}`,
      embedding: values
    });
    console.log(` → Đoạn ${index + 1}/${chunks.length} hoàn tất`);
  }

  await fs.mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await fs.writeFile(OUTPUT_FILE, JSON.stringify(payload, null, 2), 'utf-8');

  console.log(`🎉 Lưu xong embeddings vào ${OUTPUT_FILE}`);
}

main().catch((error) => {
  console.error('Ingest thất bại:', error);
  process.exit(1);
});

