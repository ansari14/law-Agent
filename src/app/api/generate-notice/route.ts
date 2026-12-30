import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

// Stop xelatex if it takes longer than this
const XELATEX_TIMEOUT_MS = 60_000;

const LATEX_SPECIAL_CHARS: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '~': '\\textasciitilde{}',
  '^': '\\textasciicircum{}',
  '&': '\\&',
  '%': '\\%',
  '$': '\\$',
  '#': '\\#',
  '_': '\\_',
  '{': '\\{',
  '}': '\\}',
};

// User input must not be read as LaTeX commands
function escapeLatex(value: unknown): string {
  return String(value ?? '')
    .replace(/[\\~^&%$#_{}]/g, char => LATEX_SPECIAL_CHARS[char])
    .replace(/\s*\r?\n\s*/g, ', ');
}

// LaTeX template for cheque bounce notice
const CHEQUE_BOUNCE_TEMPLATE = `
\\documentclass{article}
\\usepackage[a4paper,margin=1in]{geometry}
\\usepackage{graphicx}
\\usepackage{fancyhdr}
\\usepackage{lastpage}
\\usepackage[shortlabels]{enumitem}
\\usepackage{fontspec}
\\usepackage{xcolor}

\\pagestyle{fancy}
\\fancyhf{}
\\renewcommand{\\headrulewidth}{0pt}
\\fancyfoot[C]{Page \\thepage\\ of \\pageref{LastPage}}

\\begin{document}

\\begin{center}
  \\Large\\textbf{LEGAL NOTICE}
  \\\\[0.5cm]
  \\normalsize\\textbf{Under Section 138 of the Negotiable Instruments Act, 1881}
\\end{center}

\\vspace{1cm}

\\noindent Date: [DATE]

\\vspace{0.5cm}

\\noindent To,\\\\
[DRAWER_NAME]\\\\
[DRAWER_ADDRESS]

\\vspace{0.5cm}

\\noindent Through: [DELIVERY_METHOD]

\\vspace{0.5cm}

\\noindent Subject: Legal Notice for Dishonour of Cheque No. [CHEQUE_NUMBER]

\\vspace{0.5cm}

\\noindent Dear Sir/Madam,

\\vspace{0.5cm}

\\noindent Under instructions from and on behalf of my client [SENDER_NAME], residing at [SENDER_ADDRESS], I hereby serve you with the following legal notice:

\\begin{enumerate}[1.]
  \\item That you had issued Cheque No. [CHEQUE_NUMBER] dated [CHEQUE_DATE] for Rs. [CHEQUE_AMOUNT]/- drawn on [BANK_NAME], [BRANCH_DETAILS] in favor of my client towards [TRANSACTION_PURPOSE].
  
  \\item That when the said cheque was presented for encashment, it was returned by the bank on [BOUNCE_DATE] with the reason "[BOUNCE_REASON]".
  
  \\item That despite repeated requests and reminders, you have failed to make the payment of the said amount.
  
  \\item That by dishonour of the said cheque, you have committed an offence punishable under Section 138 of the Negotiable Instruments Act, 1881.
\\end{enumerate}

\\vspace{0.5cm}

\\noindent TAKE NOTICE that if you do not make the payment of Rs. [CHEQUE_AMOUNT]/- along with interest @ 18% per annum within 15 days of receipt of this notice, my client shall be constrained to initiate criminal proceedings against you under Section 138 of the Negotiable Instruments Act, 1881, besides civil proceedings for recovery, entirely at your risk and costs.

\\vspace{1cm}

\\noindent Yours faithfully,\\\\
[SENDER_NAME]\\\\
[SENDER_EMAIL]\\\\
[SENDER_PHONE]

\\vspace{1cm}

\\begin{center}
  \\small\\textbf{DISCLAIMER}\\\\
  This is a computer-generated notice. Please consult a licensed lawyer before taking any legal action.
\\end{center}

\\end{document}
`;

// LaTeX template for salary recovery notice
const SALARY_RECOVERY_TEMPLATE = `
\\documentclass{article}
\\usepackage[a4paper,margin=1in]{geometry}
\\usepackage{graphicx}
\\usepackage{fancyhdr}
\\usepackage{lastpage}
\\usepackage[shortlabels]{enumitem}
\\usepackage{fontspec}
\\usepackage{xcolor}

\\pagestyle{fancy}
\\fancyhf{}
\\renewcommand{\\headrulewidth}{0pt}
\\fancyfoot[C]{Page \\thepage\\ of \\pageref{LastPage}}

\\begin{document}

\\begin{center}
  \\Large\\textbf{LEGAL NOTICE}
  \\\\[0.5cm]
  \\normalsize\\textbf{For Recovery of Unpaid Salary}
\\end{center}

\\vspace{1cm}

\\noindent Date: [DATE]

\\vspace{0.5cm}

\\noindent To,\\\\
The HR Manager\\\\
[COMPANY_NAME]\\\\
[COMPANY_ADDRESS]

\\vspace{0.5cm}

\\noindent Subject: Legal Notice for Recovery of Unpaid Salary

\\vspace{0.5cm}

\\noindent Dear Sir/Madam,

\\vspace{0.5cm}

\\noindent This is to bring to your notice that I, [EMPLOYEE_NAME] (Employee ID: [EMPLOYEE_ID]), was employed with your organization as [DESIGNATION] in the [DEPARTMENT] department from [JOINING_DATE] [LAST_WORKING_DATE_TEXT].

\\begin{enumerate}[1.]
  \\item That my monthly salary was fixed at Rs. [MONTHLY_SALARY]/- per month.
  
  \\item That your organization has failed to pay my salary for [UNPAID_MONTHS].
  
  \\item That despite multiple verbal and written communications, no action has been taken to release my pending salary.
  
  \\item That by withholding my rightful salary, you have violated the provisions of the Payment of Wages Act, 1936.
\\end{enumerate}

\\vspace{0.5cm}

\\noindent TAKE NOTICE that if the outstanding salary amount is not paid within 15 days of receipt of this notice, I shall be constrained to initiate appropriate legal proceedings before the Labor Commissioner and other appropriate forums, entirely at your risk and costs.

\\vspace{1cm}

\\noindent Yours faithfully,\\\\
[EMPLOYEE_NAME]\\\\
[DESIGNATION]\\\\
Employee ID: [EMPLOYEE_ID]

\\vspace{1cm}

\\begin{center}
  \\small\\textbf{DISCLAIMER}\\\\
  This is a computer-generated notice. Please consult a licensed lawyer before taking any legal action.
\\end{center}

\\end{document}
`;

async function generatePDF(template: string, data: any): Promise<Buffer> {
  const tempDir = path.join(process.cwd(), 'temp');
  const timestamp = Date.now();
  const texFile = path.join(tempDir, `notice_${timestamp}.tex`);
  const pdfFile = path.join(tempDir, `notice_${timestamp}.pdf`);

  // Create temp directory if it doesn't exist
  await fs.mkdir(tempDir, { recursive: true });

  // Replace placeholders in template
  let texContent = template;
  for (const [key, value] of Object.entries(data)) {
    texContent = texContent.replace(new RegExp(`\\[${key}\\]`, 'g'), () => escapeLatex(value));
  }

  // Write .tex file
  await fs.writeFile(texFile, texContent);

  try {
    // Run XeLaTeX twice to generate PDF with proper references
    // nonstopmode: on an error, exit instead of waiting for keyboard input
    const args = ['-interaction=nonstopmode', '-halt-on-error', path.basename(texFile)];
    const options = { cwd: tempDir, timeout: XELATEX_TIMEOUT_MS };
    await execFileAsync('xelatex', args, options);
    await execFileAsync('xelatex', args, options);

    // Read generated PDF
    const pdfContent = await fs.readFile(pdfFile);

    // Clean up temporary files
    const filesToDelete = [
      texFile,
      pdfFile,
      path.join(tempDir, `notice_${timestamp}.aux`),
      path.join(tempDir, `notice_${timestamp}.log`)
    ];
    await Promise.all(filesToDelete.map(file => fs.unlink(file).catch(() => {})));

    return pdfContent;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF');
  }
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const noticeType = formData.get('noticeType') as string;
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    let pdfContent: Buffer;

    if (noticeType === 'cheque_bounce') {
      pdfContent = await generatePDF(CHEQUE_BOUNCE_TEMPLATE, {
        DATE: today,
        SENDER_NAME: formData.get('senderName'),
        SENDER_ADDRESS: formData.get('senderAddress'),
        SENDER_EMAIL: formData.get('senderEmail'),
        SENDER_PHONE: formData.get('senderPhone'),
        CHEQUE_NUMBER: formData.get('chequeNumber'),
        CHEQUE_DATE: new Date(formData.get('chequeDate') as string).toLocaleDateString('en-IN'),
        CHEQUE_AMOUNT: formData.get('chequeAmount'),
        BANK_NAME: formData.get('bankName'),
        BRANCH_DETAILS: formData.get('branchDetails'),
        DRAWER_NAME: formData.get('drawerName'),
        DRAWER_ADDRESS: formData.get('drawerAddress'),
        BOUNCE_DATE: new Date(formData.get('bounceDate') as string).toLocaleDateString('en-IN'),
        BOUNCE_REASON: formData.get('bounceReason'),
        TRANSACTION_PURPOSE: formData.get('transactionPurpose'),
        DELIVERY_METHOD: formData.get('noticeDelivery')
      });
    } else if (noticeType === 'salary_recovery') {
      const lastWorkingDate = formData.get('lastWorkingDate');
      const lastWorkingDateText = lastWorkingDate 
        ? `till ${new Date(lastWorkingDate as string).toLocaleDateString('en-IN')}`
        : 'till date';

      pdfContent = await generatePDF(SALARY_RECOVERY_TEMPLATE, {
        DATE: today,
        EMPLOYEE_NAME: formData.get('employeeName'),
        EMPLOYEE_ID: formData.get('employeeId'),
        DESIGNATION: formData.get('designation'),
        DEPARTMENT: formData.get('department'),
        JOINING_DATE: new Date(formData.get('joiningDate') as string).toLocaleDateString('en-IN'),
        LAST_WORKING_DATE_TEXT: lastWorkingDateText,
        MONTHLY_SALARY: formData.get('monthlySalary'),
        UNPAID_MONTHS: formData.get('unpaidMonths'),
        COMPANY_NAME: formData.get('companyName'),
        COMPANY_ADDRESS: formData.get('companyAddress')
      });
    } else {
      throw new Error('Invalid notice type');
    }

    // Return PDF file
    return new NextResponse(pdfContent, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename=legal_notice.pdf'
      }
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate notice' },
      { status: 500 }
    );
  }
} 