import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface ChequeBounceData {
  senderName: string;
  senderAddress: string;
  senderCity: string;
  issuerName: string;
  issuerAddress: string;
  chequeNumber: string;
  chequeDate: string;
  chequeAmount: string;
  chequeAmountInWords: string;
  bankName: string;
  purposeOfCheque: string;
  presentmentDate: string;
  bounceReason: string;
  interestRate: string;
  legalCharges: string;
  totalAmount: string;
}

export async function generateChequeBounceNotice(data: ChequeBounceData): Promise<string> {
  try {
    // Create temp directory if it doesn't exist
    const tempDir = path.join(process.cwd(), 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir);
    }

    // Read the LaTeX template
    const templatePath = path.join(process.cwd(), 'src/templates/ChequeBounceNotice.tex');
    let template = fs.readFileSync(templatePath, 'utf-8');

    // Replace placeholders with actual data
    Object.entries(data).forEach(([key, value]) => {
      template = template.replace(new RegExp(`{{${key}}}`, 'g'), value);
    });

    // Write the populated template to a temporary file
    const tempTexFile = path.join(tempDir, 'notice.tex');
    fs.writeFileSync(tempTexFile, template);

    // Generate PDF using XeLaTeX
    await execAsync(`xelatex -output-directory ${tempDir} ${tempTexFile}`);

    // Path to the generated PDF
    const pdfPath = path.join(tempDir, 'notice.pdf');

    // Verify PDF was generated
    if (!fs.existsSync(pdfPath)) {
      throw new Error('PDF generation failed');
    }

    return pdfPath;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}

// Helper function to convert number to words
export function numberToWords(num: number): string {
  const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  const teens = ['Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convert(n: number): string {
    if (n < 11) return units[n];
    if (n < 20) return teens[n - 11];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + units[n % 10] : '');
    if (n < 1000) return units[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' and ' + convert(n % 100) : '');
    if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '');
    if (n < 10000000) return convert(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 ? ' ' + convert(n % 100000) : '');
    return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 ? ' ' + convert(n % 10000000) : '');
  }

  return convert(num);
}

// Helper function to calculate total amount including interest
export function calculateTotalAmount(
  principal: number,
  interestRate: number,
  daysElapsed: number,
  legalCharges: number
): number {
  const interest = (principal * interestRate * daysElapsed) / (100 * 365);
  return principal + interest + legalCharges;
} 