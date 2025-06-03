'use client';

import { useState } from 'react';
import DynamicLegalForm from '@/components/DynamicLegalForm';

export default function NoticePage() {
  const [noticeType, setNoticeType] = useState<'cheque_bounce' | 'salary_recovery'>('cheque_bounce');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    
    try {
      // In a real app, you might submit this to an API
      console.log('Form submitted:', Object.fromEntries(formData));
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-center mb-8">Legal Notice Generator</h1>
      
      <div className="max-w-4xl mx-auto mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notice Type
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setNoticeType('cheque_bounce')}
            className={`p-4 border rounded-lg text-left ${
              noticeType === 'cheque_bounce' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            }`}
          >
            <div className="font-medium">Cheque Bounce Notice</div>
            <p className="text-sm text-gray-500 mt-1">
              For dishonored cheque recovery as per Negotiable Instruments Act
            </p>
          </button>
          
          <button
            type="button"
            onClick={() => setNoticeType('salary_recovery')}
            className={`p-4 border rounded-lg text-left ${
              noticeType === 'salary_recovery' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            }`}
          >
            <div className="font-medium">Salary Recovery Notice</div>
            <p className="text-sm text-gray-500 mt-1">
              For recovery of unpaid salary as per labor laws
            </p>
          </button>
        </div>
      </div>
      
      <DynamicLegalForm 
        noticeType={noticeType}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
} 