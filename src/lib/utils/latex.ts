import { NoticeCategory } from '@prisma/client';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export interface LatexTemplateData {
  recipientName: string;
  recipientAddress: string;
  subject: string;
  body: string;
  signatureName?: string;
  designation?: string;
  date?: string;
}

export async function generatePDF(category: NoticeCategory, data: LatexTemplateData): Promise<Buffer> {
  try {
    // Create a temporary directory for LaTeX files
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'notice-'));
    const texFile = path.join(tempDir, 'notice.tex');
    
    // Get the template content
    const template = await getLatexTemplate(category);
    
    // Replace placeholders with actual data
    const filledTemplate = fillTemplate(template, data);
    
    // Write the filled template to the temporary file
    await fs.writeFile(texFile, filledTemplate);
    
    // Compile the LaTeX file to PDF
    await execAsync(`cd ${tempDir} && latexmk -pdf notice.tex`);
    
    // Read the generated PDF
    const pdfPath = path.join(tempDir, 'notice.pdf');
    const pdfBuffer = await fs.readFile(pdfPath);
    
    // Clean up temporary files
    await fs.rm(tempDir, { recursive: true });
    
    return pdfBuffer;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF');
  }
}

function fillTemplate(template: string, data: LatexTemplateData): string {
  const escapedData = {
    ...data,
    recipientName: escapeLatex(data.recipientName),
    recipientAddress: escapeLatex(data.recipientAddress),
    subject: escapeLatex(data.subject),
    body: escapeLatex(data.body),
    signatureName: data.signatureName ? escapeLatex(data.signatureName) : '',
    designation: data.designation ? escapeLatex(data.designation) : '',
    date: data.date || new Date().toLocaleDateString('en-IN'),
  };

  return template
    .replace('[DATE]', escapedData.date)
    .replace('[RECIPIENT_NAME]', escapedData.recipientName)
    .replace('[RECIPIENT_ADDRESS]', escapedData.recipientAddress)
    .replace('[SUBJECT]', escapedData.subject)
    .replace('[BODY]', escapedData.body)
    .replace('[SIGNATURE_NAME]', escapedData.signatureName)
    .replace('[DESIGNATION]', escapedData.designation);
}

function escapeLatex(text: string): string {
  return text
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/[&%$#_{}~^]/g, '\\$&')
    .replace(/\[/g, '{[}')
    .replace(/\]/g, '{]}');
}

async function getLatexTemplate(category: NoticeCategory): Promise<string> {
  // TODO: Load template from database or file system
  // For now, return a basic template
  return `
\\documentclass[12pt]{article}
\\usepackage[utf8]{inputenc}
\\usepackage{geometry}
\\usepackage{graphicx}
\\usepackage{datetime}
\\usepackage{fancyhdr}
\\usepackage{lastpage}
\\usepackage{array}
\\usepackage{xcolor}
\\usepackage{hyperref}

\\geometry{
  a4paper,
  left=1in,
  right=1in,
  top=1in,
  bottom=1in
}

\\pagestyle{fancy}
\\fancyhf{}
\\renewcommand{\\headrulewidth}{0pt}
\\fancyfoot[C]{Page \\thepage\\ of \\pageref{LastPage}}

\\begin{document}

% Header with logo (if provided)
\\begin{center}
  \\Large\\textbf{LEGAL NOTICE}
  \\\\[0.5cm]
  \\normalsize
  Date: [DATE]
\\end{center}

% Recipient details
\\begin{tabular}{@{}l@{}}
  To,\\\\
  [RECIPIENT_NAME]\\\\
  [RECIPIENT_ADDRESS]\\\\
\\end{tabular}

\\vspace{1cm}

% Subject
\\textbf{Subject:} [SUBJECT]

\\vspace{0.5cm}

% Body
Dear Sir/Madam,

[BODY]

\\vspace{1cm}

% Signature
\\begin{flushright}
  Yours faithfully,\\\\
  [SIGNATURE_NAME]\\\\
  [DESIGNATION]
\\end{flushright}

\\end{document}
  `;
} 