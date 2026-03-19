import type { Client, AuditEntry, CalendarEvent } from '../types';
import { useLocalStorage } from '../lib/supabase';
import { storageService as localStorageService } from './localStorageService';
import { supabaseStorageService } from './supabaseStorage';

// Storage adapter that switches between localStorage and Supabase
class StorageAdapter {
  private get backend() {
    return useLocalStorage ? localStorageService : supabaseStorageService;
  }

  // Client operations
  getClients(): Client[] | Promise<Client[]> {
    const result = this.backend.getClients();
    return result;
  }

  getClient(id: string): Client | undefined | Promise<Client | undefined> {
    return this.backend.getClient(id);
  }

  createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Client | Promise<Client> {
    return this.backend.createClient(client);
  }

  updateClient(id: string, updates: Partial<Omit<Client, 'id' | 'createdAt'>>): Client | undefined | Promise<Client | undefined> {
    return this.backend.updateClient(id, updates);
  }

  deleteClient(id: string): boolean | Promise<boolean> {
    return this.backend.deleteClient(id);
  }

  // Audit operations
  getAudits(clientId?: string): AuditEntry[] | Promise<AuditEntry[]> {
    return this.backend.getAudits(clientId);
  }

  getAudit(id: string): AuditEntry | undefined | Promise<AuditEntry | undefined> {
    return this.backend.getAudit(id);
  }

  createAudit(audit: Omit<AuditEntry, 'id' | 'createdAt'>): AuditEntry | Promise<AuditEntry> {
    return this.backend.createAudit(audit);
  }

  // Calendar event operations
  getCalendarEvents(): CalendarEvent[] | Promise<CalendarEvent[]> {
    return this.backend.getCalendarEvents();
  }

  getCalendarEvent(id: string): CalendarEvent | undefined | Promise<CalendarEvent | undefined> {
    return this.backend.getCalendarEvent(id);
  }

  createCalendarEvent(event: Omit<CalendarEvent, 'id'>): CalendarEvent | Promise<CalendarEvent> {
    return this.backend.createCalendarEvent(event);
  }

  updateCalendarEvent(id: string, updates: Partial<Omit<CalendarEvent, 'id'>>): CalendarEvent | undefined | Promise<CalendarEvent | undefined> {
    return this.backend.updateCalendarEvent(id, updates);
  }

  deleteCalendarEvent(id: string): boolean | Promise<boolean> {
    return this.backend.deleteCalendarEvent(id);
  }
}

export const storageService = new StorageAdapter();
export { useLocalStorage };
