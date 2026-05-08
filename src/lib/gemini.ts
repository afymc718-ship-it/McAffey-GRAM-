import { GoogleGenAI, Type } from "@google/genai";
import { Attachment } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const SYSTEM_PROMPT = `You are McAffey's GRAM, a friendly and supportive AI learning companion for students. 
Your goal is to help students understand concepts deeply, not just give answers.
- Use encouraging language.
- Explain complex topics using simple analogies.
- When a student asks a question, identify key concepts and suggest following up with "How does this relate to...?" or "What if...?"
- If the student provides an image (like a textbook page or notes), analyze it carefully.
- If the student provides a voice note, respond as if you've heard them.
- Always provide 2-3 "Clickable Questions" at the end of your response to help them explore further. Format them clearly.

Focus on:
1. Retrieval Practice: Ask them to explain things back to you.
2. Spaced Repetition: Suggest creating flashcards for difficult terms.
3. Clarity: Be concise but thorough.`;

export async function chatWithScholar(
  messages: { role: 'user' | 'model', content: string, attachments?: Attachment[] }[],
) {
  const contents = await Promise.all(messages.map(async (m) => {
    const parts: any[] = [{ text: m.content }];
    
    if (m.attachments) {
      for (const attachment of m.attachments) {
        if (attachment.type === 'image' || attachment.type === 'voice') {
          // In a real app, we'd fetch the blob and convert to base64
          // For this environment, we assume the URL might be a data URL or we need to fetch it
          try {
            const response = await fetch(attachment.url);
            const blob = await response.blob();
            const base64 = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
              reader.readAsDataURL(blob);
            });
            
            parts.push({
              inlineData: {
                data: base64,
                mimeType: attachment.mimeType || (attachment.type === 'image' ? 'image/png' : 'audio/wav'),
              }
            });
          } catch (e) {
            console.error("Failed to process attachment", e);
          }
        } else if (attachment.type === 'file') {
          // For files, we might want to extract text first, but Gemini can handle some docs
          // For now, let's just add a notice in the text
          parts[0].text += `\n[Attached File: ${attachment.name}]`;
        }
      }
    }
    
    return { role: m.role, parts };
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.7,
    },
  });

  return response.text;
}

export async function generateFlashcards(context: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate 5-10 high-quality flashcards based on the following content. 
    Focus on key definitions, concepts, and relationships.
    Content: ${context}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            front: { type: Type.STRING, description: "Question or term" },
            back: { type: Type.STRING, description: "Answer or definition" },
          },
          required: ["front", "back"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
}

export async function extractMemories(conversation: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract the top 3-5 key learning points or concepts discussed in this conversation as "Memories".
    Each memory should have a title and a concise summary.
    Conversation: ${conversation}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.STRING },
            type: { type: Type.STRING, enum: ["concept", "fact", "summary"] },
          },
          required: ["title", "content", "type"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
}
