export interface Client {
  id: string;
  fullName: string;
  phoneNumber: string;
  address?: string;
  currentBalance: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditEntry {
  id: string;
  clientId: string;
  amount: number;
  date: Date;
  note?: string;
  attachment?: string; // Base64 encoded image or file URL
  createdAt: Date;
}

export type CalendarEventType = 'audit' | 'regular';

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: CalendarEventType;
  auditId?: string; // Reference to AuditEntry if type is 'audit'
  editable: boolean; // false for audit events, true for regular events
  description?: string;
  clientId?: string; // For audit events
}

export interface AppState {
  clients: Client[];
  audits: AuditEntry[];
  calendarEvents: CalendarEvent[];
}
