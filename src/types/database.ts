
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type DbMenuCategory =
  | 'Starters'
  | 'Main Course'
  | 'Desserts'
  | 'Beverages';

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'seated'
  | 'completed'
  | 'cancelled';

export type ContactStatus =
  | 'unread'
  | 'read'
  | 'replied'
  | 'archived';

export type AdminRole = 'owner' | 'admin' | 'staff';

export interface CreateReservationResult {
  id: string;
  referenceCode: string;
  date: string;
  time: string;
  guests: number;
  status: ReservationStatus;
}

export interface SlotAvailability {
  reservation_time: string;
  booked_guests: number;
  remaining_seats: number;
  is_full: boolean;
}

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          user_id: string;
          email: string;
          display_name: string;
          role: AdminRole;
          created_at: string;
        };
        Insert: {
          user_id: string;
          email: string;
          display_name: string;
          role?: AdminRole;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          email?: string;
          display_name?: string;
          role?: AdminRole;
          created_at?: string;
        };
        Relationships: [];
      };

      menu_items: {
        Row: {
          id: string;
          name: string;
          description: string;
          price: number;
          category: string;
          image_url: string | null;
          is_available: boolean;
          created_at: string;

          // Added by Migration 004
          slug: string | null;
          is_veg: boolean;
          image_path: string | null;
          is_featured: boolean;
          is_chef_special: boolean;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description: string;
          price: number;
          category: string;
          image_url?: string | null;
          is_available?: boolean;
          created_at?: string;

          // Added by Migration 004
          slug?: string | null;
          is_veg?: boolean;
          image_path?: string | null;
          is_featured?: boolean;
          is_chef_special?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          price?: number;
          category?: string;
          image_url?: string | null;
          is_available?: boolean;
          created_at?: string;

          // Added by Migration 004
          slug?: string | null;
          is_veg?: boolean;
          image_path?: string | null;
          is_featured?: boolean;
          is_chef_special?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };

      reservations: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string;
          reservation_date: string;
          reservation_time: string;
          guests: number;
          special_request: string | null;
          status: ReservationStatus | null;
          created_at: string;

          // Added by Migration 004
          reference_code: string | null;
          admin_notes: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          email: string;
          phone: string;
          reservation_date: string;
          reservation_time: string;
          guests: number;
          special_request?: string | null;
          status?: ReservationStatus | null;
          created_at?: string;

          // Added by Migration 004
          reference_code?: string | null;
          admin_notes?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          phone?: string;
          reservation_date?: string;
          reservation_time?: string;
          guests?: number;
          special_request?: string | null;
          status?: ReservationStatus | null;
          created_at?: string;

          // Added by Migration 004
          reference_code?: string | null;
          admin_notes?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      contact_messages: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          phone: string | null;
          subject: string | null;
          message: string;
          created_at: string;

          // Added by Migration 004
          status: ContactStatus;
          admin_notes: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          full_name?: string | null;
          email?: string | null;
          phone?: string | null;
          subject?: string | null;
          message: string;
          created_at?: string;

          // Added by Migration 004
          status?: ContactStatus;
          admin_notes?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          email?: string | null;
          phone?: string | null;
          subject?: string | null;
          message?: string;
          created_at?: string;

          // Added by Migration 004
          status?: ContactStatus;
          admin_notes?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };

    Views: {
      [_ in never]: never;
    };

    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };

      create_reservation: {
        Args: {
          p_full_name: string;
          p_email: string;
          p_phone: string;
          p_reservation_date: string;
          p_reservation_time: string;
          p_guests: number;
          p_special_request?: string;
        };
        Returns: CreateReservationResult;
      };

      get_slot_availability: {
        Args: {
          p_date: string;
        };
        Returns: SlotAvailability[];
      };
    };

    Enums: {
      [_ in never]: never;
    };

    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

export type AdminUserRow =
  Database['public']['Tables']['admin_users']['Row'];

export type MenuItemRow =
  Database['public']['Tables']['menu_items']['Row'];

export type ReservationRow =
  Database['public']['Tables']['reservations']['Row'];

export type ContactMessageRow =
  Database['public']['Tables']['contact_messages']['Row'];
