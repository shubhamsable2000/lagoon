import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Menu, ArrowRight, Bot, Lock, Sparkles, MessageSquare, Shield, Clock } from "lucide-react";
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
      icon: <Bot className="w-6 h-6 text-chat-primary" />,
      title: "Smart Legal Assistant",
      description: "Advanced AI technology providing accurate immigration guidance tailored to your specific case"
    },
    {
      icon: <Shield className="w-6 h-6 text-chat-primary" />,
      title: "Data Protection",
      description: "Bank-level encryption and security measures to keep your information completely confidential"
    },
    {
      icon: <Sparkles className="w-6 h-6 text-chat-primary" />,
      title: "Instant Solutions",
      description: "Get immediate answers to complex immigration questions in simple, clear language"
    }
  ];

  const trustedBy = [
    "Leading Universities",
    "Global Corporations",
    "Tech Startups",
    "International Organizations",
    "Government Agencies",
    "Fortune 500 Companies",
  ];

  const benefits = [
    {
      icon: <Clock className="w-12 h-12 text-chat-primary" />,
      title: "Always Available",
      description: "Access expert legal guidance anytime, anywhere - no appointments needed"
    },
    {
      icon: <Lock className="w-12 h-12 text-chat-primary" />,
      title: "Secure & Private",
      description: "Your personal information is protected with military-grade encryption"
    },
    {
      icon: <MessageSquare className="w-12 h-12 text-chat-primary" />,
      title: "Clear Communication",
      description: "Complex legal concepts explained in simple, easy-to-understand terms"
    }
  ];

  const faqs = [
    {
      question: "How accurate is the AI legal assistant?",
      answer: "Our AI is trained on extensive immigration law data and is regularly updated with the latest regulations. While highly accurate, we recommend using it as a preliminary guide and consulting with legal professionals for final decisions."
    },
    {
      question: "Is my information secure?",
      answer: "Yes, we use bank-level encryption and strict security protocols to protect your personal information. Your data is encrypted both in transit and at rest."
    },
    {
      question: "How quickly can I get answers?",
      answer: "Our AI provides instant responses to your questions 24/7. Complex queries might take a few seconds to process for comprehensive answers."
    },
    {
      question: "What types of immigration questions can I ask?",
      answer: "You can ask about visa applications, eligibility requirements, documentation needed, processing times, and any other immigration-related queries. Our AI is trained to handle a wide range of topics."
    }
  ];

  return (
    <div className="min-h-screen bg-chat-background text-white">
      {/* Header */}
      <header className="fixed w-screen bg-chat-background/80 backdrop-blur-sm border-b border-white/10 z-50">
        <div className="flex items-center justify-between px-6 py-4 max-w-[1400px] mx-auto">
          <div className="text-2xl font-bold text-chat-primary">
            Lagoon Legal
          </div>
          
          <button 
            className="md:hidden text-white hover:text-chat-primary transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <nav className="hidden md:flex space-x-8">
            <a href="#features" className="text-white/80 hover:text-white transition-colors">Features</a>
            <a href="#benefits" className="text-white/80 hover:text-white transition-colors">Benefits</a>
          </nav>
        </div>

        {isMenuOpen && (
          <nav className="md:hidden py-4 px-6 space-y-4 border-t border-white/10">
            <a href="#features" className="block text-white/80 hover:text-white transition-colors">Features</a>
            <a href="#benefits" className="block text-white/80 hover:text-white transition-colors">Benefits</a>
          </nav>
        )}
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <div className="relative pt-32 pb-20">
          <div className="max-w-[1400px] mx-auto px-6">
            <div className={`max-w-4xl mx-auto text-center transform transition-all duration-700 ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
            }`}>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 md:mb-8 leading-tight animate-slide-up">
                <span className="bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent inline-block">
                  Your personalized AI legal assistant for your immigration needs
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl mb-8 md:mb-10 text-white/80 leading-relaxed">
                Personalized immigration assistance tailored to your visa status, country of origin, and more.
                Get accurate answers instantly, 24/7.
              </p>
              
              <Button 
                onClick={() => navigate("/onboarding")}
                className="group bg-chat-primary hover:bg-chat-accent text-white px-8 py-6 text-lg rounded-lg transition-all duration-300 transform hover:scale-105"
              >
                Start Your Journey
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        </div>

        {/* Trusted By Section */}
        <div className="w-screen bg-[#1A1A1D] py-12">
          <div className="text-center mb-8">
            <h3 className="text-lg text-white/60 uppercase tracking-wider">Trusted By Industry Leaders</h3>
          </div>
          <div className="relative flex overflow-x-hidden">
            <div className="animate-marquee whitespace-nowrap flex items-center">
              {trustedBy.map((company, index) => (
                <span key={index} className="mx-12 text-white/40 text-lg">{company}</span>
              ))}
              {trustedBy.map((company, index) => (
                <span key={`duplicate-${index}`} className="mx-12 text-white/40 text-lg">{company}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="py-20 relative">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                How It Works
              </h2>
              <p className="text-white/60 max-w-2xl mx-auto">
                Get started with your immigration journey in three simple steps
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className="bg-white/5 p-8 rounded-lg backdrop-blur-sm transition-all duration-500 border border-white/10 hover:border-chat-primary group"
                >
                  <div className="mb-4 transform group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3 text-white">{feature.title}</h3>
                  <p className="text-white/60">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="py-20 bg-gray-900/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent">
                Why Choose Lagoon Legal
              </h2>
              <p className="text-white/60 max-w-2xl mx-auto">
                Experience the future of immigration assistance
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {benefits.map((benefit, index) => (
                <div 
                  key={index}
                  className="relative group overflow-hidden"
                >
                  <div className="absolute inset-0 bg-chat-primary/10 transform scale-95 group-hover:scale-100 transition-transform duration-300 rounded-lg"></div>
                  <div className="relative bg-gray-800/30 p-8 rounded-lg backdrop-blur-sm border border-gray-700 group-hover:border-chat-primary transition-all duration-300">
                    <div className="mb-6 transform group-hover:scale-110 transition-transform duration-300">
                      {benefit.icon}
                    </div>
                    <h3 className="text-xl font-semibold mb-4 text-chat-primary">{benefit.title}</h3>
                    <p className="text-white/60">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQs Section */}
        <section id="faqs" className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                Frequently Asked Questions
              </h2>
              <p className="text-white/60 max-w-2xl mx-auto">
                Get answers to common questions about our AI legal assistant
              </p>
            </div>
            <div className="max-w-3xl mx-auto space-y-6">
              {faqs.map((faq, index) => (
                <div 
                  key={index}
                  className="bg-white/5 p-6 rounded-lg backdrop-blur-sm border border-white/10 hover:border-chat-primary transition-all duration-300"
                >
                  <h3 className="text-lg font-semibold mb-2 text-white">{faq.question}</h3>
                  <p className="text-white/60">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-chat-background/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">About Lagoon</h3>
              <p className="text-white/60">
                Transforming immigration legal assistance with AI-powered technology for a brighter future.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">Quick Links</h3>
              <ul className="space-y-2 text-white/60">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#benefits" className="hover:text-white transition-colors">Benefits</a></li>
                <li><a href="#faqs" className="hover:text-white transition-colors">FAQs</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">Contact</h3>
              <p className="text-white/60">support@lagoon-legal.com</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">Legal</h3>
              <ul className="space-y-2 text-white/60">
                <li className="hover:text-white transition-colors cursor-pointer">Privacy Policy</li>
                <li className="hover:text-white transition-colors cursor-pointer">Terms of Service</li>
              </ul>
            </div>
          </div>
          <div className="my-8 bg-white/10" />
          <div className="text-center text-white/40 text-sm">
            © {new Date().getFullYear()} Lagoon Legal. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;