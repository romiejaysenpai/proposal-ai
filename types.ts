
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
  email: string;
  companyName: string;
  leadName: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  photoFileName?: string;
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

export type View = 'dashboard' | 'proposals' | 'crm' | 'calendar' | 'video-studio' | 'settings' | 'files';

export interface GeneratedVideo {
  id: string;
  prompt: string;
  url: string; // Blob URL
  aspectRatio: '16:9' | '9:16';
  createdAt: string;
}

// Google Auth & AI Studio Types
declare global {
  interface Window {
    google: any;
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