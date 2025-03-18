import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Send, ExternalLink, Clock, DollarSign, Globe, Users, BrainCircuit, ShieldCheck, MessageSquare, Award, Sparkle, Zap, Star, ThumbsUp, Quote, Heart, Lightbulb, FileText, Shield, ArrowUpRight, CheckCircle } from 'lucide-react';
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
      text: "Donna helped me understand exactly what documents I needed for my H-1B application. Saved me hours of research and confusion!",
      author: "Michael K.",
      role: "Software Engineer",
      visa: "H-1B Visa Holder"
    },
    {
      text: "I was stuck on my green card application until I found Donna. The step-by-step guidance was clear and I finally got approved!",
      author: "Sofia C.",
      role: "Healthcare Professional",
      visa: "Green Card Recipient"
    },
    {
      text: "As an international student, Donna's guidance on OPT and STEM extension options was invaluable. Highly recommend!",
      author: "Raj P.",
      role: "PhD Student",
      visa: "F-1 OPT Status"
    }
  ];

  const visaTypes = [
    {
      name: "Work Visas",
      icon: <Users className="h-6 w-6 text-[#9b87f5]" />,
      types: ["H-1B", "L-1", "O-1", "TN"]
    },
    {
      name: "Student Visas",
      icon: <FileText className="h-6 w-6 text-[#9b87f5]" />,
      types: ["F-1", "OPT", "J-1"]
    },
    {
      name: "Family Visas",
      icon: <Heart className="h-6 w-6 text-[#9b87f5]" />,
      types: ["K-1", "IR-1/CR-1", "K-3/K-4"]
    },
    {
      name: "Employment-Based",
      icon: <BrainCircuit className="h-6 w-6 text-[#9b87f5]" />,
      types: ["EB-1", "EB-2", "EB-3", "EB-5"]
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'py-2 bg-white shadow-md' : 'py-4 bg-white'}`}>
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <a href="/" className="text-2xl font-bold text-[#222222]">
              Donna
            </a>
            
            <div className="hidden md:flex items-center space-x-8 text-sm font-medium">
              <a href="#features" className="text-[#555555] hover:text-[#9b87f5] transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-[#555555] hover:text-[#9b87f5] transition-colors">
                How it works
              </a>
              <a href="#why-we-started" className="text-[#555555] hover:text-[#9b87f5] transition-colors">
                Why Donna
              </a>
              <a href="#faq" className="text-[#555555] hover:text-[#9b87f5] transition-colors">
                FAQ
              </a>
            </div>

            <Button 
              className="bg-[#9b87f5] hover:bg-[#7E69AB] text-white font-medium shadow-sm"
              onClick={() => navigate('/chat')}
            >
              Try Donna
            </Button>
          </div>
        </div>
      </nav>

      <div className="relative bg-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAtNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-black via-black to-[#2E2638] opacity-80"></div>
        
        <div className="container max-w-6xl mx-auto px-4 pt-36 pb-24 relative z-10">
          <div className="flex flex-col items-center text-center mb-16">
            <div className="inline-block glass-morphism px-4 py-1 rounded-full mb-2">
              <span className="text-white/80 text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2 text-[#9b87f5]" /> AI-Powered Immigration Assistant
              </span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-caslon text-white leading-tight mt-6 max-w-3xl">
              Instant, accurate, up-to-date immigration guidance
            </h1>
            
            <p className="text-white/70 text-lg mt-6 max-w-2xl">
              Meet Donna, your personal legal assistant for immigration. Get clear guidance on visas and green cards - whenever you need it.
            </p>
          </div>

          <div className="max-w-2xl mx-auto mt-12">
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
              <div className="flex justify-center space-x-3">
                {demoQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(question)}
                    className={`px-3 py-1 rounded-full text-xs transition-all ${
                      prompt === question
                        ? 'bg-white/20 text-white font-medium backdrop-blur-sm border border-white/10'
                        : 'bg-black/50 text-white/70 hover:bg-white/10 backdrop-blur-sm border border-white/5'
                    }`}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-8 text-sm text-white/50 mt-12">
              <div className="flex items-center">
                <ShieldCheck className="h-4 w-4 mr-2 text-[#9b87f5]" />
                <span>Private & Secure</span>
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-2 text-[#9b87f5]" />
                <span>24/7 Availability</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="features" className="py-28 bg-[#1A1F2C] relative">
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col items-center mb-20">
            <div className="inline-block bg-[#9b87f5]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#9b87f5] text-sm font-medium flex items-center">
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
                  <div className="flex flex-col items-center text-center space-y-5 p-8 rounded-xl bg-[#242A38] border border-gray-800 h-full transition-all duration-300 hover:shadow-xl hover:shadow-[#9b87f5]/20">
                    <div className={`bg-gradient-to-r ${feature.color} rounded-lg p-5 mb-2 transform transition-all duration-300 ${activeFeature === index ? 'scale-110 rotate-3' : ''}`}>
                      {feature.icon}
                    </div>
                    <h3 className="text-2xl font-bold text-white">{feature.title}</h3>
                    <p className="text-gray-400">
                      {feature.description}
                    </p>
                    
                    <div className={`overflow-hidden transition-all duration-300 ${activeFeature === index ? 'max-h-20 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                      <Button variant="outline" className="border-[#9b87f5] text-[#9b87f5] hover:bg-[#9b87f5] hover:text-white">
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
            <div className="inline-flex items-center bg-[#242A38] rounded-full px-6 py-3 border border-gray-800">
              <Award className="text-[#9b87f5] h-5 w-5 mr-2" />
              <span className="text-white">Trusted by thousands of immigrants for accurate information</span>
            </div>
          </div>
        </div>
      </div>

      <div id="why-we-started" className="py-28 bg-[#F1F0FB] relative">
        <div className="absolute inset-0 bg-gradient-radial from-[#9b87f5]/5 via-transparent to-transparent opacity-70"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-radial from-[#9b87f5]/10 via-transparent to-transparent rounded-full"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-gradient-radial from-[#9b87f5]/10 via-transparent to-transparent rounded-full"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#9b87f5]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#9b87f5] text-sm font-medium flex items-center">
                <Heart className="h-4 w-4 mr-2" /> Our Story
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1A1F2C] text-center mb-6">Why We Built Donna</h2>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="space-y-12">
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-[#1A1F2C]">The Problem We Saw</h3>
                <p className="text-[#403E43] text-lg leading-relaxed">
                  Immigration is complicated, expensive, and often frustrating. Millions of people face barriers when trying to navigate the complex immigration system - spending thousands on legal consultations, waiting weeks for appointments, and receiving outdated or conflicting information.
                </p>
              </div>
              
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-[#1A1F2C]">Our Vision</h3>
                <p className="text-[#403E43] text-lg leading-relaxed">
                  We believe that everyone deserves access to accurate, affordable immigration guidance. That's why we created Donna - not to replace immigration lawyers, but to democratize access to reliable information and make the process more transparent and accessible for everyone.
                </p>
              </div>
              
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-[#1A1F2C]">The Solution</h3>
                <p className="text-[#403E43] text-lg leading-relaxed">
                  Donna is an AI assistant specifically designed for immigration law, providing instant answers that are always up-to-date with the latest policies and procedures. We've built her to support immigrants at every step of their journey, whether they're applying for a student visa, transitioning to work status, or pursuing permanent residency.
                </p>
              </div>
              
              <div className="mt-12 rounded-xl bg-white p-8 border border-[#9b87f5]/20 shadow-lg relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#9b87f5]/5 to-[#7E69AB]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="flex items-start">
                  <Quote className="text-[#9b87f5] h-10 w-10 mr-4 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-[#403E43] text-xl italic leading-relaxed mb-6">
                      "Immigration shouldn't be a privilege for the few who can afford expensive legal advice. We built Donna to be the guide, advocate, and support system that every immigrant deserves - available 24/7 at a fraction of the cost of traditional legal services."
                    </p>
                    <div className="flex items-center">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#9b87f5] to-[#7E69AB] flex items-center justify-center text-white font-bold text-lg shadow-md">
                        T
                      </div>
                      <div className="ml-3">
                        <p className="text-[#1A1F2C] font-medium">Tarj Shah</p>
                        <p className="text-[#8A898C]">Founder, Donna AI</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-16 text-center">
            <Button 
              className="bg-[#9b87f5] hover:bg-[#7E69AB] text-white px-8 py-6 text-lg group relative overflow-hidden shadow-md"
              onClick={() => navigate('/chat')}
            >
              <span className="relative z-10 flex items-center">
                Join Our Mission
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-[#9b87f5] to-[#7E69AB] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Button>
          </div>
        </div>
      </div>

      <div id="how-it-works" className="py-28 bg-[#242A38] relative">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-10 w-64 h-64 bg-gradient-glow rounded-full"></div>
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-gradient-glow rounded-full"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <div className="inline-block bg-[#9b87f5]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#9b87f5] text-sm font-medium flex items-center">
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
                      ${activeStep === index ? 'scale-110 shadow-lg shadow-[#9b87f5]/20' : ''}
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
                        className="border-[#9b87f5] text-[#9b87f5] hover:bg-[#9b87f5] hover:text-white"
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
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-glow rounded-full animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-gradient-glow rounded-full animate-pulse"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#9b87f5]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#9b87f5] text-sm font-medium flex items-center">
                <Sparkle className="h-4 w-4 mr-2" /> Live Demo
              </span>
            </div>
            <h2 className="text-4xl font-bold text-[#1A1F2C] text-center mb-6">See Donna in Action</h2>
            <p className="text-[#403E43] max-w-2xl mx-auto">
              Experience how Donna provides accurate, instant answers to your immigration questions
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-[#F8F9FF] rounded-xl p-8 border border-gray-200 shadow-lg transform hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-[#9b87f5]/10">
              <div className="flex flex-wrap gap-3 mb-8">
                {demoQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(question)}
                    className={`px-4 py-2 rounded-full text-sm transition-all duration-300 ${
                      prompt === question
                        ? 'bg-[#9b87f5] text-white'
                        : 'bg-[#F1F0FB] text-[#403E43] hover:bg-[#E6E3F4] hover:text-[#1A1F2C]'
                    }`}
                  >
                    {question}
                  </button>
                ))}
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex items-center mb-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-[#9b87f5] flex items-center justify-center shadow-sm">
                      <MessageSquare className="h-4 w-4 text-white" />
                    </div>
                    <p className="ml-3 text-[#1A1F2C] font-medium">Your Question:</p>
                  </div>
                  <p className="text-[#403E43]">{selectedQuestion}</p>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex items-center mb-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#9b87f5] to-[#7E69AB] flex items-center justify-center animate-pulse shadow-sm">
                      <BrainCircuit className="h-4 w-4 text-white" />
                    </div>
                    <p className="ml-3 text-[#1A1F2C] font-medium flex items-center">
                      Donna's Answer {isTyping && <span className="ml-2 animate-typing">...</span>}
                    </p>
                  </div>
                  <div className={`space-y-4 transition-opacity duration-300 ${isTyping ? 'opacity-50' : 'opacity-100'}`}>
                    <p className="text-[#403E43]">To transition from F-1 OPT to H-1B, follow these steps:</p>
                    <ol className="list-decimal pl-5 space-y-2 text-[#403E43]">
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
                  className="bg-[#9b87f5] hover:bg-[#7E69AB] text-white px-8 py-6 text-lg group relative overflow-hidden shadow-md"
                  onClick={() => navigate('/chat')}
                >
                  <span className="relative z-10 flex items-center">
                    Try Donna With Your Question
                    <Zap className="ml-2 h-5 w-5 transition-transform group-hover:rotate-12" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#9b87f5] to-[#7E69AB] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="py-24 bg-[#F8F9FF]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#9b87f5]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#9b87f5] text-sm font-medium flex items-center">
                <Globe className="h-4 w-4 mr-2" /> Comprehensive Coverage
              </span>
            </div>
            <h2 className="text-4xl font-bold text-[#1A1F2C] mb-6">All Your Immigration Needs Covered</h2>
            <p className="text-[#403E43] max-w-2xl mx-auto">
              No matter what type of visa or immigration process you're interested in, Donna has you covered with expertise across the entire U.S. immigration system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {visaTypes.map((category, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#9b87f5]/10 flex items-center justify-center">
                    {category.icon}
                  </div>
                  <h3 className="ml-3 text-xl font-bold text-[#1A1F2C]">{category.name}</h3>
                </div>
                <ul className="space-y-2">
                  {category.types.map((type, typeIndex) => (
                    <li key={typeIndex} className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                      <span className="text-[#403E43]">{type}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Button 
              variant="outline" 
              className="border-[#9b87f5] text-[#9b87f5] hover:bg-[#9b87f5] hover:text-white"
              onClick={() => navigate('/chat')}
            >
              See All Visa Types <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="py-24 bg-gradient-to-b from-[#242A38] to-[#1A1F2C] relative">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDMwaC02YTYgNiAwIDAgMC02IDZ2NmE2IDYgMCAwIDAgNiA2aDZhNiA2IDAgMCAwIDYtNnYtNmE2IDYgMCAwIDAtNi02ek0yNCAyNGgtNmE2IDYgMCAwIDAtNiA2djZhNiA2IDAgMCAwIDYgNmg2YTYgNiAwIDAgMCA2LTZ2LTZhNiA2IDAgMCAwLTYtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-block bg-[#9b87f5]/20 px-4 py-1 rounded-full mb-4">
              <span className="text-[#9b87f5] text-sm font-medium flex items-center">
                <Star className="h-4 w-4 mr-2" /> Success Stories
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white text-center mb-6">What Our Users Say</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Donna has helped thousands of immigrants navigate their path to living and working in the United States.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index} 
                className="bg-[#2a2b3d] rounded-xl p-8 shadow-lg border border-gray-800 relative transform transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-[#9b87f5]/20"
              >
                <Quote className="absolute top-4 right-4 h-6 w-6 text-[#9b87f5]/40" />
                <p className="text-white mb-6 relative z-10">"{testimonial.text}"</p>
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#9b87f5] to-[#7E69AB] flex items-center justify-center text-white font-bold">
                    {testimonial.author.charAt(0)}
                  </div>
                  <div className="ml-3">
                    <p className="text-white font-medium">{testimonial.author}</p>
                    <p className="text-gray-400 text-sm">{testimonial.role}</p>
                    <p className="text-[#9b87f5] text-xs mt-1">{testimonial.visa}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-16 text-center">
            <Button 
              className="bg-[#9b87f5] hover:bg-[#7E69AB] text-white px-8 py-6 text-lg group relative overflow-hidden shadow-md"
              onClick={() => navigate('/chat')}
            >
              <span className="relative z-10 flex items-center">
                Start Your Success Story
                <ArrowUpRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-[#9b87f5] to-[#7E69AB] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Button>
          </div>
        </div>
      </div>

      <div className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-[#F8F9FF] rounded-2xl p-8 md:p-12 shadow-lg border border-gray-200">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
              <div className="w-20 h-20 rounded-full bg-[#9b87f5]/10 flex items-center justify-center flex-shrink-0">
                <Shield className="h-10 w-10 text-[#9b87f5]" />
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-[#1A1F2C] mb-4">Your Privacy & Security Is Our Priority</h3>
                <p className="text-[#403E43] mb-6">
                  We understand that immigration matters are personal and sensitive. That's why all conversations with Donna are encrypted and your data is never shared with third parties without your consent.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                    <p className="text-[#403E43]">End-to-end encrypted conversations</p>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                    <p className="text-[#403E43]">GDPR & CCPA compliant</p>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                    <p className="text-[#403E43]">No data sharing with immigration authorities</p>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                    <p className="text-[#403E43]">Anonymous usage options available</p>
                  </div>
                </div>
              </div>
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

