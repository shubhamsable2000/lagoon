import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Send, ExternalLink, Clock, DollarSign, Globe, Users, BrainCircuit, ShieldCheck, MessageSquare, Award, Sparkle, Zap, Star, Mail, Phone, MapPin, Linkedin, Twitter, Facebook, Instagram, QuoteIcon, ThumbsUp, Newspaper, HelpCircle, Calendar, Flag } from 'lucide-react';
import { useState, useEffect } from 'react';

const Index = () => {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  
  const [selectedQuestion, setSelectedQuestion] = useState('How can I transition from F-1 OPT to an H-1B visa?');
  const [isTyping, setIsTyping] = useState(false);

  const demoQuestions = [
    'How can I transition from F-1 OPT to an H-1B visa?',
    'What are the requirements for an O-1 visa?',
    'Can I work while my green card is pending?',
    'How long does H-1B processing take?'
  ];

  const handleQuestionClick = (question: string) => {
    setIsTyping(true);
    setSelectedQuestion(question);
    setTimeout(() => setIsTyping(false), 1500);
  };

  const handleGetStarted = () => {
    navigate('/onboarding');
  };

  const features = [
    {
      icon: <DollarSign className="h-8 w-8 text-white" />,
      title: "Save Money",
      description: "Get answers for a fraction of the $300/30-min lawyer consultation fee. Only pay for what you need.",
      color: "from-purple-500 to-indigo-600"
    },
    {
      icon: <Clock className="h-8 w-8 text-white" />,
      title: "Instant Answers",
      description: "No scheduling, no waiting. Get immediate responses to your immigration questions 24/7.",
      color: "from-pink-500 to-rose-500"
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-white" />,
      title: "More Accurate Than ChatGPT",
      description: "Specialized in immigration law with up-to-date information, unlike general AI models with outdated data.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: <Globe className="h-8 w-8 text-white" />,
      title: "Comprehensive Coverage",
      description: "Covers all visa types: F-1, H-1B, O-1, EB-1, EB-2, EB-3, Green Card applications, and more.",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: <MessageSquare className="h-8 w-8 text-white" />,
      title: "Immigration Roadmaps",
      description: "Get personalized step-by-step guidance for your specific immigration journey and goals.",
      color: "from-amber-500 to-yellow-500"
    },
    {
      icon: <Users className="h-8 w-8 text-white" />,
      title: "Lawyer Backup Available",
      description: "Connect with top immigration lawyers when you need more personalized advice.",
      color: "from-orange-500 to-red-500"
    }
  ];

  const workingSteps = [
    {
      icon: <MessageSquare className="h-8 w-8 text-white" />,
      title: "Ask Your Question",
      description: "Type any immigration-related question in natural language. No need for legal jargon.",
      color: "from-violet-500 to-purple-600",
      animation: "floating-element"
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-white" />,
      title: "Get Accurate Answers",
      description: "Donna analyzes thousands of immigration cases, USCIS policies, and legal precedents to provide accurate information.",
      color: "from-blue-500 to-cyan-500",
      animation: "animate-pulse"
    },
    {
      icon: <Zap className="h-8 w-8 text-white" />,
      title: "Take Action",
      description: "Follow the guidance, download resources, or connect with a lawyer if needed for complex cases.",
      color: "from-amber-500 to-orange-500",
      animation: "animate-bounce"
    }
  ];

  const testimonials = [
    {
      name: "Mei L.",
      role: "F-1 Student",
      avatar: "M",
      color: "bg-[#8b5cf6]",
      content: "Donna saved me $300 by answering my OPT extension questions in minutes. The information was clear and exactly what I needed for my application.",
      rating: 5
    },
    {
      name: "Rahul P.",
      role: "H-1B Visa Holder",
      avatar: "R",
      color: "bg-[#0EA5E9]",
      content: "I was confused about my green card options as an H-1B holder. Donna provided me with a clear roadmap for EB-2 NIW that my lawyer later confirmed was 100% accurate.",
      rating: 5
    },
    {
      name: "Ana S.",
      role: "O-1 Applicant",
      avatar: "A",
      color: "bg-[#F97316]",
      content: "ChatGPT gave me outdated information about O-1 requirements that would have ruined my application. Donna had the latest criteria and helped me build a successful case.",
      rating: 5
    },
    {
      name: "David K.",
      role: "Green Card Applicant",
      avatar: "D",
      color: "bg-[#D946EF]",
      content: "The immigration roadmap Donna created for me was incredibly detailed. It saved me dozens of hours of research and helped me avoid common pitfalls.",
      rating: 5
    }
  ];

  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);
  
  const faqCategories = [
    {
      name: "General",
      icon: <HelpCircle className="h-5 w-5 text-[#8b5cf6]" />,
      questions: [
        {
          question: "Is Donna a replacement for an immigration lawyer?",
          answer: "Donna is designed to provide accurate information and guidance, but for complex cases or final legal review, we recommend consulting with an immigration attorney. Donna can help you prepare and save money on initial consultations."
        },
        {
          question: "How is Donna different from ChatGPT?",
          answer: "Donna is specifically trained on immigration law, policies, and case histories with constant updates. Unlike ChatGPT, Donna doesn't provide outdated or generalized information that could jeopardize your immigration status."
        }
      ]
    },
    {
      name: "Technical",
      icon: <BrainCircuit className="h-5 w-5 text-[#0EA5E9]" />,
      questions: [
        {
          question: "How up-to-date is Donna's information?",
          answer: "Donna's database is updated daily with the latest USCIS policies, immigration law changes, and processing times to ensure you receive the most current information for your situation."
        },
        {
          question: "Is my information secure?",
          answer: "Yes, we take privacy seriously. All conversations are encrypted, and we don't share your information with third parties. You can ask questions anonymously without creating an account."
        }
      ]
    },
    {
      name: "Coverage",
      icon: <Globe className="h-5 w-5 text-[#F97316]" />,
      questions: [
        {
          question: "What visa types does Donna cover?",
          answer: "Donna covers all major U.S. visa types including F-1, J-1, H-1B, L-1, O-1, EB-1, EB-2, EB-3, and family-based immigration processes like marriage-based green cards and citizenship applications."
        },
        {
          question: "How do I get started with Donna?",
          answer: "Simply click the \"Try Donna Free\" button, create an account, and start asking your immigration questions. No credit card required to get started."
        }
      ]
    }
  ];
  
  const [activeFaqCategory, setActiveFaqCategory] = useState(0);
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);
  
  const newsArticles = [
    {
      title: "USCIS Updates O-1 Visa Policy: Key Changes in 2025",
      description: "New guidelines make it easier for STEM professionals to qualify for O-1 visas with expanded criteria for "extraordinary ability."",
      image: "public/lovable-uploads/792ada04-a19f-4ddf-bd24-f3122cedad14.png",
      date: "June 15, 2023",
      tags: ["O-1 Visa", "STEM", "Policy Change"]
    },
    {
      title: "New H-1B Registration Process Announced for 2026",
      description: "USCIS introduces changes to the H-1B registration system, affecting how employers submit candidates for the annual lottery.",
      image: "public/lovable-uploads/26c3bb65-7e73-474a-a6e7-291e7e611b05.png",
      date: "May 24, 2023",
      tags: ["H-1B", "Registration", "USCIS"]
    },
    {
      title: "Extended STEM OPT Eligibility for New Majors",
      description: "Department of Homeland Security adds new fields of study to the STEM OPT extension eligibility list, benefiting more international students.",
      image: "public/lovable-uploads/88cfa39b-e28a-4835-8cd5-227cdfe6a6f8.png",
      date: "April 10, 2023",
      tags: ["STEM OPT", "Students", "F-1 Visa"]
    }
  ];
  
  const [hoveredNewsIndex, setHoveredNewsIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-[#1a1b26]">
      <nav className="fixed w-full z-50 bg-transparent py-4">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <a href="/" className="text-2xl font-bold text-white">
              Donna
            </a>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-300 hover:text-white transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-gray-300 hover:text-white transition-colors">
                How it works
              </a>
              <a href="#pricing" className="text-gray-300 hover:text-white transition-colors">
                Pricing
              </a>
              <a href="#faq" className="text-gray-300 hover:text-white transition-colors">
                FAQ
              </a>
            </div>

            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                className="text-gray-300 hover:text-white"
                onClick={() => navigate('/login')}
              >
                Log in
              </Button>
              <Button 
                className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white"
                onClick={() => navigate('/onboarding')}
              >
                Try Donna
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 pt-32">
        <div className="flex flex-col lg:flex-row items-center gap-12 py-20">
          <div className="flex-1 space-y-8">
            <h1 className="text-5xl lg:text-6xl font-bold text-white leading-tight">
              Your Personal AI
              <br />
              <span className="text-[#8b5cf6]">Immigration Legal Assistant</span>
            </h1>
            
            <p className="text-lg text-gray-400 max-w-2xl">
              Get instant, accurate answers to all your immigration questions for F-1,
              H-1B, Green Card, and other visa types at a fraction of lawyer
              consultation costs.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white px-8 py-6 text-lg"
                onClick={handleGetStarted}
              >
                Try Donna Free <ArrowRight className="ml-2" />
              </Button>
              <Button
                variant="outline"
                className="border-gray-600 text-gray-300 hover:text-white px-8 py-6 text-lg"
              >
                See how it works
              </Button>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-[#1e1f2e] rounded-xl p-6 shadow-xl border border-gray-800">
              <div className="text-center mb-6">
                <h2 className="text-3xl font-bold text-white mb-2">I'M DONNA!</h2>
                <p className="text-gray-400">
                  Ask me anything about immigration, visas, or legal requirements
                </p>
              </div>

              <div className="relative">
                <input
                  type="text"
                  placeholder="Ask Donna about visa extensions..."
                  className="w-full bg-[#2a2b3d] text-gray-300 rounded-lg px-4 py-3 pr-12 border border-gray-700 focus:outline-none focus:border-[#8b5cf6]"
                />
                <Button
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#8b5cf6] hover:bg-[#7c3aed]"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <Button variant="secondary" size="sm" className="bg-[#2a2b3d] text-gray-300 hover:bg-[#3a3b4d]">
                  How to get a Green Card?
                </Button>
                <Button variant="secondary" size="sm" className="bg-[#2a2b3d] text-gray-300 hover:bg-[#3a3b4d]">
                  F-1 to H-1B transition
                </Button>
                <Button variant="secondary" size="sm" className="bg-[#2a2b3d] text-gray-300 hover:bg-[#3a3b4d]">
                  EB-1 requirements
                </Button>
              </div>

              <div className="flex items-center justify-center gap-2 mt-6 text-gray-400">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#8b5cf6]" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <span className="text-sm">Accurate, up-to-date immigration information</span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center py-20 border-t border-gray-800">
          <p className="text-gray-400 mb-8">
            Trusted by thousands of immigrants from top universities and companies
          </p>
          <div className="flex justify-center items-center gap-12 flex-wrap">
            {['Stanford', 'MIT', 'Google', 'Microsoft', 'Amazon', 'Meta'].map((company) => (
              <span key={company} className="text-gray-500 text-xl">
                {company}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div id="features" className="py-24 bg-[#151621] relative overflow-hidden">
        <div className="absolute top-20 left-10 w-64 h-64 bg-gradient-radial from-[#9b87f5]/10 via-transparent to-transparent rounded-full"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-gradient-radial from-[#9b87f5]/10 via-transparent to-transparent rounded-full"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-20">
            <div className="inline-block bg-[#8b5cf6]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#8b5cf6] text-sm font-medium flex items-center">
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
                  <div className="flex flex-col items-center text-center space-y-5 p-8 rounded-xl bg-[#1e1f2e] border border-gray-800 h-full transition-all duration-300 hover:shadow-xl hover:shadow-[#8b5cf6]/10">
                    <div className={`bg-gradient-to-r ${feature.color} rounded-lg p-5 mb-2 transform transition-all duration-300 ${activeFeature === index ? 'scale-110 rotate-3' : ''}`}>
                      {feature.icon}
                    </div>
                    <h3 className="text-2xl font-bold text-white">{feature.title}</h3>
                    <p className="text-gray-400">
                      {feature.description}
                    </p>
                    
                    <div className={`overflow-hidden transition-all duration-300 ${activeFeature === index ? 'max-h-20 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                      <Button variant="outline" className="border-[#8b5cf6] text-[#8b5cf6] hover:bg-[#8b5cf6] hover:text-white">
                        Learn more <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className={`absolute -z-10 inset-0 bg-gradient-to-r ${feature.color} opacity-0 blur-xl transition-opacity duration-300 rounded-xl ${activeFeature === index ? 'opacity-20' : ''}`}></div>
              </div>
            ))}
          </div>
          
          <div className="mt-16 text-center">
            <div className="inline-flex items-center bg-[#1e1f2e] rounded-full px-6 py-3 border border-gray-800">
              <Award className="text-[#8b5cf6] h-5 w-5 mr-2" />
              <span className="text-white">Trusted by thousands of immigrants for accurate information</span>
            </div>
          </div>
        </div>
      </div>

      <div id="how-it-works" className="py-24 bg-[#1a1b26] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-10 w-64 h-64 bg-gradient-glow rounded-full"></div>
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-gradient-glow rounded-full"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <div className="inline-block bg-[#8b5cf6]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#8b5cf6] text-sm font-medium flex items-center">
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
                      ${activeStep === index ? 'scale-110 shadow-lg shadow-[#8b5cf6]/20' : ''}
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
                        className="border-[#8b5cf6] text-[#8b5cf6] hover:bg-[#8b5cf6] hover:text-white"
                        onClick={handleGetStarted}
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

      <div className="py-24 bg-[#151621] relative overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-glow rounded-full animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-gradient-glow rounded-full animate-pulse"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#8b5cf6]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#8b5cf6] text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> Live Demo
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">See Donna in Action</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Experience how Donna provides accurate, instant answers to your immigration questions
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-[#1e1f2e] rounded-xl p-8 border border-gray-800 transform hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-[#8b5cf6]/10">
              <div className="flex flex-wrap gap-3 mb-8">
                {demoQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(question)}
                    className={`px-4 py-2 rounded-full text-sm transition-all duration-300 ${
                      selectedQuestion === question
                        ? 'bg-[#8b5cf6] text-white'
                        : 'bg-[#2a2b3d] text-gray-400 hover:bg-[#3a3b4d] hover:text-white'
                    }`}
                  >
                    {question}
                  </button>
                ))}
              </div>

              <div className="space-y-6">
                <div className="bg-[#2a2b3d] rounded-lg p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                      <MessageSquare className="h-4 w-4 text-white" />
                    </div>
                    <p className="ml-3 text-white font-medium">Your Question:</p>
                  </div>
                  <p className="text-gray-300">{selectedQuestion}</p>
                </div>

                <div className="bg-[#2a2b3d]/50 rounded-lg p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] flex items-center justify-center animate-pulse">
                      <BrainCircuit className="h-4 w-4 text-white" />
                    </div>
                    <p className="ml-3 text-white font-medium flex items-center">
                      Donna's Answer {isTyping && <span className="ml-2 animate-typing">...</span>}
                    </p>
                  </div>
                  <div className={`space-y-4 transition-opacity duration-300 ${isTyping ? 'opacity-50' : 'opacity-100'}`}>
                    <p className="text-gray-300">To transition from F-1 OPT to H-1B, follow these steps:</p>
                    <ol className="list-decimal pl-5 space-y-2 text-gray-300">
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
                  className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white px-8 py-6 text-lg group relative overflow-hidden"
                  onClick={handleGetStarted}
                >
                  <span className="relative z-10 flex items-center">
                    Try Donna With Your Question
                    <Zap className="ml-2 h-5 w-5 transition-transform group-hover:rotate-12" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="what-users-say" className="py-24 bg-[#151621] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-radial from-[#8b5cf6]/10 via-transparent to-transparent rounded-full animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-radial from-[#8b5cf6]/10 via-transparent to-transparent rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <div className="inline-block bg-[#8b5cf6]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#8b5cf6] text-sm font-medium flex items-center">
                <QuoteIcon className="h-4 w-4 mr-2" /> Success Stories
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">What Our Users Say</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Don't just take our word for it - hear from the thousands of immigrants who use Donna for their legal questions
            </p>
          </div>
          
          <div className="max-w-5xl mx-auto relative">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="md:hidden w-full">
                <div className="bg-[#1e1f2e] rounded-xl p-6 border border-gray-800 relative overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 w-20 h-20 text-[#8b5cf6]/10">
                    <QuoteIcon className="w-full h-full" />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center mb-6">
                      <div className={`${testimonials[activeTestimonialIndex].color} rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-lg mr-3 shadow-lg`}>
                        {testimonials[activeTestimonialIndex].avatar}
                      </div>
                      <div>
                        <h3 className="text-white font-medium">{testimonials[activeTestimonialIndex].name}</h3>
                        <p className="text-gray-400">{testimonials[activeTestimonialIndex].role}</p>
                      </div>
                    </div>
                    
                    <p className="text-gray-300 italic relative">
                      "{testimonials[activeTestimonialIndex].content}"
                    </p>
                    
                    <div className="flex items-center mt-4">
                      {[...Array(testimonials[activeTestimonialIndex].rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-center mt-4 gap-2">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveTestimonialIndex(index)}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === activeTestimonialIndex ? 'bg-[#8b5cf6] w-8' : 'bg-gray-600'
                      }`}
                      aria-label={`Go to testimonial ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
              
              <div className="hidden md:grid grid-cols-2 gap-6">
                {testimonials.map((testimonial, index) => (
                  <div 
                    key={index}
                    className={`bg-[#1e1f2e] rounded-xl p-6 border border-gray-800 transition-all duration-500 relative overflow-hidden ${
                      activeTestimonialIndex === index 
                        ? 'scale-105 shadow-xl shadow-[#8b5cf6]/10 z-10 border-[#8b5cf6]/20' 
                        : 'hover:scale-102'
                    }`}
                    onMouseEnter={() => setActiveTestimonialIndex(index)}
                  >
                    <div className="absolute top-0 right-0 w-20 h-20 text-[#8b5cf6]/10">
                      <QuoteIcon className="w-full h-full" />
                    </div>
                    
                    <div className="relative z-10">
                      <div className="flex items-center mb-6">
                        <div className={`${testimonial.color} rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-lg mr-3 shadow-lg`}>
                          {testimonial.avatar}
                        </div>
                        <div>
                          <h3 className="text-white font-medium">{testimonial.name}</h3>
                          <p className="text-gray-400">{testimonial.role}</p>
                        </div>
                      </div>
                      
                      <p className="text-gray-300 italic min-h-[100px]">
                        "{testimonial.content}"
                      </p>
                      
                      <div className="flex items-center mt-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        ))}
                      </div>
                    </div>
                    
                    <div className={`absolute inset-0 bg-gradient-to-br from-${testimonial.color}/5 to-transparent opacity-0 transition-opacity duration-300 ${
                      activeTestimonialIndex === index ? 'opacity-100' : ''
                    }`}></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="mt-16 text-center">
            <Button
              onClick={handleGetStarted}
              className="bg-white text-[#1a1b26] hover:bg-white/90 px-8 py-6 text-lg font-medium group"
            >
              Join Our Community <Users className="ml-2 h-5 w-5 transition-transform group-hover:scale-110" />
            </Button>
          </div>
        </div>
      </div>

      <div id="latest-news" className="py-24 bg-[#151621] relative overflow-hidden">
        <div className="absolute -top-96 right-0 w-[600px] h-[600px] bg-gradient-radial from-[#8b5cf6]/5 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute -bottom-96 left-0 w-[600px] h-[600px] bg-gradient-radial from-[#8b5cf6]/5 to-transparent rounded-full blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <div className="inline-block bg-[#8b5cf6]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#8b5cf6] text-sm font-medium flex items-center">
                <Newspaper className="h-4 w-4 mr-2" /> Stay Informed
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">Latest Immigration Updates</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Keep up with the most recent changes in immigration law and policy
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {newsArticles.map((article, index) => (
              <div 
                key={index}
                className="bg-[#1e1f2e] rounded-xl overflow-hidden border border-gray-800 transition-all duration-300 group"
                onMouseEnter={() => setHoveredNewsIndex(index)}
                onMouseLeave={() => setHoveredNewsIndex(null)}
              >
                <div className="relative overflow-hidden h-48">
                  <img 
                    src={article.image} 
                    alt={article.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e1f2e] to-transparent opacity-70"></div>
                  <div className="absolute bottom-3 left-4 bg-[#8b5cf6] text-xs text-white px-2 py-1 rounded-full">
                    {article.date}
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {article.tags.map((tag, tagIndex) => (
                      <span key={tagIndex} className="text-xs bg-[#2a2b3d] text-gray-300 px-2 py-1 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#8b5cf6] transition-colors">
                    {article.title}
                  </h3>
                  
                  <p className="text-gray-400 mb-4">
                    {article.description}
                  </p>
                  
                  <a href="#" className="text-[#8b5cf6] hover:text-[#7c3aed] inline-flex items-center group-hover:underline">
                    Read more <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                  </a>
                </div>
                
                <div className={`absolute inset-0 bg-gradient-to-br from-[#8b5cf6]/5 to-transparent opacity-0 transition-opacity duration-300 ${
                  hoveredNewsIndex === index ? 'opacity-100' : ''
                }`}></div>
              </div>
            ))}
          </div>
          
          <div className="mt-16 text-center">
            <Button
              variant="outline"
              className="border-[#8b5cf6] text-[#8b5cf6] hover:bg-[#8b5cf6] hover:text-white"
            >
              View All News <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div id="faq" className="py-24 bg-[#1a1b26] relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/public/lovable-uploads/46afce5f-6c71-46ea-96b2-9200c029defb.png')] opacity-5"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#8b5cf6]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#8b5cf6] text-sm font-medium flex items-center">
                <HelpCircle className="h-4 w-4 mr-2" /> Got Questions?
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">Frequently Asked Questions</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Find answers to common questions about Donna and our immigration services
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-wrap justify-center gap-4 mb-10">
              {faqCategories.map((category, index) => (
                <button
                  key={index}
                  onClick={() => setActiveFaqCategory(index)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full transition-all duration-300 ${
                    activeFaqCategory === index 
                      ? 'bg-[#8b5cf6] text-white' 
                      : 'bg-[#2a2b3d] text-gray-400 hover:bg-[#3a3b4d] hover:text-white'
                  }`}
                >
                  {category.icon}
                  {category.name}
                </button>
              ))}
            </div>
            
            <div className="space-y-4">
              {faqCategories[activeFaqCategory].questions.map((faq, index) => (
                <div 
                  key={index} 
                  className={`bg-[#1e1f2e] rounded-xl border transition-all duration-300 ${
                    expandedQuestion === index 
                      ? 'border-[#8b5cf6]' 
                      : 'border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <button
                    className="w-full text-left p-6 flex items-center justify-between"
                    onClick={() => setExpandedQuestion(expandedQuestion === index ? null : index)}
                  >
                    <h3 className="text-xl font-semibold text-white flex items-center">
                      {faqCategories[activeFaqCategory].icon}
                      <span className="ml-3">{faq.question}</span>
                    </h3>
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center border border-gray-700 transition-transform duration-300 ${
                      expandedQuestion === index ? 'rotate-180 bg-[#8b5cf6] border-[#8b5cf6]' : ''
                    }`}>
                      <ArrowRight className={`h-4 w-4 ${expandedQuestion === index ? 'text-white rotate-90' : 'text-gray-400'}`} />
                    </div>
                  </button>
                  
                  <div className={`overflow-hidden transition-all duration-300 ${
                    expandedQuestion === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}>
                    <div className="px-6 pb-6 pt-0 text-gray-300 border-t border-gray-800">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-12 p-6 bg-[#2a2b3d] rounded-xl text-center">
              <h3 className="text-white text-xl mb-3">Still have questions?</h3>
              <p className="text-gray-400 mb-6">
                Can't find the answer you're looking for? Please chat to our friendly team.
              </p>
              <Button 
                className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white"
                onClick={handleGetStarted}
              >
                Get Started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-[#111219] border-t border-gray-800 py-16 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#8b5cf6]/30 to-transparent"></div>
        <div className="absolute -top-96 left-1/2 transform -translate-x-1/2 w-[800px] h-[800px] bg-[#8b5cf6]/5 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-16">
            <div>
              <h3 className="text-2xl font-bold text-white mb-6">Donna</h3>
              <p className="text-gray-400 mb-6">
                Your personal AI immigration legal assistant. Get accurate answers to all your immigration questions.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-[#8b5cf6] transition-colors">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-[#8b5cf6] transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-[#8b5cf6] transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-[#8b5cf6] transition-colors">
                  <Linkedin className="h-5 w-5" />
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-white mb-6">Product</h4>
              <ul className="space-y-4">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">For Lawyers</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">For Students</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-white mb-6">Resources</h4>
              <ul className="space-y-4">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Immigration Guides</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Case Studies</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">FAQ</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-white mb-6">Contact</h4>
              <ul className="space-y-4">
                <li className="flex items-center text-gray-400">
                  <Mail className="h-5 w-5 mr-3 text-[#8b5cf6]" />
                  <a href="mailto:hello@donna.ai" className="hover:text-white transition-colors">hello@donna.ai</a>
                </li>
                <li className="flex items-center text-gray-400">
                  <MapPin className="h-5 w-5 mr-3 text-[#8b5cf6]" />
                  <span>San Francisco, CA</span>
                </li>
              </ul>
              
              <div className="mt-8">
                <h5 className="text-white font-medium mb-4">Join our newsletter</h5>
                <div className="flex">
                  <input 
                    type="email" 
                    placeholder="Your email" 
                    className="bg-[#1e1f2e] border border-gray-800 px-4 py-2 rounded-l-lg focus:outline-none focus:border-[#8b5cf6] text-white"
                  />
                  <Button className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white rounded-l-none">
                    Subscribe
                  </Button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} Donna AI. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;

