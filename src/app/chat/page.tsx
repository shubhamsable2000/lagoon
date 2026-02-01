"use client";

import { useEffect, useState, Suspense, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useChat, type Message } from "@ai-sdk/react";
import { useAISDKRuntime } from "@assistant-ui/react-ai-sdk";
import { AssistantRuntimeProvider, useThreadRuntime } from "@assistant-ui/react";
import { Thread } from "@/components/assistant-ui/thread";
import { Header } from "@/components/chat/header";
import { Sidebar } from "@/components/chat/sidebar";
import { cn } from "@/lib/utils";
import { useThreads } from "@/hooks/useThreads";
import { X } from "lucide-react";
import Link from "next/link";
import { FullStory, init, isInitialized } from "@fullstory/browser";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  useUser,
} from '@clerk/nextjs';

const FULLSTORY_ORG_ID = process.env.NEXT_PUBLIC_FULLSTORY_ORG_ID;

// Guest Sign Up Modal - shown after 2 questions
function GuestSignUpModal({ 
  isOpen, 
  onClose 
}: { 
  isOpen: boolean; 
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 animate-in zoom-in-95 duration-200">
        {/* Close button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>

        {/* Logo */}
        <div className="flex items-center justify-center text-xl font-bold text-black gap-1 mb-6">
          <svg
            className="w-10 h-10"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M28 14C28 19.5228 23.5228 24 18 24C15.9653 24 14.0666 23.4223 12.4453 22.4167C12.9422 21.5144 13.2 20.4943 13.2 19.4167C13.2 16.0068 10.6932 13.2 7.2 13.2C6.42157 13.2 5.6757 13.3478 4.9866 13.6204C5.8544 8.95839 9.7393 5.33334 14.4 5.33334C20.6976 5.33334 25.8 10.4358 25.8 16.7333C25.8 19.5391 24.7424 22.1073 23.0125 24.0979C23.8376 23.5442 24.5736 22.8703 25.1919 22.0979C26.9436 20.1219 28 17.4977 28 14.6C28 8.08174 22.9183 3 16.4 3C10.6026 3 5.92447 6.78178 4.79588 11.9621C3.03605 13.208 1.9 15.2255 1.9 17.5C1.9 21.0899 4.56729 24 7.9 24C8.7 24 9.46593 23.856 10.1683 23.5927C11.9657 26.8794 15.7532 29 20 29C25.5228 29 30 24.5228 30 19C30 16.6132 29.1484 14.4271 27.7413 12.7413"
              stroke="#222222"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Heading */}
        <h2 className="text-2xl font-bold text-center mb-2" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          Sign up to unlock the<br />full potential of Lagoon
        </h2>
        
        <p className="text-sm text-gray-500 text-center mb-6">
          By continuing, you agree to our{' '}
          <Link href="/privacy" className="text-gray-700 underline hover:text-black">
            privacy policy
          </Link>
          .
        </p>

        {/* Sign In with Google */}
        <SignInButton mode="modal">
          <button className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 hover:bg-gray-50 font-medium py-3 px-4 rounded-xl mb-3 transition-colors">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
        </SignInButton>

        {/* Sign In with Apple */}
        <SignInButton mode="modal">
          <button className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 hover:bg-gray-50 font-medium py-3 px-4 rounded-xl mb-4 transition-colors">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
            </svg>
            Continue with Apple
          </button>
        </SignInButton>

        {/* Email input */}
        <div className="mb-3">
          <input 
            type="email" 
            placeholder="Enter your email"
            className="w-full border border-gray-300 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-gray-400"
          />
        </div>

        {/* Continue with email button */}
        <SignUpButton mode="modal">
          <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-400 font-medium py-3 px-4 rounded-xl mb-4 transition-colors">
            Continue with email
          </button>
        </SignUpButton>

        {/* SSO link */}
        <div className="text-center mb-4">
          <button className="text-sm text-gray-500 hover:text-gray-700 transition-colors">
            Single sign-on (SSO)
          </button>
        </div>

        {/* Close link */}
        <div className="text-center">
          <button 
            onClick={onClose}
            className="text-sm font-medium text-gray-700 hover:text-black transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// Component that handles auto-submitting the initial query using the thread runtime
function AutoSubmitQuery({ initialQuery, threadId, onSubmitted }: { initialQuery: string | null; threadId: string | null; onSubmitted: () => void }) {
  const threadRuntime = useThreadRuntime();
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    // Only submit if we have both a query AND a thread ID, and haven't submitted yet
    if (!initialQuery || !threadId || hasSubmittedRef.current) {
      return;
    }

    // Check sessionStorage to prevent duplicate submissions across re-renders
    const submittedKey = `submitted_${threadId}`;
    if (sessionStorage.getItem(submittedKey)) {
      return;
    }

    const checkAndSubmit = () => {
      const state = threadRuntime.getState();
      // Only submit when the thread is ready (not running)
      if (state.isRunning === false && !hasSubmittedRef.current) {
        hasSubmittedRef.current = true;
        sessionStorage.setItem(submittedKey, 'true');
        
        // Small delay to ensure URL and refs are updated
        setTimeout(() => {
          threadRuntime.append({
            role: "user",
            content: [{ type: "text", text: initialQuery }],
          });
          
          // Clear the query param to prevent re-submission
          onSubmitted();
        }, 100);
      }
    };

    // Small delay to ensure the thread ID is properly set in refs
    const timeoutId = setTimeout(() => {
      checkAndSubmit();
      
      // If not submitted yet, subscribe to state changes
      if (!hasSubmittedRef.current) {
        const unsubscribe = threadRuntime.subscribe(checkAndSubmit);
        return () => unsubscribe();
      }
    }, 50);

    return () => clearTimeout(timeoutId);
  }, [initialQuery, threadId, threadRuntime, onSubmitted]);

  return null;
}

