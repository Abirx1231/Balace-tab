import type { Client, AuditEntry, CalendarEvent } from '../types';
import { supabase } from '../lib/supabase';

class SupabaseStorageService {
  // Helper to get current user ID
  private async getUserId(): Promise<string> {
    if (!supabase) throw new Error('Supabase not initialized');

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    return user.id;
  }

  // Client operations
  async getClients(): Promise<Client[]> {
    if (!supabase) throw new Error('Supabase not initialized');

    const userId = await this.getUserId();
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(row => ({
      id: row.id,
      fullName: row.full_name,
      phoneNumber: row.phone_number,
      address: row.address || undefined,
      currentBalance: row.current_balance,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  async getClient(id: string): Promise<Client | undefined> {
    if (!supabase) throw new Error('Supabase not initialized');

    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return undefined;

    return {
      id: data.id,
      fullName: data.full_name,
      phoneNumber: data.phone_number,
      address: data.address || undefined,
      currentBalance: data.current_balance,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client> {
    if (!supabase) throw new Error('Supabase not initialized');

    const userId = await this.getUserId();
    const { data, error } = await supabase
      .from('clients')
      .insert({
        user_id: userId,
        full_name: client.fullName,
        phone_number: client.phoneNumber,
        address: client.address || null,
        current_balance: client.currentBalance,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      fullName: data.full_name,
      phoneNumber: data.phone_number,
      address: data.address || undefined,
      currentBalance: data.current_balance,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async updateClient(id: string, updates: Partial<Omit<Client, 'id' | 'createdAt'>>): Promise<Client | undefined> {
    if (!supabase) throw new Error('Supabase not initialized');

    const updateData: any = {};
    if (updates.fullName) updateData.full_name = updates.fullName;
    if (updates.phoneNumber) updateData.phone_number = updates.phoneNumber;
    if (updates.address !== undefined) updateData.address = updates.address || null;
    if (updates.currentBalance !== undefined) updateData.current_balance = updates.currentBalance;

    const { data, error} = await supabase
      .from('clients')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) return undefined;

    return {
      id: data.id,
      fullName: data.full_name,
      phoneNumber: data.phone_number,
      address: data.address || undefined,
      currentBalance: data.current_balance,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async deleteClient(id: string): Promise<boolean> {
    if (!supabase) throw new Error('Supabase not initialized');

    // Delete related records first (cascade should handle this with proper DB setup)
    await supabase.from('audits').delete().eq('client_id', id);
    await supabase.from('calendar_events').delete().eq('client_id', id);

    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);

    return !error;
  }

  // Audit operations
  async getAudits(clientId?: string): Promise<AuditEntry[]> {
    if (!supabase) throw new Error('Supabase not initialized');

    let query = supabase.from('audits').select('*').order('date', { ascending: false });

    if (clientId) {
      query = query.eq('client_id', clientId);
    }

    const { data, error } = await query;
    if (error) throw error;

    return data.map(row => ({
      id: row.id,
      clientId: row.client_id,
      amount: row.amount,
      date: new Date(row.date),
      note: row.note || undefined,
      attachment: row.attachment || undefined,
      createdAt: new Date(row.created_at),
    }));
  }

  async getAudit(id: string): Promise<AuditEntry | undefined> {
    if (!supabase) throw new Error('Supabase not initialized');

    const { data, error } = await supabase
      .from('audits')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return undefined;

    return {
      id: data.id,
      clientId: data.client_id,
      amount: data.amount,
      date: new Date(data.date),
      note: data.note || undefined,
      attachment: data.attachment || undefined,
      createdAt: new Date(data.created_at),
    };
  }

  async createAudit(audit: Omit<AuditEntry, 'id' | 'createdAt'>): Promise<AuditEntry> {
    if (!supabase) throw new Error('Supabase not initialized');

    const userId = await this.getUserId();

    // Start a transaction-like operation
    // 1. Create the audit
    const { data: auditData, error: auditError } = await supabase
      .from('audits')
      .insert({
        client_id: audit.clientId,
        amount: audit.amount,
        date: audit.date.toISOString(),
        note: audit.note || null,
        attachment: audit.attachment || null,
      })
      .select()
      .single();

    if (auditError) throw auditError;

    // 2. Update client balance
    const client = await this.getClient(audit.clientId);
    if (client) {
      await this.updateClient(audit.clientId, {
        currentBalance: client.currentBalance + audit.amount,
      });
    }

    // 3. Create calendar event
    await supabase
      .from('calendar_events')
      .insert({
        user_id: userId,
        title: `${client?.fullName || 'Client'}: ${audit.amount > 0 ? '+' : ''}${audit.amount}`,
        start: audit.date.toISOString(),
        end: audit.date.toISOString(),
        type: 'audit',
        audit_id: auditData.id,
        client_id: audit.clientId,
        editable: false,
        description: audit.note || null,
      })
      .select()
      .single();

    return {
      id: auditData.id,
      clientId: auditData.client_id,
      amount: auditData.amount,
      date: new Date(auditData.date),
      note: auditData.note || undefined,
      attachment: auditData.attachment || undefined,
      createdAt: new Date(auditData.created_at),
    };
  }

  // Calendar event operations
  async getCalendarEvents(): Promise<CalendarEvent[]> {
    if (!supabase) throw new Error('Supabase not initialized');

    const userId = await this.getUserId();
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .order('start', { ascending: true });

    if (error) throw error;

    return data.map(row => ({
      id: row.id,
      title: row.title,
      start: new Date(row.start),
      end: new Date(row.end),
      type: row.type as 'audit' | 'regular',
      auditId: row.audit_id || undefined,
      clientId: row.client_id || undefined,
      editable: row.editable,
      description: row.description || undefined,
    }));
  }

  async getCalendarEvent(id: string): Promise<CalendarEvent | undefined> {
    if (!supabase) throw new Error('Supabase not initialized');

    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return undefined;

    return {
      id: data.id,
      title: data.title,
      start: new Date(data.start),
      end: new Date(data.end),
      type: data.type as 'audit' | 'regular',
      auditId: data.audit_id || undefined,
      clientId: data.client_id || undefined,
      editable: data.editable,
      description: data.description || undefined,
    };
  }

  async createCalendarEvent(event: Omit<CalendarEvent, 'id'>): Promise<CalendarEvent> {
    if (!supabase) throw new Error('Supabase not initialized');

    const userId = await this.getUserId();
    const { data, error } = await supabase
      .from('calendar_events')
      .insert({
        user_id: userId,
        title: event.title,
        start: event.start.toISOString(),
        end: event.end.toISOString(),
        type: event.type,
        audit_id: event.auditId || null,
        client_id: event.clientId || null,
        editable: event.editable,
        description: event.description || null,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      title: data.title,
      start: new Date(data.start),
      end: new Date(data.end),
      type: data.type as 'audit' | 'regular',
      auditId: data.audit_id || undefined,
      clientId: data.client_id || undefined,
      editable: data.editable,
      description: data.description || undefined,
    };
  }

  async updateCalendarEvent(id: string, updates: Partial<Omit<CalendarEvent, 'id'>>): Promise<CalendarEvent | undefined> {
    if (!supabase) throw new Error('Supabase not initialized');

    // Check if event is editable
    const event = await this.getCalendarEvent(id);
    if (!event || (event.type === 'audit' && !event.editable)) {
      console.warn('Cannot edit audit calendar events');
      return undefined;
    }

    const updateData: any = {};
    if (updates.title) updateData.title = updates.title;
    if (updates.start) updateData.start = updates.start.toISOString();
    if (updates.end) updateData.end = updates.end.toISOString();
    if (updates.description !== undefined) updateData.description = updates.description || null;

    const { data, error } = await supabase
      .from('calendar_events')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) return undefined;

    return {
      id: data.id,
      title: data.title,
      start: new Date(data.start),
      end: new Date(data.end),
      type: data.type as 'audit' | 'regular',
      auditId: data.audit_id || undefined,
      clientId: data.client_id || undefined,
      editable: data.editable,
      description: data.description || undefined,
    };
  }

  async deleteCalendarEvent(id: string): Promise<boolean> {
    if (!supabase) throw new Error('Supabase not initialized');

    const event = await this.getCalendarEvent(id);
    if (!event || (event.type === 'audit' && !event.editable)) {
      console.warn('Cannot delete audit calendar events');
      return false;
    }

    const { error } = await supabase
      .from('calendar_events')
      .delete()
      .eq('id', id);

    return !error;
  }
}

export const supabaseStorageService = new SupabaseStorageService();
