"use client";

import { Button } from "@/components/ui/button";
import {
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs';

interface HeaderProps {
  sidebarOpen?: boolean;
  onMenuClick?: () => void;
}

export function Header({ sidebarOpen, onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-12 sm:h-14 flex-shrink-0">
      <div className="flex items-center justify-end h-full px-3 sm:px-4 max-w-7xl mx-auto w-full">
        {/* Right side - Auth */}
        <div className="flex items-center gap-2">
          <SignedOut>
            <SignInButton mode="modal">
              <Button
                className="bg-black text-white hover:bg-gray-800 font-medium shadow-sm text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2"
              >
                Sign in
              </Button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton 
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9"
                }
              }}
            />
          </SignedIn>
        </div>
      </div>
    </header>
  );
}