// Separate component for the chat that remounts when thread/messages change
function ChatThread({ 
  threadId, 
  initialMessages,
  initialQuery,
  onQuerySubmitted,
  guestId,
  userId,
  isAuthenticated,
  threads,
  updateThreadTitle,
  createThread,
  onThreadCreated,
  onGuestMessageSent,
  onShowSignUpModal,
}: {
  threadId: string | null;
  initialMessages: Message[];
  initialQuery: string | null;
  onQuerySubmitted: () => void;
  guestId: string;
  userId: string | null;
  isAuthenticated: boolean;
  threads: { id: string; title: string; updatedAt: string }[];
  updateThreadTitle: (threadId: string, title: string) => void;
  createThread: (title?: string) => Promise<string | null>;
  onThreadCreated: (threadId: string) => void;
  onGuestMessageSent?: () => void;
  onShowSignUpModal?: () => void;
}) {
  // Track the current thread ID (may be created during first message)
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(threadId);
  
  // Create refs to hold current values for the request body
  // Initialize with current values immediately (not undefined)
  const threadIdRef = useRef(currentThreadId);
  const guestIdRef = useRef(guestId);
  const userIdRef = useRef(userId);
  const isAuthenticatedRef = useRef(isAuthenticated);
  const threadsRef = useRef(threads);
  const isCreatingThreadRef = useRef(false);
  const onShowSignUpModalRef = useRef(onShowSignUpModal);

  // Keep refs updated synchronously
  threadIdRef.current = currentThreadId;
  guestIdRef.current = guestId;
  userIdRef.current = userId;
  isAuthenticatedRef.current = isAuthenticated;
  threadsRef.current = threads;
  onShowSignUpModalRef.current = onShowSignUpModal;

  // Update currentThreadId when threadId prop changes
  useEffect(() => {
    setCurrentThreadId(threadId);
  }, [threadId]);

  // Generate a thread title from the first user message
  // Makes it more descriptive by using up to 60 chars
  const generateTitle = useCallback((message: string): string => {
    // Clean up the message - remove extra whitespace
    const cleaned = message.trim().replace(/\s+/g, ' ');
    // Use up to 60 characters for a more descriptive title
    const truncated = cleaned.slice(0, 60);
    return truncated.length < cleaned.length ? `${truncated}...` : truncated;
  }, []);

  // Set cookies for chat context (cookies are automatically sent with requests)
  useEffect(() => {
    // Set cookies that will be sent with chat API requests
    if (typeof document !== 'undefined') {
      document.cookie = `chat_thread_id=${threadIdRef.current || ''}; path=/; SameSite=Lax`;
      document.cookie = `chat_guest_id=${!isAuthenticatedRef.current ? (guestIdRef.current || '') : ''}; path=/; SameSite=Lax`;
      document.cookie = `chat_user_id=${isAuthenticatedRef.current ? (userIdRef.current || '') : ''}; path=/; SameSite=Lax`;
    }
  }, [currentThreadId, guestId, userId, isAuthenticated]);

  const chat = useChat({
    id: currentThreadId || 'default',
    api: "/api/chat",
    initialMessages: [], // Start empty
    onFinish: async (message) => {
      // Update thread title if this is the first message
      // Use threadIdRef.current since currentThreadId might not be updated yet
      const activeThread = threadIdRef.current || currentThreadId;
      console.log('onFinish called:', { activeThread, messagesCount: chat.messages.length });
      
      // Count user messages and show sign-up modal for guests after 2 messages
      if (!isAuthenticatedRef.current && onShowSignUpModalRef.current) {
        const userMessageCount = chat.messages.filter(m => m.role === 'user').length;
        console.log('Guest user message count:', userMessageCount);
        if (userMessageCount >= 2) {
          console.log('Showing sign-up modal for guest');
          onShowSignUpModalRef.current();
        }
      }
      
      // Update title for new threads (first 2 messages = user + assistant)
      if (activeThread && chat.messages.length <= 2) {
        const firstUserMessage = chat.messages.find(m => m.role === 'user');
        if (firstUserMessage) {
          let messageContent = '';
          if (typeof firstUserMessage.content === 'string') {
            messageContent = firstUserMessage.content;
          } else if (Array.isArray(firstUserMessage.content)) {
            messageContent = firstUserMessage.content
              .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
              .map(p => p.text)
              .join('');
          }
          
          if (messageContent) {
            const title = generateTitle(messageContent);
            console.log('Updating thread title:', { activeThread, title });
            updateThreadTitle(activeThread, title);
          }
        }
      }
    },
  });

  // Set messages after hook initializes
  const hasSetMessagesRef = useRef(false);
  useEffect(() => {
    if (initialMessages.length > 0 && !hasSetMessagesRef.current) {
      chat.setMessages(initialMessages);
      hasSetMessagesRef.current = true;
    }
  }, [initialMessages, chat]);

  const runtime = useAISDKRuntime(chat);

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ThreadWithAutoCreate
        initialQuery={initialQuery}
        threadId={currentThreadId}
        onQuerySubmitted={onQuerySubmitted}
        createThread={createThread}
        generateTitle={generateTitle}
        onThreadCreated={(newThreadId) => {
          threadIdRef.current = newThreadId;
          // DON'T call setCurrentThreadId here - it would change useChat's id
          // and create a new chat instance, losing the current messages.
          // The threadIdRef is sufficient for API calls.
          onThreadCreated(newThreadId);
        }}
        isCreatingThreadRef={isCreatingThreadRef}
        threadIdRef={threadIdRef}
        onGuestMessageSent={onGuestMessageSent}
      />
    </AssistantRuntimeProvider>
  );
}

