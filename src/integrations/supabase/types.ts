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
          conversation_id: string | null
          conversation_title: string | null
          created_at: string
          feedback: Json | null
          feedback_text: string | null
          guest_id: string | null
          id: string
          is_guest: boolean | null
          is_user_message: boolean
          message: string
          rating: number | null
          sources: Json | null
          user_id: string
          was_helpful: boolean | null
        }
        Insert: {
          conversation_id?: string | null
          conversation_title?: string | null
          created_at?: string
          feedback?: Json | null
          feedback_text?: string | null
          guest_id?: string | null
          id?: string
          is_guest?: boolean | null
          is_user_message: boolean
          message: string
          rating?: number | null
          sources?: Json | null
          user_id: string
          was_helpful?: boolean | null
        }
        Update: {
          conversation_id?: string | null
          conversation_title?: string | null
          created_at?: string
          feedback?: Json | null
          feedback_text?: string | null
          guest_id?: string | null
          id?: string
          is_guest?: boolean | null
          is_user_message?: boolean
          message?: string
          rating?: number | null
          sources?: Json | null
          user_id?: string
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
