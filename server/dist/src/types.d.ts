export type ChatRole = 'user' | 'assistant';
export interface ChatMessage {
    role: ChatRole;
    content: string;
}
export interface DocumentChunk {
    id: string;
    text: string;
    source: string;
    embedding: number[];
}
export interface RankedChunk extends DocumentChunk {
    score: number;
}
export interface ChatResponsePayload {
    answer: string;
    sources: RankedChunk[];
}
//# sourceMappingURL=types.d.ts.map