import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Send, ExternalLink, Clock, DollarSign, Globe, Users, BrainCircuit, ShieldCheck, MessageSquare, Award, Sparkle, Zap, Star, ThumbsUp, Quote, Heart, Lightbulb } from 'lucide-react';
import { useState, useEffect } from 'react';
import FAQ from '@/components/FAQ';
import { AppFooter } from '@/components/AppFooter';

function Index() {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  
  const [selectedQuestion, setSelectedQuestion] = useState('How can I transition from F-1 OPT to an H-1B visa?');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState<number | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);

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

  const testimonials = [
    {
      initial: 'M',
      name: 'Mei L.',
      role: 'F-1 Student',
      text: "Donna saved me $300 by answering my OPT extension questions in minutes. The information was clear and exactly what I needed for my application!",
      rating: 5,
      bgColor: "from-purple-500 to-indigo-600",
      highlightWords: ["saved me $300", "clear", "exactly"],
      likes: 248
    },
    {
      initial: 'R',
      name: 'Rahul P.',
      role: 'H-1B Visa Holder',
      text: "I was confused about my green card options as an H-1B holder. Donna provided me with a clear roadmap for EB-2 NIW that my lawyer later confirmed was 100% accurate!",
      rating: 5,
      bgColor: "from-pink-500 to-rose-500",
      highlightWords: ["clear roadmap", "100% accurate"],
      likes: 193
    },
    {
      initial: 'A',
      name: 'Ana S.',
      role: 'O-1 Applicant',
      text: "ChatGPT gave me outdated information about O-1 requirements that would have ruined my application. Donna had the latest criteria and helped me build a successful case!",
      rating: 5,
      bgColor: "from-blue-500 to-cyan-500",
      highlightWords: ["outdated information", "latest criteria", "successful"],
      likes: 312
    },
    {
      initial: 'J',
      name: 'James K.',
      role: 'Green Card Applicant',
      text: "After spending hours reading forums with conflicting advice, Donna clarified my adjustment of status questions in minutes. Worth every penny!",
      rating: 5,
      bgColor: "from-amber-500 to-orange-500",
      highlightWords: ["conflicting advice", "clarified", "worth every penny"],
      likes: 176
    },
    {
      initial: 'S',
      name: 'Sofia D.',
      role: 'Entrepreneur',
      text: "As a startup founder, I needed to understand E-2 visa requirements quickly. Donna explained everything clearly and saved me thousands in initial legal fees!",
      rating: 5, 
      bgColor: "from-green-500 to-emerald-500",
      highlightWords: ["explained everything clearly", "saved me thousands"],
      likes: 285
    }
  ];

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

  useEffect(() => {
    if (!autoRotate) return;
    
    const interval = setInterval(() => {
      setActiveTestimonial(prev => 
        prev === null ? 0 : 
        prev === testimonials.length - 1 ? 0 : prev + 1
      );
    }, 5000);
    
    return () => clearInterval(interval);
  }, [autoRotate]);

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
                className="bg-[#2a2b3d] border-[#8b5cf6] text-white hover:bg-[#3a3b4d] hover:border-[#7c3aed] px-8 py-6 text-lg"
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

      <div id="why-we-started" className="py-24 bg-[#1a1b26] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-[#8b5cf6]/5 via-transparent to-transparent opacity-70"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-radial from-[#9b87f5]/10 via-transparent to-transparent rounded-full"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-gradient-radial from-[#9b87f5]/10 via-transparent to-transparent rounded-full"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#8b5cf6]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#8b5cf6] text-sm font-medium flex items-center">
                <Heart className="h-4 w-4 mr-2" /> Our Story
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-6">Why We Built Donna</h2>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="space-y-12">
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white">The Problem We Saw</h3>
                <p className="text-gray-300 text-lg leading-relaxed">
                  Immigration is complicated, expensive, and often frustrating. Millions of people face barriers when trying to navigate the complex immigration system - spending thousands on legal consultations, waiting weeks for appointments, and receiving outdated or conflicting information.
                </p>
              </div>
              
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white">Our Vision</h3>
                <p className="text-gray-300 text-lg leading-relaxed">
                  We believe that everyone deserves access to accurate, affordable immigration guidance. That's why we created Donna - not to replace immigration lawyers, but to democratize access to reliable information and make the process more transparent and accessible for everyone.
                </p>
              </div>
              
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-white">The Solution</h3>
                <p className="text-gray-300 text-lg leading-relaxed">
                  Donna is an AI assistant specifically designed for immigration law, providing instant answers that are always up-to-date with the latest policies and procedures. We've built her to support immigrants at every step of their journey, whether they're applying for a student visa, transitioning to work status, or pursuing permanent residency.
                </p>
              </div>
              
              <div className="mt-12 rounded-xl bg-gradient-to-r from-[#1e1f2e] to-[#2a2b3d] p-8 border border-[#8b5cf6]/20 relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#8b5cf6]/10 to-[#d946ef]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="flex items-start">
                  <Quote className="text-[#8b5cf6] h-10 w-10 mr-4 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-gray-300 text-xl italic leading-relaxed mb-6">
                      "Immigration shouldn't be a privilege for the few who can afford expensive legal advice. We built Donna to be the guide, advocate, and support system that every immigrant deserves - available 24/7 at a fraction of the cost of traditional legal services."
                    </p>
                    <div className="flex items-center">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] flex items-center justify-center text-white font-bold text-lg">
                        M
                      </div>
                      <div className="ml-3">
                        <p className="text-white font-medium">Maria Johnson</p>
                        <p className="text-gray-400">Founder, Donna AI</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-16 text-center">
            <Button 
              className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white px-8 py-6 text-lg group relative overflow-hidden"
              onClick={handleGetStarted}
            >
              <span className="relative z-10 flex items-center">
                Join Our Mission
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Button>
          </div>
        </div>
      </div>

      <div id="how-it-works" className="py-24 bg-[#151621] relative overflow-hidden">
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

      <div className="py-24 bg-[#1a1b26] relative overflow-hidden">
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

      <div id="testimonials" className="py-24 bg-[#1a1b26] relative overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-radial from-[#9b87f5]/10 via-transparent to-transparent rounded-full"></div>
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-gradient-radial from-[#9b87f5]/10 via-transparent to-transparent rounded-full"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#8b5cf6]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#8b5cf6] text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> Real User Experiences
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">What Our Users Say</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Discover how Donna has helped thousands of immigrants navigate their visa journeys with confidence
            </p>
          </div>
          
          <div className="relative max-w-5xl mx-auto">
            <div className="relative flex overflow-x-hidden">
              <div className="flex transition-transform duration-700 ease-in-out" 
                   style={{ transform: `translateX(-${activeTestimonial === null ? 0 : activeTestimonial * 100}%)` }}>
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="w-full flex-shrink-0 px-4">
                    <div 
                      className={`bg-[#1e1f2e] border border-gray-800 rounded-xl p-8 h-full transform transition-all duration-500 ${
                        activeTestimonial === index ? 'scale-105 shadow-xl shadow-[#8b5cf6]/20' : ''
                      }`}
                      onMouseEnter={() => { setActiveTestimonial(index); setAutoRotate(false); }}
                      onMouseLeave={() => setAutoRotate(true)}
                    >
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center">
                          <div className={`bg-gradient-to-r ${testimonial.bgColor} rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-lg mr-3 animate-pulse`}>
                            {testimonial.initial}
                          </div>
                          <div>
                            <h3 className="text-white font-medium">{testimonial.name}</h3>
                            <p className="text-gray-400">{testimonial.role}</p>
                          </div>
                        </div>
                        <div className="flex items-center text-yellow-400">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-current" />
                          ))}
                        </div>
                      </div>
                      <div className="relative mb-6">
                        <Quote className="h-6 w-6 text-[#8b5cf6]/30 absolute -top-2 -left-2" />
                        <p className="text-gray-300 pl-4">
                          {testimonial.text.split(' ').map((word, i) => (
                            testimonial.highlightWords.some(hw => word.includes(hw)) ? 
                              <span key={i} className="text-[#8b5cf6] font-semibold animate-pulse"> {word} </span> : 
                              <span key={i}> {word} </span>
                          ))}
                        </p>
                      </div>
                      <div className="flex justify-between items-center">
                        <button className="flex items-center text-gray-400 hover:text-[#8b5cf6] transition-colors">
                          <ThumbsUp className="h-4 w-4 mr-1" />
                          <span>{testimonial.likes}</span>
                        </button>
                        <p className="text-xs text-gray-500">Verified User</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center mt-10 space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => { setActiveTestimonial(index); setAutoRotate(false); }}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    activeTestimonial === index ? 'bg-[#8b5cf6] w-6' : 'bg-gray-600 hover:bg-gray-500'
                  }`}
                  aria-label={`View testimonial ${index + 1}`}
                />
              ))}
            </div>

            <div className="mt-16 text-center">
              <Button 
                className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white px-8 py-6 text-lg group overflow-hidden relative"
                onClick={handleGetStarted}
              >
                <span className="relative z-10 flex items-center">
                  Join Thousands of Happy Users
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Button>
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
