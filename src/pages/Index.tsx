import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Send, ExternalLink, Clock, DollarSign, Globe, Users, BrainCircuit, ShieldCheck, MessageSquare, Award, Sparkle, Zap } from 'lucide-react';
import { useState } from 'react';

const Index = () => {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);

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

  return (
    <div className="min-h-screen bg-[#1a1b26]">
      {/* Navigation */}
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

      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-32">
        <div className="flex flex-col lg:flex-row items-center gap-12 py-20">
          {/* Left Column */}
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

          {/* Right Column - Chat Preview */}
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

        {/* Trusted By Section */}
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

      {/* Why Choose Donna Section */}
      <div id="features" className="py-24 bg-[#151621] relative overflow-hidden">
        {/* Background elements */}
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
                    
                    {/* Hidden content that appears on hover */}
                    <div className={`overflow-hidden transition-all duration-300 ${activeFeature === index ? 'max-h-20 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                      <Button variant="outline" className="border-[#8b5cf6] text-[#8b5cf6] hover:bg-[#8b5cf6] hover:text-white">
                        Learn more <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Decorative elements */}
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

      {/* How Donna Works */}
      <div id="how-it-works" className="py-24 bg-[#1a1b26] relative overflow-hidden">
        {/* Background decorative elements */}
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
            {/* Connecting line between steps */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-violet-500 via-blue-500 to-amber-500 transform -translate-y-1/2 z-0"></div>
            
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
                    {/* Step number */}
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
                    
                    {/* Hidden content that appears on hover */}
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

      {/* See Donna in Action */}
      <div className="py-24 bg-[#151621]">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-white text-center mb-20">See Donna in Action</h2>
          
          <div className="max-w-3xl mx-auto bg-[#1e1f2e] rounded-xl p-8 border border-gray-800">
            <div className="mb-6">
              <p className="text-lg font-medium text-gray-400 mb-3">Question:</p>
              <div className="bg-[#2a2b3d] rounded-lg p-4 text-white">
                How can I transition from F-1 OPT to an H-1B visa?
              </div>
            </div>
            
            <div>
              <p className="text-lg font-medium text-gray-400 mb-3">Donna's Answer:</p>
              <div className="bg-[#2a2b3d]/50 rounded-lg p-6 text-white space-y-4">
                <p>To transition from F-1 OPT to H-1B, follow these steps:</p>
                
                <ol className="list-decimal pl-5 space-y-2">
                  <li>Find an employer willing to sponsor your H-1B petition</li>
                  <li>Employer must register you for the H-1B lottery during the registration period (typically March)</li>
                  <li>If selected, your employer files a complete H-1B petition by June 30th</li>
                  <li>If approved, your H-1B status begins on October 1st</li>
                  <li>You may benefit from "cap-gap" extension if your OPT expires between lottery selection and October 1st</li>
                </ol>
                
                <p>Would you like more information about the cap-gap extension or H-1B requirements?</p>
              </div>
            </div>

            <div className="mt-10 text-center">
              <Button 
                className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white px-6 py-3 text-lg mx-auto"
                onClick={handleGetStarted}
              >
                Try Donna With Your Question
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Latest Immigration Updates */}
      <div className="py-24 bg-[#1a1b26]">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-white text-center mb-20">Latest Immigration Updates</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Update 1 */}
            <Card className="bg-[#1e1f2e] border-gray-800 overflow-hidden">
              <img 
                src="public/lovable-uploads/792ada04-a19f-4ddf-bd24-f3122cedad14.png" 
                alt="Person" 
                className="w-full h-48 object-cover"
              />
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">USCIS Updates O-1 Visa Policy: Key Changes in 2025</h3>
                <p className="text-gray-400 mb-4">
                  New guidelines make it easier for STEM professionals to qualify for O-1 visas with expanded criteria for "extraordinary ability."
                </p>
                <a href="#" className="text-[#8b5cf6] hover:text-[#7c3aed] inline-flex items-center">
                  Read more <ExternalLink className="h-4 w-4 ml-1" />
                </a>
              </CardContent>
            </Card>
            
            {/* Update 2 */}
            <Card className="bg-[#1e1f2e] border-gray-800 overflow-hidden">
              <img 
                src="public/lovable-uploads/26c3bb65-7e73-474a-a6e7-291e7e611b05.png" 
                alt="Abstract" 
                className="w-full h-48 object-cover"
              />
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">New H-1B Registration Process Announced for 2026</h3>
                <p className="text-gray-400 mb-4">
                  USCIS introduces changes to the H-1B registration system, affecting how employers submit candidates for the annual lottery.
                </p>
                <a href="#" className="text-[#8b5cf6] hover:text-[#7c3aed] inline-flex items-center">
                  Read more <ExternalLink className="h-4 w-4 ml-1" />
                </a>
              </CardContent>
            </Card>
            
            {/* Update 3 */}
            <Card className="bg-[#1e1f2e] border-gray-800 overflow-hidden">
              <img 
                src="public/lovable-uploads/88cfa39b-e28a-4835-8cd5-227cdfe6a6f8.png" 
                alt="Code" 
                className="w-full h-48 object-cover"
              />
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-2">Extended STEM OPT Eligibility for New Majors</h3>
                <p className="text-gray-400 mb-4">
                  Department of Homeland Security adds new fields of study to the STEM OPT extension eligibility list, benefiting more international students.
                </p>
                <a href="#" className="text-[#8b5cf6] hover:text-[#7c3aed] inline-flex items-center">
                  Read more <ExternalLink className="h-4 w-4 ml-1" />
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Testimonials - What Our Users Say */}
      <div className="py-24 bg-[#151621]">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-white text-center mb-20">What Our Users Say</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Testimonial 1 */}
            <Card className="bg-[#1e1f2e] border-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center mb-6">
                  <div className="bg-[#8b5cf6] rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-lg mr-3">
                    M
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Mei L.</h3>
                    <p className="text-gray-400">F-1 Student</p>
                  </div>
                </div>
                <p className="text-gray-300">
                  "Donna saved me $300 by answering my OPT extension questions in minutes. The information was clear and exactly what I needed for my application."
                </p>
              </CardContent>
            </Card>
            
            {/* Testimonial 2 */}
            <Card className="bg-[#1e1f2e] border-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center mb-6">
                  <div className="bg-[#8b5cf6] rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-lg mr-3">
                    R
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Rahul P.</h3>
                    <p className="text-gray-400">H-1B Visa Holder</p>
                  </div>
                </div>
                <p className="text-gray-300">
                  "I was confused about my green card options as an H-1B holder. Donna provided me with a clear roadmap for EB-2 NIW that my lawyer later confirmed was 100% accurate."
                </p>
              </CardContent>
            </Card>
            
            {/* Testimonial 3 */}
            <Card className="bg-[#1e1f2e] border-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center mb-6">
                  <div className="bg-[#8b5cf6] rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-lg mr-3">
                    A
                  </div>
                  <div>
                    <h3 className="text-white font-medium">Ana S.</h3>
                    <p className="text-gray-400">O-1 Applicant</p>
                  </div>
                </div>
                <p className="text-gray-300">
                  "ChatGPT gave me outdated information about O-1 requirements that would have ruined my application. Donna had the latest criteria and helped me build a successful case."
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div id="faq" className="py-24 bg-[#1a1b26]">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-white text-center mb-20">Frequently Asked Questions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* FAQ Item 1 */}
            <Card className="bg-[#1e1f2e] border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-3">Is Donna a replacement for an immigration lawyer?</h3>
                <p className="text-gray-400">
                  Donna is designed to provide accurate information and guidance, but for complex cases or final legal review, we recommend consulting with an immigration attorney. Donna can help you prepare and save money on initial consultations.
                </p>
              </CardContent>
            </Card>
            
            {/* FAQ Item 2 */}
            <Card className="bg-[#1e1f2e] border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-3">How is Donna different from ChatGPT?</h3>
                <p className="text-gray-400">
                  Donna is specifically trained on immigration law, policies, and case histories with constant updates. Unlike ChatGPT, Donna doesn't provide outdated or generalized information that could jeopardize your immigration status.
                </p>
              </CardContent>
            </Card>
            
            {/* FAQ Item 3 */}
            <Card className="bg-[#1e1f2e] border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-3">How up-to-date is Donna's information?</h3>
                <p className="text-gray-400">
                  Donna's database is updated daily with the latest USCIS policies, immigration law changes, and processing times to ensure you receive the most current information for your situation.
                </p>
              </CardContent>
            </Card>
            
            {/* FAQ Item 4 */}
            <Card className="bg-[#1e1f2e] border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-3">Is my information secure?</h3>
                <p className="text-gray-400">
                  Yes, we take privacy seriously. All conversations are encrypted, and we don't share your information with third parties. You can ask questions anonymously without creating an account.
                </p>
              </CardContent>
            </Card>
            
            {/* FAQ Item 5 */}
            <Card className="bg-[#1e1f2e] border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-3">What visa types does Donna cover?</h3>
                <p className="text-gray-400">
                  Donna covers all major U.S. visa types including F-1, J-1, H-1B, L-1, O-1, EB-1, EB-2, EB-3, and family-based immigration processes like marriage-based green cards and citizenship applications.
                </p>
              </CardContent>
            </Card>
            
            {/* FAQ Item 6 */}
            <Card className="bg-[#1e1f2e] border-gray-800">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-white mb-3">How do I get connected with a lawyer?</h3>
                <p className="text-gray-400">
                  Premium subscribers can request lawyer referrals directly through Donna. We'll connect you with experienced immigration attorneys who offer discounted rates to our members.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gradient-to-r from-[#8b5cf6] to-[#6930c3]">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Start Your Immigration Journey with Confidence</h2>
          <p className="text-white text-xl max-w-3xl mx-auto mb-10">
            Get accurate answers to your immigration questions now. Try Donna for free and see the difference.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              className="bg-white text-[#8b5cf6] hover:bg-gray-100 px-8 py-3 text-lg"
              onClick={handleGetStarted}
            >
              Try Donna Free
            </Button>
            <Button
              variant="outline"
              className="border-white text-white hover:bg-white/10 px-8 py-3 text-lg"
            >
              See All Features
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-[#151621] pt-20 pb-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            {/* Column 1 */}
            <div>
              <h3 className="text-2xl font-bold text-white mb-6">Donna</h3>
              <p className="text-gray-400">
                Your AI immigration legal assistant available 24/7 to guide your journey.
              </p>
            </div>
            
            {/* Column 2 */}
            <div>
              <h4 className="text-lg font-bold text-white mb-6">Product</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-white">Features</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Pricing</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Immigration Updates</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Lawyer Network</a></li>
              </ul>
            </div>
            
            {/* Column 3 */}
            <div>
              <h4 className="text-lg font-bold text-white mb-6">Resources</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-white">Immigration Guides</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Visa Checklists</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Blog</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">FAQs</a></li>
              </ul>
            </div>
            
            {/* Column 4 */}
            <div>
              <h4 className="text-lg font-bold text-white mb-6">Company</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-white">About Us</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Careers</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Contact</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">Legal</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-500 mb-4 md:mb-0">© 2025 Donna AI. All rights reserved.</p>
            
            <div className="flex space-x-6">
              <a href="#" className="text-gray-500 hover:text-white">Privacy Policy</a>
              <a href="#" className="text-gray-500 hover:text-white">Terms of Service</a>
              <a href="#" className="text-gray-500 hover:text-white">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;

