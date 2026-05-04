import OpenAI from "openai";

let cachedClient: OpenAI | null | undefined;

export function getOpenAIClient() {
  if (cachedClient !== undefined) {
    return cachedClient;
  }

  cachedClient = process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

  return cachedClient;
}
