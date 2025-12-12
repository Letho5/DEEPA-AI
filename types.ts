export interface ProductInput {
  productName: string;
  description: string;
  targetMarket: string;
  goal: string;
  platforms: string[];
  tone?: string;
  extraInfo?: string;
}

export enum Tab {
  ANALYSIS = 'analysis',
  VIDEO = 'video',
  IMAGES = 'images',
  COPY = 'copy',
  BRANDING = 'branding',
}

// Deepa Response Schema
export interface DeepaResponse {
  productAnalysis: {
    summary: string;
    coreProblem: string;
    keyBenefits: string[];
    emotionalAngle: string;
    usp: string;
  };
  videos: {
    platform: string;
    aspectRatio: string;
    duration: string;
    script: string;
    thumbnail: string;
  }[];
  images: {
    type: string;
    description: string;
    visualPrompt: string; // Optimized for image generation models
    aspectRatio: string;
  }[];
  marketingCopy: {
    platform: string;
    hook: string;
    content: string;
    hashtags: string[];
  }[];
  branding: {
    positioning: string;
    tone: string;
    visualIdentity: string;
    packaging: string;
  };
  metadata: {
    templateUsed: string;
    platformsGenerated: string[];
    sectionsCompleted: string[];
    customizationApplied: string[];
    recommendedFilename: string;
  };
}