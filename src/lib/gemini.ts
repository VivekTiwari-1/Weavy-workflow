import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!);

export interface GenerateContentParams {
  model: string;
  systemPrompt?: string;
  userMessage: string;
  images?: string[];
}

export async function generateContent({
  model,
  systemPrompt,
  userMessage,
  images = [],
}: GenerateContentParams) {
  const geminiModel = genAI.getGenerativeModel({ model });

  console.log("Generating content with model:", model);

  const parts: any[] = [];

  if (systemPrompt) {
    parts.push({ text: `System: ${systemPrompt}\n\n` });
  }

  parts.push({ text: userMessage });

  if (images.length > 0) {
    for (const imageBase64 of images) {
      // Remove data:image/xxx;base64, prefix
      const base64Data = imageBase64.split(",")[1] || imageBase64;

      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Data,
        },
      });
    }
  }

  const result = await geminiModel.generateContent(parts);
  const response = result.response;
  const text = response.text();

  return text;
}
