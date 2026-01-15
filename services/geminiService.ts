
import { GoogleGenAI } from "@google/genai";

// Always initialize the client using process.env.API_KEY directly in the configuration object.
// The key is injected securely and is never displayed in the UI.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a quick response using the Flash Lite model.
 * Ideal for quick summaries or rapid data extraction.
 */
export const getQuickInsight = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest', // Correct model name for flash lite tasks.
      contents: prompt,
      config: {
        systemInstruction: "You are a highly efficient assistant for a futuristic SaaS dashboard. Provide concise, punchy insights without mentioning API keys or system internals.",
      }
    });
    // Directly access the text property of GenerateContentResponse.
    return response.text || "No insight generated.";
  } catch (error) {
    console.error("Gemini Flash Lite Error:", error);
    return "Intelligence service currently offline. Please check connectivity.";
  }
};

/**
 * Generates a deep, reasoned response using the Pro model with Thinking enabled.
 * Ideal for complex strategy generation or deep lead analysis.
 */
export const getDeepAnalysis = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Use Pro model for complex reasoning.
      contents: prompt,
      config: {
        // Thinking budget set to max for gemini-3-pro-preview as requested.
        thinkingConfig: { thinkingBudget: 32768 }, 
      }
    });
    // Directly access the text property of GenerateContentResponse.
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Pro Thinking Error:", error);
    return "Deep Analysis unavailable at this time.";
  }
};

/**
 * Generates a video using Veo model.
 * Handles API key selection for paid features internally through injected context.
 */
export const generateVideo = async (prompt: string, aspectRatio: '16:9' | '9:16'): Promise<string> => {
  // 1. Re-initialize AI right before making the call to use the most up-to-date API key.
  const freshAi = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // 2. Start Generation
  let operation = await freshAi.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio
    }
  });

  // 3. Poll for completion every 10 seconds to align with recommended UX.
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await freshAi.operations.getVideosOperation({ operation: operation });
  }

  if (operation.error) {
    throw new Error(operation.error.message || "Visual synthesis failed.");
  }

  // 4. Get Download Link
  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Link generation failed.");

  // 5. Fetch Video Bytes (Appending API key manually for download)
  const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  const blob = await videoResponse.blob();
  
  return URL.createObjectURL(blob);
};
