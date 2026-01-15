
export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Proposal Sent' | 'Closed';

export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  addedAt: string;
  status: LeadStatus;
  notes?: string;
  phone?: string;
}

export enum ProposalStatus {
  DRAFT = 'Draft',
  SENT = 'Sent',
  ACCEPTED = 'Accepted',
  REJECTED = 'Rejected'
}

export enum SubscriptionPlan {
  STARTER = 'Starter',
  PRO = 'Pro',
  ENTERPRISE = 'Enterprise'
}

export interface SubscriptionInfo {
  plan: SubscriptionPlan;
  proposalsUsed: number;
  proposalsLimit: number;
  renewalDate: string;
}

export interface Proposal {
  id: string; // Internal ID
  presentationId: string; // Visible ID from Webhook
  leadName: string; // Client Name
  email: string; // Client Email
  company: string;
  url: string; // Proposal Url
  status: ProposalStatus;
  transcriptId?: string;
  createdAt: string; // Generated At
}

export interface WebhookPayload {
  transcriptId: string;
  email: string; // This is the review email (recipient)
  leadEmail?: string; // This is the actual lead's email for CRM
  recipientEmail: string;
  companyName: string;
  leadName: string;
  userId?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  photoFileName?: string;
  subscription?: SubscriptionInfo;
  paymentId?: string;
  paymentStatus?: string;
  paymentUpdatedAt?: any;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  currency: string;
  status: string;
  created: any;
  payment_method_types: string[];
  receipt_url?: string;
  invoice?: string;
}

export interface FileRecord {
  id: string;
  name: string;
  url: string;
  path: string; // Storage path
  size: number;
  type: string;
  createdAt: string;
  notes?: string;
  aiSummary?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string; // ISO string
  end: string;   // ISO string
  type: 'call' | 'meeting' | 'deadline';
  attendees: string[];
  link?: string;
}

export interface EmailAttachment {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
}

export interface Email {
  id: string;
  threadId: string;
  sender: string;
  subject: string;
  snippet: string;
  date: string;
  isRead: boolean;
  body?: string; // HTML content
  attachments: EmailAttachment[];
}

export type View = 'dashboard' | 'proposals' | 'crm' | 'calendar' | 'settings' | 'files' | 'email' | 'contracts';

export interface GeneratedVideo {
  id: string;
  prompt: string;
  url: string; // Blob URL
  aspectRatio: '16:9' | '9:16';
  createdAt: string;
}

declare global {
  // AIStudio interface definition for handling API keys in Gemini models.
  // Defining it inside declare global ensures consistency across the environment.
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    google: any;
    // Fix: Restored the optional modifier to resolve "All declarations of 'aistudio' must have identical modifiers".
    // Global properties that are injected at runtime should be marked as optional to avoid conflicts with other environment declarations.
    aistudio?: AIStudio;
  }
}

export interface GoogleOAuthToken {
  access_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
}

export interface WorkspaceConnection {
  isConnected: boolean;
  scopes: string[];
  lastSynced?: string;
  services: {
    calendar: boolean;
    docs: boolean;
    slides: boolean;
    drive: boolean;
    gmail: boolean;
    sheets: boolean;
  };
}
