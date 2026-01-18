"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Sparkle, 
  Menu,
  X
} from "lucide-react";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs';

export default function Home() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSignInCard, setShowSignInCard] = useState(true);

  const placeholderSuggestions = [
    "Ask Donna about H-1B visa requirements...",
    "Ask Donna how to apply for a green card...",
    "Ask Donna about O-1 visa eligibility...",
  ];

  // Disable scrolling on landing page
  useEffect(() => {
    document.documentElement.classList.add('no-scroll');
    return () => {
      document.documentElement.classList.remove('no-scroll');
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const demoQuestions = [
    "What are the other visa options for me?",
    "How to transition to green card quickly?",
    "What are requirements for O-1 visa?",
  ];

  const handleQuestionClick = (question: string) => {
    setPrompt(question);
  };

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      router.push(`/chat?q=${encodeURIComponent(prompt.trim())}`);
    } else {
      router.push("/chat");
    }
  };

  // Navigation links removed for cleaner design
  const navLinks: { href: string; label: string }[] = [];

  return (
    <div className="h-screen bg-white text-black flex w-full overflow-hidden">
      <div className="flex-1 h-full overflow-hidden">
        {/* Navigation */}
        <nav className={`fixed w-full z-50 transition-all duration-300 ${
          isScrolled ? "py-2 bg-white shadow-md" : "py-3 sm:py-4 bg-white"
        }`}>
          <div className="container max-w-6xl mx-auto px-3 sm:px-4 lg:px-6">
            <div className="flex items-center justify-between h-10 sm:h-12">
              {/* Logo */}
              <a href="/" className="flex items-center text-xl sm:text-2xl font-bold text-black gap-1 shrink-0">
                <svg
                  className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8"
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
              </a>

              {/* Spacer for layout balance */}
              <div className="hidden md:flex flex-1" />

              {/* Desktop Auth Button */}
              <div className="hidden sm:flex items-center gap-2">
                <SignedOut>
                  <SignInButton mode="modal">
                    <Button
                      className="bg-black text-white hover:bg-gray-800 font-medium shadow-sm text-sm px-4 py-2"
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

              {/* Mobile Menu Button */}
              <div className="flex sm:hidden items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-9 w-9"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {isMobileMenuOpen && (
            <div className="sm:hidden bg-white border-t border-gray-100 shadow-lg">
              <div className="container max-w-6xl mx-auto px-4 py-4">
                <nav className="flex flex-col space-y-3">
                  <SignedOut>
                    <SignInButton mode="modal">
                      <Button
                        className="bg-black text-white hover:bg-gray-800 font-medium shadow-sm w-full"
                      >
                        Sign in
                      </Button>
                    </SignInButton>
                  </SignedOut>
                  <SignedIn>
                    <div className="flex justify-center">
                      <UserButton 
                        afterSignOutUrl="/"
                        appearance={{
                          elements: {
                            avatarBox: "w-10 h-10"
                          }
                        }}
                      />
                    </div>
                  </SignedIn>
                </nav>
              </div>
            </div>
          )}
        </nav>

        {/* Hero Section */}
        <div className="relative bg-white overflow-hidden h-full">
          <div className="absolute inset-0 bg-white"></div>

          <div className="container max-w-6xl mx-auto px-4 pt-20 md:pt-28 pb-8 relative z-10 h-full flex flex-col justify-center">
            <div className="flex flex-col items-center text-center mb-6">
              {/* Badge */}
              <div className="inline-block bg-gray-100 px-4 py-1 rounded-full mb-6">
                <span className="text-black text-sm font-medium flex items-center">
                  <Sparkle className="h-4 w-4 mr-2 text-black" /> Your Immigration Companion
                </span>
              </div>


              {/* Main Headline */}
              <h1 className="text-5xl md:text-6xl text-black leading-tight mt-4 max-w-4xl font-caslon" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
                Immigration answers when you need them
              </h1>

              {/* Divider */}
              <div className="h-px w-24 bg-gradient-to-r from-transparent via-black/30 to-transparent my-4"></div>
            </div>

            {/* Search Input */}
            <div className="max-w-2xl mx-auto px-4 sm:px-0 -mt-4">
              <form onSubmit={handlePromptSubmit} className="mb-4">
                <div className="relative max-w-2xl">
                  <Input
                    className="w-full border-2 border-black/20 hover:border-black/40 focus:border-black/60 bg-white backdrop-blur-md text-black placeholder:text-black/50 rounded-xl shadow-lg px-4 py-3 pr-32 focus:outline-none focus:ring-1 focus:ring-black/30"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    movingPlaceholder={placeholderSuggestions}
                    type="text"
                    rightElement={
                      <Button
                        variant="default"
                        size="sm"
                        type="submit"
                        className="bg-black text-white hover:bg-black/90 transition-all duration-300 pointer-events-auto"
                      >
                        Ask Donna
                      </Button>
                    }
                  />
                </div>
              </form>

              {/* Demo Questions */}
              <div className="mb-4">
                <div className="flex flex-wrap justify-center gap-3">
                  {demoQuestions.map((question, index) => (
                    <span
                      key={index}
                      className="text-xs sm:text-sm text-black/70 cursor-pointer hover:text-black/90 transition-colors"
                      onClick={() => handleQuestionClick(question)}
                    >
                      {question}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Social Proof */}
            <div className="flex flex-col items-center mt-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex -space-x-3">
                  <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-300">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop"
                      alt="User avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-300">
                    <img
                      src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop"
                      alt="User avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-300">
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop"
                      alt="User avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-gray-300">
                    <img
                      src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop"
                      alt="User avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <span className="text-xs font-semibold text-black">
                  25K+ questions answered
                </span>
              </div>

              {/* Disclaimer */}
              <div className="text-[8px] text-[#A2A19E] text-center max-w-md px-4 mb-8">
                Always discuss immigration AI output with a lawyer. Donna is an AI
                assistant, not a licensed attorney, does not practice law, and
                does not provide legal advice. By using Donna, you agree to our
                Terms of Service & Privacy Policy.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Sign-in Card for non-authenticated users - hidden on mobile */}
      <SignedOut>
        {showSignInCard && (
          <div className="hidden md:block fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-[340px] relative border border-gray-100">
              {/* Close button */}
              <button
                onClick={() => setShowSignInCard(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>

              {/* Logo */}
              <div className="flex justify-center mb-4">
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

              {/* Title */}
              <h3 className="text-gray-900 text-center text-xl font-semibold mb-1">
                Sign in to Lagoon
              </h3>
              <p className="text-gray-500 text-center text-sm mb-6">
                Welcome back! Please sign in to continue
              </p>

              {/* Sign in buttons */}
              <div className="space-y-3">
                <SignInButton mode="modal">
                  <button className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors border border-gray-200">
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Continue with Google
                  </button>
                </SignInButton>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-gray-400 text-sm">or</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              {/* Email sign in */}
              <SignInButton mode="modal">
                <button className="w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-3 px-4 rounded-lg transition-colors">
                  Continue with email
                </button>
              </SignInButton>

              {/* Sign up link */}
              <p className="text-center text-sm text-gray-500 mt-5">
                Don&apos;t have an account?{" "}
                <SignUpButton mode="modal">
                  <button className="text-gray-900 font-medium hover:underline">
                    Sign up
                  </button>
                </SignUpButton>
              </p>
            </div>
          </div>
        )}
      </SignedOut>
    </div>
  );
}
