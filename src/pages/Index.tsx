import React, { useState, useEffect } from "react";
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
          isScrolled 
            ? 'py-2 bg-white shadow-md text-black' 
            : 'py-4 bg-white bg-opacity-100 text-black shadow-md'
        }`}
      >
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <LagoonLogo className="w-8 h-8 mr-2 text-black" />
              <span className="text-2xl font-semibold text-black">Lagoon</span>
            </div>

            <div className="hidden md:flex items-center space-x-8 text-sm font-medium">
              <a
                href="#save-money"
                className={`${
                  isScrolled ? 'text-gray-700' : 'text-gray-800'
                } hover:text-gray-500 transition-colors`}
              >
                Save Money
              </a>
              <a
                href="#how-it-works"
                className={`${
                  isScrolled ? 'text-gray-700' : 'text-gray-800'
                } hover:text-gray-500 transition-colors`}
              >
                How it works
              </a>
              <a
                href="#why-we-started"
                className={`${
                  isScrolled ? 'text-gray-700' : 'text-gray-800'
                } hover:text-gray-500 transition-colors`}
              >
                Why Donna
              </a>
              <a
                href="#faq"
                className={`${
                  isScrolled ? 'text-gray-700' : 'text-gray-800'
                } hover:text-gray-500 transition-colors`}
              >
                FAQ
              </a>
            </div>

            <Button
              className={`${
                isScrolled
                  ? 'bg-black text-white hover:bg-gray-800'
                  : 'bg-black text-white hover:bg-gray-800'
              } font-medium shadow-sm`}
              onClick={() => setIsTypeformOpen(true)}
            >
              Try Donna Pro
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-24 md:pt-32 lg:pt-40 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-black">
              Your AI Immigration Assistant
            </h1>
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
              Get instant, accurate guidance for your immigration journey. From visa applications to legal advice, Donna is here 24/7.
            </p>
            <form onSubmit={handlePromptSubmit} className="flex space-x-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask about visas, green cards, or immigration process..."
                className="flex-grow px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
              />
              <Button 
                type="submit" 
                className="bg-black text-white hover:bg-gray-800"
              >
                <Send className="mr-2 h-4 w-4" /> Ask Donna
              </Button>
            </form>
          </div>
          <div className="hidden md:block">
            {/* Placeholder for hero image or illustration */}
            <div className="bg-gray-100 rounded-lg h-[400px] flex items-center justify-center text-gray-500">
              Immigration Journey Visualization
            </div>
          </div>
        </div>
      </div>

      <section id="save-money" className="py-12 bg-white">
        <div className="container max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-semibold text-center mb-8">
            Why Choose Donna?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="bg-white text-black shadow-md hover:shadow-lg transition-shadow duration-300"
                style={{
                  backgroundImage: `linear-gradient(to bottom right, rgba(249,250,251,0.7), rgba(229,231,235,0.7))`
                }}
              >
                <CardContent className="p-6 flex flex-col items-start">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-gradient-to-br ${feature.color}`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-16 bg-gray-50">
        <div className="container max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-semibold text-center mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {workingSteps.map((step, index) => (
              <div
                key={index}
                className="flex flex-col items-center justify-center p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <div className="relative">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-gradient-to-br ${step.color}`}>
                    {step.icon}
                  </div>
                  <div className="absolute top-0 right-0 translate-x-1/3 -translate-y-1/3 bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-semibold">
                    {step.number}
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-gray-600 text-center">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="why-we-started" className="py-16 bg-white">
        <div className="container max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-semibold text-center mb-8">
            Why Donna?
          </h2>
          <p className="text-gray-700 text-center text-lg mb-12">
            Donna is more than just an AI assistant. She's your dedicated
            immigration guide, offering unparalleled accuracy, expertise, and
            support.
          </p>
          <div className="flex flex-col md:flex-row justify-center items-center mb-8">
            <Button
              className="bg-black text-white hover:bg-gray-800 font-medium shadow-sm mb-4 md:mb-0 md:mr-4"
              onClick={() => handleGetStarted()}
            >
              Get Started
            </Button>
            <Button
              className="bg-white text-black border border-gray-300 hover:bg-gray-100 font-medium shadow-sm"
              onClick={() => setIsTypeformOpen(true)}
            >
              Learn More
            </Button>
          </div>
          <div className="flex justify-center">
            <Card className="w-full max-w-4xl shadow-lg">
              <CardContent className="p-8">
                <h3 className="text-2xl font-semibold mb-4">
                  Donna vs. ChatGPT: The Clear Choice for Immigration
                </h3>
                <div className="flex justify-around mb-6">
                  <button
                    className={`px-4 py-2 rounded-full ${
                      activeComparisonTab === 'legal'
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    onClick={() => setActiveComparisonTab('legal')}
                  >
                    Legal Support
                  </button>
                  <button
                    className={`px-4 py-2 rounded-full ${
                      activeComparisonTab === 'accuracy'
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    onClick={() => setActiveComparisonTab('accuracy')}
                  >
                    Accuracy
                  </button>
                  <button
                    className={`px-4 py-2 rounded-full ${
                      activeComparisonTab === 'expertise'
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    onClick={() => setActiveComparisonTab('expertise')}
                  >
                    Expertise
                  </button>
                  <button
                    className={`px-4 py-2 rounded-full ${
                      activeComparisonTab === 'cost'
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    onClick={() => setActiveComparisonTab('cost')}
                  >
                    Cost
                  </button>
                  <button
                    className={`px-4 py-2 rounded-full ${
                      activeComparisonTab === 'convenience'
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                    onClick={() => setActiveComparisonTab('convenience')}
                  >
                    Convenience
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-xl font-semibold mb-2 flex items-center">
                      <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center mr-2">
                        {comparisonData[activeComparisonTab].donna.icon}
                      </div>
                      Donna
                    </h4>
                    <ul>
                      {comparisonData[activeComparisonTab].donna.points.map(
                        (point, index) => (
                          <li key={index} className="mb-1 flex items-center">
                            <Check className="h-4 w-4 mr-2 text-green-500" />
                            {point}
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2 flex items-center">
                      <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center mr-2">
                        {comparisonData[activeComparisonTab].chatgpt.icon}
                      </div>
                      ChatGPT
                    </h4>
                    <ul>
                      {comparisonData[activeComparisonTab].chatgpt.points.map(
                        (point, index) => (
                          <li key={index} className="mb-1 flex items-center">
                            <X className="h-4 w-4 mr-2 text-red-500" />
                            {point}
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="container max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-semibold text-center mb-12">
            Revolutionizing Immigration with AI
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {revolutionizingFeatures.map((feature, index) => (
              <Card
                key={index}
                className="bg-white text-black shadow-md hover:shadow-lg transition-shadow duration-300"
              >
                <CardContent className="p-6 flex flex-col items-start">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-gradient-to-br ${feature.color}`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                  <p className="text-sm text-gray-500 mt-2">{feature.tagline}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-16 bg-white">
        <div className="container max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-semibold text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold mb-2">
                What types of immigration questions can Donna answer?
              </h3>
              <p className="text-gray-600">
                Donna can answer a wide range of immigration questions,
                including those related to visas, green cards, asylum, and
                citizenship.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">
                How accurate is the information provided by Donna?
              </h3>
              <p className="text-gray-600">
                Donna is trained on the latest immigration laws and
                regulations, and her responses are regularly reviewed by
                immigration attorneys.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">
                Can Donna help me prepare my immigration application?
              </h3>
              <p className="text-gray-600">
                Donna can provide guidance on the documents and information
                needed for your application, but she cannot fill out the
                application for you.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">
                Is my information kept confidential when using Donna?
              </h3>
              <p className="text-gray-600">
                Yes, your information is kept confidential and is not shared
                with third parties.
              </p>
            </div>
          </div>
        </div>
      </section>

      <AppFooter />
      <TypeformModal
        isOpen={isTypeformOpen}
        onClose={() => setIsTypeformOpen(false)}
      />
    </div>
  );
}

export default Index;
