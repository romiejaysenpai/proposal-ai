
import { CalendarEvent, Email, EmailAttachment } from '../types';

const STORAGE_KEY_TOKEN = 'call2proposal_token';

// Helper to decode Base64URL to string
const decodeEmailBody = (data: string): string => {
  try {
    const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
    return decodeURIComponent(escape(window.atob(base64)));
  } catch (e) {
    console.warn("Failed to decode email body", e);
    return '';
  }
};

const extractBody = (payload: any): string => {
  let body = '';
  
  // Strategy: Prefer HTML, fallback to Plain Text.
  // Check parts recursively
  const findPart = (parts: any[], mimeType: string): any => {
    for (const part of parts) {
       if (part.mimeType === mimeType) return part;
       if (part.parts) {
         const found = findPart(part.parts, mimeType);
         if (found) return found;
       }
    }
    return null;
  };

  if (payload.parts) {
     const htmlPart = findPart(payload.parts, 'text/html');
     if (htmlPart && htmlPart.body && htmlPart.body.data) {
        return decodeEmailBody(htmlPart.body.data);
     }
     const textPart = findPart(payload.parts, 'text/plain');
     if (textPart && textPart.body && textPart.body.data) {
        return decodeEmailBody(textPart.body.data);
     }
  } else if (payload.body && payload.body.data) {
     return decodeEmailBody(payload.body.data);
  }

  return '';
};

const extractAttachments = (payload: any): EmailAttachment[] => {
  const attachments: EmailAttachment[] = [];
  
  const traverse = (parts: any[]) => {
    if (!parts) return;
    parts.forEach(part => {
      // Check if part is an attachment (has filename and body.attachmentId)
      if (part.filename && part.filename.length > 0 && part.body && part.body.attachmentId) {
        attachments.push({
          id: part.body.attachmentId,
          filename: part.filename,
          mimeType: part.mimeType,
          size: part.body.size || 0
        });
      }
      if (part.parts) {
        traverse(part.parts);
      }
    });
  };

  if (payload.parts) {
    traverse(payload.parts);
  }

  return attachments;
};

