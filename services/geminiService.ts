
import { GoogleGenAI, Type } from "@google/genai";
import { TaskEstimation } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const estimateTaskFare = async (
  description: string,
  location: string,
  isScheduled: boolean
): Promise<TaskEstimation> => {
  try {
    const prompt = `
      You are an expert logistics and service pricer for the Indian market (cities like Bangalore, Mumbai, Delhi).
      Analyze the following user task request and provide a cost estimation.
      
      Task: "${description}"
      Location context: "${location}"
      Is Scheduled for later: ${isScheduled}

      Currency: Indian Rupee (INR).
      
      Consider:
      - Travel distance implied (local vs cross-city).
      - Effort required (waiting in line, heavy lifting, skill).
      - Time of day/traffic (implied).
      - Base fare for any service is typically ₹50.
      
      Return a JSON object with:
      - estimatedBaseFare: A realistic number in INR.
      - difficulty: 'Low', 'Medium', or 'High'.
      - reasoning: A short explanation of the price (max 1 sentence).
      - estimatedDurationMinutes: Estimated time to complete in minutes.
      - suggestedSkill: The primary skill required. Choose ONE from: ['Electrician', 'Plumber', 'Carpenter', 'Cleaner', 'Driver', 'Delivery', 'Cook', 'General'].
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedBaseFare: { type: Type.NUMBER },
            difficulty: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            reasoning: { type: Type.STRING },
            estimatedDurationMinutes: { type: Type.NUMBER },
            suggestedSkill: { type: Type.STRING, enum: ['Electrician', 'Plumber', 'Carpenter', 'Cleaner', 'Driver', 'Delivery', 'Cook', 'General'] }
          },
          required: ["estimatedBaseFare", "difficulty", "reasoning", "estimatedDurationMinutes", "suggestedSkill"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as TaskEstimation;
    }
    
    throw new Error("No data returned from Gemini");
  } catch (error) {
    console.error("Gemini Estimation Error:", error);
    // Fallback if API fails
    return {
      estimatedBaseFare: 100,
      difficulty: 'Medium',
      reasoning: 'Estimation service unavailable, using standard base rate.',
      estimatedDurationMinutes: 60,
      suggestedSkill: 'General'
    };
  }
};
