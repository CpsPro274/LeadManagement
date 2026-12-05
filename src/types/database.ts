import type { LeadStatus } from "@/types/lead";

export interface Database {
  public: {
    Tables: {
      leads: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          email: string;
          contact_number: string;
          company_name: string | null;
          lead_source: string | null;
          status: LeadStatus;
          follow_up_date: string | null;
          remarks: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          full_name: string;
          email: string;
          contact_number: string;
          company_name?: string | null;
          lead_source?: string | null;
          status?: LeadStatus;
          follow_up_date?: string | null;
          remarks?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string;
          email?: string;
          contact_number?: string;
          company_name?: string | null;
          lead_source?: string | null;
          status?: LeadStatus;
          follow_up_date?: string | null;
          remarks?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      lead_status: LeadStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
