import { createAdminClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

interface RouteParams {
  params: Promise<{ threadId: string }>;
}

// GET /api/threads/[threadId]/messages - Get all messages for a thread
export async function GET(req: Request, { params }: RouteParams) {
  try {
    const { threadId } = await params;
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from('chat_messages')
      .select('id, message, is_user_message, created_at')
      .eq('conversation_id', threadId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Transform to the format expected by the chat UI
    const messages = data
      ?.filter((msg) => msg.message) // Filter out empty messages
      .map((msg) => ({
        id: msg.id,
        role: msg.is_user_message ? 'user' : 'assistant',
        content: msg.message,
        createdAt: msg.created_at,
      }));

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Error in GET /api/threads/[threadId]/messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/threads/[threadId]/messages - Add a message to a thread
export async function POST(req: Request, { params }: RouteParams) {
  try {
    const { threadId } = await params;
    const supabase = createAdminClient();
    const { role, content, guestId, userId } = await req.json();

    // Determine if authenticated
    const isAuthenticated = !!userId;

    // Insert message into chat_messages
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        conversation_id: threadId,
        message: content,
        is_user_message: role === 'user',
        guest_id: !isAuthenticated ? guestId : null,
        user_id: isAuthenticated ? userId : null,
        is_guest: !isAuthenticated,
      })
      .select()
      .single();

    if (error) {
      console.error('Error saving message:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update the conversation's updated_at timestamp
    await supabase
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', threadId);

    return NextResponse.json({
      message: {
        id: data.id,
        role: data.is_user_message ? 'user' : 'assistant',
        content: data.message,
        createdAt: data.created_at,
      },
    });
  } catch (error) {
    console.error('Error in POST /api/threads/[threadId]/messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
