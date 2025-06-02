'use client';

import { useState } from 'react';

const LEGAL_QUESTIONS = {
  'common_notices': [
    {
      text: 'How to file a cheque bounce complaint?',
      category: 'Banking & Finance'
    },
    {
      text: 'What is the process for salary recovery notice?',
      category: 'Employment'
    },
    {
      text: 'How to send legal notice for tenant eviction?',
      category: 'Property'
    }
  ],
  'employment_law': [
    {
      text: 'Employee absconding with company assets',
      category: 'Employment'
    },
    {
      text: 'Wrongful termination notice format',
      category: 'Employment'
    },
    {
      text: 'Non-payment of salary legal notice',
      category: 'Employment'
    }
  ],
  'property_disputes': [
    {
      text: 'Rent agreement violation notice',
      category: 'Property'
    },
    {
      text: 'Property encroachment complaint',
      category: 'Property'
    },
    {
      text: 'Maintenance dues recovery notice',
      category: 'Property'
    }
  ],
  'consumer_complaints': [
    {
      text: 'Defective product legal notice',
      category: 'Consumer'
    },
    {
      text: 'Service quality complaint format',
      category: 'Consumer'
    },
    {
      text: 'E-commerce refund dispute notice',
      category: 'Consumer'
    }
  ]
};

interface LegalQuestionsProps {
  onQuestionClick: (question: string) => void;
}

export default function LegalQuestions({ onQuestionClick }: LegalQuestionsProps) {
  const [selectedCategory, setSelectedCategory] = useState<keyof typeof LEGAL_QUESTIONS>('common_notices');

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="bg-gray-50 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          Ask about Legal Notices:
        </h2>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {Object.keys(LEGAL_QUESTIONS).map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category as keyof typeof LEGAL_QUESTIONS)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {category.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
            </button>
          ))}
        </div>

        {/* Questions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LEGAL_QUESTIONS[selectedCategory].map((question, index) => (
            <button
              key={index}
              onClick={() => onQuestionClick(question.text)}
              className="text-left p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <p className="text-gray-800 font-medium">{question.text}</p>
                  <span className="text-sm text-gray-500 mt-1">{question.category}</span>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400 mt-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </button>
          ))}
        </div>

        {/* Help Text */}
        <p className="text-sm text-gray-500 mt-6">
          Click on any question to get detailed information about the legal notice process and requirements.
        </p>
      </div>
    </div>
  );
} 