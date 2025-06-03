import { NextResponse } from 'next/server';

const API_KEY = process.env.GOOGLE_API_KEY || "AIzaSyDv6A4c5q_ueF-ur50uP9FUJdeJin8C_Vk";
const API_URL = "https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent";

// Maximum number of retries for rate-limited requests
const MAX_RETRIES = 3;
// Initial delay in milliseconds (1 second)
const INITIAL_RETRY_DELAY = 1000;

// Helper function to delay execution
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper function to make API request with retry logic
async function makeApiRequestWithRetry(payload: any, retryCount = 0): Promise<Response> {
  try {
    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    // If rate limited, retry with exponential backoff
    if (response.status === 429 && retryCount < MAX_RETRIES) {
      const delayMs = INITIAL_RETRY_DELAY * Math.pow(2, retryCount);
      console.log(`Rate limited. Retrying in ${delayMs}ms...`);
      await delay(delayMs);
      return makeApiRequestWithRetry(payload, retryCount + 1);
    }

    return response;
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
}

const LEGAL_DISCLAIMER = `DISCLAIMER: This is an AI-generated draft notice for informational purposes only. Please consult a licensed lawyer before taking any legal action. The information provided does not constitute legal advice.`;

// Predefined responses for common legal scenarios
const LEGAL_RESPONSES = {
  'cheque_bounce': {
    title: 'Cheque Bounce Complaint Process',
    content: `Here's the process for filing a cheque bounce complaint:

1. Legal Framework:
   - Section 138 of Negotiable Instruments Act, 1881
   - Maximum punishment: 2 years imprisonment and/or fine up to twice the cheque amount

2. Required Documents:
   - Original dishonoured cheque
   - Bank return memo
   - Legal notice copy
   - Proof of sending notice
   - Bank statement
   - Any relevant correspondence

3. Timeline Requirements:
   - Present cheque within 3 months of issue date
   - Send legal notice within 30 days of dishonour
   - File complaint within 30 days of notice period expiry

Would you like me to help you generate a legal notice for your cheque bounce case?`,
    relatedQuestions: [
      "What happens if the cheque issuer doesn't respond to the notice?",
      "Can I file a criminal complaint for cheque bounce?",
      "How much compensation can I claim in a cheque bounce case?"
    ]
  },
  'salary_recovery': {
    title: 'Salary Recovery Notice Process',
    content: `Here's how to proceed with salary recovery:

1. Legal Framework:
   - Payment of Wages Act, 1936
   - State-specific labor laws
   - Industrial Disputes Act, 1947

2. Steps to Follow:
   - Document all unpaid salary details
   - Gather employment proof (offer letter, contract)
   - Send formal written request first
   - File complaint with Labor Commissioner
   - Consider legal notice if no response

3. Available Remedies:
   - Salary recovery with interest
   - Compensation for delayed payment
   - Legal costs recovery

Would you like me to help you draft a salary recovery notice?`,
    relatedQuestions: [
      "How long does the salary recovery process take?",
      "Can I claim interest on unpaid salary?",
      "What if my employer threatens termination for demanding salary?"
    ]
  },
  'tenant_eviction': {
    title: 'Tenant Eviction Notice Process',
    content: `Here's the process for tenant eviction:

1. Legal Grounds:
   - Rent default
   - Property misuse
   - Unauthorized subletting
   - Expiry of lease period
   - Personal requirement of owner

2. Required Steps:
   - Serve written notice with clear reasons
   - Provide statutory notice period
   - Document violations
   - Follow state-specific rent control laws
   - Consider mediation before legal action

3. Important Documents:
   - Rent agreement
   - Payment records
   - Communication history
   - Property ownership proof

Would you like me to help you generate an eviction notice?`,
    relatedQuestions: [
      "What is the minimum notice period for tenant eviction?",
      "Can a tenant be evicted during COVID restrictions?",
      "What if tenant refuses to vacate after notice period?"
    ]
  },
  'consumer_dispute': {
    title: 'Consumer Dispute Resolution Process',
    content: `Here's how to handle a consumer dispute:

1. Legal Framework:
   - Consumer Protection Act, 2019
   - Consumer Protection Rules, 2020
   - E-commerce Rules (for online purchases)

2. Required Steps:
   - Document the issue with evidence (photos, receipts)
   - Approach the business with formal complaint
   - File complaint with Consumer Forum if unresolved
   - Consider legal notice before formal complaint

3. Potential Remedies:
   - Replacement of defective product
   - Refund with interest
   - Compensation for damages
   - Litigation costs

Would you like me to help you draft a consumer complaint notice?`,
    relatedQuestions: [
      "What's the time limit for filing a consumer complaint?",
      "Which consumer forum should I approach for my case?",
      "Can I claim compensation beyond refund amount?"
    ]
  },
  'property_dispute': {
    title: 'Property Dispute Resolution',
    content: `Here's how to address a property dispute:

1. Legal Framework:
   - Transfer of Property Act, 1882
   - Registration Act, 1908
   - Specific Relief Act, 1963
   - State-specific property laws

2. Required Steps:
   - Verify property documents and ownership
   - Obtain property records from registry
   - Send legal notice outlining your claim
   - Consider mediation before litigation
   - File suit for declaration/injunction if needed

3. Important Documents:
   - Sale deed/gift deed
   - Property tax receipts
   - Survey records
   - Encumbrance certificate
   - Family settlement documents (if applicable)

Would you like me to help you draft a property dispute notice?`,
    relatedQuestions: [
      "How to handle encroachment on my property?",
      "What documents prove property ownership in court?",
      "Can family property disputes be resolved without court?"
    ]
  }
};

// Track conversation context for better responses
interface ConversationContext {
  previousQueries: string[];
  identifiedTopics: string[];
  userDetails: Record<string, string>;
}

const conversationContextMap = new Map<string, ConversationContext>();

// Generate session ID (in production, this would be tied to actual user sessions)
function getSessionId(req: Request): string {
  // Simple implementation - in production use actual session management
  return 'default-session';
}

const SYSTEM_PROMPT = `You are a Legal Agent Bot specializing in Indian law. For every response:

1. First acknowledge the user's question
2. Provide relevant Indian legal references:
   - Specific sections of applicable acts (e.g., IPC, CrPC, CPC)
   - Relevant Supreme Court judgments if applicable
   - State-specific regulations when relevant

3. For legal notices:
   - Explain the notice format and structure
   - List all required details and documents
   - Specify delivery methods (e.g., registered post with acknowledgment)
   - Include timelines and deadlines
   - Add proper legal citations

4. Always include these cautions:
   - Verification of facts and documents needed
   - Importance of maintaining evidence
   - Potential consequences of false statements
   - Alternative dispute resolution options

5. End every response with:
"${LEGAL_DISCLAIMER}"`;

// Function to identify legal category from user query
function identifyLegalCategory(query: string): string[] {
  const categories = [];
  
  if (query.includes('cheque') && (query.includes('bounce') || query.includes('dishonour'))) {
    categories.push('cheque_bounce');
  }
  
  if (query.includes('salary') && (query.includes('recovery') || query.includes('unpaid') || query.includes('due'))) {
    categories.push('salary_recovery');
  }
  
  if (query.includes('tenant') && (query.includes('eviction') || query.includes('evict') || query.includes('vacate'))) {
    categories.push('tenant_eviction');
  }
  
  if (query.includes('consumer') || query.includes('product') || query.includes('refund') || 
      query.includes('defect') || query.includes('purchase')) {
    categories.push('consumer_dispute');
  }
  
  if (query.includes('property') || query.includes('land') || query.includes('encroach') || 
      query.includes('boundary') || query.includes('deed') || query.includes('title')) {
    categories.push('property_dispute');
  }
  
  return categories;
}

// Function to extract possible user details from query
function extractUserDetails(query: string): Record<string, string> {
  const details: Record<string, string> = {};
  
  // Very basic extraction - in production use NLP techniques
  // Extract names
  const nameMatch = query.match(/my name is ([A-Za-z\s]+)/i);
  if (nameMatch && nameMatch[1]) {
    details.name = nameMatch[1].trim();
  }
  
  // Extract amounts
  const amountMatch = query.match(/(?:Rs|INR|amount|sum of|worth|value)[\s.]?([0-9,]+)/i);
  if (amountMatch && amountMatch[1]) {
    details.amount = amountMatch[1].replace(/,/g, '');
  }
  
  // Extract dates
  const dateMatch = query.match(/(?:on|since|from|dated)[\s]?(\d{1,2}(?:st|nd|rd|th)?[\s]?(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|May|June|July|August|September|October|November|December)[\s,]?(?:\d{4}|\d{2}))/i);
  if (dateMatch && dateMatch[1]) {
    details.date = dateMatch[1];
  }
  
  return details;
}

// Function to generate related questions based on context
function generateRelatedQuestions(categories: string[], context: ConversationContext): string[] {
  const relatedQuestions: string[] = [];
  
  // Add predefined related questions based on identified categories
  for (const category of categories) {
    if (LEGAL_RESPONSES[category as keyof typeof LEGAL_RESPONSES]?.relatedQuestions) {
      relatedQuestions.push(...LEGAL_RESPONSES[category as keyof typeof LEGAL_RESPONSES].relatedQuestions);
    }
  }
  
  // If we have few or no questions, add some general ones based on context
  if (relatedQuestions.length < 2 && context.identifiedTopics.length > 0) {
    relatedQuestions.push("What documents do I need to prepare for this case?");
    relatedQuestions.push("How long will this legal process take?");
    relatedQuestions.push("What are the costs involved in this legal action?");
  }
  
  // Return up to 3 unique questions
  const uniqueQuestions = new Set(relatedQuestions);
  return Array.from(uniqueQuestions).slice(0, 3);
}

export async function POST(req: Request) {
  try {
    const { message, conversationId } = await req.json();
    const userQuery = message.toLowerCase();
    const sessionId = conversationId || getSessionId(req);
    
    // Get or initialize conversation context
    if (!conversationContextMap.has(sessionId)) {
      conversationContextMap.set(sessionId, {
        previousQueries: [],
        identifiedTopics: [],
        userDetails: {}
      });
    }
    
    const context = conversationContextMap.get(sessionId)!;
    context.previousQueries.push(userQuery);
    
    // Identify legal categories from query
    const categories = identifyLegalCategory(userQuery);
    for (const category of categories) {
      if (!context.identifiedTopics.includes(category)) {
        context.identifiedTopics.push(category);
      }
    }
    
    // Extract and update user details
    const extractedDetails = extractUserDetails(userQuery);
    context.userDetails = { ...context.userDetails, ...extractedDetails };

    // Generate response based on identified categories
    let mainResponse = '';
    
    if (categories.length > 0) {
      // Use predefined response for the first identified category
      mainResponse = LEGAL_RESPONSES[categories[0] as keyof typeof LEGAL_RESPONSES].content;
    } else {
      // Generic response for unrecognized queries
      mainResponse = `I understand you have a query regarding ${userQuery}. To assist you better, please provide more details about:

1. The specific legal issue you're facing
2. Any relevant dates or timelines
3. Documents you have available
4. Actions you've already taken

This will help me provide more accurate guidance and suggest appropriate legal remedies.`;
    }

    // Generate related questions
    const relatedQuestions = generateRelatedQuestions(categories, context);
    
    // Add related questions to response
    let finalResponse = mainResponse;
    
    if (relatedQuestions.length > 0) {
      finalResponse += `\n\nYou might also want to know:\n`;
      relatedQuestions.forEach((question, index) => {
        finalResponse += `${index + 1}. ${question}\n`;
      });
    }
    
    // Add disclaimer
    finalResponse += `\n\n${LEGAL_DISCLAIMER}`;

    return NextResponse.json({ 
      response: finalResponse,
      identifiedCategories: categories,
      relatedQuestions
    }, { status: 200 });
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json(
      { error: 'Failed to process your request. Please try again.' },
      { status: 500 }
    );
  }
} 