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
        Relationships: []
      }
      conversations: {
        Row: {
          id: string
          user_id: string | null
          guest_id: string | null
          title: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          guest_id?: string | null
          title?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          guest_id?: string | null
          title?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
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

// Helper types
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Convenience types
export type ChatMessage = Tables<'chat_messages'>
export type ChatMessageInsert = TablesInsert<'chat_messages'>
export type Conversation = Tables<'conversations'>
export type ConversationInsert = TablesInsert<'conversations'>

