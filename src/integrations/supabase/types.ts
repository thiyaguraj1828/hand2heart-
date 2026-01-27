export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      donations: {
        Row: {
          amount: number | null
          completed_at: string | null
          condition: string | null
          created_at: string
          description: string | null
          donation_type: Database["public"]["Enums"]["donation_type"]
          donor_id: string | null
          frequency: string | null
          id: string
          ngo_id: string | null
          orphanage_id: string | null
          pickup_address: string | null
          preferred_pickup_time: string | null
          purpose: string | null
          quantity: number | null
          scheduled_pickup_time: string | null
          status: Database["public"]["Enums"]["donation_status"]
          updated_at: string
        }
        Insert: {
          amount?: number | null
          completed_at?: string | null
          condition?: string | null
          created_at?: string
          description?: string | null
          donation_type: Database["public"]["Enums"]["donation_type"]
          donor_id?: string | null
          frequency?: string | null
          id?: string
          ngo_id?: string | null
          orphanage_id?: string | null
          pickup_address?: string | null
          preferred_pickup_time?: string | null
          purpose?: string | null
          quantity?: number | null
          scheduled_pickup_time?: string | null
          status?: Database["public"]["Enums"]["donation_status"]
          updated_at?: string
        }
        Update: {
          amount?: number | null
          completed_at?: string | null
          condition?: string | null
          created_at?: string
          description?: string | null
          donation_type?: Database["public"]["Enums"]["donation_type"]
          donor_id?: string | null
          frequency?: string | null
          id?: string
          ngo_id?: string | null
          orphanage_id?: string | null
          pickup_address?: string | null
          preferred_pickup_time?: string | null
          purpose?: string | null
          quantity?: number | null
          scheduled_pickup_time?: string | null
          status?: Database["public"]["Enums"]["donation_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "donations_donor_id_fkey"
            columns: ["donor_id"]
            isOneToOne: false
            referencedRelation: "donors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_ngo_id_fkey"
            columns: ["ngo_id"]
            isOneToOne: false
            referencedRelation: "ngos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_orphanage_id_fkey"
            columns: ["orphanage_id"]
            isOneToOne: false
            referencedRelation: "orphanages"
            referencedColumns: ["id"]
          },
        ]
      }
      donors: {
        Row: {
          city: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          latitude: number | null
          longitude: number | null
          mobile_number: string
          updated_at: string
          user_id: string
        }
        Insert: {
          city?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          mobile_number: string
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          mobile_number?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ngos: {
        Row: {
          address: string
          certificate_url: string | null
          city: string
          created_at: string
          email: string
          id: string
          mobile_number: string
          ngo_name: string
          registration_number: string
          updated_at: string
          user_id: string
          verification_status: Database["public"]["Enums"]["verification_status"]
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          address: string
          certificate_url?: string | null
          city: string
          created_at?: string
          email: string
          id?: string
          mobile_number: string
          ngo_name: string
          registration_number: string
          updated_at?: string
          user_id: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          address?: string
          certificate_url?: string | null
          city?: string
          created_at?: string
          email?: string
          id?: string
          mobile_number?: string
          ngo_name?: string
          registration_number?: string
          updated_at?: string
          user_id?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      orphanage_needs: {
        Row: {
          amount_needed: number | null
          created_at: string
          description: string | null
          id: string
          is_fulfilled: boolean | null
          orphanage_id: string
          priority: Database["public"]["Enums"]["priority_level"]
          quantity: number | null
          type: Database["public"]["Enums"]["donation_type"]
          updated_at: string
        }
        Insert: {
          amount_needed?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_fulfilled?: boolean | null
          orphanage_id: string
          priority?: Database["public"]["Enums"]["priority_level"]
          quantity?: number | null
          type: Database["public"]["Enums"]["donation_type"]
          updated_at?: string
        }
        Update: {
          amount_needed?: number | null
          created_at?: string
          description?: string | null
          id?: string
          is_fulfilled?: boolean | null
          orphanage_id?: string
          priority?: Database["public"]["Enums"]["priority_level"]
          quantity?: number | null
          type?: Database["public"]["Enums"]["donation_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orphanage_needs_orphanage_id_fkey"
            columns: ["orphanage_id"]
            isOneToOne: false
            referencedRelation: "orphanages"
            referencedColumns: ["id"]
          },
        ]
      }
      orphanages: {
        Row: {
          address: string
          certificate_url: string | null
          children_count: number | null
          city: string
          contact_number: string
          created_at: string
          email: string | null
          established_year: number | null
          id: string
          image_url: string | null
          latitude: number | null
          longitude: number | null
          ngo_id: string | null
          orphanage_name: string
          updated_at: string
          user_id: string | null
          verification_status: Database["public"]["Enums"]["verification_status"]
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          address: string
          certificate_url?: string | null
          children_count?: number | null
          city: string
          contact_number: string
          created_at?: string
          email?: string | null
          established_year?: number | null
          id?: string
          image_url?: string | null
          latitude?: number | null
          longitude?: number | null
          ngo_id?: string | null
          orphanage_name: string
          updated_at?: string
          user_id?: string | null
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          address?: string
          certificate_url?: string | null
          children_count?: number | null
          city?: string
          contact_number?: string
          created_at?: string
          email?: string | null
          established_year?: number | null
          id?: string
          image_url?: string | null
          latitude?: number | null
          longitude?: number | null
          ngo_id?: string | null
          orphanage_name?: string
          updated_at?: string
          user_id?: string | null
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orphanages_ngo_id_fkey"
            columns: ["ngo_id"]
            isOneToOne: false
            referencedRelation: "ngos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orphanages_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "ngos"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          mobile_number: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          mobile_number: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          mobile_number?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "donor" | "orphanage" | "ngo" | "admin"
      donation_status:
        | "pending"
        | "accepted"
        | "rejected"
        | "scheduled"
        | "completed"
      donation_type: "clothes" | "food" | "stationery" | "medicine" | "money"
      priority_level: "critical" | "urgent" | "medium" | "low"
      verification_status: "pending" | "approved" | "rejected"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["donor", "orphanage", "ngo", "admin"],
      donation_status: [
        "pending",
        "accepted",
        "rejected",
        "scheduled",
        "completed",
      ],
      donation_type: ["clothes", "food", "stationery", "medicine", "money"],
      priority_level: ["critical", "urgent", "medium", "low"],
      verification_status: ["pending", "approved", "rejected"],
    },
  },
} as const
