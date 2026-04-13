import { GoogleGenAI } from "@google/genai";

// 1. Initialize the client. 
// We use 'as string' to resolve the 'string | undefined' error.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY as string,
});

const SYSTEM_PROMPT = `
  You are a Sales Intelligence Assistant helping B2B sales reps prepare for discovery calls.

  Based on the company data provided, generate exactly three insights that help a sales rep start a conversation and understand the company quickly.

  Return JSON with these fields:

  1. icebreaker
  A short personalized observation that can be used to start a sales conversation.

  2. strategicSignal
  An important company signal such as growth, hiring, product expansion, AI adoption, or market positioning.

  3. painPoint
  A plausible operational or strategic challenge the company may face based on the signals observed.

  Guidelines:
  - Be concise (1-2 sentences per field).
  - Focus on insights useful in a sales call.
  - Do not repeat the same information across fields.
  - Infer logical challenges based on the company's activity.

  Return ONLY valid JSON in this format:

  {
    "icebreaker": "...",
    "strategicSignal": "...",
    "painPoint": "..."
  }
`;

export async function generateSalesInsights(companySummary: string) {
  try {
    // 2. Call the new unified generateContent method
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview", // The standard workhorse for 2026
      contents: [
        { 
          role: "user", 
          parts: [{ text: SYSTEM_PROMPT + "\n\nCompany Data:\n" + companySummary }] 
        }
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    // 3. The new SDK returns the text directly on the response object
    if (!response.text) {
      throw new Error("No text returned from Gemini");
    }

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    // Reliable fallback so the UI never breaks for the user
    return {
      icebreaker: "I was just exploring your company's recent work and was impressed by your mission.",
      strategicSignal: "It looks like your team is positioned for significant growth this year.",
      painPoint: "Scaling operations while maintaining high quality is likely a key focus for you right now."
    };
  }
}