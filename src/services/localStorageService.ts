import type { Client, AuditEntry, CalendarEvent, AppState } from '../types';

const STORAGE_KEY = 'balance-tab-data';

class StorageService {
  private data: AppState;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): AppState {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          clients: parsed.clients.map((c: any) => ({
            ...c,
            createdAt: new Date(c.createdAt),
            updatedAt: new Date(c.updatedAt),
          })),
          audits: parsed.audits.map((a: any) => ({
            ...a,
            date: new Date(a.date),
            createdAt: new Date(a.createdAt),
          })),
          calendarEvents: parsed.calendarEvents.map((e: any) => ({
            ...e,
            start: new Date(e.start),
            end: new Date(e.end),
          })),
        };
      }
    } catch (error) {
      console.error('Error loading data from localStorage:', error);
    }
    return { clients: [], audits: [], calendarEvents: [] };
  }

  private saveData(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (error) {
      console.error('Error saving data to localStorage:', error);
    }
  }

  // Client operations
  getClients(): Client[] {
    return this.data.clients;
  }

  getClient(id: string): Client | undefined {
    return this.data.clients.find(c => c.id === id);
  }

  createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Client {
    const newClient: Client = {
      ...client,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.data.clients.push(newClient);
    this.saveData();
    return newClient;
  }

  updateClient(id: string, updates: Partial<Omit<Client, 'id' | 'createdAt'>>): Client | undefined {
    const index = this.data.clients.findIndex(c => c.id === id);
    if (index === -1) return undefined;

    this.data.clients[index] = {
      ...this.data.clients[index],
      ...updates,
      updatedAt: new Date(),
    };
    this.saveData();
    return this.data.clients[index];
  }

  deleteClient(id: string): boolean {
    const index = this.data.clients.findIndex(c => c.id === id);
    if (index === -1) return false;

    this.data.clients.splice(index, 1);
    this.data.audits = this.data.audits.filter(a => a.clientId !== id);
    this.data.calendarEvents = this.data.calendarEvents.filter(e => e.clientId !== id);
    this.saveData();
    return true;
  }

  // Audit operations
  getAudits(clientId?: string): AuditEntry[] {
    if (clientId) {
      return this.data.audits.filter(a => a.clientId === clientId);
    }
    return this.data.audits;
  }

  getAudit(id: string): AuditEntry | undefined {
    return this.data.audits.find(a => a.id === id);
  }

  createAudit(audit: Omit<AuditEntry, 'id' | 'createdAt'>): AuditEntry {
    const newAudit: AuditEntry = {
      ...audit,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    this.data.audits.push(newAudit);

    // Update client balance
    const client = this.data.clients.find(c => c.id === audit.clientId);
    if (client) {
      client.currentBalance += audit.amount;
      client.updatedAt = new Date();
    }

    // Create corresponding calendar event
    const calendarEvent: CalendarEvent = {
      id: crypto.randomUUID(),
      title: `${client?.fullName || 'Client'}: ${audit.amount > 0 ? '+' : ''}${audit.amount}`,
      start: audit.date,
      end: audit.date,
      type: 'audit',
      auditId: newAudit.id,
      clientId: audit.clientId,
      editable: false,
      description: audit.note,
    };
    this.data.calendarEvents.push(calendarEvent);

    this.saveData();
    return newAudit;
  }

  // Calendar event operations
  getCalendarEvents(): CalendarEvent[] {
    return this.data.calendarEvents;
  }

  getCalendarEvent(id: string): CalendarEvent | undefined {
    return this.data.calendarEvents.find(e => e.id === id);
  }

  createCalendarEvent(event: Omit<CalendarEvent, 'id'>): CalendarEvent {
    const newEvent: CalendarEvent = {
      ...event,
      id: crypto.randomUUID(),
    };
    this.data.calendarEvents.push(newEvent);
    this.saveData();
    return newEvent;
  }

  updateCalendarEvent(id: string, updates: Partial<Omit<CalendarEvent, 'id'>>): CalendarEvent | undefined {
    const index = this.data.calendarEvents.findIndex(e => e.id === id);
    if (index === -1) return undefined;

    const event = this.data.calendarEvents[index];
    if (event.type === 'audit' && !event.editable) {
      console.warn('Cannot edit audit calendar events');
      return undefined;
    }

    this.data.calendarEvents[index] = {
      ...event,
      ...updates,
    };
    this.saveData();
    return this.data.calendarEvents[index];
  }

  deleteCalendarEvent(id: string): boolean {
    const event = this.data.calendarEvents.find(e => e.id === id);
    if (!event) return false;

    if (event.type === 'audit' && !event.editable) {
      console.warn('Cannot delete audit calendar events');
      return false;
    }

    const index = this.data.calendarEvents.findIndex(e => e.id === id);
    this.data.calendarEvents.splice(index, 1);
    this.saveData();
    return true;
  }
}

export const storageService = new StorageService();
