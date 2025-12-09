import { GoogleGenAI } from "@google/genai";

// Ensure API key is present
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Generates a quick response using the Flash Lite model.
 * Ideal for quick summaries or rapid data extraction.
 */
export const getQuickInsight = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest', // Mapped from 'gemini-2.5-flash-lite'
      contents: prompt,
      config: {
        systemInstruction: "You are a highly efficient assistant for a futuristic SaaS dashboard. Provide concise, punchy insights.",
      }
    });
    return response.text || "No insight generated.";
  } catch (error) {
    console.error("Gemini Flash Lite Error:", error);
    return "AI Unavailable (Check API Key)";
  }
};

/**
 * Generates a deep, reasoned response using the Pro model with Thinking enabled.
 * Ideal for complex strategy generation or deep lead analysis.
 */
export const getDeepAnalysis = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        // Thinking budget set to max as requested for complex queries
        thinkingConfig: { thinkingBudget: 32768 }, 
        // Do not set maxOutputTokens when using thinkingBudget logic implies preserving tokens for output
      }
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Pro Thinking Error:", error);
    return "AI Deep Think Unavailable (Check API Key)";
  }
};

/**
 * Generates a video using Veo model.
 * Handles API key selection for paid features.
 */
export const generateVideo = async (prompt: string, aspectRatio: '16:9' | '9:16'): Promise<string> => {
  // 1. Check/Request API Key for Veo
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
    }
  }

  // 2. Re-initialize AI with the potentially newly selected key
  const freshAi = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // 3. Start Generation
  let operation = await freshAi.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio
    }
  });

  // 4. Poll for completion
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
    operation = await freshAi.operations.getVideosOperation({ operation: operation });
  }

  if (operation.error) {
    throw new Error(operation.error.message || "Video generation failed");
  }

  // 5. Get Download Link
  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("No video URI returned");

  // 6. Fetch Video Bytes (Need to append API key manually for download)
  const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  const blob = await videoResponse.blob();
  
  return URL.createObjectURL(blob);
};