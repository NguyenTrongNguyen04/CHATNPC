"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = require("dotenv");
const path_1 = __importDefault(require("path"));
const zod_1 = require("zod");
(0, dotenv_1.config)();
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.string().default('development'),
    PORT: zod_1.z
        .string()
        .default('4000')
        .transform(Number),
    GEMINI_API_KEY: zod_1.z.string().min(32, 'Missing Gemini API key'),
    GEMINI_TEXT_MODEL: zod_1.z.string().default('gemini-1.5-flash'),
    GEMINI_EMBED_MODEL: zod_1.z.string().default('text-embedding-004'),
    DOC_CHUNKS_PATH: zod_1.z
        .string()
        .default(path_1.default.resolve(process.cwd(), 'data', 'output', 'chunks.json')),
    DOC_SOURCE_FALLBACK: zod_1.z
        .string()
        .optional()
});
exports.env = envSchema.parse(process.env);
//# sourceMappingURL=config.js.map