import React from "react";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Send,
  ExternalLink,
  Clock,
  DollarSign,
  Globe,
  Users,
  BrainCircuit,
  ShieldCheck,
  MessageSquare,
  Award,
  Sparkle,
  Zap,
  Star,
  ThumbsUp,
  Quote,
  Heart,
  Lightbulb,
  Check,
  X,
  BadgeCheck,
  BadgeAlert,
  Info,
  Dices,
  Gavel,
  Briefcase,
  FileText,
  Bell,
  Map,
  Search,
  GitBranch,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { AppFooter } from '@/components/AppFooter';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useIsMobile } from '@/hooks/use-mobile';
import { TypeformModal } from '@/components/TypeformModal';

const LagoonLogo = (props: React.SVGProps<SVGSVGElement>) => (
  <svg 
    {...props} 
    viewBox="0 0 32 32" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path 
      d="M28 14C28 19.5228 23.5228 24 18 24C15.9653 24 14.0666 23.4223 12.4453 22.4167C12.9422 21.5144 13.2 20.4943 13.2 19.4167C13.2 16.0068 10.6932 13.2 7.2 13.2C6.42157 13.2 5.6757 13.3478 4.9866 13.6204C5.8544 8.95839 9.7393 5.33334 14.4 5.33334C20.6976 5.33334 25.8 10.4358 25.8 16.7333C25.8 19.5391 24.7424 22.1073 23.0125 24.0979C23.8376 23.5442 24.5736 22.8703 25.1919 22.0979C26.9436 20.1219 28 17.4977 28 14.6C28 8.08174 22.9183 3 16.4 3C10.6026 3 5.92447 6.78178 4.79588 11.9621C3.03605 13.208 1.9 15.2255 1.9 17.5C1.9 21.0899 4.56729 24 7.9 24C8.7 24 9.46593 23.856 10.1683 23.5927C11.9657 26.8794 15.7532 29 20 29C25.5228 29 30 24.5228 30 19C30 16.6132 29.1484 14.4271 27.7413 12.7413" 
      stroke="currentColor" 
      strokeWidth="2"
    />
  </svg>
);

