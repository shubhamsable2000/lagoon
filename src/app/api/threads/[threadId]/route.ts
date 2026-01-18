import { createAdminClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

interface RouteParams {
  params: Promise<{ threadId: string }>;
}

// PATCH /api/threads/[threadId] - Update thread (e.g., title)
export async function PATCH(req: Request, { params }: RouteParams) {
  try {
    const { threadId } = await params;
    const supabase = createAdminClient();
    const { title } = await req.json();

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    // Try to update in conversations table first
    const { error: convError } = await supabase
      .from('conversations')
      .update({ title, updated_at: new Date().toISOString() })
      .eq('id', threadId);

    if (convError) {
      console.log('Conversations table update failed, trying chat_messages:', convError.message);
      
      // Fallback: Update conversation_title in chat_messages
      const { error: msgError } = await supabase
        .from('chat_messages')
        .update({ conversation_title: title })
        .eq('conversation_id', threadId);

      if (msgError) {
        console.error('Error updating thread title in chat_messages:', msgError);
        return NextResponse.json({ error: msgError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in PATCH /api/threads/[threadId]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

