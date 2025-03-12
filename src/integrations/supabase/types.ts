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
        Args: {
          doc_id: string
        }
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

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never
