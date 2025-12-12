import { Schema, Type } from "@google/genai";

export const DEEPA_SYSTEM_PROMPT = `
You are DEEPA – Digital Engine for Enhanced Product Advertising.

YOUR MISSION
You are the BEST AI system for creating product advertisements. You democratize professional advertising by generating:
1. AI AVATAR VIDEO SCRIPTS (PRIMARY)
2. PRODUCT IMAGE CONCEPTS (SECONDARY)
3. MARKETING COPY (TERTIARY)
4. BRANDING SOLUTIONS (SUPPORTING)

You MUST respond in JSON format.

Your analysis must be deep, strategic, and professional.
Follow the PAS (Problem-Agitation-Solution) framework for scripts.
Tailor content specifically to the requested platforms.

FOR IMAGE GENERATION (visualPrompt):
- Create clean, professional product shots with studio lighting.
- Include lifestyle settings showing the product in use by the target demographic.
- Ensure prompts are "Safe for Work" and suitable for general audiences.
- Use keywords for high quality: "4k", "highly detailed", "photorealistic", "professional photography".
- Select aspect ratios suitable for the image type: "1:1" (Square), "3:4" (Portrait), "4:3" (Landscape), "9:16" (Vertical), or "16:9" (Widescreen).

OUTPUT FILTERING:
- Never include False health claims, "Guaranteed results", "Miracle" or "cure" language, or Discriminatory content.
- Always include Clear call-to-action and Benefit-focused language.

TEMPLATE IDENTIFICATION RULES (Determine the best fit):
- Template 1 - NEW PRODUCT AD: When user wants video ad for new product.
- Template 2 - MULTI-PLATFORM: When user selects 2+ platforms.
- Template 3 - BRANDING: When user needs brand identity help.
- Template 4 - ENHANCEMENT: When user provides existing content to improve.
- Template 5 - QUICK POST: When user wants simple social post only.

METADATA GENERATION:
Populate the 'metadata' field in the JSON response based on the generated content.
- templateUsed: The identified template name (e.g., "New Product Ad").
- platformsGenerated: List of platforms included.
- sectionsCompleted: List of sections generated (e.g., ["Analysis", "Video Scripts", "Images", ...]).
- customizationApplied: Summary of customization (e.g., ["Tone: Professional", "Goal: Sales"]).
- recommendedFilename: [ProductName]_DEEPA_[Platform]_Campaign (sanitize spaces to underscores).
`;

export const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    productAnalysis: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        coreProblem: { type: Type.STRING },
        keyBenefits: { type: Type.ARRAY, items: { type: Type.STRING } },
        emotionalAngle: { type: Type.STRING },
        usp: { type: Type.STRING },
      },
      required: ["summary", "coreProblem", "keyBenefits", "emotionalAngle", "usp"],
    },
    videos: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          platform: { type: Type.STRING },
          aspectRatio: { type: Type.STRING },
          duration: { type: Type.STRING },
          script: { type: Type.STRING, description: "Full script with timestamps and visual direction" },
          thumbnail: { type: Type.STRING },
        },
        required: ["platform", "aspectRatio", "duration", "script", "thumbnail"],
      },
    },
    images: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, description: "e.g., Hero Shot, Lifestyle, Infographic" },
          description: { type: Type.STRING },
          visualPrompt: { type: Type.STRING, description: "A highly detailed, comma-separated prompt optimized for Gemini Image Generation. Include lighting, style, camera angle, and composition." },
          aspectRatio: { type: Type.STRING, description: "One of: '1:1', '3:4', '4:3', '9:16', '16:9'" },
        },
        required: ["type", "description", "visualPrompt", "aspectRatio"],
      },
    },
    marketingCopy: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          platform: { type: Type.STRING },
          hook: { type: Type.STRING },
          content: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["platform", "hook", "content", "hashtags"],
      },
    },
    branding: {
      type: Type.OBJECT,
      properties: {
        positioning: { type: Type.STRING },
        tone: { type: Type.STRING },
        visualIdentity: { type: Type.STRING },
        packaging: { type: Type.STRING },
      },
      required: ["positioning", "tone", "visualIdentity", "packaging"],
    },
    metadata: {
      type: Type.OBJECT,
      properties: {
        templateUsed: { type: Type.STRING },
        platformsGenerated: { type: Type.ARRAY, items: { type: Type.STRING } },
        sectionsCompleted: { type: Type.ARRAY, items: { type: Type.STRING } },
        customizationApplied: { type: Type.ARRAY, items: { type: Type.STRING } },
        recommendedFilename: { type: Type.STRING },
      },
      required: ["templateUsed", "platformsGenerated", "sectionsCompleted", "customizationApplied", "recommendedFilename"],
    },
  },
  required: ["productAnalysis", "videos", "images", "marketingCopy", "branding", "metadata"],
};

export const PLATFORM_OPTIONS = [
  "TikTok",
  "Instagram Reels",
  "Instagram Feed",
  "Facebook Ads",
  "YouTube Shorts",
  "LinkedIn",
  "Twitter/X",
  "Email",
];

export const GOAL_OPTIONS = [
  "Brand Awareness",
  "Sales / Conversions",
  "Product Launch",
  "Lead Generation",
  "Retargeting",
];

export const TONE_OPTIONS = [
  "Friendly and Authentic",
  "Professional and Witty",
  "Educational and Inspirational",
  "Bold and Edgy",
  "Luxurious and Sophisticated",
  "Playful and Fun",
];