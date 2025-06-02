'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { NoticeCategory, Question } from '../types/notice';

const categorySchema = z.object({
  category: z.enum(['CRIME', 'CORPORATE', 'BANKING', 'BUSINESS'] as const),
});

export default function NoticeForm() {
  const [step, setStep] = useState<'category' | 'questions' | 'preview'>('category');
  const [category, setCategory] = useState<NoticeCategory | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
  });

  const onSubmit = async (data: any) => {
    if (step === 'category') {
      setCategory(data.category);
      // TODO: Fetch questions for the selected category
      setStep('questions');
    } else if (step === 'questions') {
      // TODO: Generate notice preview
      setStep('preview');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {step === 'category' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Select Notice Category</h2>
            <div className="grid grid-cols-2 gap-4">
              {(['CRIME', 'CORPORATE', 'BANKING', 'BUSINESS'] as const).map((cat) => (
                <label
                  key={cat}
                  className={`
                    p-4 border rounded-lg cursor-pointer
                    ${category === cat ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}
                  `}
                >
                  <input
                    type="radio"
                    {...register('category')}
                    value={cat}
                    className="sr-only"
                    onChange={() => setCategory(cat)}
                  />
                  <div className="font-medium">{cat}</div>
                  <p className="text-sm text-gray-500 mt-1">
                    {getCategoryDescription(cat)}
                  </p>
                </label>
              ))}
            </div>
            {errors.category && (
              <p className="text-red-500 mt-2">{errors.category.message}</p>
            )}
          </div>
        )}

        {step === 'questions' && category && (
          <div>
            <h2 className="text-2xl font-bold mb-4">
              {category} Notice - Required Information
            </h2>
            {/* TODO: Render dynamic questions based on category */}
          </div>
        )}

        {step === 'preview' && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Preview Notice</h2>
            {/* TODO: Show notice preview */}
          </div>
        )}

        <div className="flex justify-between">
          {step !== 'category' && (
            <button
              type="button"
              onClick={() => setStep(step === 'preview' ? 'questions' : 'category')}
              className="px-4 py-2 text-gray-600 border rounded hover:bg-gray-50"
            >
              Back
            </button>
          )}
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {step === 'preview' ? 'Generate Notice' : 'Continue'}
          </button>
        </div>
      </form>
    </div>
  );
}

function getCategoryDescription(category: NoticeCategory): string {
  const descriptions: Record<NoticeCategory, string> = {
    CRIME: 'For criminal matters like theft, fraud, or property damage',
    CORPORATE: 'For corporate disputes, employee misconduct, or contract violations',
    BANKING: 'For loan defaults, banking disputes, or financial matters',
    BUSINESS: 'For business disputes, vendor issues, or commercial matters',
  };
  return descriptions[category];
} 