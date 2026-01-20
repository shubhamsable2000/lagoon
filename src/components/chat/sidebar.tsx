"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Plus, 
  MessageSquare, 
  ChevronLeft,
  ChevronRight,
  Trash2,
  Menu,
  History,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
} from '@clerk/nextjs';

interface Thread {
  id: string;
  title: string;
  updatedAt: string;
}

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onNewChat: () => void;
  currentThreadId?: string;
  threads?: Thread[];
  onSelectThread?: (threadId: string) => void;
  onDeleteThread?: (threadId: string) => void;
  isAuthenticated?: boolean;
}

// Group threads by date
function groupThreadsByDate(threads: Thread[]) {
  const today: Thread[] = [];
  const yesterday: Thread[] = [];
  const older: Thread[] = [];

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart.getTime() - 86400000);
  const weekAgo = new Date(todayStart.getTime() - 7 * 86400000);

    threads.forEach((thread) => {
    const threadDate = new Date(thread.updatedAt);
    if (threadDate >= todayStart) {
        today.push(thread);
    } else if (threadDate >= yesterdayStart) {
        yesterday.push(thread);
    } else if (threadDate >= weekAgo) {
        older.push(thread);
      }
    });

    return { today, yesterday, older };
}

// Thread list item component
function ThreadItem({ 
  thread, 
  isActive, 
  onSelect, 
  onDelete 
}: { 
  thread: Thread; 
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const [showActions, setShowActions] = useState(false);

  return (
      <div
        className={cn(
        "group relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200",
        isActive 
          ? "bg-white shadow-sm border border-gray-100" 
          : "hover:bg-white/60"
      )}
      onClick={onSelect}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
        isActive ? "bg-black" : "bg-gray-100"
      )}>
        <MessageSquare className={cn(
          "h-4 w-4",
          isActive ? "text-white" : "text-gray-500"
        )} />
      </div>
      <span className={cn(
        "text-sm truncate flex-1",
        isActive ? "text-black font-medium" : "text-gray-600"
      )}>
        {thread.title}
      </span>
      
      {showActions && (
        <button 
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Trash2 className="h-3.5 w-3.5 text-gray-400 hover:text-red-500 transition-colors" />
        </button>
      )}
    </div>
  );
}

// Section header component
function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2">
      <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
        {title}
      </span>
      <div className="flex-1 h-px bg-gray-100" />
    </div>
  );
}

// History Panel - shows thread list
function HistoryPanel({ 
  threads = [],
  currentThreadId,
  onSelectThread,
  onDeleteThread,
  onClose,
}: { 
  threads?: Thread[];
  currentThreadId?: string;
  onSelectThread?: (threadId: string) => void;
  onDeleteThread?: (threadId: string) => void;
  onClose: () => void;
}) {
  const grouped = groupThreadsByDate(threads);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-black">History</h2>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="h-4 w-4 text-gray-500" />
        </button>
      </div>

      {/* Thread List */}
      <div className="flex-1 overflow-y-auto py-3 px-2">
        {threads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <MessageSquare className="h-5 w-5 text-gray-400" />
            </div>
            <p className="text-sm text-gray-500 text-center">No conversations yet</p>
            <p className="text-xs text-gray-400 text-center mt-1">Start a new chat to begin</p>
          </div>
        ) : (
          <div className="space-y-4">
              {grouped.today.length > 0 && (
              <div>
                <SectionHeader title="Today" />
                <div className="space-y-1">
                  {grouped.today.map((thread) => (
                    <ThreadItem
                      key={thread.id}
                      thread={thread}
                      isActive={thread.id === currentThreadId}
                      onSelect={() => onSelectThread?.(thread.id)}
                      onDelete={() => onDeleteThread?.(thread.id)}
                    />
                  ))}
                </div>
                </div>
              )}

              {grouped.yesterday.length > 0 && (
              <div>
                <SectionHeader title="Yesterday" />
                <div className="space-y-1">
                  {grouped.yesterday.map((thread) => (
                    <ThreadItem
                      key={thread.id}
                      thread={thread}
                      isActive={thread.id === currentThreadId}
                      onSelect={() => onSelectThread?.(thread.id)}
                      onDelete={() => onDeleteThread?.(thread.id)}
                    />
                  ))}
                </div>
                </div>
              )}

              {grouped.older.length > 0 && (
              <div>
                <SectionHeader title="Previous 7 Days" />
                <div className="space-y-1">
                  {grouped.older.map((thread) => (
                    <ThreadItem
                      key={thread.id}
                      thread={thread}
                      isActive={thread.id === currentThreadId}
                      onSelect={() => onSelectThread?.(thread.id)}
                      onDelete={() => onDeleteThread?.(thread.id)}
                    />
                  ))}
                </div>
                </div>
              )}
            </div>
        )}
      </div>
    </div>
  );
}

