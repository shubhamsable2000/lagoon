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
      title: "Your Immigration Guide",
      description:
        "Meet Donna, your knowledgeable companion for visa applications, immigration processes, and legal guidance. Available 24/7 to help make complex immigration journeys simple.",
    },
    {
      icon: <Shield className="w-6 h-6 text-purple-300" />,
      title: "Secure & Confidential",
      description:
        "Your immigration information and personal data are protected with enterprise-grade security. We prioritize your privacy and data protection.",
    },
    {
      icon: <Sparkles className="w-6 h-6 text-purple-300" />,
      title: "Expert Immigration Assistance",
      description:
        "Get clear, accurate answers to your immigration questions. From student visas to work permits, we provide reliable guidance without legal jargon.",
    },
  ];

  const trustedBy = [
    'International Students',
    'Skilled Workers',
    'Tech Professionals',
    'Healthcare Workers',
    'Academic Researchers',
    'Business Immigrants',
    'Family Visa Applicants',
    'Permanent Residents',
  ];

  const benefits = [
    {
      icon: <Clock className="w-12 h-12 text-purple-300" />,
      title: "24/7 Immigration Support",
      description:
        "Access expert immigration guidance anytime, anywhere. Donna is always ready to help with visa applications and immigration queries.",
    },
    {
      icon: <Lock className="w-12 h-12 text-purple-300" />,
      title: "Secure Immigration Assistance",
      description:
        "Your immigration journey is protected with advanced security measures. Trust Donna with your sensitive visa and immigration information.",
    },
    {
      icon: <MessageSquare className="w-12 h-12 text-purple-300" />,
      title: "Clear Immigration Guidance",
      description:
        "Navigate complex immigration processes with ease. Get straightforward answers about visas, permits, and immigration requirements.",
    },
  ];

  const faqs = [
    {
      question: "How can Donna assist with my visa application?",
      answer:
        "I provide step-by-step guidance through your visa application process, help you understand eligibility requirements, and ensure you have all necessary documentation. I stay updated with the latest immigration laws to provide accurate, reliable assistance.",
    },
    {
      question: "Is my immigration information secure with Donna?",
      answer:
        "Absolutely! Your privacy and data security are our top priorities. We use enterprise-grade encryption to protect your personal information and immigration documents, ensuring confidential handling of all your data.",
    },
    {
      question: "How accurate is Donna's immigration advice?",
      answer:
        "I maintain up-to-date knowledge of immigration laws and regulations across different countries. While I provide comprehensive guidance, I always recommend consulting with immigration attorneys for final legal decisions.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C] text-white">
      {/* Header with semantic navigation */}
      <header role="banner" className="border-b border-white/10 backdrop-blur-lg bg-black/40 fixed w-full z-50 top-0">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-3xl font-normal bg-gradient-to-r from-white via-purple-200 to-white bg-clip-text text-transparent font-caslon">
                Donna Law
              </h1>
            </div>

            <button
              aria-label="Toggle navigation menu"
              className="md:hidden text-white hover:text-purple-200 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-6 w-6" />
            </button>

            <nav aria-label="Main navigation" className="hidden md:flex space-x-8">
              {['Features', 'Benefits', 'FAQs'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="text-white/80 hover:text-white transition-colors relative after:content-[''] after:absolute after:w-full after:scale-x-0 after:h-0.5 after:bottom-0 after:left-0 after:bg-purple-300/50 after:origin-bottom-right after:transition-transform after:duration-300 hover:after:scale-x-100 hover:after:origin-bottom-left"
                >
                  {item}
                </a>
              ))}
            </nav>
          </div>

          {isMenuOpen && (
            <nav aria-label="Mobile navigation" className="md:hidden py-4 space-y-4">
              {['Features', 'Benefits', 'FAQs'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="block text-white/80 hover:text-white transition-colors"
                >
                  {item}
                </a>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Main content area with semantic sections */}
      <main role="main" className="flex-1">
        {/* Hero Section */}
        <section aria-labelledby="hero-heading" className="relative overflow-hidden pt-32 pb-20">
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
                <h2 id="hero-heading" className="text-5xl md:text-7xl font-caslon mb-6 md:mb-8 leading-tight animate-slide-up text-white">
                  <span className="inline-block transform transition-transform hover:scale-105 duration-300">
                    Meet Donna, Your AI Immigration Assistant
                  </span>
                </h2>
              </div>

              <p className="text-xl md:text-2xl mb-8 md:mb-10 text-purple-100/90 px-4 leading-relaxed font-caslon">
                Expert immigration guidance powered by AI. Get instant help with visa applications,
                immigration processes, and legal requirements.
              </p>
              <div className="flex justify-center items-center">
                <Button
                  onClick={handleGetStarted}
                  className="group bg-gradient-to-r from-purple-900 to-black hover:from-black hover:to-purple-900 text-white px-8 py-6 text-lg rounded-lg transition-all duration-500 transform hover:scale-105 font-caslon shadow-lg hover:shadow-purple-500/20"
                >
                  Start Your Immigration Journey
                  <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </div>
        </section>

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

        {/* Benefits Section with Updated Gradient */}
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
      </main>

      {/* Footer with semantic structure */}
      <footer role="contentinfo" className="border-t border-white/10 bg-gradient-to-b from-black/80 to-purple-900/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">About Donna Law</h3>
              <p className="text-classic-secondary">
                Your AI-powered immigration assistant, providing 24/7 guidance for visa applications
                and immigration processes worldwide.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">Immigration Resources</h3>
              <ul className="space-y-2 text-classic-secondary">
                <li>
                  <a href="#features" className="hover:text-white transition-colors">
                    Immigration Services
                  </a>
                </li>
                <li>
                  <a href="#benefits" className="hover:text-white transition-colors">
                    Visa Assistance
                  </a>
                </li>
                <li>
                  <a href="#faqs" className="hover:text-white transition-colors">
                    Immigration FAQs
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">Contact Support</h3>
              <p className="text-classic-secondary">support@ask-donna.com</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">Legal Information</h3>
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
            © {new Date().getFullYear()} Donna Law - Your Trusted Immigration Assistant. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
