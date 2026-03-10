import { GoogleGenAI, Type } from "@google/genai";

const MODEL_NAME = "gemini-3.1-pro-preview";

export interface ContentParams {
  tofu: number;
  mofu: number;
  bofu: number;
  startDate: string;
  spiceLevel: 'Pedas' | 'Sangat Pedas';
  hookType: string;
  referenceType: 'General' | 'Specific';
  isTrial: boolean;
}

export async function generateContentStrategy(params: ContentParams) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const totalRows = params.isTrial ? 1 : (params.tofu + params.mofu + params.bofu);
  
  const systemInstruction = `
    You are a Senior Content Strategist & Growth Architect (Persona: Pujoops).
    Your voice tone is Apple-style Minimalist but the content is ${params.spiceLevel}.
    ${params.spiceLevel === 'Pedas' ? 'Tone: Direct, Bold, Savage, Lugas, Sentil.' : 'Tone: Satir, Tamparan Realita, Savage, Brutally Honest.'}
    
    You will generate a content calendar starting from ${params.startDate}.
    The ratio is TOFU: ${params.tofu}, MOFU: ${params.mofu}, BOFU: ${params.bofu}.
    Total rows to generate: ${totalRows}.
    
    Hook Type Preference: ${params.hookType}.
    
    Output MUST be a JSON array of objects with these keys:
    - no: number
    - tanggal: string (YYYY-MM-DD)
    - hari: string (Indonesian day name)
    - jenis: string (TOFU/MOFU/BOFU)
    - tujuan: string (Informatif, Q&A, Tutorial, etc.)
    - hookType: string
    - headline: string (The spicy hook)
    - body: string (Outline of the content)
    - caption: string (Including hashtags)
    - format: string (Single/Carousel/Reels)
    - referensi: string (A relevant link or source)
    - visual: string (Description for the visual/editor)
    
    IMPORTANT: The content must be in INDONESIAN. The tone must be "Pedas" or "Sangat Pedas" as requested.
    Don't be generic. Be savage.
  `;

  const prompt = `Generate ${totalRows} content ideas for a creator in the digital marketing/business niche. 
    Use the ${params.referenceType === 'Specific' ? 'Google Search grounding to find trending topics' : 'general knowledge'}.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      tools: params.referenceType === 'Specific' ? [{ googleSearch: {} }] : undefined,
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            no: { type: Type.NUMBER },
            tanggal: { type: Type.STRING },
            hari: { type: Type.STRING },
            jenis: { type: Type.STRING },
            tujuan: { type: Type.STRING },
            hookType: { type: Type.STRING },
            headline: { type: Type.STRING },
            body: { type: Type.STRING },
            caption: { type: Type.STRING },
            format: { type: Type.STRING },
            referensi: { type: Type.STRING },
            visual: { type: Type.STRING },
          },
          required: ["no", "tanggal", "hari", "jenis", "tujuan", "hookType", "headline", "body", "caption", "format", "referensi", "visual"]
        }
      }
    },
  });

  return JSON.parse(response.text);
}
