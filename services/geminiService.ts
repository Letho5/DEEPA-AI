import { GoogleGenAI } from "@google/genai";
import { ProductInput, DeepaResponse } from "../types";
import { DEEPA_SYSTEM_PROMPT, RESPONSE_SCHEMA } from "../constants";

// Initialize Gemini Client
// In a real app, you should handle the missing key gracefully in the UI
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateMarketingStrategy = async (input: ProductInput): Promise<DeepaResponse> => {
  if (!apiKey) throw new Error("API Key is missing");

  const model = "gemini-2.5-flash"; // Using Flash for speed/efficiency on large structured tasks

  const userPrompt = `
    PRODUCT NAME: ${input.productName}
    DESCRIPTION: ${input.description}
    TARGET MARKET: ${input.targetMarket}
    CAMPAIGN GOAL: ${input.goal}
    PLATFORMS: ${input.platforms.join(", ")}
    ${input.tone ? `TONE: ${input.tone}` : ""}
    ${input.extraInfo ? `EXTRA INFO: ${input.extraInfo}` : ""}

    Generate a complete DEEPA marketing package based on these inputs.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        { role: "user", parts: [{ text: userPrompt }] }
      ],
      config: {
        systemInstruction: DEEPA_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.7, // Creativity balance
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as DeepaResponse;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string, aspectRatio: string = '1:1'): Promise<string> => {
    if (!apiKey) throw new Error("API Key is missing");

    // Validate aspect ratio
    const validRatios = ["1:1", "3:4", "4:3", "9:16", "16:9"];
    const ratio = validRatios.includes(aspectRatio) ? aspectRatio : '1:1';

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }]
            },
            config: {
                imageConfig: {
                    aspectRatio: ratio,
                }
            }
        });

        let base64Image = null;
        if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    base64Image = part.inlineData.data;
                    break;
                }
            }
        }

        if (!base64Image) throw new Error("No image generated");
        
        return `data:image/png;base64,${base64Image}`;
    } catch (error) {
        console.error("Image Generation Error:", error);
        throw error;
    }
}

export const generateVideo = async (prompt: string, aspectRatio: string): Promise<string> => {
    // 1. API Key Selection for Veo (Mandatory)
    // Cast window to any to avoid type conflict with existing Window interface definitions
    const win = window as any;
    if (win.aistudio) {
        const hasKey = await win.aistudio.hasSelectedApiKey();
        if (!hasKey) {
            try {
                await win.aistudio.openSelectKey();
            } catch (e) {
                console.error("Key selection failed or cancelled", e);
                throw new Error("API Key selection is required for video generation.");
            }
        }
    }

    // 2. Re-initialize client to ensure it has the latest key
    const currentApiKey = process.env.API_KEY || '';
    const videoAi = new GoogleGenAI({ apiKey: currentApiKey });

    // 3. Map Aspect Ratio
    // Veo supports: '16:9' | '9:16'
    let veoRatio = '16:9';
    if (aspectRatio === '9:16' || aspectRatio === '3:4') {
        veoRatio = '9:16';
    }

    try {
        let operation = await videoAi.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: veoRatio,
            }
        });

        // 4. Poll for completion
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await videoAi.operations.getVideosOperation({operation: operation});
        }

        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!videoUri) throw new Error("No video URI returned from generation");

        // 5. Fetch content (requires appending key)
        const response = await fetch(`${videoUri}&key=${currentApiKey}`);
        if (!response.ok) throw new Error("Failed to download generated video");

        const blob = await response.blob();
        return URL.createObjectURL(blob);

    } catch (error) {
        console.error("Video Generation Error:", error);
        throw error;
    }
}