function Index() {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const isMobile = useIsMobile();
  const [isTypeformOpen, setIsTypeformOpen] = useState(false);

  const [selectedQuestion, setSelectedQuestion] = useState(
    'How can I transition from F-1 OPT to an H-1B visa?'
  );
  const [isTyping, setIsTyping] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [activeComparisonTab, setActiveComparisonTab] = useState<
    'legal' | 'accuracy' | 'expertise' | 'cost' | 'convenience'
  >('legal');

  const placeholderSuggestions = [
    'Ask Donna about H-1B visa requirements...',
    'Ask Donna how to apply for a green card...',
    'Ask Donna about O-1 visa eligibility...',
  ];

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
  ];

  const handleQuestionClick = (question: string) => {
    setPrompt(question);
  };

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted, prompt:", prompt);
    if (prompt.trim()) {
      navigate('/chat', { state: { initialPrompt: prompt } });
    } else {
      navigate('/chat');
    }
  };

  const handleGetStarted = () => {
    console.log("Get Started clicked, prompt:", prompt);
    if (prompt.trim()) {
      navigate('/chat', { state: { initialPrompt: prompt } });
    } else {
      navigate('/chat');
    }
  };

  const features = [
    {
      icon: <DollarSign className="h-8 w-8 text-white" />,
      title: 'Save Money',
      description:
        'Get answers for a fraction of the $300/30-min lawyer consultation fee. Only pay for what you need.',
      color: 'from-gray-700 to-black',
    },
    {
      icon: <Clock className="h-8 w-8 text-white" />,
      title: 'Instant Answers',
      description:
        'No scheduling, no waiting. Get immediate responses to your immigration questions 24/7.',
      color: 'from-gray-800 to-black',
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-white" />,
      title: 'More Accurate Than ChatGPT',
      description:
        'Specialized in immigration law with up-to-date information, unlike general AI models with outdated data.',
      color: 'from-gray-700 to-black',
    },
    {
      icon: <Globe className="h-8 w-8 text-white" />,
      title: 'Comprehensive Coverage',
      description:
        'Covers all visa types: F-1, H-1B, O-1, EB-1, EB-2, EB-3, Green Card applications, and more.',
      color: 'from-gray-800 to-black',
    },
    {
      icon: <MessageSquare className="h-8 w-8 text-white" />,
      title: 'Immigration Roadmaps',
      description:
        'Get personalized step-by-step guidance for your specific immigration journey and goals.',
      color: 'from-gray-700 to-black',
    },
    {
      icon: <Gavel className="h-8 w-8 text-white" />,
      title: 'Lawyer Access',
      description:
        'Connect with top immigration lawyers at affordable rates when you need personalized legal advice.',
      color: 'from-gray-800 to-black',
    },
    {
      icon: <ShieldCheck className="h-8 w-8 text-white" />,
      title: 'Privacy Guaranteed',
      description:
        'Your sensitive immigration information is protected with enterprise-grade encryption and security measures.',
      color: 'from-gray-700 to-black',
    },
  ];

  const workingSteps = [
    {
      icon: <MessageSquare className="h-8 w-8 text-white" />,
      title: 'Ask Your Question',
      description:
        'Type any immigration-related question in natural language. No need for legal jargon.',
      color: 'from-gray-600 to-black',
      animation: 'floating-element',
      number: '1',
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-white" />,
      title: 'Get Accurate Answers',
      description:
        'Donna analyzes thousands of immigration cases, USCIS policies, and legal precedents to provide accurate information.',
      color: 'from-gray-700 to-black',
      animation: 'animate-pulse',
      number: '2',
    },
    {
      icon: <Zap className="h-8 w-8 text-white" />,
      title: 'Take Action',
      description:
        'Follow the guidance, download resources, or connect with a lawyer if needed for complex cases',
      color: 'from-gray-800 to-black',
      animation: 'animate-bounce',
      number: '3',
    },
  ];

  const comparisonData = {
    legal: {
      title: 'Legal Support',
      donna: {
        points: [
          'Direct chat with immigration lawyers',
          'Affordable legal consultations',
          'Network of verified immigration attorneys',
          'Seamless handoff from AI to human experts',
          'Case-specific legal guidance',
        ],
        icon: <Briefcase className="h-6 w-6 text-white" />,
      },
      chatgpt: {
        points: [
          'No integrated legal support',
          'Cannot connect you with lawyers',
          'No verification of legal advice',
          'No attorney network',
          'Cannot provide case-specific legal counsel',
        ],
        icon: <X className="h-6 w-6 text-white" />,
      },
    },
    accuracy: {
      title: 'Accuracy',
      donna: {
        points: [
          'Immigration-specific knowledge base',
          'Trained on thousands of USCIS policies',
          'Updated with latest immigration changes',
          'Validated by immigration attorneys',
          'Factual responses with legal citations',
        ],
        icon: <BadgeCheck className="h-6 w-6 text-white" />,
      },
      chatgpt: {
        points: [
          'General knowledge across many domains',
          'Training data cutoff limits recent policy changes',
          'May hallucinate immigration requirements',
          'No specialized immigration expertise',
          'Broad but shallow legal knowledge',
        ],
        icon: <Info className="h-6 w-6 text-white" />,
      },
    },
    expertise: {
      title: 'Immigration Expertise',
      donna: {
        points: [
          'Specifically built for immigration law',
          'Understands immigration form requirements',
          'Can provide visa-specific guidance',
          'Adapts to your specific immigration situation',
          'Immigration case analysis capabilities',
        ],
        icon: <Star className="h-6 w-6 text-white" />,
      },
      chatgpt: {
        points: [
          'Jack of all trades, master of none',
          'Cannot analyze immigration cases',
          'Limited understanding of visa pathways',
          'Generic advice not tailored to your status',
          'Cannot interpret complex immigration scenarios',
        ],
        icon: <Dices className="h-6 w-6 text-white" />,
      },
    },
    cost: {
      title: 'Cost Efficiency',
      donna: {
        points: [
          'Fraction of lawyer consultation fees',
          'Pay only for what you need',
          'No minimum usage requirements',
          'Saves expensive lawyer time for complex issues',
          'Try basic features for free',
        ],
        icon: <DollarSign className="h-6 w-6 text-white" />,
      },
      chatgpt: {
        points: [
          'Free tier with limited functionality',
          'Paid version not immigration-focused',
          'Requires lawyer verification (added cost)',
          'Savings lost when information is incorrect',
          'Subscription model not optimized for occasional use',
        ],
        icon: <DollarSign className="h-6 w-6 text-white" />,
      },
    },
    convenience: {
      title: 'User Experience',
      donna: {
        points: [
          'Immigration-specific interface',
          'Suggested follow-up questions',
          'Downloadable immigration resources',
          'Step-by-step immigration guides',
          'Direct chat with immigration lawyers',
        ],
        icon: <ThumbsUp className="h-6 w-6 text-white" />,
      },
      chatgpt: {
        points: [
          'General conversation interface',
          'No immigration-specific features',
          'No downloadable USCIS resources',
          'Requires precise prompting for good results',
          'No lawyer referral network',
        ],
        icon: <MessageSquare className="h-6 w-6 text-white" />,
      },
    },
  };

  const revolutionizingFeatures = [
    {
      icon: <GitBranch className="h-8 w-8 text-[#8B5CF6]" />,
      title: 'Personalized Visa Pathways',
      description:
        'Receive a custom immigration roadmap based on your unique profile, education, and work experience. Donna helps you navigate the complex visa landscape with clarity and confidence.',
      color: 'from-[#8B5CF6]/20 to-[#D946EF]/20',
      iconBg: '[#8B5CF6]/10',
      iconColor: 'text-[#8B5CF6]',
      tagline: 'Powered by advanced profile analysis',
    },
    {
      icon: <FileText className="h-8 w-8 text-[#0EA5E9]" />,
      title: 'Automated Document Generation',
      description:
        'Generate error-free immigration forms, cover letters, and supporting documents in minutes. Avoid common mistakes and ensure all your paperwork meets USCIS requirements.',
      color: 'from-[#0EA5E9]/20 to-[#33C3F0]/20',
      iconBg: '[#0EA5E9]/10',
      iconColor: 'text-[#0EA5E9]',
      tagline: 'Always up-to-date with latest form versions',
    },
    {
      icon: <Bell className="h-8 w-8 text-[#F97316]" />,
      title: 'Real-Time Status Tracking',
      description:
        'Never miss an important update. Receive timely notifications about case progress, required actions, and critical deadlines to keep your immigration journey on track.',
      color: 'from-[#F97316]/20 to-[#FB7185]/20',
      iconBg: '[#F97316]/10',
      iconColor: 'text-[#F97316]',
      tagline: 'Instant alerts for any status changes',
    },
    {
      icon: <Gavel className="h-8 w-8 text-[#22C55E]" />,
      title: 'Smart Legal Referrals',
      description:
        "When AI isn't enough, get matched with pre-vetted immigration attorneys specialized in your specific case type, at negotiated rates much lower than market standard.",
      color: 'from-[#22C55E]/20 to-[#84cc16]/20',
      iconBg: '[#22C55E]/10',
      iconColor: 'text-[#22C55E]',
      tagline: 'Pre-negotiated attorney rates save you money',
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-[#8B5CF6]" />,
      title: 'AI-Powered Legal Guidance',
      description:
        'Get accurate answers to complex immigration questions instantly. Donna provides personalized legal advice based on your specific circumstances and stays updated on policy changes.',
      color: 'from-[#8B5CF6]/20 to-[#D946EF]/20',
      iconBg: '[#8B5CF6]/10',
      iconColor: 'text-[#8B5CF6]',
      tagline: 'Trained on thousands of immigration cases',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-black">
      <nav
        className={`fixed w-full z-50 transition-all duration-300 ${
          isScrolled ? 'py-2 bg-white shadow-md' : 'py-4 bg-black bg-opacity-90'
        }`}
      >
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <LagoonLogo className="w-8 h-8 mr-2 text-primary" />
              <span className="text-2xl font-semibold text-white">Lagoon</span>
            </div>

            <div className="hidden md:flex items-center space-x-8 text-sm font-medium">
              <a
                href="#save-money"
                className={`${
                  isScrolled ? 'text-gray-700' : 'text-gray-300'
                } hover:text-gray-500 transition-colors`}
              >
                Save Money
              </a>
              <a
                href="#how-it-works"
                className={`${
                  isScrolled ? 'text-gray-700' : 'text-gray-300'
                } hover:text-gray-500 transition-colors`}
              >
                How it works
              </a>
              <a
                href="#why-we-started"
                className={`${
                  isScrolled ? 'text-gray-700' : 'text-gray-300'
                } hover:text-gray-500 transition-colors`}
              >
                Why Donna
              </a>
              <a
                href="#faq"
                className={`${
                  isScrolled ? 'text-gray-700' : 'text-gray-300'
                } hover:text-gray-500 transition-colors`}
              >
                FAQ
              </a>
            </div>

            <Button
              className={`${
                isScrolled
                  ? 'bg-black hover:bg-gray-800'
                  : 'bg-white hover:bg-gray-200'
              } ${
                isScrolled ? 'text-white' : 'text-black'
              } font-medium shadow-sm`}
              onClick={() => setIsTypeformOpen(true)}
            >
              Try Donna Pro
            </Button>
          </div>
        </div>
      </nav>

      <div className="relative bg-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAgNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-black via-black to-gray-900 opacity-90"></div>

        <div className="container max-w-6xl mx-auto px-4 pt-24 md:pt-40 pb-32 relative z-10">
          <div className="flex flex-col items-center text-center mb-16">
            <div className="inline-block glass-morphism px-4 py-1 rounded-full mb-6">
              <span className="text-white/80 text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2 text-white" /> Your Immigration
                Companion
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl font-caslon text-white leading-tight mt-6 max-w-4xl font-bold">
              Immigration answers when you need them
            </h1>

            <div className="h-px w-24 bg-gradient-to-r from-transparent via-white/30 to-transparent my-8"></div>

            <p className="text-base md:text-xl text-white/70 mt-6 max-w-2xl">
              Meet Donna, your personal legal assistant for immigration. Get
              clear guidance on visas and green cards - whenever you need it.
            </p>
          </div>

          <div className="max-w-2xl mx-auto mt-16 px-4 sm:px-0">
            <form onSubmit={handlePromptSubmit} className="mb-8">
              <div className="relative max-w-2xl">
                <Input
                  className="w-full border-2 border-white/20 hover:border-white/40 focus:border-white/60 bg-black/50 backdrop-blur-md text-white placeholder:text-white/50 rounded-xl shadow-lg px-4 py-3 pr-32 focus:outline-none focus:ring-1 focus:ring-white/30"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  movingPlaceholder={placeholderSuggestions}
                  type="text"
                  rightElement={
                    <Button
                      variant="default"
                      size="sm"
                      type="submit"
                      className="bg-black text-white hover:bg-gray-800 transition-all duration-300 pointer-events-auto"
                    >
                      Ask Donna
                    </Button>
                  }
                />
              </div>
            </form>

            <div className="mb-8">
              <div className="flex flex-wrap justify-center gap-3">
                {demoQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(question)}
                    className={`px-3 py-1 rounded-full text-xs sm:text-sm transition-all ${
                      prompt === question
                        ? 'bg-white text-black font-medium'
                        : 'bg-black/50 text-white/70 hover:bg-white/10 backdrop-blur-sm border border-white/10'
                    }`}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <div className="flex flex-col sm:flex-row items-center justify-center sm:space-x-8 space-y-4 sm:space-y-0 text-sm text-white/50 mt-16">
                <div className="flex items-center">
                  <ShieldCheck className="h-4 w-4 mr-2 text-white/70" />
                  <span>Private and Secure</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-white/70" />
                  <span>24/7 Availability</span>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute md:top-24 top-[-4rem] left-10 w-64 h-64 rounded-full border border-white/5 animate-pulse opacity-30"></div>
          <div className="absolute bottom-24 right-10 w-80 h-80 rounded-full border border-white/5 animate-pulse opacity-30"></div>
          <div className="absolute top-64 right-40 w-40 h-40 rounded-full border border-white/5 animate-pulse opacity-30"></div>
        </div>
      </div>

      <TypeformModal 
        isOpen={isTypeformOpen} 
        onClose={() => setIsTypeformOpen(false)} 
      />

      <div
        id="why-we-started"
        className="py-28 bg-gradient-to-b from-black to-gray-900 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAgNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-16">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> The Intelligent Choice
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">
              Donna vs. ChatGPT
            </h2>
            <p className="text-gray-400 text-center max-w-2xl">
              Not all AI assistants are created equal. See why Donna is the
              superior choice for your immigration journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-12">
            {(
              Object.keys(comparisonData) as Array<keyof typeof comparisonData>
            ).map((key) => (
              <button
                key={key}
                onClick={() => setActiveComparisonTab(key)}
                className={`px-5 py-3 rounded-xl transition-all duration-300 text-sm md:text-base font-medium ${
                  activeComparisonTab === key
                    ? 'bg-white text-black shadow-lg shadow-white/20'
                    : 'bg-gray-900 text-white/70 hover:bg-gray-800'
                }`}
              >
                {comparisonData[key].title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
            <div className="p-6 md:p-10 rounded-2xl bg-gradient-to-br from-gray-900 to-black border border-white/10 shadow-xl transition-all duration-500">
              <div className="flex items-center mb-8">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-gray-800 to-black flex items-center justify-center shadow-lg shadow-white/5 mr-4 border border-white/10">
                  <Briefcase className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-3xl font-bold text-white">Donna</h3>
                <div className="ml-auto">
                  <div className="bg-white/10 px-3 py-1 rounded-full">
                    <span className="text-white text-xs">
                      Immigration Specialist
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center mb-4">
                  {comparisonData[activeComparisonTab].donna.icon}
                  <h4 className="text-xl font-semibold text-white ml-2">
                    {comparisonData[activeComparisonTab].title} Score: Excellent
                  </h4>
                </div>
                <ul className="space-y-3">
                  {comparisonData[activeComparisonTab].donna.points.map(
                    (point, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="h-5 w-5 text-white shrink-0 mt-0.5 mr-2" />
                        <span className="text-white/80">{point}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <Button
                variant="outline"
                className="w-full mt-6 border-white/20 text-white hover:bg-white hover:text-black"
                onClick={() => navigate('/chat')}
              >
                Try Donna Now <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            <div className="p-6 md:p-10 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-white/5 transition-all duration-500">
              <div className="flex items-center mb-8">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-gray-700 to-gray-800 flex items-center justify-center mr-4 border border-white/5">
                  <MessageSquare className="h-6 w-6 text-white/80" />
                </div>
                <h3 className="text-3xl font-bold text-white/90">ChatGPT</h3>
                <div className="ml-auto">
                  <div className="bg-white/5 px-3 py-1 rounded-full">
                    <span className="text-white/70 text-xs">General AI</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center mb-4">
                  {comparisonData[activeComparisonTab].chatgpt.icon}
                  <h4 className="text-xl font-semibold text-white/90 ml-2">
                    {comparisonData[activeComparisonTab].title} Score: Basic
                  </h4>
                </div>
                <ul className="space-y-3">
                  {comparisonData[activeComparisonTab].chatgpt.points.map(
                    (point, index) => (
                      <li key={index} className="flex items-start">
                        <div className="mt-1">
                          <X className="h-5 w-5 text-red-500 shrink-0" />
                        </div>
                        <span className="ml-3 text-white/60">{point}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <Button
                variant="ghost"
                className="w-full mt-6 text-white/50 hover:text-white/80 hover:bg-white/5"
                disabled
              >
                Generic Solution <Info className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex justify-center mt-16">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-6 py-3">
              <Quote className="text-white h-5 w-5" />
              <span className="text-white italic font-serif">
                When it comes to immigration, expertise matters.
              </span>
              <span className="text-purple-light text-sm ml-1">- Donna</span>
            </div>
          </div>
        </div>
      </div>

      <div id="save-money" className="py-28 bg-black relative">
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-16">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white text-sm font-medium flex items-center">
                <DollarSign className="h-4 w-4 mr-2" /> Smart Investment
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">
              Save $300 on Every Legal Consultation
            </h2>
            <p className="text-gray-400 text-center max-w-2xl">
              Why pay premium fees for simple immigration questions when Donna
              has the answers you need?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mt-16">
            <div className="bg-gradient-to-br from-gray-900 to-black border border-white/10 rounded-2xl p-10 transform transition-all duration-300 hover:shadow-xl hover:shadow-white/5 relative overflow-hidden">
              <div className="absolute -right-12 -top-12 w-40 h-40 bg-gradient-to-br from-white/5 to-transparent rounded-full blur-2xl"></div>

              <div className="flex items-center mb-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-gray-800 to-black flex items-center justify-center shadow-lg shadow-white/5 border border-white/10">
                  <Gavel className="h-8 w-8 text-white" />
                </div>
                <div className="ml-6">
                  <h3 className="text-3xl font-bold text-white">
                    Traditional Lawyer
                  </h3>
                  <div className="flex items-center mt-2">
                    <DollarSign className="h-5 w-5 text-red-400" />
                    <span className="text-red-400 font-semibold">
                      $300 per 30-min consultation
                    </span>
                  </div>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                <li className="flex items-start">
                  <div className="mt-1">
                    <X className="h-5 w-5 text-red-500" />
                  </div>
                  <span className="ml-3 text-white/70">
                    Must schedule days or weeks in advance
                  </span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <X className="h-5 w-5 text-red-500" />
                  </div>
                  <span className="ml-3 text-white/70">
                    Pay full fee even for simple questions
                  </span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <X className="h-5 w-5 text-red-500" />
                  </div>
                  <span className="ml-3 text-white/70">
                    Limited availability during business hours
                  </span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <X className="h-5 w-5 text-red-500" />
                  </div>
                  <span className="ml-3 text-white/70">
                    Minimum billing increments waste your money
                  </span>
                </li>
              </ul>

              <div className="pt-6 border-t border-white/10">
                <div className="text-white/40 text-sm">— Former Client</div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-900 to-black border border-white/10 rounded-2xl p-10 shadow-lg shadow-white/5 relative overflow-hidden">
              <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-gradient-to-br from-white/5 to-transparent rounded-full blur-2xl"></div>

              <div className="flex items-center mb-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-gray-800 to-black flex items-center justify-center mr-4 border border-white/10">
                  <BrainCircuit className="h-8 w-8 text-white" />
                </div>
                <div className="ml-6">
                  <h3 className="text-3xl font-bold text-white">Donna</h3>
                  <div className="flex items-center mt-2">
                    <DollarSign className="h-5 w-5 text-green-400" />
                    <span className="text-green-400 font-semibold">
                      Fraction of the cost
                    </span>
                  </div>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                <li className="flex items-start">
                  <div className="mt-1">
                    <Check className="h-5 w-5 text-green-400" />
                  </div>
                  <span className="ml-3 text-white/70">
                    Instant answers 24/7, no scheduling needed
                  </span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <Check className="h-5 w-5 text-green-400" />
                  </div>
                  <span className="ml-3 text-white/70">
                    Ask unlimited questions at your own pace
                  </span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <Check className="h-5 w-5 text-green-400" />
                  </div>
                  <span className="ml-3 text-white/70">
                    Access to immigration lawyers when you need them
                  </span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <Check className="h-5 w-5 text-green-400" />
                  </div>
                  <span className="ml-3 text-white/70">
                    Only escalate to paid legal advice when necessary
                  </span>
                </li>
              </ul>

              <div className="pt-6 border-t border-white/10">
                <div className="text-white/60 italic">
                  "Donna answered all my basic questions instantly. When I
                  needed specific legal advice, I connected with a lawyer at a
                  fraction of the normal cost."
                </div>
                <div className="mt-2 text-white/40 text-sm">— Donna User</div>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-16">
            <Button
              className="bg-white text-black hover:bg-gray-200 px-8 py-5 text-lg group relative overflow-hidden shadow-lg shadow-white/10"
              onClick={() => navigate('/chat')}
            >
              <span className="relative z-10 flex items-center">
                Start Saving Today
                <Zap className="ml-2 h-5 w-5 transition-transform group-hover:rotate-12" />
              </span>
            </Button>
          </div>

          <div className="flex justify-center mt-12">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-6 py-3">
              <DollarSign className="text-white h-5 w-5" />
              <span className="text-white italic font-serif">
                "Immigration help shouldn't break the bank."
              </span>
            </div>
          </div>
        </div>
      </div>

      <div
        id="key-features"
        className="py-28 bg-gradient-to-b from-black to-gray-900 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAgNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>

        <div className="absolute inset-0 bg-purple-glow"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-16">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> Game-Changing Features
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">
              Revolutionizing Immigration Assistance
            </h2>
            <p className="text-gray-400 text-center max-w-2xl">
              Donna combines cutting-edge AI with deep immigration expertise to
              deliver features that transform how you navigate the complex
              immigration process.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="group relative">
              <div className="relative bg-[#0f1122] p-8 rounded-2xl border border-white/10 h-full">
                <div className="w-16 h-16 bg-[#8B5CF6]/10 flex items-center justify-center rounded-2xl mb-6">
                  <div className="text-[#8B5CF6]">
                    <GitBranch className="h-8 w-8" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-4">
                  Personalized Visa Pathways
                </h3>

                <p className="text-gray-400 mb-6">
                  Receive a custom immigration roadmap based on your unique
                  profile, education, and work experience. Donna helps you
                  navigate the complex visa landscape with clarity and
                  confidence.
                </p>

                <div className="pt-4 border-t border-white/10">
                  <span className="text-xs text-[#8B5CF6] font-medium">
                    Powered by advanced profile analysis
                  </span>
                </div>
              </div>
            </div>

            <div className="group relative">
              <div className="relative bg-[#0f1122] p-8 rounded-2xl border border-white/10 h-full">
                <div className="w-16 h-16 bg-[#0EA5E9]/10 flex items-center justify-center rounded-2xl mb-6">
                  <div className="text-[#0EA5E9]">
                    <FileText className="h-8 w-8" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-4">
                  Automated Document Generation
                </h3>

                <p className="text-gray-400 mb-6">
                  Generate error-free immigration forms, cover letters, and
                  supporting documents in minutes. Avoid common mistakes and
                  ensure all your paperwork meets USCIS requirements.
                </p>

                <div className="pt-4 border-t border-white/10">
                  <span className="text-xs text-[#0EA5E9] font-medium">
                    Always up-to-date with latest form versions
                  </span>
                </div>
              </div>
            </div>

            <div className="group relative">
              <div className="relative bg-[#0f1122] p-8 rounded-2xl border border-white/10 h-full">
                <div className="w-16 h-16 bg-[#F97316]/10 flex items-center justify-center rounded-2xl mb-6">
                  <div className="text-[#F97316]">
                    <Bell className="h-8 w-8" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-4">
                  Real-Time Status Tracking
                </h3>

                <p className="text-gray-400 mb-6">
                  Never miss an important update. Receive timely notifications
                  about case progress, required actions, and critical deadlines
                  to keep your immigration journey on track.
                </p>

                <div className="pt-4 border-t border-white/10">
                  <span className="text-xs text-[#F97316] font-medium">
                    Instant alerts for any status changes
                  </span>
                </div>
              </div>
            </div>

            <div className="group relative">
              <div className="relative bg-[#0f1122] p-8 rounded-2xl border border-white/10 h-full">
                <div className="w-16 h-16 bg-[#22C55E]/10 flex items-center justify-center rounded-2xl mb-6">
                  <div className="text-[#22C55E]">
                    <Gavel className="h-8 w-8" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-4">
                  Smart Legal Referrals
                </h3>

                <p className="text-gray-400 mb-6">
                  Connect with the perfect immigration attorney for your
                  specific case. Donna matches you with specialized lawyers
                  based on your needs and handles booking consultations.
                </p>

                <div className="pt-4 border-t border-white/10">
                  <span className="text-xs text-[#22C55E] font-medium">
                    Pre-negotiated attorney rates save you money
                  </span>
                </div>
              </div>
            </div>

            <div className="group relative">
              <div className="relative bg-[#0f1122] p-8 rounded-2xl border border-white/10 h-full">
                <div className="w-16 h-16 bg-[#8B5CF6]/10 flex items-center justify-center rounded-2xl mb-6">
                  <div className="text-[#8B5CF6]">
                    <BrainCircuit className="h-8 w-8" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-4">
                  AI-Powered Legal Guidance
                </h3>

                <p className="text-gray-400 mb-6">
                  Get accurate answers to complex immigration questions
                  instantly. Donna provides personalized legal advice based on
                  your specific circumstances and stays updated on policy
                  changes.
                </p>

                <div className="pt-4 border-t border-white/10">
                  <span className="text-xs text-[#8B5CF6] font-medium">
                    Trained on thousands of immigration cases
                  </span>
                </div>
              </div>
            </div>

            <div className="group relative">
              <div className="relative bg-[#0f1122] p-10 rounded-2xl border border-white/10 text-center">
                <h3 className="text-2xl font-bold text-white mb-4">
                  Ready to revolutionize your immigration journey?
                </h3>
                <p className="text-gray-400 mb-8 max-w-lg mx-auto">
                  Experience the power of AI-driven immigration assistance that
                  transforms complexity into clarity.
                </p>
                <Button
                  variant="default"
                  className="bg-white text-black hover:bg-gray-200"
                  onClick={() => navigate('/chat')}
                >
                  Try Donna Now <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-16">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-6 py-3">
              <Star className="text-purple-400 h-5 w-5" />
              <span className="text-white italic font-serif">
                "The future of immigration assistance is here."
              </span>
            </div>
          </div>
        </div>
      </div>

      <div
        id="how-it-works"
        className="py-28 bg-black relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAgNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>

        <div className="absolute inset-0 bg-purple-glow-intense"></div>

        <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] purple-orb opacity-60"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[250px] h-[250px] purple-orb opacity-50"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-16">
            <div className="inline-block bg-black px-4 py-1 rounded-full mb-4 border border-white/10">
              <span className="text-white text-sm font-medium flex items-center">
                <Zap className="h-4 w-4 mr-2" /> Simple Process
              </span>
            </div>
            <h2 className="text-5xl font-bold text-white text-center mb-6">
              How Donna Works
            </h2>
            <p className="text-gray-400 text-center max-w-2xl">
              Get accurate immigration guidance with a simple conversation - no
              complex forms or legal jargon required.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="relative rounded-2xl overflow-hidden">
              <div className="absolute inset-0 bg-[#2B3240]"></div>
              <div className="absolute -left-4 -top-4 text-[200px] font-bold text-[#222] opacity-60 leading-none">
                1
              </div>
              <div className="relative p-8 flex flex-col items-center text-center h-full">
                <div className="w-16 h-16 rounded-full bg-[#191F28] flex items-center justify-center mb-6 relative z-10">
                  <MessageSquare className="h-7 w-7 text-white" />
                </div>

                <h3 className="text-xl font-bold text-white mb-4">
                  Ask Your Question
                </h3>
                <p className="text-gray-400">
                  Type any immigration-related question in natural language. No
                  need for legal jargon.
                </p>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden">
              <div className="absolute inset-0 bg-[#2B3240]"></div>
              <div className="absolute -left-4 -top-4 text-[200px] font-bold text-[#222] opacity-60 leading-none">
                2
              </div>
              <div className="relative p-8 flex flex-col items-center text-center h-full">
                <div className="w-16 h-16 rounded-full bg-[#191F28] flex items-center justify-center mb-6 relative z-10">
                  <BrainCircuit className="h-7 w-7 text-white" />
                </div>

                <h3 className="text-xl font-bold text-white mb-4">
                  Get Accurate Answers
                </h3>
                <p className="text-gray-400">
                  Donna analyzes thousands of immigration cases, USCIS policies,
                  and legal precedents to provide accurate information.
                </p>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden">
              <div className="absolute inset-0 bg-[#2B3240]"></div>
              <div className="absolute -left-4 -top-4 text-[200px] font-bold text-[#222] opacity-60 leading-none">
                3
              </div>
              <div className="relative p-8 flex flex-col items-center text-center h-full">
                <div className="w-16 h-16 rounded-full bg-[#191F28] flex items-center justify-center mb-6 relative z-10">
                  <Zap className="h-7 w-7 text-white" />
                </div>

                <h3 className="text-xl font-bold text-white mb-4">
                  Take Action
                </h3>
                <p className="text-gray-400">
                  Follow the guidance, download resources, or connect with a
                  lawyer if needed for complex cases.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-16">
            <Button
              className="bg-black text-white hover:bg-gray-900 border border-white/20 px-6 py-3 rounded-lg group"
              onClick={() => navigate('/chat')}
            >
              Try Donna Now{' '}
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>
      </div>

      <AppFooter />
    </div>
  );
}

export default Index;
