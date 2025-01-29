import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Menu, ArrowRight, CheckCircle2, MessageSquare, Shield } from "lucide-react";
import { useState, useEffect } from "react";

const Index = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      icon: <Shield className="w-6 h-6 text-chat-primary" />,
      title: "Secure & Confidential",
      description: "Your information is protected with enterprise-grade security"
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-chat-primary" />,
      title: "24/7 Support",
      description: "Get instant answers to your immigration questions anytime"
    },
    {
      icon: <CheckCircle2 className="w-6 h-6 text-chat-primary" />,
      title: "Expert Guidance",
      description: "Powered by advanced AI trained on immigration law"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-chat-background to-gray-900 text-chat-foreground flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 backdrop-blur-sm bg-opacity-90 fixed w-full z-50 top-0">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent">
              Lagoon Legal
            </div>
            
            <button 
              className="md:hidden text-chat-foreground hover:text-chat-primary transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-6 w-6" />
            </button>

            <nav className="hidden md:flex space-x-8">
              <a href="#features" className="hover:text-chat-primary transition-colors">Features</a>
              <a href="#about" className="hover:text-chat-primary transition-colors">About</a>
              <a href="#contact" className="hover:text-chat-primary transition-colors">Contact</a>
            </nav>
          </div>

          {isMenuOpen && (
            <nav className="md:hidden py-4 space-y-4">
              <a href="#features" className="block hover:text-chat-primary transition-colors">Features</a>
              <a href="#about" className="block hover:text-chat-primary transition-colors">About</a>
              <a href="#contact" className="block hover:text-chat-primary transition-colors">Contact</a>
            </nav>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 pt-20">
        <div className="container mx-auto px-4 py-12 md:py-20">
          <div className={`max-w-3xl mx-auto text-center transform transition-all duration-700 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 md:mb-8 bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent leading-tight">
              Your AI Immigration Legal Assistant
            </h1>
            <p className="text-lg md:text-xl mb-8 md:mb-10 text-gray-400 px-4 leading-relaxed">
              Navigate your immigration journey with confidence using our advanced AI-powered legal guidance. 
              Get instant, personalized assistance 24/7.
            </p>
            <Button 
              onClick={() => navigate("/onboarding")}
              className="group bg-chat-primary hover:bg-chat-accent text-white px-8 py-6 text-lg rounded-lg transition-all duration-300 transform hover:scale-105"
            >
              Get Started
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-gray-800/50 p-6 rounded-lg backdrop-blur-sm hover:transform hover:scale-105 transition-all duration-300"
              >
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-chat-primary">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-chat-background/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center md:text-left">
              <h3 className="text-lg font-semibold mb-4 text-chat-primary">About Lagoon</h3>
              <p className="text-gray-400">
                Empowering immigrants with AI-powered legal assistance.
              </p>
            </div>
            <div className="text-center md:text-left">
              <h3 className="text-lg font-semibold mb-4 text-chat-primary">Contact</h3>
              <p className="text-gray-400">support@lagoon-legal.com</p>
            </div>
            <div className="text-center md:text-left">
              <h3 className="text-lg font-semibold mb-4 text-chat-primary">Legal</h3>
              <ul className="space-y-2 text-gray-400">
                <li className="hover:text-chat-primary transition-colors cursor-pointer">Privacy Policy</li>
                <li className="hover:text-chat-primary transition-colors cursor-pointer">Terms of Service</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;