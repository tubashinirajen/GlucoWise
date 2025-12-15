

import { GoogleGenAI, Type } from "@google/genai";
import { SpikePrediction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Cache to prevent unnecessary API calls during dev
const predictionCache = new Map<string, SpikePrediction>();

export const predictGlucoseSpike = async (
  foodName: string, 
  portionSize: string, 
  unit: string, 
  userGoal: string
): Promise<SpikePrediction> => {
  const cacheKey = `${foodName}-${portionSize}-${unit}`;
  if (predictionCache.has(cacheKey)) {
    return predictionCache.get(cacheKey)!;
  }

  try {
    const prompt = `
      Analyze the following food intake for a user with the health goal: ${userGoal}.
      Food: ${foodName}
      Portion: ${portionSize} ${unit}

      Predict the potential glucose spike risk.
      
      Also generate a hypothetical glucose curve for the next 60 minutes (7 data points: 0, 10, 20, 30, 40, 50, 60 mins).
      Assume a baseline of 100 mg/dL.
      
      Return a JSON object with:
      - riskLevel: "Low", "Medium", or "High"
      - spikeProbability: a number between 0 and 100 representing the likelihood/intensity of a spike.
      - explanation: A concise 1-2 sentence medical explanation of why this affects glucose.
      - alternativeSuggestion: A specific healthier alternative or modification to this meal to reduce the spike.
      - predictedCurve: Array of objects { time: string, value: number } (e.g. time: "0m", value: 100).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            spikeProbability: { type: Type.NUMBER },
            explanation: { type: Type.STRING },
            alternativeSuggestion: { type: Type.STRING },
            predictedCurve: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  value: { type: Type.NUMBER }
                }
              }
            }
          },
          required: ["riskLevel", "spikeProbability", "explanation", "alternativeSuggestion", "predictedCurve"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    const prediction = JSON.parse(resultText) as SpikePrediction;
    predictionCache.set(cacheKey, prediction);
    return prediction;

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback mock response if API fails or key is missing
    return {
      riskLevel: 'Medium',
      spikeProbability: 50,
      explanation: "Unable to connect to AI analysis. Defaulting to medium risk assessment based on general food data.",
      alternativeSuggestion: "Try pairing with fiber or protein to slow absorption.",
      predictedCurve: [
        { time: '0m', value: 100 },
        { time: '10m', value: 110 },
        { time: '20m', value: 125 },
        { time: '30m', value: 135 },
        { time: '40m', value: 130 },
        { time: '50m', value: 120 },
        { time: '60m', value: 115 }
      ]
    };
  }
};

export const analyzeFoodFromImage = async (
  base64Image: string,
  userGoal: string
): Promise<SpikePrediction> => {
  try {
    const prompt = `
      Analyze the food in this image for a user with the health goal: ${userGoal}.
      
      1. Identify the food item(s).
      2. Estimate nutritional values for the visible portion.
      3. Predict glucose spike risk.
      4. Provide tips on portion control and stabilization.
      5. Generate a hypothetical glucose response curve for the next 60 minutes (0 to 60 mins, every 10 mins). Assume baseline 100 mg/dL.

      Return JSON.
    `;

    // Extract base64 data (remove prefix if present)
    const base64Data = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Data
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            foodName: { type: Type.STRING },
            nutrition: {
              type: Type.OBJECT,
              properties: {
                calories: { type: Type.NUMBER },
                carbs: { type: Type.NUMBER },
                protein: { type: Type.NUMBER },
                fat: { type: Type.NUMBER },
                fiber: { type: Type.NUMBER },
              },
              required: ["calories", "carbs", "protein", "fat", "fiber"]
            },
            riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            spikeProbability: { type: Type.NUMBER },
            explanation: { type: Type.STRING },
            alternativeSuggestion: { type: Type.STRING },
            stabilizationTips: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            predictedCurve: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  value: { type: Type.NUMBER }
                }
              }
            }
          },
          required: ["foodName", "nutrition", "riskLevel", "spikeProbability", "explanation", "alternativeSuggestion", "stabilizationTips", "predictedCurve"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    const prediction = JSON.parse(resultText) as SpikePrediction;
    return prediction;

  } catch (error) {
    console.error("Gemini Image API Error:", error);
    return {
      riskLevel: 'Medium',
      spikeProbability: 60,
      explanation: "Could not analyze image. Please ensure the food is clearly visible.",
      alternativeSuggestion: "Try entering the food manually.",
      foodName: "Unknown Food",
      nutrition: { calories: 0, carbs: 0, protein: 0, fat: 0, fiber: 0 },
      stabilizationTips: ["Drink water", "Walk after eating"],
      predictedCurve: [
        { time: '0m', value: 100 },
        { time: '10m', value: 115 },
        { time: '20m', value: 130 },
        { time: '30m', value: 140 },
        { time: '40m', value: 135 },
        { time: '50m', value: 125 },
        { time: '60m', value: 115 }
      ]
    };
  }
};