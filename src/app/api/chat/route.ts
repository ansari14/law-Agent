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

Would you like me to help you generate a legal notice for your cheque bounce case?`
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

Would you like me to help you draft a salary recovery notice?`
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

Would you like me to help you generate an eviction notice?`
  }
};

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

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    const userQuery = message.toLowerCase();

    // Check for specific legal scenarios
    let response = '';

    if (userQuery.includes('cheque') && (userQuery.includes('bounce') || userQuery.includes('dishonour'))) {
      response = LEGAL_RESPONSES.cheque_bounce.content;
    }
    else if (userQuery.includes('salary') && (userQuery.includes('recovery') || userQuery.includes('unpaid'))) {
      response = LEGAL_RESPONSES.salary_recovery.content;
    }
    else if (userQuery.includes('tenant') && (userQuery.includes('eviction') || userQuery.includes('evict'))) {
      response = LEGAL_RESPONSES.tenant_eviction.content;
    }
    else {
      // Generic response for unrecognized queries
      response = `I understand you have a query regarding ${userQuery}. To assist you better, please provide more details about:

1. The specific legal issue you're facing
2. Any relevant dates or timelines
3. Documents you have available
4. Actions you've already taken

This will help me provide more accurate guidance and suggest appropriate legal remedies.`;
    }

    return NextResponse.json({ response }, { status: 200 });
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json(
      { error: 'Failed to process your request. Please try again.' },
      { status: 500 }
    );
  }
} 