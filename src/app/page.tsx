'use client';

import { useState } from 'react';
import ChatMessage from '@/components/ChatMessage';
import ChatInput from '@/components/ChatInput';
import LegalQuestions from '@/components/LegalQuestions';
import DynamicLegalForm from '@/components/DynamicLegalForm';

interface Message {
  content: string;
  isBot: boolean;
  timestamp: Date;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      content: 'Hello! I am your Legal Assistant. I can help you with various legal notices and documents. Please select a topic or ask your question.',
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [activeForm, setActiveForm] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingNotice, setIsGeneratingNotice] = useState(false);
  const [relatedQuestions, setRelatedQuestions] = useState<string[]>([]);

  const handleSend = async (message: string) => {
    // Add user message
    setMessages(prev => [...prev, {
      content: message,
      isBot: false,
      timestamp: new Date()
    }]);

    setIsLoading(true);
    setRelatedQuestions([]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message,
          conversationId: 'user-session-id' // In a real app, generate or get from cookies/session
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      // Add bot response
      setMessages(prev => [...prev, {
        content: data.response || 'I apologize, but I encountered an error. Please try rephrasing your question.',
        isBot: true,
        timestamp: new Date()
      }]);

      // Store related questions if available
      if (data.relatedQuestions && data.relatedQuestions.length > 0) {
        setRelatedQuestions(data.relatedQuestions);
      }

      // Show appropriate form based on identified categories
      if (data.identifiedCategories && data.identifiedCategories.includes('cheque_bounce')) {
        setActiveForm('cheque_bounce');
      } else if (data.identifiedCategories && data.identifiedCategories.includes('salary_recovery')) {
        setActiveForm('salary_recovery');
      } else if (data.identifiedCategories && data.identifiedCategories.includes('tenant_eviction')) {
        setActiveForm('tenant_eviction');
      } else if (data.identifiedCategories && data.identifiedCategories.includes('consumer_dispute')) {
        setActiveForm('consumer_dispute');
      } else if (data.identifiedCategories && data.identifiedCategories.includes('property_dispute')) {
        setActiveForm('property_dispute');
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        content: 'I apologize, but I encountered a technical error. Please try again in a moment.',
        isBot: true,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuestionClick = (question: string) => {
    handleSend(question);
  };

  const handleFormSubmit = async (data: FormData) => {
    setIsGeneratingNotice(true);
    try {
      const response = await fetch('/api/generate-notice', {
        method: 'POST',
        body: data
      });

      if (!response.ok) {
        throw new Error('Failed to generate notice');
      }

      // Convert response to blob
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'legal_notice.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Add success message
      setMessages(prev => [...prev, {
        content: `✅ Legal notice has been generated and downloaded successfully.

Need anything else? Feel free to:
1. Ask another question
2. Generate a different notice
3. Get information about other legal matters`,
        isBot: true,
        timestamp: new Date()
      }]);

      setActiveForm(null);
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        content: 'I apologize, but I encountered an error generating the notice. Please check your inputs and try again.',
        isBot: true,
        timestamp: new Date()
      }]);
    } finally {
      setIsGeneratingNotice(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
              Legal Assistant
            </div>
            <h1 className="text-xl font-semibold text-gray-800">Notice Generation Bot</h1>
          </div>
          <nav className="flex items-center space-x-4">
            <a href="/notice" className="text-blue-600 hover:text-blue-800 font-medium">Create Notice</a>
            <a href="#" className="text-gray-600 hover:text-gray-900">About</a>
            <a href="#" className="text-gray-600 hover:text-gray-900">Contact</a>
          </nav>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Legal Questions Section */}
        <LegalQuestions onQuestionClick={handleQuestionClick} />

        {/* Chat Section */}
        <div className="bg-white rounded-lg shadow-lg mb-20 mt-8">
          <div className="h-[600px] overflow-y-auto p-4">
            {messages.map((message, index) => (
              <ChatMessage
                key={index}
                content={message.content}
                isBot={message.isBot}
                timestamp={message.timestamp}
              />
            ))}
            {isLoading && (
              <div className="flex items-center space-x-2 p-4">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100" />
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200" />
              </div>
            )}
            
            {/* Related Questions */}
            {relatedQuestions.length > 0 && !isLoading && (
              <div className="mt-4 mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Related Questions:</p>
                <div className="flex flex-col space-y-2">
                  {relatedQuestions.map((question, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuestionClick(question)}
                      className="text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-700 text-sm transition-colors"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Dynamic Form Section */}
          {activeForm && (
            <div className="border-t border-gray-100 p-4">
              <DynamicLegalForm
                noticeType={activeForm}
                onSubmit={handleFormSubmit}
                isSubmitting={isGeneratingNotice}
              />
            </div>
          )}

          {/* Chat Input */}
          <div className="border-t border-gray-100">
            <ChatInput
              onSend={handleSend}
              disabled={isLoading}
              placeholder="Type your legal query here..."
            />
          </div>
        </div>
      </div>
    </main>
  );
}
