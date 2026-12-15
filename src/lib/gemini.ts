import { GoogleGenAI } from "@google/genai";

export const GEMINI_FAST_MODEL = "gemini-3.1-flash-lite";
export const GEMINI_ANALYTICS_MODEL = "gemini-3.5-flash-lite";

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }
  return cachedClient;
}
