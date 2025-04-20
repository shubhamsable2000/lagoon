
import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  MessageSquare, 
  FileText, 
  Users, 
  ArrowRight 
} from 'lucide-react';
import { Link } from 'react-router-dom';

const HowItWorks = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <nav className="fixed w-full z-50 py-4 bg-white">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center text-2xl font-bold text-black gap-1 sm:gap-2">
              <svg className="w-6 h-6 sm:w-8 sm:h-8 mr-1 sm:mr-2" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M28 14C28 19.5228 23.5228 24 18 24C15.9653 24 14.0666 23.4223 12.4453 22.4167C12.9422 21.5144 13.2 20.4943 13.2 19.4167C13.2 16.0068 10.6932 13.2 7.2 13.2C6.42157 13.2 5.6757 13.3478 4.9866 13.6204C5.8544 8.95839 9.7393 5.33334 14.4 5.33334C20.6976 5.33334 25.8 10.4358 25.8 16.7333C25.8 19.5391 24.7424 22.1073 23.0125 24.0979C23.8376 23.5442 24.5736 22.8703 25.1919 22.0979C26.9436 20.1219 28 17.4977 28 14.6C28 8.08174 22.9183 3 16.4 3C10.6026 3 5.92447 6.78178 4.79588 11.9621C3.03605 13.208 1.9 15.2255 1.9 17.5C1.9 21.0899 4.56729 24 7.9 24C8.7 24 9.46593 23.856 10.1683 23.5927C11.9657 26.8794 15.7532 29 20 29C25.5228 29 30 24.5228 30 19C30 16.6132 29.1484 14.4271 27.7413 12.7413" stroke="#222222" strokeWidth="2"/>
              </svg>
              Lagoon
            </Link>

            <div className="hidden md:flex items-center space-x-8 text-sm font-medium">
              <Link to="/how-it-works" className="text-gray-700 hover:text-gray-500 transition-colors">How it works</Link>
              <Link to="/save-money" className="text-gray-700 hover:text-gray-500 transition-colors">Save Money</Link>
              <Link to="/why-we-started" className="text-gray-700 hover:text-gray-500 transition-colors">Why Donna</Link>
              <Link to="/about-us" className="text-gray-700 hover:text-gray-500 transition-colors">About Us</Link>
              <Link to="/faq" className="text-gray-700 hover:text-gray-500 transition-colors">FAQ</Link>
            </div>

            <Button className="bg-black text-white hover:bg-gray-800 font-medium shadow-sm">
              Try Donna Pro
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow bg-white pt-24 pb-16">
        <div className="container max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-7xl font-caslon text-black leading-tight mb-8">
            How Lagoon Works
          </h1>
          <p className="text-sm text-gray-600 mb-12">
            Updated: April 20, 2025
          </p>
          
          <div className="space-y-12 text-lg text-gray-800">
            {/* Step 1 */}
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-black rounded-full">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-4">Chat with Donna AI</h2>
                <p>Start by having a conversation with our AI assistant, Donna. She'll ask you questions about your immigration goals and situation to understand your needs better. Donna provides instant, personalized guidance based on current immigration laws and regulations.</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-black rounded-full">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-4">Document Analysis</h2>
                <p>Upload your immigration documents and let Donna analyze them. She'll help you understand what you have, what you need, and identify any potential issues. Our AI can process multiple document types and provide clear explanations of their significance.</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-black rounded-full">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-4">Connect with Immigration Experts</h2>
                <p>While Donna provides comprehensive guidance, we understand the importance of professional legal advice. When needed, we can connect you with experienced immigration attorneys who can review your case and provide legal counsel.</p>
              </div>
            </div>

            {/* Call to Action */}
            <div className="mt-16 text-center">
              <Link to="/chat">
                <Button className="bg-black text-white hover:bg-gray-800 font-medium shadow-sm text-lg px-8 py-6">
                  <span>Start Your Immigration Journey</span>
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <div className="flex flex-col items-center pt-8 pb-12 bg-white">
        <div className="flex items-center gap-2 mb-4">
          <div className="flex -space-x-3">
            <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden">
              <img src="/lovable-uploads/49c730ee-2664-4c93-9754-245c97dcc1d8.png" alt="User avatar" className="w-full h-full object-cover" />
            </div>
            <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop" alt="User avatar" className="w-full h-full object-cover" />
            </div>
            <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden">
              <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop" alt="User avatar" className="w-full h-full object-cover" />
            </div>
            <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden">
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop" alt="User avatar" className="w-full h-full object-cover" />
            </div>
          </div>
          <span className="text-xs font-semibold text-black">1.5K+ consultations</span>
        </div>

        <div className="text-[8px] text-[#A2A19E] text-center max-w-md px-4">
          Always discuss immigration AI output with a lawyer. Donna is an AI assistant, not a licensed attorney, does not practice law, and does not provide legal advice. By using Donna, you agree to our Terms of Service & Privacy Policy.
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
