// Generated from the Supabase schema. Regenerate after schema changes
// (Supabase MCP generate_typescript_types, or `supabase gen types`).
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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      experiences: {
        Row: {
          created_at: string
          description: string
          employment_type: string | null
          end_date: string | null
          id: number
          location: string | null
          organization: string
          organization_url: string | null
          published: boolean
          role: string
          sort_order: number
          start_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          employment_type?: string | null
          end_date?: string | null
          id?: never
          location?: string | null
          organization: string
          organization_url?: string | null
          published?: boolean
          role: string
          sort_order?: number
          start_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          employment_type?: string | null
          end_date?: string | null
          id?: never
          location?: string | null
          organization?: string
          organization_url?: string | null
          published?: boolean
          role?: string
          sort_order?: number
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_stack: {
        Row: {
          project_id: number
          stack_item_id: number
        }
        ComputedFields: never
        Insert: {
          project_id: number
          stack_item_id: number
        }
        Update: {
          project_id?: number
          stack_item_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_stack_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_stack_stack_item_id_fkey"
            columns: ["stack_item_id"]
            isOneToOne: false
            referencedRelation: "stack_items"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          category: string
          client: string | null
          color_palette: NonNullable<Json>
          cover_path: string | null
          created_at: string
          design_gallery_paths: string[]
          design_process: string | null
          featured: boolean
          gallery_paths: string[]
          highlights: NonNullable<Json>
          id: number
          live_url: string | null
          problem: string | null
          published: boolean
          repo_url: string | null
          result: string | null
          role: string | null
          slug: string
          solution: string | null
          sort_order: number
          summary: string
          title: string
          typography: NonNullable<Json>
          updated_at: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          client?: string | null
          color_palette?: NonNullable<Json>
          cover_path?: string | null
          created_at?: string
          design_gallery_paths?: string[]
          design_process?: string | null
          featured?: boolean
          gallery_paths?: string[]
          highlights?: NonNullable<Json>
          id?: never
          live_url?: string | null
          problem?: string | null
          published?: boolean
          repo_url?: string | null
          result?: string | null
          role?: string | null
          slug: string
          solution?: string | null
          sort_order?: number
          summary?: string
          title: string
          typography?: NonNullable<Json>
          updated_at?: string
          year?: number | null
        }
        Update: {
          category?: string
          client?: string | null
          color_palette?: NonNullable<Json>
          cover_path?: string | null
          created_at?: string
          design_gallery_paths?: string[]
          design_process?: string | null
          featured?: boolean
          gallery_paths?: string[]
          highlights?: NonNullable<Json>
          id?: never
          live_url?: string | null
          problem?: string | null
          published?: boolean
          repo_url?: string | null
          result?: string | null
          role?: string | null
          slug?: string
          solution?: string | null
          sort_order?: number
          summary?: string
          title?: string
          typography?: NonNullable<Json>
          updated_at?: string
          year?: number | null
        }
        Relationships: []
      }
      services: {
        Row: {
          created_at: string
          description: string
          features: string[]
          id: number
          price_from: number | null
          price_note: string | null
          published: boolean
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          features?: string[]
          id?: never
          price_from?: number | null
          price_note?: string | null
          published?: boolean
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          features?: string[]
          id?: never
          price_from?: number | null
          price_note?: string | null
          published?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          availability: string | null
          avatar_path: string | null
          bio: string
          email: string | null
          full_name: string
          headline: string
          id: boolean
          location: string | null
          resume_url: string | null
          socials: NonNullable<Json>
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          availability?: string | null
          avatar_path?: string | null
          bio?: string
          email?: string | null
          full_name?: string
          headline?: string
          id?: boolean
          location?: string | null
          resume_url?: string | null
          socials?: NonNullable<Json>
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          availability?: string | null
          avatar_path?: string | null
          bio?: string
          email?: string | null
          full_name?: string
          headline?: string
          id?: boolean
          location?: string | null
          resume_url?: string | null
          socials?: NonNullable<Json>
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      stack_items: {
        Row: {
          category: string
          created_at: string
          icon: string | null
          id: number
          name: string
          published: boolean
          sort_order: number
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          icon?: string | null
          id?: never
          name: string
          published?: boolean
          sort_order?: number
          updated_at?: string
          url?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          icon?: string | null
          id?: never
          name?: string
          published?: boolean
          sort_order?: number
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
