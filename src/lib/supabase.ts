import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if we should use localStorage (for development)
export const useLocalStorage = import.meta.env.VITE_USE_LOCAL_STORAGE === 'true';

// Create Supabase client (only if credentials are provided)
export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Database types (matching your current data structure)
export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          phone_number: string;
          address: string | null;
          current_balance: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['clients']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['clients']['Insert']>;
      };
      audits: {
        Row: {
          id: string;
          client_id: string;
          amount: number;
          date: string;
          note: string | null;
          attachment: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['audits']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['audits']['Insert']>;
      };
      calendar_events: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          start: string;
          end: string;
          type: 'audit' | 'regular';
          audit_id: string | null;
          client_id: string | null;
          editable: boolean;
          description: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['calendar_events']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['calendar_events']['Insert']>;
      };
    };
  };
}
