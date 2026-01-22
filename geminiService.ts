
import { GoogleGenAI, Type } from "@google/genai";
import { Product } from "./types";

// Searches products using Gemini AI to handle complex or abstract queries.
export const searchProductsWithAI = async (query: string, products: Product[]) => {
  // Use the process.env.API_KEY directly and instantiate inside the function as recommended.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `
      Ты — ассистент онлайн-каталога товаров.
      У нас есть следующий список товаров в формате JSON:
      ${JSON.stringify(products.map(p => ({ id: p.id, name: p.name, category: p.category, tags: p.tags, description: p.description })))}

      Пользователь ищет: "${query}"

      Задание:
      1. Проанализируй запрос пользователя. Если он ищет конкретную категорию или товар, верни ID подходящих товаров.
      2. Если запрос абстрактный (например, "что-то для подарка" или "хочу заниматься спортом"), предложи наиболее подходящие варианты.
      3. Верни ответ ТОЛЬКО в формате JSON массива строк (ID товаров).

      Пример ответа: ["1", "3", "5"]
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING
        }
      }
    }
  });

  try {
    // Access response.text as a property, not a method.
    const ids = JSON.parse(response.text || "[]");
    return ids as string[];
  } catch (e) {
    console.error("AI parsing error:", e);
    return [];
  }
};

// Provides a smart recommendation based on current items in the cart.
export const getSmartRecommendation = async (cartItems: Product[], allProducts: Product[]) => {
    if (cartItems.length === 0) return null;

    // Instantiate GoogleGenAI right before the call to ensure the latest API key is used.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          На основе товаров в корзине: ${cartItems.map(i => i.name).join(", ")}
          Выбери ОДИН товар из общего каталога, который лучше всего дополнит покупку.
          Каталог: ${JSON.stringify(allProducts.map(p => ({ id: p.id, name: p.name })))}
          Верни ТОЛЬКО ID товара.
        `,
        config: {
          // Setting thinkingBudget to 0 for faster response in simple tasks.
          thinkingConfig: { thinkingBudget: 0 }
        }
      });
      
      // Access response.text directly (it is a property).
      return response.text?.trim();
}
