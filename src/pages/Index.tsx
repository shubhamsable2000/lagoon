import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  ShieldCheck, 
  Clock, 
  Gavel, 
  Sparkle, 
  DollarSign,
  BrainCircuit,
  Globe,
  MessageSquare,
  Zap,
  Briefcase, 
  X,
  BadgeCheck,
  Info,
  Star,
  Dices,
  ThumbsUp,
  GitBranch,
  FileText,
  Bell,
  Menu
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { AppFooter } from '@/components/AppFooter';
import { Textarea } from '@/components/ui/textarea';
import { useIsMobile } from '@/hooks/use-mobile';
import { AttorneyConsultationModal } from '@/components/AttorneyConsultationModal';
import { 
  SidebarProvider, 
  SidebarTrigger, 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupLabel, 
  SidebarGroupContent, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton 
} from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';

export default function Index() {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const isMobile = useIsMobile();
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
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
    'What are the other visa options for me?',
    'How to transition to green card quickly?',
    'What are requirements for O-1 visa?',
  ];

  const handleQuestionClick = (question: string) => {
    setPrompt(question);
  };

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted, prompt:', prompt);
    if (prompt.trim()) {
      navigate('/chat', {
        state: {
          initialPrompt: prompt,
        },
      });
    } else {
      navigate('/chat');
    }
  };

  const handleGetStarted = () => {
    console.log('Get Started clicked, prompt:', prompt);
    if (prompt.trim()) {
      navigate('/chat', {
        state: {
          initialPrompt: prompt,
        },
      });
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
    <SidebarProvider>
      <div className="min-h-screen bg-white text-black flex w-full">
        <AppSidebar />
        <div className="flex-1">
          <nav className={`fixed w-full z-50 transition-all duration-300 ${
            isScrolled ? 'py-2 bg-white shadow-md' : 'py-4 bg-white'
          }`}>
            <div className="container max-w-6xl mx-auto px-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 ml-0">
                  <SidebarTrigger className="h-8 w-8 text-black hover:text-gray-700 -ml-2" />
                  <a href="/" className="flex items-center text-2xl font-bold text-black gap-0 sm:gap-1 -ml-3">
                    <svg
                      className="w-6 h-6 sm:w-8 sm:h-8 mr-1 sm:mr-2"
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
                    Lagoon
                  </a>
                </div>

            <div className="hidden md:flex items-center space-x-8 text-sm font-medium">
              <a
                href="how-it-works"
                className="text-gray-700 hover:text-gray-500 transition-colors"
              >
                How it works
              </a>
              <a
                href="/about-us"
                className="text-gray-700 hover:text-gray-500 transition-colors"
              >
                About Us
              </a>
              <a
                href="/privacy-policy"
                className="text-gray-700 hover:text-gray-500 transition-colors"
              >
                Privacy Policy
              </a>
            </div>

            <Button
              className="bg-black text-white hover:bg-gray-800 font-medium shadow-sm"
              onClick={() => setIsConsultationModalOpen(true)}
            >
              Talk to Attorney
            </Button>
          </div>
        </div>
      </nav>

      <div className="relative bg-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAgNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
        <div className="absolute inset-0 bg-white"></div>

        <div className="container max-w-6xl mx-auto px-4 pt-24 md:pt-40 pb-32 relative z-10">
          <div className="flex flex-col items-center text-center mb-16 mt-8">
            <div className="inline-block glass-morphism px-4 py-1 rounded-full mb-6">
              <span className="text-black text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2 text-black" /> Your Immigration
                Companion
              </span>
            </div>

            <div className="flex items-center justify-center gap-3 sm:gap-4 md:gap-8 mb-8 text-black/70">
              <div className="flex items-center gap-1 sm:gap-2">
                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-[10px] sm:text-xs md:text-sm font-medium">Private & Secure</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-[10px] sm:text-xs md:text-sm font-medium">24/7 Access</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                <Gavel className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-[10px] sm:text-xs md:text-sm font-medium">Trusted Attorneys</span>
              </div>
            </div>

            <h1 className="text-5xl md:text-7xl font-caslon text-black leading-tight mt-4 max-w-4xl font-bold">
              Immigration answers when you need them
            </h1>

            <div className="h-px w-24 bg-gradient-to-r from-transparent via-black/30 to-transparent my-4"></div>
          </div>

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
          <div className="flex flex-col items-center mt-20">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex -space-x-3">
                <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden">
                  <img
                    src="/lovable-uploads/49c730ee-2664-4c93-9754-245c97dcc1d8.png"
                    alt="User avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop"
                    alt="User avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop"
                    alt="User avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="w-8 h-8 rounded-full border-2 border-white overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop"
                    alt="User avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <span className="text-xs font-semibold text-black">
                25K+ questions answered
              </span>
            </div>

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

        <AttorneyConsultationModal
          open={isConsultationModalOpen}
          onOpenChange={setIsConsultationModalOpen}
        />
      </div>
    </SidebarProvider>
  );
}
