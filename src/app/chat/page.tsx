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
import {
  SignInButton,
  SignUpButton,
  SignedOut,
} from '@clerk/nextjs';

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

  // Keep refs updated synchronously
  threadIdRef.current = currentThreadId;
  guestIdRef.current = guestId;
  userIdRef.current = userId;
  isAuthenticatedRef.current = isAuthenticated;
  threadsRef.current = threads;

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

  const chat = useChat({
    id: currentThreadId || 'default',
    api: "/api/chat",
    initialMessages: [], // Start empty
    experimental_prepareRequestBody: ({ messages, id }) => {
      return {
        messages,
        id,
        threadId: threadIdRef.current,
        guestId: !isAuthenticatedRef.current ? guestIdRef.current : undefined,
        userId: isAuthenticatedRef.current ? userIdRef.current : undefined,
        title: threadsRef.current.find(t => t.id === threadIdRef.current)?.title,
      };
    },
    onFinish: async (message) => {
      // Update thread title if this is the first message
      // Use threadIdRef.current since currentThreadId might not be updated yet
      const activeThread = threadIdRef.current || currentThreadId;
      console.log('onFinish called:', { activeThread, messagesCount: chat.messages.length });
      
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
}: {
  initialQuery: string | null;
  threadId: string | null;
  onQuerySubmitted: () => void;
  createThread: (title?: string) => Promise<string | null>;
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
  
  // Keep refs updated
  createThreadRef.current = createThread;
  generateTitleRef.current = generateTitle;
  onThreadCreatedRef.current = onThreadCreated;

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
      if (!threadIdRef.current && !isCreatingThreadRef.current) {
        isCreatingThreadRef.current = true;
        
        const title = generateTitleRef.current(messageText || 'New conversation');
        const newThreadId = await createThreadRef.current(title);
        
        if (newThreadId) {
          // Update the ref immediately
          threadIdRef.current = newThreadId;
          
          // Update URL BEFORE sending message so Referer header has thread ID
          // Use window.history to update URL synchronously
          const newUrl = `/chat?thread=${newThreadId}`;
          window.history.replaceState({}, '', newUrl);
          
          // Notify parent component
          onThreadCreatedRef.current(newThreadId);
          
          // Small delay to ensure URL is updated
          await new Promise(resolve => setTimeout(resolve, 50));
        }
        
        isCreatingThreadRef.current = false;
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
        />

        {/* Main Content */}
        <div className={cn(
          "flex-1 flex flex-col h-full transition-all duration-300",
          // Desktop: account for icon sidebar (56px / 14 units)
          "md:ml-14"
        )}>
          <Header sidebarOpen={sidebarOpen} onMenuClick={handleSidebarToggle} />
          <main className="flex-1 overflow-hidden">
            {isLoadingMessages || !messagesLoaded ? (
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