// Sign In Prompt for Guest Users
function GuestSignInPrompt({ onClose }: { onClose: () => void }) {
  return (
    <div className="h-full w-80 bg-white shadow-xl border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
        <span className="font-semibold text-gray-900">History</span>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="h-4 w-4 text-gray-500" />
        </button>
      </div>

      {/* Sign In Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {/* Logo */}
        <div className="flex items-center text-xl font-bold text-black gap-1 mb-6">
          <svg
            className="w-8 h-8"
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

        <h2 className="text-2xl font-bold text-center mb-2" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          Sign in to save your<br />conversations
        </h2>
        
        <p className="text-sm text-gray-500 text-center mb-6">
          By continuing, you agree to our{' '}
          <Link href="/privacy" className="text-gray-700 underline hover:text-black">
            privacy policy
          </Link>
          .
        </p>

        {/* Feature List */}
        <ul className="text-sm text-gray-600 mb-6 w-full space-y-2">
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

        {/* Sign In Button */}
        <SignInButton mode="modal">
          <button className="w-full bg-black text-white hover:bg-gray-800 font-medium shadow-sm py-3 px-4 rounded-xl mb-3 transition-colors">
            Sign in
          </button>
        </SignInButton>

        <p className="text-sm text-gray-500">
          Don&apos;t have an account?{' '}
          <SignUpButton mode="modal">
            <button className="text-black font-medium hover:underline">
              Sign up
            </button>
          </SignUpButton>
        </p>
      </div>
    </div>
  );
}

