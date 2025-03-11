
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Send } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate('/onboarding');
  };

  return (
    <div className="min-h-screen bg-[#1a1b26]">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-transparent py-4">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <a href="/" className="text-2xl font-bold text-white">
              Donna
            </a>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-300 hover:text-white transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-gray-300 hover:text-white transition-colors">
                How it works
              </a>
              <a href="#pricing" className="text-gray-300 hover:text-white transition-colors">
                Pricing
              </a>
              <a href="#faq" className="text-gray-300 hover:text-white transition-colors">
                FAQ
              </a>
            </div>

            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                className="text-gray-300 hover:text-white"
                onClick={() => navigate('/login')}
              >
                Log in
              </Button>
              <Button 
                className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white"
                onClick={() => navigate('/onboarding')}
              >
                Try Donna
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-32">
        <div className="flex flex-col lg:flex-row items-center gap-12 py-20">
          {/* Left Column */}
          <div className="flex-1 space-y-8">
            <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
              Your Personal AI
              <br />
              <span className="text-[#8b5cf6]">Immigration Legal Assistant</span>
            </h1>
            
            <p className="text-lg text-gray-400 max-w-2xl">
              Get instant, accurate answers to all your immigration questions for F-1,
              H-1B, Green Card, and other visa types at a fraction of lawyer
              consultation costs.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white px-8 py-6 text-lg"
                onClick={handleGetStarted}
              >
                Try Donna Free <ArrowRight className="ml-2" />
              </Button>
              <Button
                variant="outline"
                className="border-gray-600 text-gray-300 hover:text-white px-8 py-6 text-lg"
              >
                See how it works
              </Button>
            </div>
          </div>

          {/* Right Column - Chat Preview */}
          <div className="flex-1">
            <div className="bg-[#1e1f2e] rounded-xl p-6 shadow-xl border border-gray-800">
              <div className="text-center mb-6">
                <h2 className="text-3xl font-bold text-white mb-2">I'M DONNA!</h2>
                <p className="text-gray-400">
                  Ask me anything about immigration, visas, or legal requirements
                </p>
              </div>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Ask Donna about visa extensions..."
                  className="w-full bg-[#2a2b3d] text-gray-300 rounded-lg px-4 py-3 pr-12 border border-gray-700 focus:outline-none focus:border-[#8b5cf6]"
                />
                <Button
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#8b5cf6] hover:bg-[#7c3aed]"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <Button variant="secondary" size="sm" className="bg-[#2a2b3d] text-gray-300 hover:bg-[#3a3b4d]">
                  How to get a Green Card?
                </Button>
                <Button variant="secondary" size="sm" className="bg-[#2a2b3d] text-gray-300 hover:bg-[#3a3b4d]">
                  F-1 to H-1B transition
                </Button>
                <Button variant="secondary" size="sm" className="bg-[#2a2b3d] text-gray-300 hover:bg-[#3a3b4d]">
                  EB-1 requirements
                </Button>
              </div>

              <div className="flex items-center justify-center gap-2 mt-6 text-gray-400">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#8b5cf6]" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <span className="text-sm">Accurate, up-to-date immigration information</span>
              </div>
            </div>
          </div>
        </div>

        {/* Trusted By Section */}
        <div className="text-center py-20 border-t border-gray-800">
          <p className="text-gray-400 mb-8">
            Trusted by thousands of immigrants from top universities and companies
          </p>
          <div className="flex justify-center items-center gap-12 flex-wrap">
            {['Stanford', 'MIT', 'Google', 'Microsoft', 'Amazon', 'Meta'].map((company) => (
              <span key={company} className="text-gray-500 text-xl">
                {company}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
