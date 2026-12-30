import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NoticeCategory } from '@/types/notice';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { category, data } = body;

    if (!category || !data) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate category
    const validCategories: NoticeCategory[] = ['CRIME', 'CORPORATE', 'BANKING', 'BUSINESS'];
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: 'Invalid notice category' },
        { status: 400 }
      );
    }

    // TODO: Get template for category
    const template = await getTemplateForCategory(category);

    // Use Gemini to generate dynamic content
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `
      Generate a legal notice for the following scenario:
      Category: ${category}
      Data: ${JSON.stringify(data, null, 2)}
      Template: ${template}
      
      Please ensure the notice:
      1. Follows Indian legal format
      2. Cites relevant laws and sections
      3. Is professional and formal in tone
      4. Includes all provided data appropriately
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // TODO: Convert to PDF using LaTeX
    // TODO: Store notice in database
    // TODO: Add digital signature if provided

    return NextResponse.json({
      success: true,
      notice: text,
      // pdfUrl: generatedPdfUrl,
    });
  } catch (error) {
    console.error('Error generating notice:', error);
    return NextResponse.json(
      { error: 'Failed to generate notice' },
      { status: 500 }
    );
  }
}

async function getTemplateForCategory(category: NoticeCategory): Promise<string> {
  // TODO: Implement template retrieval from database
  const templates: Record<NoticeCategory, string> = {
    CRIME: `
LEGAL NOTICE
[Date]

To,
[Recipient Name]
[Address]

Subject: Legal Notice for [Specific Crime]

Dear Sir/Madam,

Under instructions from and on behalf of my client [Client Name], I hereby serve you with the following legal notice:

1. [Facts of the case]
2. [Relevant IPC Sections]
3. [Demands/Relief sought]

You are hereby called upon to [specific demands] within 7 days of receipt of this notice, failing which my client shall be constrained to initiate appropriate legal proceedings against you, civil and/or criminal, at your risk as to costs and consequences.

Yours faithfully,
[Lawyer Name]
Advocate
    `,
    CORPORATE: '/* Template for corporate notices */',
    BANKING: '/* Template for banking notices */',
    BUSINESS: '/* Template for business notices */',
  };

  return templates[category];
} 