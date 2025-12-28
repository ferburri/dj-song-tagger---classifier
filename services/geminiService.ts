
import { GoogleGenAI, Type } from "@google/genai";
import { Song, ProcessingResponse, GenreMapping } from "../types";
import { getSystemInstruction } from "../constants";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async processFile(filename: string, customMap: GenreMapping): Promise<ProcessingResponse> {
    const prompt = `Process this audio file for my library script: "${filename}"`;

    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: getSystemInstruction(customMap),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              standardizedName: { type: Type.STRING },
              artist: { type: Type.STRING },
              title: { type: Type.STRING },
              version: { type: Type.STRING },
              suggestedTags: {
                type: Type.OBJECT,
                properties: {
                  genre: { type: Type.STRING },
                  year: { type: Type.STRING },
                  label: { type: Type.STRING },
                  bpm: { type: Type.NUMBER }
                },
                required: ["genre", "year", "label", "bpm"]
              },
              suggestedPath: { type: Type.STRING },
              reasoning: { type: Type.STRING }
            },
            required: ["standardizedName", "artist", "title", "version", "suggestedTags", "suggestedPath", "reasoning"]
          }
        },
      });

      const data = JSON.parse(response.text || '{}');
      return data as ProcessingResponse;
    } catch (error) {
      console.error("Error processing file:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
