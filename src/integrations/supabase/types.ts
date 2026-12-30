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
      app_ratings: {
        Row: {
          comment: string | null
          country: string | null
          created_at: string
          id: string
          rating: number
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          country?: string | null
          created_at?: string
          id?: string
          rating: number
          session_id?: string | null
        }
        Update: {
          comment?: string | null
          country?: string | null
          created_at?: string
          id?: string
          rating?: number
          session_id?: string | null
        }
        Relationships: []
      }
      assessments: {
        Row: {
          answers: Json | null
          career_matches: NonNullable<Json>
          career_stage: string | null
          country: string | null
          created_at: string
          current_goal: string | null
          current_skills: string[]
          experience_level: string | null
          gender: string | null
          id: string
          passion_areas: string[]
          personality_answers: NonNullable<Json>
          personality_traits: string[] | null
          recommended_skills: NonNullable<Json>
          session_id: string | null
          share_id: string | null
          skills_have: string[] | null
          skills_missing: string[] | null
          taken_at: string
          top_matches: Json | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          career_matches: NonNullable<Json>
          career_stage?: string | null
          country?: string | null
          created_at?: string
          current_goal?: string | null
          current_skills: string[]
          experience_level?: string | null
          gender?: string | null
          id?: string
          passion_areas: string[]
          personality_answers: NonNullable<Json>
          personality_traits?: string[] | null
          recommended_skills: NonNullable<Json>
          session_id?: string | null
          share_id?: string | null
          skills_have?: string[] | null
          skills_missing?: string[] | null
          taken_at?: string
          top_matches?: Json | null
          user_id?: string | null
        }
        Update: {
          answers?: Json | null
          career_matches?: NonNullable<Json>
          career_stage?: string | null
          country?: string | null
          created_at?: string
          current_goal?: string | null
          current_skills?: string[]
          experience_level?: string | null
          gender?: string | null
          id?: string
          passion_areas?: string[]
          personality_answers?: NonNullable<Json>
          personality_traits?: string[] | null
          recommended_skills?: NonNullable<Json>
          session_id?: string | null
          share_id?: string | null
          skills_have?: string[] | null
          skills_missing?: string[] | null
          taken_at?: string
          top_matches?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      email_captures: {
        Row: {
          assessment_id: string | null
          country: string | null
          created_at: string
          email: string
          id: string
          marketing_consent: boolean
          marketing_consent_at: string | null
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          assessment_id?: string | null
          country?: string | null
          created_at?: string
          email: string
          id?: string
          marketing_consent?: boolean
          marketing_consent_at?: string | null
          session_id?: string | null
        }
        Update: {
          assessment_id?: string | null
          country?: string | null
          created_at?: string
          email?: string
          id?: string
          marketing_consent?: boolean
          marketing_consent_at?: string | null
          session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_captures_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      email_nudge_log: {
        Row: {
          id: string
          kind: string
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          kind: string
          sent_at?: string
          user_id: string
        }
        Update: {
          id?: string
          kind?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_nudge_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      outcomes: {
        Row: {
          created_at: string
          date: string
          id: string
          note: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string
          id?: string
          note?: string | null
          type: string
          user_id?: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          note?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          career_stage: string | null
          consent_research: boolean
          country: string | null
          created_at: string
          education_level: string | null
          email_nudges: boolean
          focus_path: string | null
          full_name: string | null
          gender: string | null
          last_seen_at: string
          unsubscribe_token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          career_stage?: string | null
          consent_research?: boolean
          country?: string | null
          created_at?: string
          education_level?: string | null
          email_nudges?: boolean
          focus_path?: string | null
          full_name?: string | null
          gender?: string | null
          last_seen_at?: string
          unsubscribe_token?: string
          user_id: string
        }
        Update: {
          career_stage?: string | null
          consent_research?: boolean
          country?: string | null
          created_at?: string
          education_level?: string | null
          email_nudges?: boolean
          focus_path?: string | null
          full_name?: string | null
          gender?: string | null
          last_seen_at?: string
          unsubscribe_token?: string
          user_id?: string
        }
        Relationships: []
      }
      resources: {
        Row: {
          cost: string
          created_at: string
          id: string
          level: string
          path: string | null
          pinned: boolean
          title: string
          type: string
          url: string
        }
        ComputedFields: never
        Insert: {
          cost?: string
          created_at?: string
          id?: string
          level?: string
          path?: string | null
          pinned?: boolean
          title: string
          type?: string
          url: string
        }
        Update: {
          cost?: string
          created_at?: string
          id?: string
          level?: string
          path?: string | null
          pinned?: boolean
          title?: string
          type?: string
          url?: string
        }
        Relationships: []
      }
      roadmap_tasks: {
        Row: {
          created_at: string
          done: boolean
          done_at: string | null
          id: string
          path: string
          phase: number
          title: string
          type: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          done_at?: string | null
          id?: string
          path: string
          phase: number
          title: string
          type: string
          url?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          done?: boolean
          done_at?: string | null
          id?: string
          path?: string
          phase?: number
          title?: string
          type?: string
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      roadmap_templates: {
        Row: {
          created_at: string
          id: string
          path: string
          phase: number
          sort_order: number
          title: string
          type: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          path: string
          phase: number
          sort_order?: number
          title: string
          type: string
          url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          path?: string
          phase?: number
          sort_order?: number
          title?: string
          type?: string
          url?: string | null
        }
        Relationships: []
      }
      skill_progress: {
        Row: {
          id: string
          path: string
          skill: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          path: string
          skill: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          id?: string
          path?: string
          skill?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      starter_projects: {
        Row: {
          created_at: string
          est_hours: number | null
          id: string
          path: string
          summary: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          est_hours?: number | null
          id?: string
          path: string
          summary: string
          title: string
        }
        Update: {
          created_at?: string
          est_hours?: number | null
          id?: string
          path?: string
          summary?: string
          title?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      check_rate_limit: {
        Args: {
          _max_requests?: number
          _session_id: string
          _table_name: string
          _window_minutes?: number
        }
        Returns: boolean
      }
      claim_assessment: {
        Args: { _assessment_id: string; _session_id: string }
        Returns: boolean
      }
      copy_roadmap_template: { Args: { _path: string }; Returns: number }
      create_assessment: {
        Args: {
          _answers?: Json
          _career_matches: Json
          _career_stage?: string
          _country?: string
          _current_goal?: string
          _current_skills: string[]
          _experience_level?: string
          _gender?: string
          _passion_areas: string[]
          _personality_answers: Json
          _personality_traits?: string[]
          _recommended_skills: Json
          _session_id: string
          _skills_missing?: string[]
          _top_matches?: Json
        }
        Returns: {
          id: string
          share_id: string
        }[]
      }
      delete_account_data: { Args: { _user_id: string }; Returns: undefined }
      get_admin_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_assessment_by_share_id: {
        Args: { _share_id: string }
        Returns: {
          career_matches: Json
          created_at: string
          current_skills: string[]
          id: string
          passion_areas: string[]
          personality_answers: Json
          recommended_skills: Json
          share_id: string
        }[]
      }
      get_country_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          count: number
          country: string
        }[]
      }
      get_due_email_nudges: {
        Args: { _user_id?: string }
        Returns: {
          email: string
          focus_path: string
          full_name: string
          kind: string
          unsubscribe_token: string
          user_id: string
        }[]
      }
      get_inactive_account_ids: {
        Args: Record<PropertyKey, never>
        Returns: {
          user_id: string
        }[]
      }
      get_public_ratings: {
        Args: { _limit?: number }
        Returns: {
          comment: string
          created_at: string
          rating: number
        }[]
      }
      get_recent_assessments: {
        Args: { _limit?: number; _session_id: string }
        Returns: {
          career_matches: Json
          created_at: string
          current_skills: string[]
          id: string
          passion_areas: string[]
          personality_answers: Json
          recommended_skills: Json
        }[]
      }
      get_total_assessments: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      unsubscribe_email_nudges: { Args: { _token: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
