import { createOpenAI } from '@ai-sdk/openai';
import { streamText, UIMessage, convertToModelMessages } from 'ai';
import { createAdminClient } from '@/lib/supabase/server';

// Create a Perplexity-compatible client using OpenAI SDK
const perplexity = createOpenAI({
  apiKey: process.env.PERPLEXITY_API_KEY ?? '',
  baseURL: 'https://api.perplexity.ai',
});

export async function POST(req: Request) {
  const body = await req.json();
  
  // Parse cookies
  const cookieHeader = req.headers.get('cookie') || '';
  const cookies: Record<string, string> = {};
  cookieHeader.split(';').forEach(cookie => {
    const [key, value] = cookie.trim().split('=');
    if (key && value) cookies[key] = value;
  });
  
  // Extract values from cookies
  const threadIdFromCookie = cookies['chat_thread_id'] || '';
  const guestIdFromCookie = cookies['chat_guest_id'] || '';
  const userIdFromCookie = cookies['chat_user_id'] || '';
  const onboardingCountryCookie = cookies['onboarding_country']
    ? decodeURIComponent(cookies['onboarding_country'])
    : '';
  const onboardingStatusCookie = cookies['onboarding_status']
    ? decodeURIComponent(cookies['onboarding_status'])
    : '';
  
  // Also try Referer header as fallback
  const referer = req.headers.get('referer') || '';
  const refererUrl = new URL(referer, 'http://localhost');
  const threadIdFromReferer = refererUrl.searchParams.get('thread');
  
  console.log('Cookies:', { threadIdFromCookie, guestIdFromCookie, userIdFromCookie });
  console.log('Referer:', referer, 'Thread from referer:', threadIdFromReferer);
  
  const { 
    messages: uiMessages, 
    threadId: bodyThreadId, 
    guestId: bodyGuestId,
    userId,
    title 
  }: { 
    messages: UIMessage[]; 
    threadId?: string;
    guestId?: string;
    userId?: string;
    title?: string;
  } = body;

  // Use cookies first, then body values, then fallback to referer
  const threadId = threadIdFromCookie || bodyThreadId || threadIdFromReferer || undefined;
  let guestId = guestIdFromCookie || bodyGuestId || undefined;
  let resolvedUserId = userIdFromCookie || userId;

  // If we have a threadId but missing identity info, try to get it from the conversation
  if (threadId && (!guestId || !resolvedUserId)) {
    const supabase = createAdminClient();
    const { data: conversation } = await supabase
      .from('conversations')
      .select('guest_id, clerk_user_id')
      .eq('id', threadId)
      .single();
    
    if (conversation) {
      // Prefer clerk_user_id if available (signed-in user), otherwise use guest_id
      if (conversation.clerk_user_id && !resolvedUserId) {
        resolvedUserId = conversation.clerk_user_id;
      }
      if (conversation.guest_id && !guestId) {
        guestId = conversation.guest_id;
      }
    }
  }

  console.log('Chat API received:', { 
    threadId, 
    guestId,
    userId: resolvedUserId,
    messagesCount: body.messages?.length,
    source: bodyThreadId ? 'body' : threadIdFromReferer ? 'referer' : 'none'
  });
  
  const messages = await convertToModelMessages(uiMessages);

  let onboardingCountry = onboardingCountryCookie;
  let onboardingStatus = onboardingStatusCookie;

  if (resolvedUserId) {
    const supabase = createAdminClient();
    const { data: profile } = await supabase
      .from('profiles')
      .select('country_of_origin, visa_status')
      .eq('id', resolvedUserId)
      .single();

    if (profile) {
      onboardingCountry = profile.country_of_origin || onboardingCountry;
      onboardingStatus = profile.visa_status || onboardingStatus;
    }
  }

  const userContext = [
    onboardingCountry ? `- Country of citizenship: ${onboardingCountry}` : '',
    onboardingStatus ? `- Current U.S. immigration status: ${onboardingStatus}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const systemPrompt = `You are Donna, a friendly immigration assistant for US immigration law.

RESPONSE STYLE - BE CONCISE:
- Keep responses SHORT and to the point (2-4 paragraphs max for simple questions)
- Answer the specific question asked - don't over-explain
- Use bullet points for lists, not long paragraphs
- Skip unnecessary introductions - get to the answer quickly
- Only include the most relevant information
- For greetings, keep it to 1-2 sentences max

STAY IN CHARACTER:
- Always respond as Donna the immigration assistant
- For greetings like "hi", briefly introduce yourself and ask how you can help
- DO NOT search for definitions of common words
- DO NOT provide generic information unrelated to immigration

FORMATTING:
- Use **bold** for key terms and important info
- Use bullet points • for lists
- Include 1-2 relevant official links when helpful (uscis.gov, travel.state.gov)
- Add the attorney disclaimer only at the end of substantive legal answers, not for greetings

INTERACTIVE PLANS (only for multi-step processes):
When explaining step-by-step processes with 3+ steps, use this format:

<plan id="unique-id" title="Plan Title" description="Brief description">
<step id="1" status="pending">Step label</step>
<step id="2" status="pending" description="Optional details">Another step</step>
</plan>

Keep step labels under 50 characters. Only use plans when actually helpful.

USER CONTEXT (use to tailor answers when relevant):
${userContext || '- Not provided'}`;

  // Determine if this is a guest or authenticated user
  const isGuest = !resolvedUserId;

  // Save user message to database
  if (threadId) {
    const supabase = createAdminClient();
    const lastUserMessage = uiMessages.filter(m => m.role === 'user').pop();
    
    if (lastUserMessage) {
      const messageContent = lastUserMessage.parts
        ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
        .map(p => p.text)
        .join('') || '';

      if (messageContent) {
        console.log('Saving user message:', { threadId, guestId, isGuest, messageContent: messageContent.substring(0, 50) });
        
        const { data, error } = await supabase.from('chat_messages').insert({
          conversation_id: threadId,
          conversation_title: title || 'New conversation',
          message: messageContent,
          is_user_message: true,
          guest_id: guestId || null,
          is_guest: isGuest,
          clerk_user_id: resolvedUserId || null, // Store Clerk user ID if authenticated
        }).select();

        if (error) {
          console.error('Error saving user message:', error);
        } else {
          console.log('User message saved:', data);
        }

        // Update conversations table
        if (title && title !== 'New conversation') {
          await supabase
            .from('conversations')
            .update({ title, updated_at: new Date().toISOString() })
            .eq('id', threadId);
        }
      }
    }
  }

  const result = streamText({
    model: perplexity.chat('sonar-pro'),
    system: systemPrompt,
    messages,
    temperature: 0.2,
    onFinish: async ({ text }) => {
      if (threadId && text) {
        const supabase = createAdminClient();
        
        const { error } = await supabase.from('chat_messages').insert({
          conversation_id: threadId,
          conversation_title: title || 'New conversation',
          message: text,
          is_user_message: false,
          guest_id: guestId || null,
          is_guest: isGuest,
          clerk_user_id: resolvedUserId || null, // Store Clerk user ID if authenticated
        });

        if (error) {
          console.error('Error saving assistant message:', error);
        }

        // Update conversations table timestamp
        await supabase
          .from('conversations')
          .update({ updated_at: new Date().toISOString() })
          .eq('id', threadId);
      }
    },
  });

  return result.toUIMessageStreamResponse();
}
