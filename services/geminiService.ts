import { GoogleGenAI, Type } from "@google/genai";
import type { Recipe } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const recipeSchema = {
  type: Type.OBJECT,
  properties: {
    recipeName: { type: Type.STRING, description: "Creative name of the recipe." },
    description: { type: Type.STRING, description: "A short, enticing description of the dish." },
    servings: { type: Type.STRING, description: "Number of servings the recipe makes." },
    prepTime: { type: Type.STRING, description: "Preparation time, e.g., '15 minutes'." },
    cookTime: { type: Type.STRING, description: "Cooking time, e.g., '30 minutes'." },
    ingredients: {
      type: Type.ARRAY,
      description: "List of ingredients required for the recipe, including those provided by the user.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the ingredient." },
          quantity: { type: Type.STRING, description: "Quantity of the ingredient, e.g., '2 cups' or '1 tbsp'." },
        },
        required: ["name", "quantity"],
      },
    },
    instructions: {
      type: Type.ARRAY,
      description: "Step-by-step instructions to prepare the dish.",
      items: { type: Type.STRING },
    },
  },
  required: ["recipeName", "description", "servings", "prepTime", "cookTime", "ingredients", "instructions"],
};

export const generateRecipe = async (ingredients: string[], dietaryNeeds: string): Promise<Recipe> => {
  const prompt = `You are a world-class chef. Create a delicious recipe using the following ingredients: ${ingredients.join(', ')}. 
  The user also has the following dietary preferences or meal type in mind: "${dietaryNeeds}".
  If the user hasn't specified any dietary needs, feel free to be creative.
  Ensure the recipe primarily uses the provided ingredients, but you can assume common pantry staples like salt, pepper, oil, and water are available.
  Generate a complete recipe.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
      },
    });

    const jsonText = response.text.trim();
    const recipeData = JSON.parse(jsonText);

    // Generate image based on the recipe
    const imagePrompt = `A delicious, professionally shot photo of "${recipeData.recipeName}", plated beautifully. High-quality food photography, realistic lighting, and appetizing presentation.`;
    
    const imageResponse = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: imagePrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '16:9',
        },
    });

    const base64ImageBytes: string = imageResponse.generatedImages[0].image.imageBytes;
    const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
    
    return { ...recipeData, imageUrl };

  } catch (error) {
    console.error("Error generating recipe:", error);
    throw new Error("Failed to generate a recipe from the AI. The model might be unable to create a recipe with the given ingredients, or the image could not be generated.");
  }
};