// Hover History Preview Component
function HistoryHoverPreview({
  threads,
  onSelectThread,
  onViewAll,
}: {
  threads: Thread[];
  onSelectThread: (threadId: string) => void;
  onViewAll: () => void;
}) {
  const recentThreads = threads.slice(0, 15); // Show last 15 conversations

  return (
    <div className="h-full w-72 bg-white shadow-xl border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
        <span className="font-semibold text-gray-900">History</span>
      </div>

      {/* Recent Section */}
      <div className="flex-1 overflow-y-auto p-2">
        <span className="px-2 text-xs font-medium text-gray-400 uppercase tracking-wider">Recent</span>
        
        <div className="mt-2 space-y-0.5">
          {recentThreads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <MessageSquare className="h-5 w-5 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500 text-center">No conversations yet</p>
              <p className="text-xs text-gray-400 text-center mt-1">Start a new chat to begin</p>
            </div>
          ) : (
            recentThreads.map((thread) => (
              <button
                key={thread.id}
                onClick={() => onSelectThread(thread.id)}
                className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-50 transition-colors group"
              >
                <span className="text-sm text-gray-700 truncate block group-hover:text-gray-900">
                  {thread.title}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* View All Button */}
      <div className="p-3 border-t border-gray-100">
        <button
          onClick={onViewAll}
          className="w-full text-center text-sm text-gray-500 hover:text-gray-700 py-2 hover:bg-gray-50 rounded-lg transition-colors"
        >
          View All
        </button>
      </div>
    </div>
  );
}

// Minimal Icon Sidebar (Perplexity-style)
function IconSidebar({ 
  onNewChat,
  onHistoryClick,
  isHistoryActive,
  threads,
  onSelectThread,
}: { 
  onNewChat: () => void;
  onHistoryClick: () => void;
  isHistoryActive: boolean;
  threads: Thread[];
  onSelectThread: (threadId: string) => void;
}) {
  const [showHistoryPreview, setShowHistoryPreview] = useState(false);

  return (
    <div className="flex flex-col items-center py-4 px-2 gap-2 h-full bg-white border-r border-gray-200">
      {/* Logo */}
      <Link href="/" className="mb-4">
        <svg
          className="w-8 h-8"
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
      </Link>

      {/* New Chat Button */}
      <button
        onClick={onNewChat}
        className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
        title="New chat"
      >
        <Plus className="h-5 w-5 text-gray-700" />
      </button>

      {/* History Button with Hover Preview */}
      <div 
        onMouseEnter={() => setShowHistoryPreview(true)}
        onMouseLeave={() => setShowHistoryPreview(false)}
      >
        <button
          onClick={onHistoryClick}
          className={cn(
            "w-10 h-10 rounded-xl flex flex-col items-center justify-center transition-colors gap-0.5",
            isHistoryActive || showHistoryPreview ? "bg-gray-200" : "hover:bg-gray-100"
          )}
          title="History"
        >
          <History className="h-5 w-5 text-gray-600" />
          <span className="text-[9px] text-gray-500">History</span>
        </button>
      </div>

      {/* Hover Preview Panel - Full Height */}
      {showHistoryPreview && !isHistoryActive && (
        <div
          className="fixed left-14 top-0 h-screen z-50"
          onMouseEnter={() => setShowHistoryPreview(true)}
          onMouseLeave={() => setShowHistoryPreview(false)}
        >
          {/* Show sign-in prompt for guests, history for authenticated users */}
          <SignedOut>
            <GuestSignInPrompt onClose={() => setShowHistoryPreview(false)} />
          </SignedOut>
          <SignedIn>
            <HistoryHoverPreview
              threads={threads}
              onSelectThread={(id) => {
                onSelectThread(id);
                setShowHistoryPreview(false);
              }}
              onViewAll={() => {
                onHistoryClick();
                setShowHistoryPreview(false);
              }}
            />
          </SignedIn>
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Footer - Year */}
      <span className="text-[10px] text-gray-400 mb-2">© 2025</span>
    </div>
  );
}

// Desktop sidebar with icon bar + expandable history panel
function DesktopSidebar({ 
  isOpen, 
  onToggle, 
  onNewChat,
  threads,
  currentThreadId,
  onSelectThread,
  onDeleteThread,
}: SidebarProps) {
  const [showHistory, setShowHistory] = useState(false);

  return (
    <>
      {/* Icon Sidebar - Always visible */}
      <div className="fixed left-0 top-0 h-full w-14 z-50 hidden md:flex">
        <IconSidebar 
          onNewChat={onNewChat}
          onHistoryClick={() => setShowHistory(!showHistory)}
          isHistoryActive={showHistory}
          threads={threads || []}
          onSelectThread={(id) => {
            onSelectThread?.(id);
            setShowHistory(false);
          }}
        />
      </div>

      {/* History Panel - Slides out */}
      <div
        className={cn(
          "fixed left-14 top-0 h-full bg-gradient-to-b from-gray-50 to-gray-100/50 border-r border-gray-200/80 z-40 transition-all duration-300 hidden md:flex flex-col",
          showHistory ? "w-80 opacity-100" : "w-0 opacity-0 overflow-hidden"
        )}
      >
        {showHistory && (
          <>
            {/* Show sign-in prompt for guests */}
            <SignedOut>
              <GuestSignInPrompt onClose={() => setShowHistory(false)} />
            </SignedOut>
            
            {/* Show history for authenticated users */}
            <SignedIn>
              <HistoryPanel 
                threads={threads}
                currentThreadId={currentThreadId}
                onSelectThread={(id) => {
                  onSelectThread?.(id);
                  setShowHistory(false);
                }}
                onDeleteThread={onDeleteThread}
                onClose={() => setShowHistory(false)}
              />
            </SignedIn>
          </>
        )}
      </div>

      {/* Overlay when history is open */}
      {showHistory && (
        <div 
          className="fixed inset-0 bg-black/20 z-30 hidden md:block"
          onClick={() => setShowHistory(false)}
        />
      )}
    </>
  );
}

// Mobile sidebar using Sheet
function MobileSidebar({ 
  onNewChat,
  threads,
  currentThreadId,
  onSelectThread,
  onDeleteThread,
  isAuthenticated,
}: Omit<SidebarProps, 'isOpen' | 'onToggle'>) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="md:hidden fixed top-3 left-3 z-50 p-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-all focus:outline-none focus:ring-0">
          <Menu className="h-5 w-5 text-gray-600" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] p-0 flex flex-col bg-white">
        {/* Show sign-in prompt for guests */}
        {!isAuthenticated ? (
          <GuestSignInPrompt onClose={() => setOpen(false)} />
        ) : (
          <>
            {/* Mobile Header */}
            <div className="p-4 border-b border-gray-100">
              <Link href="/" className="flex items-center gap-2">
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
                <span className="text-xl font-bold text-black">Lagoon</span>
              </Link>
            </div>

            {/* New Chat Button */}
            <div className="px-3 py-4">
              <Button
                onClick={() => {
                  onNewChat();
                  setOpen(false);
                }}
                className="w-full justify-start gap-2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium h-10 rounded-xl border-0 shadow-none transition-all"
                variant="ghost"
              >
                <Plus className="h-4 w-4" />
                New chat
              </Button>
            </div>

            {/* Divider */}
            <div className="h-px bg-gray-100 mx-3" />

            {/* History Section */}
            <div className="px-3 py-2">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">History</span>
            </div>

            {/* Thread List */}
            <div className="flex-1 overflow-y-auto px-2">
              {threads && threads.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                    <MessageSquare className="h-5 w-5 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-500 text-center">No conversations yet</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {threads?.map((thread) => (
                    <ThreadItem
                      key={thread.id}
                      thread={thread}
                      isActive={thread.id === currentThreadId}
                      onSelect={() => {
                        onSelectThread?.(thread.id);
                        setOpen(false);
                      }}
                      onDelete={() => onDeleteThread?.(thread.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-gray-100">
              <span className="text-xs text-gray-400">© 2025 Lagoon</span>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function Sidebar({ 
  isOpen, 
  onToggle, 
  onNewChat, 
  currentThreadId,
  threads,
  onSelectThread,
  onDeleteThread,
  isAuthenticated,
}: SidebarProps) {
  return (
    <>
      {/* Desktop Sidebar */}
      <DesktopSidebar
        isOpen={isOpen}
        onToggle={onToggle}
        onNewChat={onNewChat}
        currentThreadId={currentThreadId}
        threads={threads}
        onSelectThread={onSelectThread}
        onDeleteThread={onDeleteThread}
      />
      
      {/* Mobile Sidebar */}
      <MobileSidebar 
        onNewChat={onNewChat}
        threads={threads}
        currentThreadId={currentThreadId}
        onSelectThread={onSelectThread}
        onDeleteThread={onDeleteThread}
        isAuthenticated={isAuthenticated}
      />
    </>
  );
}
