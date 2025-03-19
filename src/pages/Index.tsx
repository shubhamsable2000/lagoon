import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Send, ExternalLink, Clock, DollarSign, Globe, Users, BrainCircuit, ShieldCheck, MessageSquare, Award, Sparkle, Zap, Star, ThumbsUp, Quote, Heart, Lightbulb, Check, X, BadgeCheck, BadgeAlert, Info, Dices, Gavel, Briefcase, FileText, Bell, Map, Search, GitBranch } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AppFooter } from '@/components/AppFooter';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

function Index() {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const [selectedQuestion, setSelectedQuestion] = useState('How can I transition from F-1 OPT to an H-1B visa?');
  const [isTyping, setIsTyping] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [activeComparisonTab, setActiveComparisonTab] = useState<'legal' | 'accuracy' | 'expertise' | 'cost' | 'convenience'>('legal');

  const placeholderSuggestions = [
    "Ask Donna about H-1B visa requirements...",
    "Ask Donna how to apply for a green card...",
    "Ask Donna about O-1 visa eligibility...",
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
    'Can I work while my green card is pending?'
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

  const handleGetStarted = () => {
    if (prompt.trim()) {
      navigate('/chat', { state: { initialPrompt: prompt } });
    } else {
      navigate('/chat');
    }
  };

  const features = [
    {
      icon: <DollarSign className="h-8 w-8 text-white" />,
      title: "Save Money",
      description: "Get answers for a fraction of the $300/30-min lawyer consultation fee. Only pay for what you need.",
      color: "from-gray-700 to-black"
    },
    {
      icon: <Clock className="h-8 w-8 text-white" />,
      title: "Instant Answers",
      description: "No scheduling, no waiting. Get immediate responses to your immigration questions 24/7.",
      color: "from-gray-800 to-black"
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-white" />,
      title: "More Accurate Than ChatGPT",
      description: "Specialized in immigration law with up-to-date information, unlike general AI models with outdated data.",
      color: "from-gray-700 to-black"
    },
    {
      icon: <Globe className="h-8 w-8 text-white" />,
      title: "Comprehensive Coverage",
      description: "Covers all visa types: F-1, H-1B, O-1, EB-1, EB-2, EB-3, Green Card applications, and more.",
      color: "from-gray-800 to-black"
    },
    {
      icon: <MessageSquare className="h-8 w-8 text-white" />,
      title: "Immigration Roadmaps",
      description: "Get personalized step-by-step guidance for your specific immigration journey and goals.",
      color: "from-gray-700 to-black"
    },
    {
      icon: <Gavel className="h-8 w-8 text-white" />,
      title: "Lawyer Access",
      description: "Connect with top immigration lawyers at affordable rates when you need personalized legal advice.",
      color: "from-gray-800 to-black"
    }
  ];

  const workingSteps = [
    {
      icon: <MessageSquare className="h-8 w-8 text-white" />,
      title: "Ask Your Question",
      description: "Type any immigration-related question in natural language. No need for legal jargon.",
      color: "from-gray-600 to-black",
      animation: "floating-element"
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-white" />,
      title: "Get Accurate Answers",
      description: "Donna analyzes thousands of immigration cases, USCIS policies, and legal precedents to provide accurate information.",
      color: "from-gray-700 to-black",
      animation: "animate-pulse"
    },
    {
      icon: <Zap className="h-8 w-8 text-white" />,
      title: "Take Action",
      description: "Follow the guidance, download resources, or connect with a lawyer if needed for complex cases.",
      color: "from-gray-800 to-black",
      animation: "animate-bounce"
    }
  ];

  const comparisonData = {
    legal: {
      title: "Legal Support",
      donna: {
        points: [
          "Direct chat with immigration lawyers",
          "Affordable legal consultations",
          "Network of verified immigration attorneys",
          "Seamless handoff from AI to human experts",
          "Case-specific legal guidance"
        ],
        icon: <Briefcase className="h-6 w-6 text-white" />
      },
      chatgpt: {
        points: [
          "No integrated legal support",
          "Cannot connect you with lawyers",
          "No verification of legal advice",
          "No attorney network",
          "Cannot provide case-specific legal counsel"
        ],
        icon: <X className="h-6 w-6 text-white" />
      }
    },
    accuracy: {
      title: "Accuracy",
      donna: {
        points: [
          "Immigration-specific knowledge base",
          "Trained on thousands of USCIS policies",
          "Updated with latest immigration changes",
          "Validated by immigration attorneys",
          "Factual responses with legal citations"
        ],
        icon: <BadgeCheck className="h-6 w-6 text-white" />
      },
      chatgpt: {
        points: [
          "General knowledge across many domains",
          "Training data cutoff limits recent policy changes",
          "May hallucinate immigration requirements",
          "No specialized immigration expertise",
          "Broad but shallow legal knowledge"
        ],
        icon: <Info className="h-6 w-6 text-white" />
      }
    },
    expertise: {
      title: "Immigration Expertise",
      donna: {
        points: [
          "Specifically built for immigration law",
          "Understands immigration form requirements",
          "Can provide visa-specific guidance",
          "Adapts to your specific immigration situation",
          "Immigration case analysis capabilities"
        ],
        icon: <Star className="h-6 w-6 text-white" />
      },
      chatgpt: {
        points: [
          "Jack of all trades, master of none",
          "Cannot analyze immigration cases",
          "Limited understanding of visa pathways",
          "Generic advice not tailored to your status",
          "Cannot interpret complex immigration scenarios"
        ],
        icon: <Dices className="h-6 w-6 text-white" />
      }
    },
    cost: {
      title: "Cost Efficiency",
      donna: {
        points: [
          "Fraction of lawyer consultation fees",
          "Pay only for what you need",
          "No minimum usage requirements",
          "Saves expensive lawyer time for complex issues",
          "Try basic features for free"
        ],
        icon: <DollarSign className="h-6 w-6 text-white" />
      },
      chatgpt: {
        points: [
          "Free tier with limited functionality",
          "Paid version not immigration-focused",
          "Requires lawyer verification (added cost)",
          "Savings lost when information is incorrect",
          "Subscription model not optimized for occasional use"
        ],
        icon: <DollarSign className="h-6 w-6 text-white" />
      }
    },
    convenience: {
      title: "User Experience",
      donna: {
        points: [
          "Immigration-specific interface",
          "Suggested follow-up questions",
          "Downloadable immigration resources",
          "Step-by-step immigration guides",
          "Direct chat with immigration lawyers"
        ],
        icon: <ThumbsUp className="h-6 w-6 text-white" />
      },
      chatgpt: {
        points: [
          "General conversation interface",
          "No immigration-specific features",
          "No downloadable USCIS resources",
          "Requires precise prompting for good results",
          "No lawyer referral network"
        ],
        icon: <MessageSquare className="h-6 w-6 text-white" />
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'py-2 bg-white shadow-md' : 'py-4 bg-black bg-opacity-90'}`}>
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <a href="/" className={`text-2xl font-bold ${isScrolled ? 'text-black' : 'text-white'}`}>
              Donna
            </a>
            
            <div className="hidden md:flex items-center space-x-8 text-sm font-medium">
              <a href="#save-money" className={`${isScrolled ? 'text-gray-700' : 'text-gray-300'} hover:text-gray-500 transition-colors`}>
                Save Money
              </a>
              <a href="#how-it-works" className={`${isScrolled ? 'text-gray-700' : 'text-gray-300'} hover:text-gray-500 transition-colors`}>
                How it works
              </a>
              <a href="#why-we-started" className={`${isScrolled ? 'text-gray-700' : 'text-gray-300'} hover:text-gray-500 transition-colors`}>
                Why Donna
              </a>
              <a href="#faq" className={`${isScrolled ? 'text-gray-700' : 'text-gray-300'} hover:text-gray-500 transition-colors`}>
                FAQ
              </a>
            </div>

            <Button 
              className={`${isScrolled ? 'bg-black hover:bg-gray-800' : 'bg-white hover:bg-gray-200'} ${isScrolled ? 'text-white' : 'text-black'} font-medium shadow-sm`}
              onClick={() => navigate('/chat')}
            >
              Try Donna
            </Button>
          </div>
        </div>
      </nav>

      <div className="relative bg-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAgNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-black via-black to-gray-900 opacity-90"></div>
        
        <div className="container max-w-6xl mx-auto px-4 pt-40 pb-32 relative z-10">
          <div className="flex flex-col items-center text-center mb-16">
            <div className="inline-block glass-morphism px-4 py-1 rounded-full mb-6">
              <span className="text-white/80 text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2 text-white" /> Your Immigration Companion
              </span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-caslon text-white leading-tight mt-6 max-w-4xl font-bold">
              Immigration answers when you need them
            </h1>
            
            <div className="h-px w-24 bg-gradient-to-r from-transparent via-white/30 to-transparent my-8"></div>
            
            <p className="text-white/70 text-xl mt-6 max-w-2xl">
              Meet Donna, your personal legal assistant for immigration. Get clear guidance on visas and green cards - whenever you need it.
            </p>
          </div>

          <div className="max-w-2xl mx-auto mt-16">
            <form onSubmit={handlePromptSubmit} className="mb-8">
              <Input 
                className="w-full border-white/20 hover:border-white/40 focus:border-white/60 bg-black/50 backdrop-blur-md text-white placeholder:text-white/50 rounded-xl shadow-lg"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                movingPlaceholder={placeholderSuggestions}
                rightElement={
                  <Button 
                    variant="purple"
                    size="pill"
                    onClick={handleGetStarted}
                    className="mr-1 bg-white text-black hover:bg-white/90 transition-all duration-300"
                  >
                    Ask Donna
                  </Button>
                }
              />
            </form>
            
            <div className="mb-8">
              <div className="flex flex-wrap justify-center gap-3">
                {demoQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(question)}
                    className={`px-3 py-1 rounded-full text-xs transition-all ${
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
              <div className="flex items-center justify-center space-x-8 text-sm text-white/50 mt-16">
                <div className="flex items-center">
                  <ShieldCheck className="h-4 w-4 mr-2 text-white/70" />
                  <span>Private & Secure</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-white/70" />
                  <span>24/7 Availability</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="absolute top-24 left-10 w-64 h-64 rounded-full border border-white/5 animate-pulse opacity-30"></div>
          <div className="absolute bottom-24 right-10 w-80 h-80 rounded-full border border-white/5 animate-pulse opacity-30"></div>
          <div className="absolute top-64 right-40 w-40 h-40 rounded-full border border-white/5 animate-pulse opacity-30"></div>
        </div>
      </div>

      <div className="py-28 bg-gradient-to-b from-black to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAgNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
        
        <div className="container max-w-6xl mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-16">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> The Intelligent Choice
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">Donna vs. ChatGPT</h2>
            <p className="text-gray-400 text-center max-w-2xl">
              Not all AI assistants are created equal. See why Donna is the superior choice for your immigration journey.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
            {(Object.keys(comparisonData) as Array<keyof typeof comparisonData>).map((key) => (
              <button
                key={key}
                onClick={() => setActiveComparisonTab(key as any)}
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
            <div className={`p-6 md:p-10 rounded-2xl bg-gradient-to-br from-gray-900 to-black border border-white/10 shadow-xl transition-all duration-500 transform ${activeComparisonTab ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
              <div className="flex items-center mb-8">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-gray-800 to-black flex items-center justify-center shadow-lg shadow-white/5 mr-4 border border-white/10">
                  <BrainCircuit className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-3xl font-bold text-white">Donna</h3>
                <div className="ml-auto">
                  <div className="bg-white/10 px-3 py-1 rounded-full">
                    <span className="text-white text-xs">Immigration Specialist</span>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <div className="flex items-center mb-4">
                  {activeComparisonTab && comparisonData[activeComparisonTab as keyof typeof comparisonData].donna.icon}
                  <h4 className="text-xl font-semibold text-white ml-2">{activeComparisonTab && comparisonData[activeComparisonTab as keyof typeof comparisonData].title} Score: Excellent</h4>
                </div>
                <ul className="space-y-3">
                  {activeComparisonTab && comparisonData[activeComparisonTab as keyof typeof comparisonData].donna.points.map((point, index) => (
                    <li key={index} className="flex items-start">
                      <Check className="h-5 w-5 text-white shrink-0 mt-0.5 mr-2" />
                      <span className="text-white/80">{point}</span>
                    </li>
                  ))}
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
            
            <div className={`p-6 md:p-10 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-white/5 transition-all duration-500 transform ${activeComparisonTab ? 'translate-y-0 opacity-100 delay-150' : 'translate-y-4 opacity-0'}`}>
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
                  {activeComparisonTab && comparisonData[activeComparisonTab as keyof typeof comparisonData].chatgpt.icon}
                  <h4 className="text-xl font-semibold text-white/90 ml-2">{activeComparisonTab && comparisonData[activeComparisonTab as keyof typeof comparisonData].title} Score: Basic</h4>
                </div>
                <ul className="space-y-3">
                  {activeComparisonTab && comparisonData[activeComparisonTab as keyof typeof comparisonData].chatgpt.points.map((point, index) => (
                    <li key={index} className="flex items-start">
                      <X className="h-5 w-5 text-white/70 shrink-0 mt-0.5 mr-2" />
                      <span className="text-white/60">{point}</span>
                    </li>
                  ))}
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
              <span className="text-white italic font-serif">"When it comes to immigration, expertise matters."</span>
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
            <h2 className="text-4xl font-bold text-white text-center mb-6">Save $300 on Every Legal Consultation</h2>
            <p className="text-gray-400 text-center max-w-2xl">
              Why pay premium fees for simple immigration questions when Donna has the answers you need?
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
                  <h3 className="text-3xl font-bold text-white">Traditional Lawyer</h3>
                  <div className="flex items-center mt-2">
                    <DollarSign className="h-5 w-5 text-red-400" />
                    <span className="text-red-400 font-semibold">$300 per 30-min consultation</span>
                  </div>
                </div>
              </div>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-start">
                  <div className="mt-1">
                    <X className="h-5 w-5 text-red-400" />
                  </div>
                  <span className="ml-3 text-white/70">Must schedule days or weeks in advance</span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <X className="h-5 w-5 text-red-400" />
                  </div>
                  <span className="ml-3 text-white/70">Pay full fee even for simple questions</span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <X className="h-5 w-5 text-red-400" />
                  </div>
                  <span className="ml-3 text-white/70">Limited availability during business hours</span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <X className="h-5 w-5 text-red-400" />
                  </div>
                  <span className="ml-3 text-white/70">Minimum billing increments waste your money</span>
                </li>
              </ul>
              
              <div className="pt-6 border-t border-white/10">
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-gray-900 to-black border border-white/10 rounded-2xl p-10 shadow-lg shadow-white/5 relative overflow-hidden">
              <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-gradient-to-br from-white/5 to-transparent rounded-full blur-2xl"></div>
              
              <div className="flex items-center mb-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-gray-800 to-black flex items-center justify-center shadow-lg shadow-white/5 border border-white/10">
                  <BrainCircuit className="h-8 w-8 text-white" />
                </div>
                <div className="ml-6">
                  <h3 className="text-3xl font-bold text-white">Donna</h3>
                  <div className="flex items-center mt-2">
                    <DollarSign className="h-5 w-5 text-green-400" />
                    <span className="text-green-400 font-semibold">Fraction of the cost</span>
                  </div>
                </div>
              </div>
              
              <ul className="space-y-4 mb-8">
                <li className="flex items-start">
                  <div className="mt-1">
                    <Check className="h-5 w-5 text-green-400" />
                  </div>
                  <span className="ml-3 text-white/70">Instant answers 24/7, no scheduling needed</span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <Check className="h-5 w-5 text-green-400" />
                  </div>
                  <span className="ml-3 text-white/70">Ask unlimited questions at your own pace</span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <Check className="h-5 w-5 text-green-400" />
                  </div>
                  <span className="ml-3 text-white/70">Access to immigration lawyers when you need them</span>
                </li>
                <li className="flex items-start">
                  <div className="mt-1">
                    <Check className="h-5 w-5 text-green-400" />
                  </div>
                  <span className="ml-3 text-white/70">Only escalate to paid legal advice when necessary</span>
                </li>
              </ul>
              
              <div className="pt-6 border-t border-white/10">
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
              <span className="text-white italic font-serif">"Immigration help shouldn't break the bank."</span>
            </div>
          </div>
        </div>
      </div>

      <div id="key-features" className="py-28 bg-gradient-to-b from-black to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAgNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
        
        <div className="container max-w-6xl mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-16">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> Key Benefits
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">What Sets Donna Apart</h2>
            <p className="text-gray-400 text-center max-w-2xl">
              Discover the features that make Donna the most powerful immigration assistant available.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className={`p-8 rounded-2xl bg-gradient-to-br ${feature.color} border border-white/10 hover:shadow-lg hover:shadow-white/5 transition-all duration-300 transform hover:-translate-y-1`}
                onMouseEnter={() => setActiveFeature(index)}
                onMouseLeave={() => setActiveFeature(null)}
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-gray-800 to-black flex items-center justify-center mb-6 shadow-lg shadow-white/5">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-white/70">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div id="how-it-works" className="py-28 bg-black relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAgNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
        
        <div className="container max-w-6xl mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-16">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white text-sm font-medium flex items-center">
                <GitBranch className="h-4 w-4 mr-2" /> Simple Process
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">How It Works</h2>
            <p className="text-gray-400 text-center max-w-2xl">
              Getting immigration guidance has never been easier. Just three simple steps to get the answers you need.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-24 left-0 w-full border-t border-dashed border-white/10"></div>
            
            {workingSteps.map((step, index) => (
              <div 
                key={index}
                className={`p-8 rounded-2xl bg-gradient-to-br ${step.color} border border-white/10 hover:shadow-lg hover:shadow-white/5 transition-all duration-300 transform hover:-translate-y-1 relative z-10`}
                onMouseEnter={() => setActiveStep(index)}
                onMouseLeave={() => setActiveStep(null)}
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-gray-800 to-black flex items-center justify-center mb-6 shadow-lg shadow-white/5 relative">
                  <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white text-black flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-white/70">{step.description}</p>
              </div>
            ))}
          </div>
          
          <div className="flex justify-center mt-16">
            <Button 
              className="bg-white text-black hover:bg-gray-200 px-8 py-6 text-lg group"
              onClick={() => navigate('/chat')}
            >
              <span className="flex items-center">
                Try Donna Now 
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>
          </div>
        </div>
      </div>

      <div id="why-we-started" className="py-28 bg-white">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-block bg-gray-100 px-4 py-1 rounded-full mb-6">
                <span className="text-gray-600 text-sm font-medium flex items-center">
                  <Heart className="h-4 w-4 mr-2 text-red-500" /> Our Mission
                </span>
              </div>
              
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Why We Started Donna</h2>
              
              <div className="space-y-6 text-gray-600">
                <p className="text-lg">
                  The US immigration system can be overwhelming, complex, and expensive to navigate. We created Donna to democratize access to reliable immigration information.
                </p>
                
                <p className="text-lg">
                  Our team includes immigrants who have personally navigated the complexities of the US immigration system. We've experienced the frustrations, the anxieties, and the high costs firsthand.
                </p>
                
                <p className="text-lg">
                  With Donna, we're combining our immigration expertise with cutting-edge AI to provide affordable, accurate guidance to the millions of people who need help with their immigration journey each year.
                </p>
                
                <p className="text-lg font-medium">
                  Our goal is simple: make immigration less stressful and more accessible for everyone.
                </p>
              </div>
              
              <div className="mt-10">
                <Button
                  variant="outline"
                  className="text-gray-800 border-gray-300 hover:bg-gray-100"
                  onClick={() => navigate('/chat')}
                >
                  Start Your Journey <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-gradient-to-br from-purple-600 to-indigo-800 aspect-video relative flex items-center justify-center">
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-center px-12">
                    <Quote className="h-12 w-12 text-white/30 mx-auto mb-6" />
                    <p className="text-white text-xl font-medium italic">
                      "Immigration shouldn't be a privilege for the few who can afford expensive legal advice. It should be accessible to all who dream of a better future."
                    </p>
                    <div className="mt-8 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-purple-700 font-bold text-xl mr-4">
                        D
                      </div>
                      <div className="text-left">
                        <div className="text-white font-medium">Donna Team</div>
                        <div className="text-white/70 text-sm">Founders</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="faq" className="py-28 bg-gray-50">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex flex-col items-center mb-16">
            <div className="inline-block bg-gray-200 px-4 py-1 rounded-full mb-4">
              <span className="text-gray-600 text-sm font-medium flex items-center">
                <Lightbulb className="h-4 w-4 mr-2" /> Common Questions
              </span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 text-center mb-6">Frequently Asked Questions</h2>
            <p className="text-gray-600 text-center max-w-2xl">
              Get answers to the most common questions about Donna and how it can help with your immigration journey.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-md">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Is Donna a replacement for an immigration lawyer?</h3>
              <p className="text-gray-600">
                Donna is designed to complement, not replace, immigration attorneys. While Donna provides accurate information and guidance, complex cases will always benefit from personalized legal advice. Donna can help you understand when you need a lawyer and connect you with one when necessary.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-md">
              <h3 className="text-xl font-bold text-gray-900 mb-4">How accurate is Donna's immigration advice?</h3>
              <p className="text-gray-600">
                Donna's knowledge base is built on current immigration laws, USCIS policies, and extensive case data. Our team of immigration experts regularly updates and validates the information to ensure high accuracy. However, immigration policies can change, so always verify critical information.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-md">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Is my immigration information secure with Donna?</h3>
              <p className="text-gray-600">
                Yes, security is our top priority. All conversations with Donna are encrypted, and we follow strict data protection protocols. We only collect the information necessary to provide you with accurate guidance, and you can delete your data at any time.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-md">
              <h3 className="text-xl font-bold text-gray-900 mb-4">What types of immigration questions can Donna answer?</h3>
              <p className="text-gray-600">
                Donna can answer questions about most US visa types (F-1, H-1B, O-1, etc.), green card applications, citizenship, USCIS processes, and general immigration requirements. If Donna can't answer your question, we'll connect you with resources or professionals who can help.
              </p>
            </div>
          </div>
          
          <div className="mt-16 text-center">
            <p className="text-gray-600 mb-6">Don't see your question here?</p>
            <Button
              onClick={() => navigate('/chat')}
              className="bg-gray-900 text-white hover:bg-gray-800"
            >
              Ask Donna Directly <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <AppFooter />
    </div>
  );
}

export default Index;
