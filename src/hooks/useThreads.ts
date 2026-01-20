"use client";

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';

export interface Thread {
  id: string;
  title: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

// Get or create a guest ID for anonymous users
function getGuestId(): string {
  if (typeof window === 'undefined') return '';
  
  let guestId = localStorage.getItem('donna_guest_id');
  if (!guestId) {
    guestId = crypto.randomUUID();
    localStorage.setItem('donna_guest_id', guestId);
  }
  return guestId;
}

// Initialize guest ID immediately (not in useEffect) to ensure it's available on first render
function getInitialGuestId(): string {
  if (typeof window === 'undefined') return '';
  return getGuestId();
}

export function useThreads() {
  const { user, isLoaded: isUserLoaded } = useUser();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Initialize guest ID synchronously to ensure it's available on first render
  // This is safe because getGuestId() handles SSR by returning ''
  const [guestId] = useState<string>(() => getInitialGuestId());

  // Determine the user identifier - Clerk user ID if authenticated, guest ID otherwise
  const userId = user?.id || null;
  const effectiveId = userId || guestId;
  const isAuthenticated = !!userId;

  // Fetch threads on mount or when user changes
  useEffect(() => {
    if (!isUserLoaded) return;
    if (!effectiveId) return;
    
    async function fetchThreads() {
      try {
        const params = new URLSearchParams();
        if (userId) {
          params.set('userId', userId);
        } else {
          params.set('guestId', effectiveId);
        }
        
        const response = await fetch(`/api/threads?${params.toString()}`);
        const data = await response.json();
        if (data.threads) {
          setThreads(data.threads);
        }
      } catch (error) {
        console.error('Error fetching threads:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchThreads();
  }, [effectiveId, userId, isUserLoaded]);

  // Create a new thread
  const createThread = useCallback(async (title?: string): Promise<string | null> => {
    try {
      const response = await fetch('/api/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title, 
          guestId: !userId ? effectiveId : undefined,
          userId: userId || undefined,
        }),
      });
      const data = await response.json();
      
      if (data.thread) {
        setThreads((prev) => [data.thread, ...prev]);
        setCurrentThreadId(data.thread.id);
        return data.thread.id;
      }
      return null;
    } catch (error) {
      console.error('Error creating thread:', error);
      return null;
    }
  }, [effectiveId, userId]);

  // Delete a thread
  const deleteThread = useCallback(async (threadId: string) => {
    try {
      await fetch(`/api/threads?threadId=${threadId}`, {
        method: 'DELETE',
      });
      setThreads((prev) => prev.filter((t) => t.id !== threadId));
      if (currentThreadId === threadId) {
        setCurrentThreadId(null);
      }
    } catch (error) {
      console.error('Error deleting thread:', error);
    }
  }, [currentThreadId]);

  // Switch to a thread
  const switchThread = useCallback((threadId: string) => {
    setCurrentThreadId(threadId);
  }, []);

  // Load messages for a thread
  const loadMessages = useCallback(async (threadId: string): Promise<Message[]> => {
    try {
      const response = await fetch(`/api/threads/${threadId}/messages`);
      const data = await response.json();
      return data.messages || [];
    } catch (error) {
      console.error('Error loading messages:', error);
      return [];
    }
  }, []);

  // Update thread title (both locally and in database)
  const updateThreadTitle = useCallback(async (threadId: string, title: string) => {
    console.log('updateThreadTitle called:', { threadId, title });
    
    // Update local state immediately for responsiveness
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, title } : t))
    );
    
    // Persist to database
    try {
      const response = await fetch(`/api/threads/${threadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });
      console.log('Thread title update response:', response.status);
    } catch (error) {
      console.error('Error updating thread title:', error);
    }
  }, []);

  return {
    threads,
    currentThreadId,
    isLoading,
    guestId: effectiveId,
    userId,
    isAuthenticated,
    createThread,
    deleteThread,
    switchThread,
    loadMessages,
    updateThreadTitle,
  };
}
