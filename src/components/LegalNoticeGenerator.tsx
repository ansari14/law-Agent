'use client';

import React, { useRef, useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import QRCode from 'react-qr-code';

interface LegalNoticeGeneratorProps {
  noticeData: any;
  noticeType: string;
}

export default function LegalNoticeGenerator({ noticeData, noticeType }: LegalNoticeGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const noticeRef = useRef<HTMLDivElement>(null);
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  const generatePDF = async () => {
    if (!noticeRef.current) return;
    
    setIsGenerating(true);
    
    try {
      const canvas = await html2canvas(noticeRef.current, {
        scale: 2,
        logging: false,
        useCORS: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 30;
      
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`${noticeType.replace('_', '-')}-notice.pdf`);
      
      // Show payment QR after successful download
      setShowPayment(true);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Get the fee amount based on notice type
  const getFeeAmount = () => {
    switch (noticeType) {
      case 'cheque_bounce':
        return 1499;
      case 'salary_recovery':
        return 999;
      default:
        return 799;
    }
  };

  // Determine which notice template to render based on noticeType
  const renderNoticeTemplate = () => {
    switch (noticeType) {
      case 'cheque_bounce':
        return renderChequeBounceNotice();
      case 'salary_recovery':
        return renderSalaryRecoveryNotice();
      default:
        return <div>No template available for this notice type</div>;
    }
  };

  const renderChequeBounceNotice = () => {
    if (!noticeData) return null;
    
    const {
      senderName, 
      senderAddress, 
      senderEmail,
      drawerName,
      drawerAddress,
      chequeNumber,
      chequeDate,
      chequeAmount,
      bankName,
      bounceDate,
      bounceReason,
      transactionPurpose,
      priorNotice = "No prior notice sent"
    } = noticeData;
    
    const today = new Date().toISOString().split('T')[0];
    
    return (
      <div className="bg-white p-8 max-w-4xl mx-auto">
        <div className="text-center border-b-2 border-black pb-2 mb-8">
          <h1 className="text-2xl font-bold uppercase">LEGAL NOTICE</h1>
        </div>
        
        <div className="mb-6">
          <p className="mb-2">Issued by: {senderName}</p>
          <p className="mb-2">{senderAddress}</p>
          <p className="mb-2">Email: {senderEmail}</p>
          <p className="mb-2">Date: {formatDate(today)}</p>
        </div>
        
        <div className="mb-6">
          <p className="font-bold mb-3">To</p>
          <p className="mb-2">{drawerName}</p>
          <p className="mb-2">{drawerAddress}</p>
        </div>
        
        <div className="mb-6">
          <p className="font-bold mb-3">Subject: Legal Notice under Section 138 of the Negotiable Instruments Act, 1881 for Dishonour of Cheque</p>
          <p className="mb-3">Dear {drawerName},</p>
          
          <p className="mb-3">
            This legal notice is issued to you on behalf of {senderName}, having its address at {senderAddress}, in connection with the dishonour of a cheque issued by you.
          </p>
          
          <p className="mb-3">
            It has come to our attention that you issued a cheque bearing number {chequeNumber}, drawn on {bankName}, dated {formatDate(chequeDate)}, for an amount of Rs. {chequeAmount} in favor of {senderName}. The said cheque was presented for payment on {formatDate(bounceDate)}, but it was returned unpaid by your bank with the reason "{bounceReason}".
          </p>
          
          <p className="mb-3">
            The dishonour of the cheque constitutes an offence under Section 138 of the Negotiable Instruments Act, 1881, as it was returned unpaid due to insufficiency of funds or other reasons attributable to you. As per the provisions of the Act, you are liable to make the payment of the cheque amount along with any applicable interest or penalties.
          </p>
          
          <p className="mb-3">You are hereby directed to:</p>
          <ol className="list-decimal pl-6 mb-3">
            <li className="mb-2">Pay the amount of Rs. {chequeAmount} within 15 (fifteen) days from the receipt of this notice.</li>
            <li className="mb-2">Include any additional interest or penalties as specified: Interest at 12% per annum.</li>
          </ol>
          
          <p className="mb-3">
            Failure to comply with this notice within the stipulated period will compel us to initiate legal proceedings against you under Section 138 read with Section 142 of the Negotiable Instruments Act, 1881. This may result in criminal prosecution, including imprisonment for a term which may extend to two years, or with a fine which may extend to twice the amount of the cheque, or both. You will also be liable for all legal costs and consequences arising therefrom.
          </p>
          
          <p className="mb-3">
            Prior Notice Details: {priorNotice}
          </p>
          
          <p className="mb-3">
            This notice is issued without prejudice to any other rights and remedies available to {senderName} under the law.
          </p>
        </div>
        
        <div className="text-center mt-10">
          <p>Issued by {senderName}</p>
        </div>
      </div>
    );
  };

  const renderSalaryRecoveryNotice = () => {
    if (!noticeData) return null;
    
    const {
      employeeName,
      employeeId,
      designation,
      department,
      joiningDate,
      lastWorkingDate,
      monthlySalary,
      unpaidMonths,
      companyName,
      companyAddress,
      hrEmail
    } = noticeData;
    
    const today = new Date().toISOString().split('T')[0];
    
    return (
      <div className="bg-white p-8 max-w-4xl mx-auto">
        <div className="text-center border-b-2 border-black pb-2 mb-8">
          <h1 className="text-2xl font-bold uppercase">LEGAL NOTICE</h1>
        </div>
        
        <div className="mb-6">
          <p className="mb-2">Issued by: {employeeName}</p>
          <p className="mb-2">Employee ID: {employeeId}</p>
          <p className="mb-2">Designation: {designation}</p>
          <p className="mb-2">Department: {department}</p>
          <p className="mb-2">Date: {formatDate(today)}</p>
        </div>
        
        <div className="mb-6">
          <p className="font-bold mb-3">To</p>
          <p className="mb-2">{companyName}</p>
          <p className="mb-2">{companyAddress}</p>
          <p className="mb-2">Email: {hrEmail}</p>
        </div>
        
        <div className="mb-6">
          <p className="font-bold mb-3">Subject: Legal Notice for Recovery of Unpaid Salary</p>
          <p className="mb-3">Dear Sir/Madam,</p>
          
          <p className="mb-3">
            This legal notice is issued to you on behalf of {employeeName}, having been employed with your organization as {designation} in {department} department, in connection with the non-payment of salary.
          </p>
          
          <p className="mb-3">
            I joined your organization on {formatDate(joiningDate)} 
            {lastWorkingDate ? `and my last working day was ${formatDate(lastWorkingDate)}` : 'and continue to be employed'}.
            As per my employment contract, I am entitled to a monthly salary of Rs. {monthlySalary}.
          </p>
          
          <p className="mb-3">
            However, despite rendering services diligently, I have not received my salary for the following periods: {unpaidMonths}.
            The total unpaid amount due to me is Rs. {(parseInt(monthlySalary) * unpaidMonths.split(',').length).toString()}.
          </p>
          
          <p className="mb-3">
            Non-payment of salary is a violation of the Payment of Wages Act, 1936, and other applicable labor laws. It also constitutes a breach of the employment contract between us.
          </p>
          
          <p className="mb-3">You are hereby directed to:</p>
          <ol className="list-decimal pl-6 mb-3">
            <li className="mb-2">Pay the full amount of unpaid salary within 15 (fifteen) days from the receipt of this notice.</li>
            <li className="mb-2">Include any applicable interest at the rate of 12% per annum on the delayed payment.</li>
          </ol>
          
          <p className="mb-3">
            Failure to comply with this notice within the stipulated period will compel me to initiate appropriate legal proceedings against your organization, which may include but are not limited to filing a complaint with the Labor Commissioner, approaching the appropriate court of law, and seeking additional compensation for the mental agony and financial hardship caused due to the delay in payment.
          </p>
          
          <p className="mb-3">
            This notice is issued without prejudice to any other rights and remedies available to me under the law.
          </p>
        </div>
        
        <div className="text-center mt-10">
          <p>Yours faithfully,</p>
          <p className="mt-5">{employeeName}</p>
        </div>
      </div>
    );
  };

  // Payment QR component
  const PaymentQR = () => {
    const amount = getFeeAmount();
    const paymentData = `upi://pay?pa=legalnotice@upi&pn=LegalNoticeFee&am=${amount}&cu=INR&tn=Notice_${noticeType}`;
    
    return (
      <div className="mt-8 p-6 bg-white rounded-lg shadow-lg max-w-md mx-auto text-center">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Complete Payment</h3>
        <p className="text-gray-600 mb-6">Scan the QR code to proceed with payment for your legal notice</p>
        
        <div className="bg-white p-4 rounded-lg inline-block mb-4 border">
          <QRCode 
            value={paymentData}
            size={200}
            level="H"
          />
        </div>
        
        <div className="mb-6">
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Notice Type:</span>
            <span className="font-medium">{noticeType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Fee Amount:</span>
            <span className="font-medium text-green-700">₹{amount}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-600">Transaction ID:</span>
            <span className="font-medium">{Math.random().toString(36).substring(2, 10).toUpperCase()}</span>
          </div>
        </div>
        
        <div className="flex flex-col space-y-3">
          <button 
            className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium flex justify-center items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            I've Completed the Payment
          </button>
          <button 
            className="w-full py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            onClick={() => setShowPayment(false)}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  };
  
  return (
    <div className="mb-10">
      {!showPayment ? (
        <>
          <div ref={noticeRef} className="p-8 bg-white border shadow-lg my-6">
            <div className="flex justify-between text-gray-500 text-sm mb-4">
              <div>Legal Notice</div>
              <div>Page 1 of 1</div>
            </div>
            {renderNoticeTemplate()}
          </div>
          
          <div className="flex justify-center mt-6">
            <button
              onClick={generatePDF}
              disabled={isGenerating}
              className={`px-6 py-3 rounded-lg text-white font-medium flex items-center space-x-2 ${
                isGenerating ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                  </svg>
                  <span>Download PDF</span>
                </>
              )}
            </button>
          </div>
        </>
      ) : (
        <PaymentQR />
      )}
    </div>
  );
} 