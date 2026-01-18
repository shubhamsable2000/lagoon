import { createAdminClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Helper to check if conversations table exists
async function hasConversationsTable(supabase: ReturnType<typeof createAdminClient>): Promise<boolean> {
  const { error } = await supabase.from('conversations').select('id').limit(1);
  return !error || error.code !== 'PGRST205'; // PGRST205 = table not found
}

// GET /api/threads - List all conversations for the current user/guest
export async function GET(req: Request) {
  try {
    const supabase = createAdminClient();
    const { searchParams } = new URL(req.url);
    const guestId = searchParams.get('guestId');
    const userId = searchParams.get('userId');

    // Check if we have the conversations table
    const useConversationsTable = await hasConversationsTable(supabase);

    if (useConversationsTable) {
      // SCALABLE: Query the conversations table directly
      let query = supabase
        .from('conversations')
        .select('id, title, created_at, updated_at')
        .order('updated_at', { ascending: false });

      if (userId) {
        // For Clerk users, check clerk_user_id column
        query = query.eq('clerk_user_id', userId);
      } else if (guestId) {
        query = query.eq('guest_id', guestId);
      } else {
        return NextResponse.json({ threads: [] });
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching conversations:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const threads = (data || []).map((conv) => ({
        id: conv.id,
        title: conv.title || 'New conversation',
        updatedAt: conv.updated_at,
      }));

      return NextResponse.json({ threads });
    } else {
      // FALLBACK: Use chat_messages table (less scalable but works)
      let query = supabase
        .from('chat_messages')
        .select('conversation_id, conversation_title, created_at')
        .not('conversation_id', 'is', null)
        .order('created_at', { ascending: false });

      if (userId) {
        // For Clerk users, check clerk_user_id column
        query = query.eq('clerk_user_id', userId);
      } else if (guestId) {
        query = query.eq('guest_id', guestId);
      } else {
        return NextResponse.json({ threads: [] });
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching threads:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      // Group by conversation_id
      const threadsMap = new Map<string, { id: string; title: string; updatedAt: string }>();
      data?.forEach((msg) => {
        if (msg.conversation_id && !threadsMap.has(msg.conversation_id)) {
          threadsMap.set(msg.conversation_id, {
            id: msg.conversation_id,
            title: msg.conversation_title || 'New conversation',
            updatedAt: msg.created_at,
          });
        }
      });

      return NextResponse.json({ threads: Array.from(threadsMap.values()) });
    }
  } catch (error) {
    console.error('Error in GET /api/threads:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/threads - Create a new conversation
export async function POST(req: Request) {
  try {
    const supabase = createAdminClient();
    const { title, guestId, userId } = await req.json();

    const conversationId = crypto.randomUUID();

    // Ensure guest profile exists for anonymous users
    if (guestId && !userId) {
      const { data: existingGuest } = await supabase
        .from('guest_profiles')
        .select('id')
        .eq('id', guestId)
        .single();

      if (!existingGuest) {
        await supabase.from('guest_profiles').insert({
          id: guestId,
          visa_status: 'unknown',
          country_of_origin: 'unknown',
        });
      }
    }

    // Check if we have the conversations table
    const useConversationsTable = await hasConversationsTable(supabase);

    if (useConversationsTable) {
      // SCALABLE: Create in conversations table
      const { data, error } = await supabase
        .from('conversations')
        .insert({
          id: conversationId,
          title: title || 'New conversation',
          clerk_user_id: userId || null, // Store Clerk user ID for authenticated users
          guest_id: !userId ? guestId : null, // Only store guest_id for guests
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating conversation:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({
        thread: {
          id: data.id,
          title: data.title || 'New conversation',
          updatedAt: data.updated_at,
        },
      });
    } else {
      // FALLBACK: Create placeholder in chat_messages
      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          conversation_id: conversationId,
          conversation_title: title || 'New conversation',
          message: '',
          is_user_message: false,
          guest_id: !userId ? guestId : null,
          is_guest: !userId,
          clerk_user_id: userId || null,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating thread:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({
        thread: {
          id: conversationId,
          title: title || 'New conversation',
          updatedAt: data.created_at,
        },
      });
    }
  } catch (error) {
    console.error('Error in POST /api/threads:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/threads - Update a conversation title
export async function PUT(req: Request) {
  try {
    const supabase = createAdminClient();
    const { threadId, title } = await req.json();

    if (!threadId) {
      return NextResponse.json({ error: 'Thread ID is required' }, { status: 400 });
    }

    const useConversationsTable = await hasConversationsTable(supabase);

    if (useConversationsTable) {
      const { data, error } = await supabase
        .from('conversations')
        .update({ title, updated_at: new Date().toISOString() })
        .eq('id', threadId)
        .select()
        .single();

      if (error) {
        console.error('Error updating conversation:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({
        thread: { id: data.id, title: data.title, updatedAt: data.updated_at },
      });
    } else {
      // FALLBACK: Update title in chat_messages
      const { error } = await supabase
        .from('chat_messages')
        .update({ conversation_title: title })
        .eq('conversation_id', threadId);

      if (error) {
        console.error('Error updating thread:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({
        thread: { id: threadId, title, updatedAt: new Date().toISOString() },
      });
    }
  } catch (error) {
    console.error('Error in PUT /api/threads:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/threads - Delete a conversation and its messages
export async function DELETE(req: Request) {
  try {
    const supabase = createAdminClient();
    const { searchParams } = new URL(req.url);
    const threadId = searchParams.get('threadId');

    if (!threadId) {
      return NextResponse.json({ error: 'Thread ID is required' }, { status: 400 });
    }

    // Always delete messages
    await supabase.from('chat_messages').delete().eq('conversation_id', threadId);

    // Delete from conversations table if it exists
    const useConversationsTable = await hasConversationsTable(supabase);
    if (useConversationsTable) {
      await supabase.from('conversations').delete().eq('id', threadId);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/threads:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
