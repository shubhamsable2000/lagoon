import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  ArrowRight,
  Heart,
  Lock,
  MessageSquare,
  Shield,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Separator } from '@/components/ui/separator';

const Index = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleGetStarted = () => {
    console.log('Navigating to onboarding...');
    navigate('/onboarding', { replace: true });
  };

  const features = [
    {
      icon: <Heart className="w-6 h-6 text-purple-300" />,
      title: "Your Guide",
      description:
        "Meet Donna, your warm and knowledgeable companion on your immigration journey, making complex processes feel simple and manageable",
    },
    {
      icon: <Shield className="w-6 h-6 text-purple-300" />,
      title: "Safe & Secure",
      description:
        "Your information is protected with the highest level of security, because your trust means everything to us",
    },
    {
      icon: <Sparkles className="w-6 h-6 text-purple-300" />,
      title: "Clear & Simple",
      description:
        "Get friendly, easy-to-understand answers to your immigration questions, no legal jargon required",
    },
  ];

  const trustedBy = [
    'International Students',
    'Global Professionals',
    'Skilled Workers',
    'Tech Innovators',
    'Healthcare Heroes',
    'Academic Leaders',
    'Creative Minds',
    'Entrepreneurs',
  ];

  const benefits = [
    {
      icon: <Clock className="w-12 h-12 text-purple-300" />,
      title: "Here When You Need Me",
      description:
        "Day or night, Donna is ready to help you navigate your immigration journey with care and attention",
    },
    {
      icon: <Lock className="w-12 h-12 text-purple-300" />,
      title: "Your Privacy Matters",
      description:
        "Rest easy knowing your personal information is protected with the highest security standards",
    },
    {
      icon: <MessageSquare className="w-12 h-12 text-purple-300" />,
      title: "Simple Conversations",
      description:
        "Complex immigration topics explained in a friendly, easy-to-understand way - just like chatting with a friend",
    },
  ];

  const faqs = [
    {
      question: "How can Donna help me with my immigration journey?",
      answer:
        "Think of me as your immigration guide! I analyze your specific situation and provide personalized guidance using the latest immigration laws. I can help you understand visa requirements, application processes, and keep you updated on important changes that affect your status.",
    },
    {
      question: "Is my information safe with Donna?",
      answer:
        "Absolutely! Your privacy and security are my top priorities. I use bank-level encryption to protect your personal information, and I never share your data with anyone without your explicit permission.",
    },
    {
      question: "How accurate is Donna's guidance?",
      answer:
        "I stay up-to-date with the latest immigration laws and regulations to provide you with accurate information. While I'm here to help guide you, I always recommend consulting with an immigration attorney for final legal decisions.",
    },
  ];

  return (
    <div className="h-screen w-full overflow-hidden">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-lg bg-black/40 fixed w-full z-50 top-0">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-3xl font-normal bg-gradient-to-r from-white via-purple-200 to-white bg-clip-text text-transparent font-caslon">
                Donna
              </div>
            </div>

            <button
              className="md:hidden text-white hover:text-purple-200 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-6 w-6" />
            </button>

            <nav className="hidden md:flex space-x-8">
              {['Features', 'Benefits', 'FAQs'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="text-white/80 hover:text-white transition-colors relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-purple-300/50 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                >
                  {item}
                </a>
              ))}
              <a
                href="/business"
                className="text-white/80 hover:text-white transition-colors relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-purple-300/50 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
              >
                Business Portal
              </a>
            </nav>
          </div>

          {isMenuOpen && (
            <nav className="md:hidden py-4 space-y-4">
              {['Features', 'Benefits', 'FAQs'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="block text-white/80 hover:text-white transition-colors"
                >
                  {item}
                </a>
              ))}
              <a
                href="/business"
                className="block text-white/80 hover:text-white transition-colors"
              >
                Business Portal
              </a>
            </nav>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <div className="h-full overflow-y-auto">
        <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] text-white">
          {/* Hero Section */}
          <main className="flex-1">
            <div className="relative overflow-hidden pt-32 pb-20">
              <div className="absolute inset-0 bg-gradient-radial from-purple-500/10 via-transparent to-transparent"></div>
              <div className="container mx-auto px-4">
                <div
                  className={`max-w-4xl mx-auto text-center transform transition-all duration-700 ${
                    isVisible
                      ? 'translate-y-0 opacity-100'
                      : 'translate-y-10 opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <h1 className="text-5xl md:text-7xl font-caslon mb-6 md:mb-8 leading-tight animate-slide-up text-white">
                      <span className="inline-block transform transition-transform hover:scale-105 duration-300">
                        Introducing Donna, your AI Personal Immigration Assistant
                      </span>
                    </h1>
                  </div>

                  <p className="text-xl md:text-2xl mb-8 md:mb-10 text-purple-100/90 px-4 leading-relaxed font-caslon">
                    Simplify your immigration journey with reliable sources, 
                    clear explanations, and 24/7 support.
                  </p>
                  <div className="flex justify-center items-center">
                    <Button
                      onClick={handleGetStarted}
                      className="group relative bg-gradient-to-r from-purple-600 to-purple-900 hover:from-purple-700 hover:to-purple-900 text-white px-12 py-6 text-xl rounded-lg transition-all duration-500 transform hover:scale-105 font-caslon shadow-lg hover:shadow-purple-500/50 animate-[pulse_5s_ease-in-out_infinite] hover:animate-none"
                    >
                      <div className="absolute -inset-1 bg-gradient-to-r from-purple-400 to-purple-600 rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-500"></div>
                      <div className="relative flex items-center">
                        Ask Donna
                        <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* Trusted By Section */}
          <div className="py-12 bg-gradient-to-r from-black/40 to-purple-900/20 backdrop-blur-sm border-y border-white/10">
            <div className="text-center mb-8">
              <h3 className="text-lg text-purple-200/60 uppercase tracking-wider font-medium">
                Helping People From All Walks of Life
              </h3>
            </div>
            <div className="relative flex overflow-x-hidden">
              <div className="animate-marquee whitespace-nowrap flex items-center">
                {trustedBy.map((type, index) => (
                  <span key={index} className="mx-8 text-white/40 text-lg hover:text-purple-200/60 transition-colors">
                    {type}
                  </span>
                ))}
              </div>
              <div className="absolute top-0 animate-marquee2 whitespace-nowrap flex items-center">
                {trustedBy.map((type, index) => (
                  <span key={index} className="mx-8 text-white/40 text-lg hover:text-purple-200/60 transition-colors">
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Features Section */}
          <section id="features" className="py-20 relative">
            <div className="absolute inset-0 bg-gradient-radial from-purple-500/5 via-transparent to-transparent"></div>
            <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-white via-purple-100 to-white bg-clip-text text-transparent">
                  How I Can Help You
                </h2>
                <p className="text-purple-200/80 max-w-2xl mx-auto">
                  Let's make your immigration journey smoother, together
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-br from-black/40 to-purple-900/20 p-8 rounded-lg backdrop-blur-sm transition-all duration-500 border border-white/10 hover:border-purple-300/30 group hover:shadow-lg hover:shadow-purple-500/10"
                  >
                    <div className="mb-4 transform group-hover:scale-110 transition-transform duration-300">
                      {feature.icon}
                    </div>
                    <h3 className="text-xl font-semibold mb-3 text-white">
                      {feature.title}
                    </h3>
                    <p className="text-purple-200/70">{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Benefits Section */}
          <section id="benefits" className="py-20 bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C]">
            <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-white via-purple-100 to-white bg-clip-text text-transparent">
                  Why Choose Donna
                </h2>
                <p className="text-purple-200/80 max-w-2xl mx-auto">
                  Your guide to immigration success
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {benefits.map((benefit, index) => (
                  <div key={index} className="relative group overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent transform scale-95 group-hover:scale-100 transition-transform duration-300 rounded-lg"></div>
                    <div className="relative bg-black/20 p-8 rounded-lg backdrop-blur-sm border border-purple-300/20 group-hover:border-purple-300/30 transition-all duration-300">
                      <div className="mb-6 transform group-hover:scale-110 transition-transform duration-300">
                        {benefit.icon}
                      </div>
                      <h3 className="text-xl font-semibold mb-4 text-white">
                        {benefit.title}
                      </h3>
                      <p className="text-purple-200/80">{benefit.description}</p>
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
                  Common Questions
                </h2>
                <p className="text-classic-secondary max-w-2xl mx-auto">
                  Here are some questions I often help with
                </p>
              </div>
              <div className="max-w-3xl mx-auto space-y-6">
                {faqs.map((faq, index) => (
                  <div
                    key={index}
                    className="bg-black/5 p-6 rounded-lg backdrop-blur-sm border border-white/30 hover:border-white transition-all duration-300"
                  >
                    <h3 className="text-lg font-semibold mb-2 text-white">
                      {faq.question}
                    </h3>
                    <p className="text-classic-secondary">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-white/10 bg-gradient-to-b from-black/80 to-purple-900/20 backdrop-blur-sm">
            <div className="container mx-auto px-4 py-12">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-white">
                    About Donna
                  </h3>
                  <p className="text-classic-secondary">
                    Your AI immigration assistant, here to make your journey smoother
                    and more manageable.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-white">
                    Quick Links
                  </h3>
                  <ul className="space-y-2 text-classic-secondary">
                    <li>
                      <a
                        href="#features"
                        className="hover:text-white transition-colors"
                      >
                        Features
                      </a>
                    </li>
                    <li>
                      <a
                        href="#benefits"
                        className="hover:text-white transition-colors"
                      >
                        Benefits
                      </a>
                    </li>
                    <li>
                      <a
                        href="#faqs"
                        className="hover:text-white transition-colors"
                      >
                        FAQs
                      </a>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-white">Contact</h3>
                  <p className="text-classic-secondary">support@ask-donna.com</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-white">Legal</h3>
                  <ul className="space-y-2 text-classic-secondary">
                    <li className="hover:text-white transition-colors cursor-pointer">
                      Privacy Policy
                    </li>
                    <li className="hover:text-white transition-colors cursor-pointer">
                      Terms of Service
                    </li>
                  </ul>
                </div>
              </div>
              <Separator className="my-8 bg-classic-secondary/30" />
              <div className="text-center text-classic-secondary text-sm">
                © {new Date().getFullYear()} Donna. All rights reserved.
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default Index;
