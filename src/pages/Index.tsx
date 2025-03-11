
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ImmigrationNewsGrid } from '@/components/ImmigrationNewsGrid';
import { Star, MessageSquare, CheckCircle, ArrowRight, ChevronRight, User, Clock, FileText, QuoteIcon } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import Donna from '/lovable-uploads/f5acb244-d3ba-4ba0-b111-2e157179b24d.png';
import { ChatWithDonna } from '@/components/ChatWithDonna';
import { AppFooter } from '@/components/AppFooter';

const Index = () => {
  const navigate = useNavigate();
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const [activeFAQIndex, setActiveFAQIndex] = useState(null);
  const featuresTimerRef = useRef(null);
  const testimonialTimerRef = useRef(null);

  const features = [
    {
      title: "Immigration Expertise at Your Fingertips",
      description: "Get 24/7 access to AI-powered immigration guidance tailored to your specific visa status and needs.",
      icon: <MessageSquare className="w-12 h-12 text-[#8b5cf6]" />
    },
    {
      title: "Personalized Guidance",
      description: "Receive custom advice based on your country of origin, visa status, and specific immigration journey.",
      icon: <User className="w-12 h-12 text-[#8b5cf6]" />
    },
    {
      title: "Stay Updated on Immigration Changes",
      description: "Get the latest updates on immigration policies, law changes, and processing times relevant to your case.",
      icon: <Clock className="w-12 h-12 text-[#8b5cf6]" />
    },
    {
      title: "Document Analysis & Guidance",
      description: "Upload your immigration documents for AI-assisted analysis and personalized recommendations.",
      icon: <FileText className="w-12 h-12 text-[#8b5cf6]" />
    }
  ];

  const testimonials = [
    {
      name: "Carlos M.",
      role: "International Student, Brazil",
      content: "Donna helped me understand the complex F-1 visa requirements and guided me through my OPT application. Saved me hours of research!",
      avatar: "CM",
      color: "bg-pink-500",
      rating: 5
    },
    {
      name: "Aisha K.",
      role: "H-1B Visa Holder",
      content: "When my work visa was approaching expiration, Donna provided clear steps for extension and answered all my specific questions immediately.",
      avatar: "AK",
      color: "bg-purple-500",
      rating: 5
    },
    {
      name: "Raj P.",
      role: "Green Card Applicant",
      content: "The document analysis feature helped me identify missing evidence for my marriage-based green card application. Incredibly helpful!",
      avatar: "RP",
      color: "bg-blue-500",
      rating: 4
    }
  ];
  
  const faqs = [
    {
      question: "How accurate is Donna's immigration advice?",
      answer: "Donna is trained on the latest immigration laws and policies from official government sources. While Donna provides highly accurate information, we recommend using it as a starting point and consulting with an immigration attorney for complex cases or final decisions."
    },
    {
      question: "Is my information kept confidential?",
      answer: "Yes, we take your privacy seriously. All of your personal information and conversations with Donna are encrypted and stored securely. We do not share your data with third parties without your explicit consent. You can review our privacy policy for complete details."
    },
    {
      question: "Can Donna help with document preparation?",
      answer: "Yes! Donna can guide you through document requirements for various immigration applications, help you understand what evidence you need to provide, analyze your existing documents, and provide suggestions for improvement. However, Donna cannot file forms on your behalf."
    },
    {
      question: "How current is Donna's immigration knowledge?",
      answer: "Donna is regularly updated with the latest immigration policies, law changes, and processing times. Our team works to ensure that Donna provides the most current information available from official government sources."
    },
    {
      question: "Can Donna help with my specific visa type or immigration situation?",
      answer: "Yes, Donna is trained to assist with a wide range of visa categories and immigration pathways, including student visas, work visas, family-based immigration, humanitarian programs, and naturalization. Just tell Donna about your specific situation to get tailored guidance."
    }
  ];

  useEffect(() => {
    // Auto-rotate features
    featuresTimerRef.current = setInterval(() => {
      setActiveFeatureIndex(prev => (prev + 1) % features.length);
    }, 5000);
    
    // Auto-rotate testimonials
    testimonialTimerRef.current = setInterval(() => {
      setActiveTestimonialIndex(prev => (prev + 1) % testimonials.length);
    }, 8000);
    
    return () => {
      clearInterval(featuresTimerRef.current);
      clearInterval(testimonialTimerRef.current);
    };
  }, []);
  
  const toggleFAQ = (index) => {
    setActiveFAQIndex(activeFAQIndex === index ? null : index);
  };

  return (
    <div className="bg-[#030711] text-white">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-mesh-pattern mix-blend-overlay opacity-10"></div>
        <div className="absolute right-0 bottom-0 w-1/2 h-1/2 bg-gradient-to-l from-[#8b5cf6]/20 to-transparent rounded-full filter blur-3xl"></div>
        <div className="absolute left-0 top-20 w-1/3 h-1/3 bg-gradient-to-r from-[#8b5cf6]/20 to-transparent rounded-full filter blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-1/2 mb-12 md:mb-0 space-y-8">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-caslon leading-tight tracking-tight animate-slide-up">
                Your AI Immigration Assistant
              </h1>
              <p className="text-xl md:text-2xl text-gray-400 leading-relaxed max-w-xl animate-slide-up animate-delay-100">
                Get instant answers to your immigration questions and personalized guidance for your visa journey.
              </p>
              <div className="flex flex-wrap gap-4 animate-slide-up animate-delay-200">
                <Button 
                  className="bg-[#5D5293] hover:bg-[#6E62AB] text-white px-8 py-6 rounded-lg text-lg font-semibold transition-all"
                  onClick={() => navigate('/chat')}
                >
                  Chat with Donna
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  variant="outline" 
                  className="bg-transparent border-gray-700 hover:bg-gray-800 text-white px-8 py-6 rounded-lg text-lg font-semibold"
                  onClick={() => navigate('/login?signup=true')}
                >
                  Create Free Account
                </Button>
              </div>
              <div className="flex items-center gap-3 text-gray-400 animate-slide-up animate-delay-300">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span>No credit card required</span>
              </div>
            </div>
            
            <div className="md:w-1/2 relative">
              <div className="relative rounded-xl overflow-hidden shadow-2xl border border-gray-800 bg-[#0A0D17]">
                <ChatWithDonna />
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-24 bg-gradient-to-b from-[#030711] to-[#0A0D17]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 font-caslon">How Donna Can Help You</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Navigate the complex immigration process with an AI assistant that understands your specific needs
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className={`p-6 rounded-xl transition-all duration-300 cursor-pointer border ${
                    activeFeatureIndex === index 
                      ? 'bg-[#0A0D17]/80 border-[#8b5cf6]/30 shadow-lg' 
                      : 'bg-transparent border-gray-800 hover:bg-[#0A0D17]/50'
                  }`}
                  onClick={() => setActiveFeatureIndex(index)}
                >
                  <div className="flex items-start gap-4">
                    <div className="mt-1">{feature.icon}</div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                      <p className="text-gray-400">{feature.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="bg-[#0A0D17] rounded-xl p-6 border border-gray-800 shadow-xl">
              <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-black/50 flex items-center justify-center">
                <div className="p-8 w-full">
                  {/* Feature Showcase Content */}
                  <div className="space-y-4 animate-fade-in">
                    {activeFeatureIndex === 0 && (
                      <div>
                        <div className="flex items-start gap-3 mb-4">
                          <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-gray-400" />
                          </div>
                          <div className="bg-gray-800 rounded-lg p-3 rounded-tl-none max-w-[80%]">
                            <p className="text-sm text-gray-300">What documents do I need for an H-1B visa extension?</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                            <img src={Donna} alt="Donna" className="w-full h-full object-cover" />
                          </div>
                          <div className="bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 rounded-lg p-3 rounded-tl-none max-w-[80%]">
                            <p className="text-sm text-gray-300">For your H-1B extension, you'll need:</p>
                            <ul className="list-disc pl-5 mt-2 text-sm text-gray-300 space-y-1">
                              <li>Form I-129</li>
                              <li>Updated employer letter</li>
                              <li>Current pay stubs</li>
                              <li>Copy of current I-94</li>
                              <li>Copies of previous approval notices</li>
                            </ul>
                            <p className="text-sm text-gray-300 mt-2">Would you like me to explain each document in more detail?</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {activeFeatureIndex === 1 && (
                      <div>
                        <div className="flex items-start gap-3 mb-4">
                          <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-gray-400" />
                          </div>
                          <div className="bg-gray-800 rounded-lg p-3 rounded-tl-none max-w-[80%]">
                            <p className="text-sm text-gray-300">I'm from India on an F-1 visa. How long can I stay after graduation?</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                            <img src={Donna} alt="Donna" className="w-full h-full object-cover" />
                          </div>
                          <div className="bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 rounded-lg p-3 rounded-tl-none max-w-[80%]">
                            <p className="text-sm text-gray-300">As an Indian student on an F-1 visa, you have a 60-day grace period after completing your program.</p>
                            <p className="text-sm text-gray-300 mt-2">However, since you're likely in a STEM field, you're eligible for:</p>
                            <ul className="list-disc pl-5 mt-2 text-sm text-gray-300 space-y-1">
                              <li>12 months of initial OPT</li>
                              <li>Additional 24-month STEM OPT extension</li>
                            </ul>
                            <p className="text-sm text-gray-300 mt-2">Would you like me to explain the OPT application process?</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {activeFeatureIndex === 2 && (
                      <div>
                        <div className="flex items-start gap-3 mb-4">
                          <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-gray-400" />
                          </div>
                          <div className="bg-gray-800 rounded-lg p-3 rounded-tl-none max-w-[80%]">
                            <p className="text-sm text-gray-300">Are there any recent changes to the H-1B visa program I should know about?</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                            <img src={Donna} alt="Donna" className="w-full h-full object-cover" />
                          </div>
                          <div className="bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 rounded-lg p-3 rounded-tl-none max-w-[80%]">
                            <p className="text-sm text-gray-300">Yes, there have been several recent updates to the H-1B program:</p>
                            <ul className="list-disc pl-5 mt-2 text-sm text-gray-300 space-y-1">
                              <li>New registration process for the H-1B lottery</li>
                              <li>Wage-based selection prioritizing higher salaries</li>
                              <li>Increased site visits and enforcement</li>
                              <li>Updated prevailing wage requirements</li>
                            </ul>
                            <p className="text-sm text-gray-300 mt-2">The most significant change is the new electronic registration system. Would you like more details on any of these changes?</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {activeFeatureIndex === 3 && (
                      <div>
                        <div className="flex items-start gap-3 mb-4">
                          <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-gray-400" />
                          </div>
                          <div className="bg-gray-800 rounded-lg p-3 rounded-tl-none max-w-[80%]">
                            <p className="text-sm text-gray-300">Can you analyze my job offer letter for my L-1 visa application?</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                            <img src={Donna} alt="Donna" className="w-full h-full object-cover" />
                          </div>
                          <div className="bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 rounded-lg p-3 rounded-tl-none max-w-[80%]">
                            <p className="text-sm text-gray-300">I've analyzed your job offer letter and found several important elements for your L-1 visa:</p>
                            <ul className="list-disc pl-5 mt-2 text-sm text-gray-300 space-y-1">
                              <li className="text-green-400">✓ Position title and duties clearly defined</li>
                              <li className="text-green-400">✓ Managerial authority clearly established</li>
                              <li className="text-red-400">✗ Missing specific details about your role at the foreign entity</li>
                              <li className="text-red-400">✗ Insufficient information about the relationship between companies</li>
                            </ul>
                            <p className="text-sm text-gray-300 mt-2">I recommend requesting an updated letter that addresses these missing elements for a stronger application.</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-center gap-2 mt-2">
                {features.map((_, index) => (
                  <button
                    key={index}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      activeFeatureIndex === index ? 'bg-[#8b5cf6]' : 'bg-gray-700'
                    }`}
                    onClick={() => setActiveFeatureIndex(index)}
                  ></button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="py-24 bg-[#151621] relative overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-glow rounded-full animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-64 h-64 bg-gradient-glow rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 font-caslon">How It Works</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Start getting personalized immigration guidance in minutes
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-gradient-to-b from-[#1e1f2e] to-[#161723] border-gray-800 shadow-xl">
              <CardContent className="p-6">
                <div className="rounded-full bg-[#8b5cf6]/20 w-12 h-12 flex items-center justify-center mb-4">
                  <span className="text-xl font-bold text-[#8b5cf6]">1</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Create Your Profile</h3>
                <p className="text-gray-400 mb-4">
                  Tell us about your country of origin, current visa status, and immigration goals.
                </p>
                <Button 
                  variant="link" 
                  className="text-[#8b5cf6] p-0 h-auto hover:text-[#a78bfa]"
                  onClick={() => navigate('/login?signup=true')}
                >
                  Sign up now <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-b from-[#1e1f2e] to-[#161723] border-gray-800 shadow-xl">
              <CardContent className="p-6">
                <div className="rounded-full bg-[#8b5cf6]/20 w-12 h-12 flex items-center justify-center mb-4">
                  <span className="text-xl font-bold text-[#8b5cf6]">2</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Ask Donna Anything</h3>
                <p className="text-gray-400 mb-4">
                  Get instant answers to your immigration questions, document analysis, and personalized guidance.
                </p>
                <Button 
                  variant="link" 
                  className="text-[#8b5cf6] p-0 h-auto hover:text-[#a78bfa]"
                  onClick={() => navigate('/chat')}
                >
                  Try it now <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-b from-[#1e1f2e] to-[#161723] border-gray-800 shadow-xl">
              <CardContent className="p-6">
                <div className="rounded-full bg-[#8b5cf6]/20 w-12 h-12 flex items-center justify-center mb-4">
                  <span className="text-xl font-bold text-[#8b5cf6]">3</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Stay Updated</h3>
                <p className="text-gray-400 mb-4">
                  Receive the latest immigration news and policy changes relevant to your situation.
                </p>
                <Button 
                  variant="link" 
                  className="text-[#8b5cf6] p-0 h-auto hover:text-[#a78bfa]"
                  onClick={() => navigate('/ai-document')}
                >
                  Learn more <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardContent>
            </Card>
          </div>
          
          <div className="mt-16 text-center">
            <Button 
              className="bg-[#5D5293] hover:bg-[#6E62AB] text-white px-8 py-6 rounded-lg text-lg font-semibold transition-all"
              onClick={() => navigate('/chat')}
            >
              Chat with Donna Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
      
      <div className="py-24 bg-[#030711]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 font-caslon">What Users Are Saying</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Join thousands of immigrants who trust Donna for their immigration guidance
            </p>
          </div>
          
          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <div className="overflow-hidden">
                <div 
                  className="flex transition-transform duration-500"
                  style={{ transform: `translateX(-${activeTestimonialIndex * 100}%)` }}
                >
                  {testimonials.map((testimonial, index) => (
                    <div 
                      key={index}
                      className={`bg-[#1e1f2e] rounded-xl p-6 border border-gray-800 transition-all duration-500 relative overflow-hidden ${
                        activeTestimonialIndex === index ? 'scale-105 shadow-xl shadow-[#8b5cf6]/10 border-[#8b5cf6]/20' : 'opacity-70'
                      }`}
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
                        
                        <p className="text-gray-300 italic relative">
                          "{testimonial.content}"
                        </p>
                        
                        <div className="flex items-center mt-4">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
