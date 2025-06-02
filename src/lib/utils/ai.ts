import { GoogleGenerativeAI } from '@google/generative-ai';
import { NoticeCategory } from '@/types/notice';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface NoticeInput {
  category: NoticeCategory;
  data: Record<string, any>;
}

export async function generateNoticeContent(input: NoticeInput): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
      Generate a professional legal notice in English for the following scenario:
      Category: ${input.category}
      Data: ${JSON.stringify(input.data, null, 2)}

      Requirements:
      1. Follow Indian legal notice format
      2. Cite relevant Indian laws and sections (e.g., IPC sections for criminal matters)
      3. Use formal and professional language
      4. Include all provided data appropriately
      5. Structure the notice with:
         - Date
         - Recipient details
         - Subject line
         - Body with facts and legal basis
         - Demands/relief sought
         - Timeline for compliance
         - Consequences of non-compliance
         - Closing with "Yours faithfully"

      For reference:
      - For Crime category: Include relevant IPC sections
      - For Corporate: Include Companies Act sections
      - For Banking: Include Banking Regulation Act sections
      - For Business: Include Contract Act sections

      Important:
      - Keep the tone professional but firm
      - Clearly state the facts and demands
      - Include a compliance timeline
      - Mention legal consequences
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating notice content:', error);
    throw new Error('Failed to generate notice content');
  }
}

export async function generateQuestions(category: NoticeCategory): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
      Generate a list of questions to gather information for a legal notice in the ${category} category.
      
      Requirements:
      1. Questions should be specific and relevant to the category
      2. Include questions about all necessary details
      3. Format as a JSON array of strings
      4. Each question should be clear and unambiguous
      
      Example format:
      [
        "What is the name of your company?",
        "What is the registered address of your company?",
        ...
      ]
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    try {
      return JSON.parse(text);
    } catch {
      // If JSON parsing fails, try to extract questions from the text
      return text
        .split('\n')
        .filter(line => line.trim().endsWith('?'))
        .map(line => line.trim());
    }
  } catch (error) {
    console.error('Error generating questions:', error);
    throw new Error('Failed to generate questions');
  }
}

export async function suggestLaws(category: NoticeCategory, description: string): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
      Based on the following case description in the ${category} category,
      suggest relevant Indian laws and sections that should be cited in the legal notice.
      
      Description: ${description}
      
      Requirements:
      1. Include specific sections and acts
      2. Provide brief explanations
      3. Format as a JSON array of strings
      4. Focus on most relevant laws
      
      Example format:
      [
        "IPC Section 403 (Criminal Misappropriation of Property)",
        "IPC Section 406 (Criminal Breach of Trust)",
        ...
      ]
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    try {
      return JSON.parse(text);
    } catch {
      // If JSON parsing fails, try to extract laws from the text
      return text
        .split('\n')
        .filter(line => line.includes('Section'))
        .map(line => line.trim());
    }
  } catch (error) {
    console.error('Error suggesting laws:', error);
    throw new Error('Failed to suggest laws');
  }
} 