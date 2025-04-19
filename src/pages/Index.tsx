import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import TypeformPopup from "@/components/TypeformPopup";
import { useLocation } from 'react-router-dom';

function Index() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isTypeformOpen, setIsTypeformOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    // Track page view in Typeform only for the Index page
    if (location.pathname === "/") {
      if (window.tf && typeof window.tf.createForm === 'function') {
        window.tf.createForm({
          formId: "RpLGsj",
          container: document.body,
          hideHeaders: true,
          hideFooter: true,
          disableScroll: true,
          onReady: () => {
            console.log('Typeform is ready');
          },
          onSubmit: () => {
            console.log('Typeform successfully submitted');
          },
          onClose: () => {
            console.log('Typeform is closed');
            setIsTypeformOpen(false);
          },
        });
      } else {
        console.error('Typeform script not properly loaded.');
      }
    }
  }, [location]);

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      // Handle the prompt submission logic here
      console.log('Prompt submitted:', prompt);
      // You can add your logic to send the prompt to an API or process it in any way you need.
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <nav
        className={`fixed w-full z-50 transition-all duration-300 ${
          isScrolled 
            ? 'py-2 bg-black shadow-md text-white' 
            : 'py-4 bg-black bg-opacity-100 text-white shadow-md'
        }`}
      >
        <div className="container max-w-6xl mx-auto px-4 flex items-center justify-between">
          <a href="/" className="text-lg font-bold">
            Donna AI
          </a>
          <div className="space-x-4">
            <a href="/chat" className="hover:text-gray-300 transition-colors">
              Chat
            </a>
            <a href="/ai-document" className="hover:text-gray-300 transition-colors">
              AI Document
            </a>
            <a href="/video-consultation" className="hover:text-gray-300 transition-colors">
              Video Consultation
            </a>
            <a href="/immigration-news" className="hover:text-gray-300 transition-colors">
              Immigration News
            </a>
            <Button
              className={`${
                isScrolled
                  ? 'bg-white hover:bg-gray-200'
                  : 'bg-white hover:bg-gray-200'
              } text-black font-medium shadow-sm`}
              onClick={() => setIsTypeformOpen(true)}
            >
              Try Donna Pro
            </Button>
          </div>
        </div>
      </nav>

      {isTypeformOpen && <TypeformPopup onClose={() => setIsTypeformOpen(false)} />}

      {/* Hero Section */}
      <div className="container max-w-6xl mx-auto px-4 pt-24 md:pt-40 pb-32 relative z-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-4">
          Your AI Immigration Assistant
        </h1>
        <p className="text-lg text-center text-gray-300 mb-8">
          Get instant answers to your immigration questions.
        </p>
        <form onSubmit={handlePromptSubmit} className="flex space-x-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about visas, green cards, or immigration process..."
            className="flex-grow px-4 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-white"
          />
          <Button 
            type="submit" 
            className="bg-white text-black hover:bg-gray-200"
          >
            <Send className="mr-2 h-4 w-4 text-black" /> Ask Donna
          </Button>
        </form>
      </div>
    </div>
  );
}

export default Index;
