
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { useState, useEffect } from 'react';
import FAQ from '@/components/FAQ';
import { AppFooter } from '@/components/AppFooter';
import { Input } from '@/components/ui/input';

function Index() {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const demoQuestions = [
    'How can I transition from F-1 OPT to an H-1B visa?',
    'What are the requirements for an O-1 visa?',
    'Can I work while my green card is pending?',
    'How long does H-1B processing take?',
    'How can I transition from H1B to green card?'
  ];

  const handleQuestionClick = (question: string) => {
    setPrompt(question);
  };

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      navigate('/chat', { state: { initialPrompt: prompt } });
    }
  };

  return (
    <div className="min-h-screen bg-[#47406c]">
      <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'py-2 bg-[#47406c]/90 backdrop-blur-md shadow-sm' : 'py-4 bg-transparent'}`}>
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <a href="/" className="text-2xl font-bold text-white">
              Donna
            </a>
            
            <div className="hidden md:flex items-center space-x-8 text-sm">
              <a href="#features" className="text-gray-200 hover:text-white transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-gray-200 hover:text-white transition-colors">
                How it works
              </a>
              <a href="#why-we-started" className="text-gray-200 hover:text-white transition-colors">
                Why Donna
              </a>
              <a href="#faq" className="text-gray-200 hover:text-white transition-colors">
                FAQ
              </a>
            </div>

            <Button 
              variant="purple"
              onClick={() => navigate('/chat')}
            >
              Try Donna
            </Button>
          </div>
        </div>
      </nav>

      <div className="relative overflow-hidden">
        <div className="container max-w-6xl mx-auto px-4 pt-40 pb-20">
          <div className="flex flex-col items-center text-center mb-12">
            <h1 className="text-5xl font-bold text-white leading-tight mb-6 max-w-3xl">
              Meet <span className="text-[#9b87f5]">Donna</span>, your immigration assistant
            </h1>
            
            <p className="text-gray-200 text-lg mb-12 max-w-2xl">
              Get instant, accurate guidance for your specific immigration situation - from visas to green cards.
            </p>

            <div className="w-full max-w-2xl mx-auto">
              <form onSubmit={handlePromptSubmit} className="relative mb-8">
                <Input 
                  className="pr-14"
                  placeholder="Ask Donna about work permits..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#7E69AB] hover:bg-[#6E59A5] text-white rounded-full h-10 w-10"
                >
                  <Send className="h-5 w-5" />
                </Button>
              </form>
              
              <div className="flex flex-wrap gap-3 justify-center">
                {demoQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(question)}
                    className={`px-4 py-2 rounded-full text-base transition-all ${
                      prompt === question
                        ? 'bg-[#9b87f5] text-white'
                        : 'bg-[#3a3056]/80 text-white hover:bg-[#7E69AB]/90'
                    }`}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-6 text-sm text-gray-200 mt-12">
              <div className="flex items-center">
                <div className="h-4 w-4 mr-1 text-[#9b87f5]"></div>
                <span>Private & Secure</span>
              </div>
              <div className="flex items-center">
                <div className="h-4 w-4 mr-1 text-[#9b87f5]"></div>
                <span>24/7 Availability</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <FAQ />
      <AppFooter />
    </div>
  );
}

export default Index;
