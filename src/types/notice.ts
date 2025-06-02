export type NoticeCategory = 'CRIME' | 'CORPORATE' | 'BANKING' | 'BUSINESS';

export interface Question {
  id: string;
  text: string;
  type: 'text' | 'date' | 'number' | 'select' | 'file';
  required: boolean;
  options?: string[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
  category: NoticeCategory;
}

export interface Template {
  id: string;
  name: string;
  category: NoticeCategory;
  content: string;
  laws: string[];
  variables: string[];
}

export interface Notice {
  id: string;
  category: NoticeCategory;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  templateId: string;
  data: Record<string, any>;
  status: 'DRAFT' | 'GENERATED' | 'SIGNED' | 'SENT';
  pdfUrl?: string;
  signature?: {
    signedBy: string;
    signedAt: Date;
    signatureUrl: string;
  };
  blockchain?: {
    transactionHash: string;
    timestamp: Date;
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  company?: {
    name: string;
    address: string;
    registrationNumber?: string;
  };
  notices: Notice[];
  createdAt: Date;
  updatedAt: Date;
} 