// Wrapper component that intercepts message sending to create thread first
function ThreadWithAutoCreate({
  initialQuery,
  threadId,
  onQuerySubmitted,
  createThread,
  generateTitle,
  onThreadCreated,
  isCreatingThreadRef,
  threadIdRef,
  onGuestMessageSent,
}: {
  initialQuery: string | null;
  threadId: string | null;
  onQuerySubmitted: () => void;
  createThread: (title?: string) => Promise<string | null>;
  onGuestMessageSent?: () => void;
  generateTitle: (message: string) => string;
  onThreadCreated: (threadId: string) => void;
  isCreatingThreadRef: React.MutableRefObject<boolean>;
  threadIdRef: React.MutableRefObject<string | null>;
}) {
  const threadRuntime = useThreadRuntime();
  // Track messages that have been sent to prevent duplicates
  const sentMessagesRef = useRef<Set<string>>(new Set());
  // Store stable references to callbacks
  const createThreadRef = useRef(createThread);
  const generateTitleRef = useRef(generateTitle);
  const onThreadCreatedRef = useRef(onThreadCreated);
  const onGuestMessageSentRef = useRef(onGuestMessageSent);
  
  // Keep refs updated
  createThreadRef.current = createThread;
  generateTitleRef.current = generateTitle;
  onThreadCreatedRef.current = onThreadCreated;
  onGuestMessageSentRef.current = onGuestMessageSent;

  // Intercept the append function to create thread first
  // Only re-apply when threadRuntime changes
  useEffect(() => {
    const originalAppend = threadRuntime.append.bind(threadRuntime);
    
    threadRuntime.append = async (message) => {
      // Extract message text for deduplication
      let messageText = '';
      if (Array.isArray(message.content)) {
        messageText = message.content
          .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
          .map(p => p.text)
          .join('');
      } else if (typeof message.content === 'string') {
        messageText = message.content;
      }
      
      // Create a unique key for this message (thread + content)
      const messageKey = `${threadIdRef.current || 'new'}-${messageText}`;
      
      // Check if this exact message was already sent recently (within 5 seconds)
      if (sentMessagesRef.current.has(messageKey)) {
        console.log('Duplicate message prevented:', messageKey);
        return; // Skip duplicate
      }
      
      // Mark this message as sent
      sentMessagesRef.current.add(messageKey);
      // Remove after 5 seconds to allow re-sending the same message later
      setTimeout(() => sentMessagesRef.current.delete(messageKey), 5000);
      
      // If no thread exists, create one first
      console.log('ThreadWithAutoCreate: checking thread', { 
        threadIdRef: threadIdRef.current, 
        isCreating: isCreatingThreadRef.current 
      });
      
      if (!threadIdRef.current && !isCreatingThreadRef.current) {
        console.log('ThreadWithAutoCreate: Creating new thread...');
        isCreatingThreadRef.current = true;
        
        const title = generateTitleRef.current(messageText || 'New conversation');
        console.log('ThreadWithAutoCreate: Generated title:', title);
        
        const newThreadId = await createThreadRef.current(title);
        console.log('ThreadWithAutoCreate: Created thread:', newThreadId);
        
        if (newThreadId) {
          // Update the ref immediately
          threadIdRef.current = newThreadId;
          
          // Update URL BEFORE sending message so Referer header has thread ID
          // Use window.history to update URL synchronously
          const newUrl = `/chat?thread=${newThreadId}`;
          window.history.replaceState({}, '', newUrl);
          console.log('ThreadWithAutoCreate: Updated URL to:', newUrl);
          
          // Notify parent component
          onThreadCreatedRef.current(newThreadId);
          
          // Small delay to ensure URL is updated
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        
        isCreatingThreadRef.current = false;
      }
      
      console.log('ThreadWithAutoCreate: Sending message with threadId:', threadIdRef.current);
      
      // Track guest message for sign-up modal
      console.log('About to call onGuestMessageSent, ref exists:', !!onGuestMessageSentRef.current);
      if (onGuestMessageSentRef.current) {
        console.log('Calling onGuestMessageSent callback');
        onGuestMessageSentRef.current();
      }
      
      // Now send the message
      return originalAppend(message);
    };
    
    // Cleanup: restore original on unmount
    return () => {
      threadRuntime.append = originalAppend;
    };
  }, [threadRuntime, isCreatingThreadRef, threadIdRef]);

  return (
    <>
      <AutoSubmitQuery 
        initialQuery={initialQuery} 
        threadId={threadId} 
        onSubmitted={onQuerySubmitted} 
      />
      <Thread />
    </>
  );
}

function ChatContent() {
  const { user, isLoaded } = useUser();
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q");
  const threadIdParam = searchParams.get("thread");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Thread management
  const {
    threads,
    guestId,
    userId,
    isAuthenticated,
    createThread,
    deleteThread,
    switchThread,
    loadMessages,
    updateThreadTitle,
  } = useThreads();

  useEffect(() => {
    if (!FULLSTORY_ORG_ID) return;
    if (!isInitialized()) {
      init({ orgId: FULLSTORY_ORG_ID });
    }
  }, []);

  useEffect(() => {
    if (!FULLSTORY_ORG_ID || !isLoaded) return;
    const uid = userId || guestId;
    if (!uid) return;

    const properties: Record<string, unknown> = {
      isGuest: !userId && !!guestId,
    };
    if (user?.fullName) properties.displayName = user.fullName;
    const email = user?.primaryEmailAddress?.emailAddress;
    if (email) properties.email = email;

    FullStory("setIdentity", {
      uid,
      properties,
    });
  }, [userId, guestId, user, isLoaded]);

  // Guest sign-up modal state
  const [showGuestSignUpModal, setShowGuestSignUpModal] = useState(false);
  const guestMessageCountRef = useRef(0);
  
  // Track guest messages and show modal after 2 questions
  const handleGuestMessageSent = useCallback(() => {
    if (!isAuthenticated) {
      guestMessageCountRef.current += 1;
      console.log('Guest message sent, count:', guestMessageCountRef.current);
      // Show modal after 2 messages
      if (guestMessageCountRef.current >= 2) {
        console.log('Showing guest sign-up modal');
        setShowGuestSignUpModal(true);
      }
    }
  }, [isAuthenticated]);

  // Initialize thread ID from URL or create new one
  const [activeThreadId, setActiveThreadId] = useState<string | null>(threadIdParam);
  const [initialMessages, setInitialMessages] = useState<Message[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [messagesVersion, setMessagesVersion] = useState(0);

  // Generate a thread title from the first user message
  const generateTitle = useCallback((message: string): string => {
    const cleaned = message.trim().replace(/\s+/g, ' ');
    const truncated = cleaned.slice(0, 60);
    return truncated.length < cleaned.length ? `${truncated}...` : truncated;
  }, []);

  // Track if messages have been loaded for the current thread
  const [messagesLoaded, setMessagesLoaded] = useState(false);
  
  // Track if a thread was just created (to skip loading messages)
  const justCreatedThreadRef = useRef<string | null>(null);

  // Load messages when thread changes (either from URL or sidebar click)
  useEffect(() => {
    async function loadThreadMessages() {
      if (activeThreadId) {
        // Skip loading if this thread was just created - let the streaming response continue
        if (justCreatedThreadRef.current === activeThreadId) {
          justCreatedThreadRef.current = null;
          setMessagesLoaded(true);
          return;
        }
        
        setIsLoadingMessages(true);
        setMessagesLoaded(false); // Reset loaded state
        const messages = await loadMessages(activeThreadId);
        // Convert to the UIMessage format expected by useChat (with parts array)
        const chatMessages: Message[] = messages.map((m) => ({
          id: m.id,
          role: m.role as 'user' | 'assistant',
          // UIMessage expects 'parts' array, not 'content' string
          parts: [{ type: 'text' as const, text: m.content }],
          createdAt: new Date(m.createdAt),
        }));
        setInitialMessages(chatMessages);
        setMessagesVersion(v => v + 1); // Force re-mount of ChatThread
        setMessagesLoaded(true); // Mark as loaded
        setIsLoadingMessages(false);
      }
    }

    // Load messages whenever activeThreadId changes
    if (activeThreadId) {
      loadThreadMessages();
    } else {
      setInitialMessages([]);
      setMessagesVersion(v => v + 1);
      setMessagesLoaded(true); // No messages to load for new thread
    }
  }, [activeThreadId, loadMessages]);

  // Start a new chat - just clear the current thread, don't create one yet
  // Thread will be created when user sends their first message
  const handleNewChat = useCallback(() => {
    setActiveThreadId(null);
    setInitialMessages([]);
    setMessagesVersion(v => v + 1);
    router.push('/chat');
  }, [router]);

  // Handle thread selection from sidebar
  const handleSelectThread = useCallback(async (threadId: string) => {
    switchThread(threadId);
    setActiveThreadId(threadId);
    router.push(`/chat?thread=${threadId}`);
  }, [switchThread, router]);

  // Handle thread deletion
  const handleDeleteThread = useCallback(async (threadId: string) => {
    await deleteThread(threadId);
    if (activeThreadId === threadId) {
      setActiveThreadId(null);
      setInitialMessages([]);
      setMessagesVersion(v => v + 1);
      router.push('/chat');
    }
  }, [deleteThread, activeThreadId, router]);

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Clear the query parameter after initial submission to prevent duplicates
  const handleQuerySubmitted = useCallback(() => {
    if (activeThreadId) {
      // Replace URL to remove the ?q= parameter, keeping only the thread
      router.replace(`/chat?thread=${activeThreadId}`, { scroll: false });
    }
  }, [activeThreadId, router]);

  // Track if we're in the middle of creating a thread (to prevent remounting)
  const [isCreatingThread, setIsCreatingThread] = useState(false);
  
  // Handle when a thread is created (from ChatThread when user sends first message)
  const handleThreadCreated = useCallback((newThreadId: string) => {
    // Mark this thread as just created to skip loading messages if we navigate to it later
    justCreatedThreadRef.current = newThreadId;
    // Update activeThreadId but mark that we're creating so key doesn't change
    setIsCreatingThread(true);
    setActiveThreadId(newThreadId);
    // Reset after a short delay to allow future thread switches to remount
    setTimeout(() => setIsCreatingThread(false), 100);
  }, []);

  // Create a thread for the initial query from landing page
  // This handles the case when user comes from landing page with ?q=...
  const isCreatingInitialThreadRef = useRef(false);
  
  useEffect(() => {
    async function createInitialThread() {
      // Only create thread if we have an initial query but no thread yet
      const hasIdentity = userId || guestId;
      
      if (initialQuery && !activeThreadId && !threadIdParam && hasIdentity && !isCreatingInitialThreadRef.current) {
        isCreatingInitialThreadRef.current = true;
        const newThreadId = await createThread(generateTitle(initialQuery));
        if (newThreadId) {
          setActiveThreadId(newThreadId);
          // Update URL with thread ID so AutoSubmitQuery can work
          router.replace(`/chat?q=${encodeURIComponent(initialQuery)}&thread=${newThreadId}`, { scroll: false });
        }
        isCreatingInitialThreadRef.current = false;
      }
    }
    createInitialThread();
  }, [initialQuery, activeThreadId, threadIdParam, guestId, userId, createThread, generateTitle, router]);

  // Key that changes when thread or messages change to force ChatThread remount
  // But don't change during thread creation to preserve streaming state
  const chatKeyRef = useRef(`default-0`);
  if (!isCreatingThread) {
    chatKeyRef.current = `${activeThreadId || 'default'}-${messagesVersion}`;
  }
  const chatKey = chatKeyRef.current;

  return (
    <>
      <div className="flex h-screen bg-white overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onToggle={handleSidebarToggle}
          onNewChat={handleNewChat}
          currentThreadId={activeThreadId || undefined}
          threads={threads}
          onSelectThread={handleSelectThread}
          onDeleteThread={handleDeleteThread}
          isAuthenticated={isAuthenticated}
        />

        {/* Main Content */}
        <div className={cn(
          "flex-1 flex flex-col h-full transition-all duration-300",
          // Desktop: account for icon sidebar (56px / 14 units)
          "md:ml-14"
        )}>
          <Header sidebarOpen={sidebarOpen} onMenuClick={handleSidebarToggle} />
          <main className="flex-1 overflow-hidden">
            {isLoadingMessages || !messagesLoaded || (!guestId && !userId) ? (
              <div className="flex h-full items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
              </div>
            ) : (
              <ChatThread
                key={chatKey}
                threadId={activeThreadId}
                initialMessages={initialMessages}
                initialQuery={initialQuery}
                onQuerySubmitted={handleQuerySubmitted}
                guestId={guestId}
                userId={userId}
                isAuthenticated={isAuthenticated}
                threads={threads}
                updateThreadTitle={updateThreadTitle}
                createThread={createThread}
                onThreadCreated={handleThreadCreated}
                onGuestMessageSent={handleGuestMessageSent}
                onShowSignUpModal={() => setShowGuestSignUpModal(true)}
              />
            )}
          </main>
        </div>
      </div>

      {/* Sign In Card - Desktop only, for non-authenticated users */}
      <SignedOut>
        <div className="fixed bottom-28 right-4 z-50 hidden md:block animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-white text-black rounded-xl shadow-lg p-5 w-72 border border-gray-200">
            <div className="flex justify-end">
              <button 
                className="text-gray-400 p-1 rounded cursor-default"
                disabled
              >
                <X className="h-4 w-4" />
              </button>
            </div>
              <div className="flex flex-col items-center text-center -mt-4">
                {/* Lagoon Logo */}
                <div className="flex items-center text-xl font-bold text-black gap-1 mb-4">
                  <svg
                    className="w-7 h-7"
                    viewBox="0 0 32 32"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M28 14C28 19.5228 23.5228 24 18 24C15.9653 24 14.0666 23.4223 12.4453 22.4167C12.9422 21.5144 13.2 20.4943 13.2 19.4167C13.2 16.0068 10.6932 13.2 7.2 13.2C6.42157 13.2 5.6757 13.3478 4.9866 13.6204C5.8544 8.95839 9.7393 5.33334 14.4 5.33334C20.6976 5.33334 25.8 10.4358 25.8 16.7333C25.8 19.5391 24.7424 22.1073 23.0125 24.0979C23.8376 23.5442 24.5736 22.8703 25.1919 22.0979C26.9436 20.1219 28 17.4977 28 14.6C28 8.08174 22.9183 3 16.4 3C10.6026 3 5.92447 6.78178 4.79588 11.9621C3.03605 13.208 1.9 15.2255 1.9 17.5C1.9 21.0899 4.56729 24 7.9 24C8.7 24 9.46593 23.856 10.1683 23.5927C11.9657 26.8794 15.7532 29 20 29C25.5228 29 30 24.5228 30 19C30 16.6132 29.1484 14.4271 27.7413 12.7413"
                      stroke="#222222"
                      strokeWidth="2"
                    />
                  </svg>
                  <span className="ml-1">Lagoon</span>
                </div>

                <h2 className="text-xl font-bold mb-2">Sign in to Lagoon</h2>
                
                <ul className="text-sm text-gray-600 mb-4 text-left w-full space-y-1">
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Get personalized answers
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Save your conversations
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    Access them anywhere
                  </li>
                </ul>

                <SignInButton mode="modal">
                  <button className="w-full bg-black text-white hover:bg-gray-800 font-medium shadow-sm py-2 px-4 rounded-lg mb-3 transition-colors">
                    Sign in
                  </button>
                </SignInButton>

                <p className="text-xs text-gray-600">
                  Don&apos;t have an account?{' '}
                  <SignUpButton mode="modal">
                    <button className="text-blue-600 hover:underline">
                      Sign up
                    </button>
                  </SignUpButton>
                </p>
            </div>
          </div>
        </div>
      </SignedOut>

      {/* Guest Sign Up Modal - shown after 2 questions */}
      <GuestSignUpModal 
        isOpen={showGuestSignUpModal} 
        onClose={() => setShowGuestSignUpModal(false)} 
      />
    </>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