export const workspaceService = {
  getAccessToken: (): string | null => {
    const tokenStr = localStorage.getItem(STORAGE_KEY_TOKEN);
    if (!tokenStr) return null;
    try {
      const token = JSON.parse(tokenStr);
      // Check if token is expired
      if (token.expiry_timestamp && Date.now() > token.expiry_timestamp) {
        return null;
      }
      return token.access_token;
    } catch {
      return null;
    }
  },

  getCalendarEvents: async (): Promise<CalendarEvent[]> => {
    const token = workspaceService.getAccessToken();
    
    // If we are in "Demo Mode" or have no token, return mock data immediately
    if (!token || token === 'mock-token') {
      console.log("Using Mock Calendar Data (Demo Mode)");
      return workspaceService.getMockEvents();
    }

    try {
      // Fetch next 10 events, ordered by start time
      const response = await fetch(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=20&orderBy=startTime&singleEvents=true&timeMin=' + new Date().toISOString(), 
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Calendar API Error: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.items) return [];

      return data.items.map((item: any) => ({
        id: item.id,
        title: item.summary || 'Untitled Event',
        start: item.start.dateTime || item.start.date, // Handle all-day events which utilize 'date' instead of 'dateTime'
        end: item.end.dateTime || item.end.date,
        type: determineEventType(item),
        attendees: item.attendees?.map((a: any) => a.email) || [],
        link: item.hangoutLink || item.htmlLink // Prefer Google Meet link, fall back to calendar event link
      }));

    } catch (error) {
      console.warn("Google Calendar Sync Failed:", error);
      console.info("Falling back to simulated data for demonstration purposes.");
      return workspaceService.getMockEvents();
    }
  },

  getMockEvents: (): CalendarEvent[] => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    return [
      {
        id: `mock-e-1-${Date.now()}`,
        title: 'Strategy Discovery: Cyberdyne',
        start: new Date(today.setHours(10, 0, 0, 0)).toISOString(),
        end: new Date(today.setHours(11, 0, 0, 0)).toISOString(),
        type: 'call',
        attendees: ['sarah@cyberdyne.com', 'client@example.com'],
        link: 'https://meet.google.com/abc-defg-hij'
      },
      {
        id: `mock-e-2-${Date.now()}`,
        title: 'Project Kickoff',
        start: new Date(tomorrow.setHours(14, 0, 0, 0)).toISOString(),
        end: new Date(tomorrow.setHours(15, 30, 0, 0)).toISOString(),
        type: 'meeting',
        attendees: ['team@call2proposal.ai'],
        link: 'https://meet.google.com/xyz-uvw-rst'
      },
      {
        id: `mock-e-3-${Date.now()}`,
        title: 'Proposal Deadline: OCP',
        start: new Date(nextWeek.setHours(17, 0, 0, 0)).toISOString(),
        end: new Date(nextWeek.setHours(18, 0, 0, 0)).toISOString(),
        type: 'deadline',
        attendees: [],
      },
      {
        id: `mock-e-4-${Date.now()}`,
        title: 'Client Review',
        start: new Date(today.setHours(13, 0, 0, 0)).toISOString(),
        end: new Date(today.setHours(14, 0, 0, 0)).toISOString(),
        type: 'call',
        attendees: ['john@connor.io'],
        link: 'https://meet.google.com/test-link'
      }
    ];
  },

  getEmails: async (): Promise<Email[]> => {
    const token = workspaceService.getAccessToken();
    if (!token || token === 'mock-token') {
      console.log("Using Mock Email Data");
      return workspaceService.getMockEmails();
    }

    try {
      // 1. List messages (Filtered by gemini-notes@google.com)
      const listResp = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=15&q=from:gemini-notes@google.com', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!listResp.ok) throw new Error('Failed to list emails');
      const listData = await listResp.json();
      
      if (!listData.messages) return [];

      // 2. Fetch details for each message in parallel
      const detailsPromises = listData.messages.map(async (msg: any) => {
        const detailResp = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return detailResp.json();
      });

      const details = await Promise.all(detailsPromises);

      // 3. Map to Email interface
      return details.map((d: any) => {
        const headers = d.payload.headers || [];
        const subject = headers.find((h: any) => h.name === 'Subject')?.value || '(No Subject)';
        const from = headers.find((h: any) => h.name === 'From')?.value || 'Unknown Sender';
        const date = headers.find((h: any) => h.name === 'Date')?.value || new Date().toISOString();
        
        return {
          id: d.id,
          threadId: d.threadId,
          sender: from.replace(/<.*>/, '').trim(),
          subject: subject,
          snippet: d.snippet,
          date: date,
          isRead: !d.labelIds?.includes('UNREAD'),
          body: extractBody(d.payload),
          attachments: extractAttachments(d.payload)
        };
      });

    } catch (e) {
      console.error("Gmail sync failed", e);
      return workspaceService.getMockEmails();
    }
  },

  getMockEmails: (): Email[] => {
    return [
       {
         id: 'm1',
         threadId: 't1',
         sender: 'Gemini Notes',
         subject: 'Meeting Notes: Project Skynet Discovery',
         snippet: 'Here is the transcript and AI-generated summary of your meeting with Sarah Connor (Cyberdyne Systems)...',
         date: new Date().toISOString(),
         isRead: false,
         body: `
           <div style="font-family: sans-serif; color: #cbd5e1;">
             <h2 style="color: #00E8FF; font-weight: bold;">Meeting Summary</h2>
             <p><strong>Date:</strong> Oct 24, 2029</p>
             <p><strong>Attendees:</strong> Sarah Connor, T-800</p>
             
             <h3 style="color: #B100FF; margin-top: 20px;">Key Discussion Points</h3>
             <ul style="line-height: 1.6;">
               <li>Discussed the timeline for the neural network integration.</li>
               <li>Identified security risks in the current mainframe access protocols.</li>
               <li>Sarah requested a detailed proposal for the infrastructure overhaul.</li>
             </ul>
             
             <h3 style="color: #B100FF; margin-top: 20px;">Action Items</h3>
             <ol style="line-height: 1.6;">
               <li>Prepare technical proposal (Due: Friday).</li>
               <li>Schedule follow-up with Miles Dyson.</li>
             </ol>
             
             <div style="margin-top: 20px; padding: 10px; border: 1px solid #334155; border-radius: 4px; background: #1e293b;">
               <strong>Attached Transcript:</strong> <a href="https://docs.google.com/document/d/1MdR8_uS9wF8yF8yF8yF8/edit" style="color: #00E8FF;">Open Notes by Gemini</a>
             </div>
             
             <p style="margin-top: 30px; font-size: 12px; color: #64748b;">Generated by Gemini Meeting Assistant</p>
           </div>
         `,
         attachments: [
           { id: 'a1', filename: 'transcript_skynet_v1.pdf', mimeType: 'application/pdf', size: 2048576 },
           { id: 'a2', filename: 'meeting_audio.mp3', mimeType: 'audio/mpeg', size: 5048576 }
         ]
       },
       {
         id: 'm2',
         threadId: 't2',
         sender: 'Gemini Notes',
         subject: 'Action Items: Q3 Strategy Sync',
         snippet: 'Summary of action items: 1. Finalize budget. 2. Update security protocols. 3. Contact OCP Admin...',
         date: new Date(Date.now() - 86400000).toISOString(),
         isRead: true,
         body: `
           <div style="font-family: sans-serif; color: #cbd5e1;">
             <h2 style="color: #00E8FF;">Strategy Sync Results</h2>
             <p>The team aligned on the Q3 objectives. Budget approval is pending OCP board review.</p>
             <ul>
               <li><strong>Budget:</strong> $50M allocation approved for R&D.</li>
               <li><strong>Security:</strong> ED-209 unit tests scheduled for next week.</li>
             </ul>
           </div>
         `,
         attachments: []
       },
       {
         id: 'm3',
         threadId: 't3',
         sender: 'Gemini Notes',
         subject: 'Transcript: Technical Review',
         snippet: 'Attached is the full transcript of your technical review session. Key topics: Neural Net efficiency, Latency...',
         date: new Date(Date.now() - 172800000).toISOString(),
         isRead: true,
         body: 'Full transcript attached as PDF.',
         attachments: [
            { id: 'a3', filename: 'technical_review_transcript.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 10240 }
         ]
       }
    ];
  }
};

// Helper to guess event type based on metadata
function determineEventType(item: any): 'call' | 'meeting' | 'deadline' {
  const summary = (item.summary || '').toLowerCase();
  
  if (item.hangoutLink) return 'call';
  if (summary.includes('call') || summary.includes('zoom') || summary.includes('meet')) return 'call';
  if (summary.includes('deadline') || summary.includes('due')) return 'deadline';
  
  return 'meeting';
}
