export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      academic_profiles: {
        Row: {
          created_at: string
          english_test_score: number | null
          english_test_type: string | null
          extracurricular_activities: string[] | null
          field_of_study: string
          gpa: number | null
          gre_score: number | null
          id: string
          preferred_locations: string[] | null
          specialization: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          english_test_score?: number | null
          english_test_type?: string | null
          extracurricular_activities?: string[] | null
          field_of_study: string
          gpa?: number | null
          gre_score?: number | null
          id?: string
          preferred_locations?: string[] | null
          specialization?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          english_test_score?: number | null
          english_test_type?: string | null
          extracurricular_activities?: string[] | null
          field_of_study?: string
          gpa?: number | null
          gre_score?: number | null
          id?: string
          preferred_locations?: string[] | null
          specialization?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          comprehensive_mode: boolean | null
          conversation_id: string | null
          conversation_title: string | null
          created_at: string
          feedback: Json | null
          feedback_text: string | null
          follow_up_questions: Json | null
          guest_id: string | null
          id: string
          is_guest: boolean | null
          is_user_message: boolean
          message: string
          rating: number | null
          research_sources: Json | null
          sources: Json | null
          user_id: string | null
          was_helpful: boolean | null
        }
        Insert: {
          comprehensive_mode?: boolean | null
          conversation_id?: string | null
          conversation_title?: string | null
          created_at?: string
          feedback?: Json | null
          feedback_text?: string | null
          follow_up_questions?: Json | null
          guest_id?: string | null
          id?: string
          is_guest?: boolean | null
          is_user_message: boolean
          message: string
          rating?: number | null
          research_sources?: Json | null
          sources?: Json | null
          user_id?: string | null
          was_helpful?: boolean | null
        }
        Update: {
          comprehensive_mode?: boolean | null
          conversation_id?: string | null
          conversation_title?: string | null
          created_at?: string
          feedback?: Json | null
          feedback_text?: string | null
          follow_up_questions?: Json | null
          guest_id?: string | null
          id?: string
          is_guest?: boolean | null
          is_user_message?: boolean
          message?: string
          rating?: number | null
          research_sources?: Json | null
          sources?: Json | null
          user_id?: string | null
          was_helpful?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      document_analysis: {
        Row: {
          created_at: string
          document_id: string
          id: string
          summary: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          document_id: string
          id?: string
          summary?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          document_id?: string
          id?: string
          summary?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_analysis_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_chats: {
        Row: {
          created_at: string
          document_id: string
          id: string
          is_ai: boolean | null
          is_typing: boolean | null
          message: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_id: string
          id?: string
          is_ai?: boolean | null
          is_typing?: boolean | null
          message: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_id?: string
          id?: string
          is_ai?: boolean | null
          is_typing?: boolean | null
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_chats_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_summaries: {
        Row: {
          created_at: string
          document_id: string
          id: string
          key_points: string[]
          suggested_questions: string[]
          summary: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          document_id: string
          id?: string
          key_points?: string[]
          suggested_questions?: string[]
          summary: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          document_id?: string
          id?: string
          key_points?: string[]
          suggested_questions?: string[]
          summary?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_summaries_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          created_at: string
          document_category: string
          document_type: string
          file_name: string
          file_path: string
          file_type: string
          id: string
          insights: string[] | null
          status: string
          summary: string | null
          text_content: string | null
          text_extraction_error: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_category: string
          document_type: string
          file_name: string
          file_path: string
          file_type: string
          id?: string
          insights?: string[] | null
          status?: string
          summary?: string | null
          text_content?: string | null
          text_extraction_error?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_category?: string
          document_type?: string
          file_name?: string
          file_path?: string
          file_type?: string
          id?: string
          insights?: string[] | null
          status?: string
          summary?: string | null
          text_content?: string | null
          text_extraction_error?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      guest_chat_messages: {
        Row: {
          comprehensive_mode: boolean | null
          conversation_id: string | null
          conversation_title: string | null
          created_at: string
          follow_up_questions: Json | null
          guest_id: string
          id: string
          is_user_message: boolean
          message: string
          sources: Json | null
        }
        Insert: {
          comprehensive_mode?: boolean | null
          conversation_id?: string | null
          conversation_title?: string | null
          created_at?: string
          follow_up_questions?: Json | null
          guest_id: string
          id?: string
          is_user_message: boolean
          message: string
          sources?: Json | null
        }
        Update: {
          comprehensive_mode?: boolean | null
          conversation_id?: string | null
          conversation_title?: string | null
          created_at?: string
          follow_up_questions?: Json | null
          guest_id?: string
          id?: string
          is_user_message?: boolean
          message?: string
          sources?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "guest_chat_messages_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guest_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_profiles: {
        Row: {
          country_of_origin: string
          created_at: string
          id: string
          occupation: string | null
          visa_status: string
        }
        Insert: {
          country_of_origin: string
          created_at?: string
          id?: string
          occupation?: string | null
          visa_status: string
        }
        Update: {
          country_of_origin?: string
          created_at?: string
          id?: string
          occupation?: string | null
          visa_status?: string
        }
        Relationships: []
      }
      immigration_news: {
        Row: {
          created_at: string | null
          description: string
          id: string
          image_url: string | null
          published_at: string | null
          title: string
          url: string
          visa_status: string
        }
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          image_url?: string | null
          published_at?: string | null
          title: string
          url: string
          visa_status: string
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          image_url?: string | null
          published_at?: string | null
          title?: string
          url?: string
          visa_status?: string
        }
        Relationships: []
      }
      legal_sources: {
        Row: {
          citation_format: string | null
          created_at: string | null
          description: string | null
          effective_date: string | null
          id: string
          jurisdiction: string
          last_amended_date: string | null
          relevance_tags: string[] | null
          source_type: string
          title: string
          updated_at: string | null
          url: string
        }
        Insert: {
          citation_format?: string | null
          created_at?: string | null
          description?: string | null
          effective_date?: string | null
          id?: string
          jurisdiction: string
          last_amended_date?: string | null
          relevance_tags?: string[] | null
          source_type: string
          title: string
          updated_at?: string | null
          url: string
        }
        Update: {
          citation_format?: string | null
          created_at?: string | null
          description?: string | null
          effective_date?: string | null
          id?: string
          jurisdiction?: string
          last_amended_date?: string | null
          relevance_tags?: string[] | null
          source_type?: string
          title?: string
          updated_at?: string | null
          url?: string
        }
        Relationships: []
      }
      pdf_documents: {
        Row: {
          created_at: string
          file_path: string
          id: string
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          file_path: string
          id?: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          file_path?: string
          id?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          country_of_origin: string
          created_at: string
          email: string
          id: string
          is_onboarded: boolean | null
          name: string
          occupation: string | null
          visa_status: string
          voice_id: string | null
        }
        Insert: {
          country_of_origin: string
          created_at?: string
          email: string
          id: string
          is_onboarded?: boolean | null
          name: string
          occupation?: string | null
          visa_status: string
          voice_id?: string | null
        }
        Update: {
          country_of_origin?: string
          created_at?: string
          email?: string
          id?: string
          is_onboarded?: boolean | null
          name?: string
          occupation?: string | null
          visa_status?: string
          voice_id?: string | null
        }
        Relationships: []
      }
      scholarships: {
        Row: {
          amount: string
          created_at: string
          deadline: string | null
          description: string
          eligibility_criteria: Json | null
          field_of_study: string | null
          id: string
          name: string
          university_name: string | null
        }
        Insert: {
          amount: string
          created_at?: string
          deadline?: string | null
          description: string
          eligibility_criteria?: Json | null
          field_of_study?: string | null
          id?: string
          name: string
          university_name?: string | null
        }
        Update: {
          amount?: string
          created_at?: string
          deadline?: string | null
          description?: string
          eligibility_criteria?: Json | null
          field_of_study?: string | null
          id?: string
          name?: string
          university_name?: string | null
        }
        Relationships: []
      }
      team_messages: {
        Row: {
          attachments: Json | null
          content: string
          created_at: string
          id: string
          sender_id: string
          tagged_users: string[] | null
        }
        Insert: {
          attachments?: Json | null
          content: string
          created_at?: string
          id?: string
          sender_id: string
          tagged_users?: string[] | null
        }
        Update: {
          attachments?: Json | null
          content?: string
          created_at?: string
          id?: string
          sender_id?: string
          tagged_users?: string[] | null
        }
        Relationships: []
      }
      university_recommendations: {
        Row: {
          created_at: string
          id: string
          location: string | null
          match_score: number | null
          program_name: string
          requirements: Json | null
          tuition_fee_range: string | null
          university_name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          location?: string | null
          match_score?: number | null
          program_name: string
          requirements?: Json | null
          tuition_fee_range?: string | null
          university_name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          location?: string | null
          match_score?: number | null
          program_name?: string
          requirements?: Json | null
          tuition_fee_range?: string | null
          university_name?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      reprocess_document: {
        Args: { doc_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
