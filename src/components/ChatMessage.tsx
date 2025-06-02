'use client';

import { User, MessageSquare } from 'lucide-react';

interface ChatMessageProps {
  content: string;
  isBot: boolean;
  timestamp: Date;
}

export default function ChatMessage({ content, isBot, timestamp }: ChatMessageProps) {
  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true
    }).format(date);
  };

  return (
    <div className={`flex gap-3 ${isBot ? 'bg-gray-50' : ''} p-4 rounded-lg`}>
      <div className={`flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full ${
        isBot ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
      }`}>
        {isBot ? <MessageSquare className="h-5 w-5" /> : <User className="h-5 w-5" />}
      </div>
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <span className="font-medium">{isBot ? 'Legal Assistant' : 'You'}</span>
          <span className="text-xs text-gray-500">{formatTime(timestamp)}</span>
        </div>
        <div className="prose prose-sm max-w-none">
          <p className="whitespace-pre-wrap">{content}</p>
        </div>
      </div>
    </div>
  );
} 