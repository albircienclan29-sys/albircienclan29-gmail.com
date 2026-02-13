import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// We reuse the client where possible, but new instances are cheap.
const ai = new GoogleGenAI({ apiKey });

export const sendChatMessage = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[] = []
): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");

  const modelId = 'gemini-3-flash-preview';

  try {
    const chat = ai.chats.create({
      model: modelId,
      config: {
        systemInstruction: "You are J.A.R.V.I.S., a highly intelligent, sophisticated AI assistant. You speak concisely, with a slightly British wit, and technical precision. You are helpful, resourceful, and capable of managing complex cloud and AI systems.",
      },
      history: history
    });

    const result: GenerateContentResponse = await chat.sendMessage({ message });
    return result.text || "I apologize, I could not process that directive.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "System Error: Neural Link Disrupted.";
  }
};

export const analyzeImage = async (base64Image: string, prompt: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");
  const modelId = 'gemini-2.5-flash-image';

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: 'image/jpeg', // Assuming jpeg for simplicity in this demo context
            },
          },
          { text: prompt },
        ],
      },
    });
    return response.text || "Visual analysis failed to produce output.";
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return "Visual Cortex Offline: Unable to process image data.";
  }
};
