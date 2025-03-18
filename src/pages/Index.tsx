import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Send, ExternalLink, Clock, DollarSign, Globe, Users, BrainCircuit, ShieldCheck, MessageSquare, Award, Sparkle, Zap, Star, ThumbsUp, Quote, Heart, Lightbulb, Check, X, BadgeCheck, BadgeAlert, Info, Dices, Gavel, Briefcase } from 'lucide-react';
import { useState, useEffect } from 'react';
import FAQ from '@/components/FAQ';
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
  const [activeComparisonTab, setActiveComparisonTab] = useState<'accuracy' | 'expertise' | 'cost' | 'convenience' | 'legal'>('accuracy');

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
    },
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
              <a href="#features" className={`${isScrolled ? 'text-gray-700' : 'text-gray-300'} hover:text-gray-500 transition-colors`}>
                Features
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
          
          <div className="absolute top-24 left-10 w-64 h-64 rounded-full border border-white/5 animate-pulse opacity-30"></div>
          <div className="absolute bottom-24 right-10 w-80 h-80 rounded-full border border-white/5 animate-pulse opacity-30"></div>
          <div className="absolute top-64 right-40 w-40 h-40 rounded-full border border-white/5 animate-pulse opacity-30"></div>
        </div>
      </div>

      <div id="features" className="py-28 bg-black relative">
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-20">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> Why Donna is Different
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">Why Choose Donna?</h2>
            <p className="text-gray-400 text-center max-w-2xl">
              Donna is specifically designed for the complexities of immigration law, saving you time, money, and stress.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="relative group"
                onMouseEnter={() => setActiveFeature(index)}
                onMouseLeave={() => setActiveFeature(null)}
              >
                <div className={`h-full transform transition-all duration-300 ${activeFeature === index ? 'scale-105' : ''}`}>
                  <div className="flex flex-col items-center text-center space-y-5 p-8 rounded-xl bg-gray-900 border border-gray-800 h-full transition-all duration-300 hover:shadow-xl hover:shadow-white/5">
                    <div className={`bg-gradient-to-r ${feature.color} rounded-lg p-5 mb-2 transform transition-all duration-300 ${activeFeature === index ? 'scale-110 rotate-3' : ''}`}>
                      {feature.icon}
                    </div>
                    <h3 className="text-2xl font-bold text-white">{feature.title}</h3>
                    <p className="text-gray-400">
                      {feature.description}
                    </p>
                    
                    <div className={`overflow-hidden transition-all duration-300 ${activeFeature === index ? 'max-h-20 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                      <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:text-white">
                        Learn more <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className={`absolute -z-10 inset-0 bg-gradient-to-r ${feature.color} opacity-0 blur-xl transition-opacity duration-300 rounded-xl ${activeFeature === index ? 'opacity-10' : ''}`}></div>
              </div>
            ))}
          </div>
          
          <div className="mt-16 text-center">
            <div className="inline-flex items-center bg-gray-900 rounded-full px-6 py-3 border border-gray-800">
              <Award className="text-white h-5 w-5 mr-2" />
              <span className="text-white">Trusted by thousands of immigrants for accurate information</span>
            </div>
          </div>
        </div>
      </div>

      <div id="why-we-started" className="py-28 bg-white relative">
        <div className="absolute inset-0 bg-gradient-radial from-black/5 via-transparent to-transparent opacity-70"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-radial from-black/10 via-transparent to-transparent rounded-full"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-gradient-radial from-black/10 via-transparent to-transparent rounded-full"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block bg-black/10 px-4 py-1 rounded-full mb-4">
              <span className="text-black text-sm font-medium flex items-center">
                <Heart className="h-4 w-4 mr-2" /> Our Story
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-black text-center mb-6">Why We Built Donna</h2>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="space-y-12">
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-black">The Problem We Saw</h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Immigration is complicated, expensive, and often frustrating. Millions of people face barriers when trying to navigate the complex immigration system - spending thousands on legal consultations, waiting weeks for appointments, and receiving outdated or conflicting information.
                </p>
              </div>
              
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-black">Our Vision</h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  We believe that everyone deserves access to accurate, affordable immigration guidance. That's why we created Donna - not to replace immigration lawyers, but to democratize access to reliable information and make the process more transparent and accessible for everyone.
                </p>
              </div>
              
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-black">The Solution</h3>
                <p className="text-gray-600 text-lg leading-relaxed">
                  Donna is an AI assistant specifically designed for immigration law, providing instant answers that are always up-to-date with the latest policies and procedures. We've built her to support immigrants at every step of their journey, whether they're applying for a student visa, transitioning to work status, or pursuing permanent residency.
                </p>
              </div>
            </div>
          </div>
          
          <div className="mt-16 text-center">
            <Button 
              className="bg-black hover:bg-gray-800 text-white px-8 py-6 text-lg group relative overflow-hidden shadow-md"
              onClick={() => navigate('/chat')}
            >
              <span className="relative z-10 flex items-center">
                Join Our Mission
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-black to-gray-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Button>
          </div>
        </div>
      </div>

      <div id="how-it-works" className="py-28 bg-black relative">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-10 w-64 h-64 bg-gradient-glow rounded-full"></div>
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-gradient-glow rounded-full"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> Simple Process
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">How Donna Works</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Get started in minutes with our intuitive AI-powered immigration assistant
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 relative">
            {workingSteps.map((step, index) => (
              <div 
                key={index}
                className="relative z-10"
                onMouseEnter={() => setActiveStep(index)}
                onMouseLeave={() => setActiveStep(null)}
              >
                <div 
                  className={`
                    transform transition-all duration-500 ease-in-out
                    ${activeStep === index ? 'scale-105' : ''}
                    ${step.animation}
                  `}
                >
                  <div className="flex flex-col items-center text-center space-y-6">
                    <div className={`
                      relative w-16 h-16 rounded-full 
                      bg-gradient-to-r ${step.color}
                      flex items-center justify-center
                      transition-all duration-300
                      ${activeStep === index ? 'scale-110 shadow-lg shadow-white/10' : ''}
                    `}>
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r ${step.color} animate-pulse opacity-50"></div>
                      {step.icon}
                    </div>
                    
                    <h3 className="text-2xl font-bold text-white">{step.title}</h3>
                    <p className="text-gray-400">
                      {step.description}
                    </p>
                    
                    <div className={`
                      overflow-hidden transition-all duration-300
                      ${activeStep === index ? 'max-h-20 opacity-100 mt-4' : 'max-h-0 opacity-0'}
                    `}>
                      <Button 
                        variant="outline" 
                        className="border-white/20 text-white hover:bg-white/10"
                        onClick={() => navigate('/chat')}
                      >
                        Try Now <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="py-28 bg-white relative">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-radial from-black/10 via-transparent to-transparent rounded-full animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-gradient-radial from-black/10 via-transparent to-transparent rounded-full animate-pulse"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block bg-black/10 px-4 py-1 rounded-full mb-4">
              <span className="text-black text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> Live Demo
              </span>
            </div>
            <h2 className="text-4xl font-bold text-black text-center mb-6">See Donna in Action</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Experience how Donna provides accurate, instant answers to your immigration questions
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-100 rounded-xl p-8 border border-gray-200 shadow-lg transform hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-black/10">
              <div className="flex flex-wrap gap-3 mb-8">
                {demoQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(question)}
                    className={`px-4 py-2 rounded-full text-sm transition-all duration-300 ${
                      prompt === question
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300 hover:text-black'
                    }`}
                  >
                    {question}
                  </button>
                ))}
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex items-center mb-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-gray-700 to-black flex items-center justify-center shadow-sm">
                      <MessageSquare className="h-4 w-4 text-white" />
                    </div>
                    <p className="ml-3 text-black font-medium">Your Question:</p>
                  </div>
                  <p className="text-gray-600">{selectedQuestion}</p>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex items-center mb-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-gray-600 to-black flex items-center justify-center animate-pulse shadow-sm">
                      <BrainCircuit className="h-4 w-4 text-white" />
                    </div>
                    <p className="ml-3 text-black font-medium flex items-center">
                      Donna's Answer {isTyping && <span className="ml-2 animate-typing">...</span>}
                    </p>
                  </div>
                  <div className={`space-y-4 transition-opacity duration-300 ${isTyping ? 'opacity-50' : 'opacity-100'}`}>
                    <p className="text-gray-600">To transition from F-1 OPT to H-1B, follow these steps:</p>
                    <ol className="list-decimal pl-5 space-y-2 text-gray-600">
                      <li className="animate-fade-in" style={{ animationDelay: '0.1s' }}>Find an employer willing to sponsor your H-1B petition</li>
                      <li className="animate-fade-in" style={{ animationDelay: '0.2s' }}>Employer must register you for the H-1B lottery during the registration period (typically March)</li>
                      <li className="animate-fade-in" style={{ animationDelay: '0.3s' }}>If selected, your employer files a complete H-1B petition by June 30th</li>
                      <li className="animate-fade-in" style={{ animationDelay: '0.4s' }}>If approved, your H-1B status begins on October 1st</li>
                      <li className="animate-fade-in" style={{ animationDelay: '0.5s' }}>You may benefit from "cap-gap" extension if your OPT expires between lottery selection and October 1st</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="mt-10 flex justify-center">
                <Button 
                  className="bg-black hover:bg-gray-800 text-white px-8 py-6 text-lg group relative overflow-hidden shadow-md"
                  onClick={() => navigate('/chat')}
                >
                  <span className="relative z-10 flex items-center">
                    Try Donna With Your Question
                    <Zap className="ml-2 h-5 w-5 transition-transform group-hover:rotate-12" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-black to-gray-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Button>
              </div>
            </div>
          </div>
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
            <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-6">Donna vs. ChatGPT</h2>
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

      <FAQ />
      <AppFooter />
    </div>
  );
}

export default Index;
