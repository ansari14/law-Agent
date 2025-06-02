'use client';

import { useState, useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

// Utility function to generate unique IDs
const generateUniqueId = (() => {
  let counter = 0;
  return () => `${Date.now()}-${counter++}`;
})();

interface Message {
  id: string;
  content: string;
  isBot: boolean;
  timestamp: Date;
}

const INITIAL_MESSAGE = `Hi! I'm your Legal Agent Bot. I can help you with legal queries and notice drafting. Feel free to ask any questions about legal matters or tell me what kind of legal notice you need help with.

I can assist you with various legal matters including but not limited to:
- Legal notice drafting
- Understanding your legal rights
- Legal procedures and requirements
- Corporate and business law
- Criminal matters
- Civil disputes

How can I help you today?`;

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: generateUniqueId(),
      content: INITIAL_MESSAGE,
      isBot: true,
      timestamp: new Date(),
    },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleUserMessage = async (content: string) => {
    if (isProcessing) return; // Prevent multiple submissions while processing

    const newMessage: Message = {
      id: generateUniqueId(),
      content,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messages.slice(-5).concat(newMessage),
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: generateUniqueId(),
          content: data.content,
          isBot: true,
          timestamp: new Date(data.timestamp),
        },
      ]);
    } catch (error) {
      console.error('Error processing message:', error);
      setError(error instanceof Error ? error.message : 'Failed to process message');
      setMessages((prev) => [
        ...prev,
        {
          id: generateUniqueId(),
          content: "I apologize, but I encountered an error. Please try asking your question again.",
          isBot: true,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {messages.map((message) => (
            <ChatMessage key={message.id} {...message} />
          ))}
          {error && (
            <div className="text-red-500 text-sm p-4 bg-red-50 rounded-lg m-4">
              Error: {error}
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>
      <div className="border-t">
        <div className="max-w-4xl mx-auto">
          <ChatInput
            onSend={handleUserMessage}
            disabled={isProcessing}
            placeholder={isProcessing ? "Please wait..." : "Type your message..."}
          />
        </div>
      </div>
    </div>
  );
} 