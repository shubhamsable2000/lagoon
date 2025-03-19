
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CheckCircle, X, MessageSquare } from "lucide-react"; 
import FAQ from "@/components/FAQ";
import { ImmigrationNewsGrid } from "@/components/ImmigrationNewsGrid";
import { useState } from "react";

const Index = () => {
  // Sample news data for the landing page
  const sampleNews = [
    {
      title: "USCIS Announces New Policies for F-1 Student Visas",
      description: "Updates to application process and stay duration for international students",
      url: "#",
      imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60"
    },
    {
      title: "H-1B Visa Cap Reached for Fiscal Year 2025",
      description: "USCIS has received enough petitions to meet the congressionally mandated cap",
      url: "#",
      imageUrl: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=800&auto=format&fit=crop&q=60"
    },
    {
      title: "New Green Card Processing Times Released",
      description: "USCIS published updated processing timelines for permanent residency applications",
      url: "#",
      imageUrl: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&auto=format&fit=crop&q=60"
    }
  ];

  // For the landing page, we'll use a generic visa status
  const visaStatus = "all";

  // Handler for questions (in a real app, this might navigate to the chat page with a pre-filled question)
  const handleAskQuestion = (question: string) => {
    console.log("Question asked:", question);
    // In a real implementation, this might navigate to the chat page
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0D0D0D] to-[#141414] text-white">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 flex flex-col items-center text-center">
        <h1 className="text-5xl md:text-6xl font-bold max-w-4xl leading-tight">
          Immigration Made Simple with AI-Powered Legal Support
        </h1>
        <p className="mt-6 text-lg md:text-xl max-w-2xl text-gray-300">
          Get expert immigration guidance and document preparation with our AI legal assistant, available 24/7.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg" className="bg-purple-600 hover:bg-purple-700">
            <Link to="/chat">Start Free Consultation</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-gray-600 text-white hover:bg-gray-800">
            <Link to="/onboarding">View Services</Link>
          </Button>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">How Donna Helps Your Immigration Journey</h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-gray-800/50 p-6 rounded-xl">
            <div className="h-12 w-12 bg-purple-600/20 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">24/7 Legal Assistance</h3>
            <p className="text-gray-400">Get instant answers to immigration questions at any time, with accurate information based on current laws.</p>
          </div>
          
          <div className="bg-gray-800/50 p-6 rounded-xl">
            <div className="h-12 w-12 bg-purple-600/20 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Document Preparation</h3>
            <p className="text-gray-400">Generate accurate immigration forms and applications with AI assistance, reducing errors and saving time.</p>
          </div>
          
          <div className="bg-gray-800/50 p-6 rounded-xl">
            <div className="h-12 w-12 bg-purple-600/20 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Case Tracking</h3>
            <p className="text-gray-400">Monitor your immigration case progress with real-time updates and timeline estimates for each step.</p>
          </div>
        </div>
      </section>
      
      {/* Comparison Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Why Choose Donna</h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-purple-600/10 p-6 rounded-xl border border-purple-600/30">
            <h3 className="text-xl font-semibold mb-4 text-center">Donna AI Assistant</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>24/7 availability</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Fraction of traditional legal costs</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Instant document generation</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Up-to-date with latest immigration laws</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Human lawyer review available</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-gray-800/50 p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-4 text-center">Traditional Lawyer</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Personalized expertise</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Limited office hours</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>High hourly rates ($250-$500/hr)</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Days or weeks for document prep</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Years of experience</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-gray-800/50 p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-4 text-center">DIY Approach</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Lowest cost option</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>High risk of errors</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Time-consuming research</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>No legal protection</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>No expert guidance</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
      
      {/* Comparison Section - ChatGPT vs Donna */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Donna vs General AI</h2>
        
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-purple-600/10 p-6 rounded-xl border border-purple-600/30">
            <h3 className="text-xl font-semibold mb-4 text-center">Donna (Immigration Specialist)</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Trained specifically on immigration law</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Access to latest immigration policies</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Document generation for USCIS forms</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Personalized case assessment</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Specialized immigration workflows</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-gray-800/50 p-6 rounded-xl">
            <h3 className="text-xl font-semibold mb-4 text-center">ChatGPT (General Purpose)</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>General knowledge only</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Limited to training data cutoff</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>No document preparation capabilities</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>Generic responses not tailored to your case</span>
              </li>
              <li className="flex items-start">
                <X className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
                <span>No specialized immigration knowledge</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="flex justify-center mt-16">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-6 py-3">
            <MessageSquare className="text-white h-5 w-5" />
            <span className="text-white italic font-serif">"When it comes to immigration, expertise matters."</span>
            <span className="text-purple-light">Donna</span>
          </div>
        </div>
      </section>
      
      {/* How It Works Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">How It Works</h2>
        
        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="h-16 w-16 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-purple-500">1</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">Create Account</h3>
            <p className="text-gray-400">Sign up and tell us about your immigration needs</p>
          </div>
          
          <div className="text-center">
            <div className="h-16 w-16 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-purple-500">2</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">Chat with Donna</h3>
            <p className="text-gray-400">Get answers and guidance from our AI legal assistant</p>
          </div>
          
          <div className="text-center">
            <div className="h-16 w-16 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-purple-500">3</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">Prepare Documents</h3>
            <p className="text-gray-400">Generate required forms with AI assistance</p>
          </div>
          
          <div className="text-center">
            <div className="h-16 w-16 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-purple-500">4</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">Submit Application</h3>
            <p className="text-gray-400">Review, finalize, and submit your application</p>
          </div>
        </div>
        
        <div className="mt-12 text-center">
          <Button asChild size="lg" className="bg-purple-600 hover:bg-purple-700">
            <Link to="/onboarding">Get Started</Link>
          </Button>
        </div>
      </section>
      
      {/* News Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Latest Immigration News</h2>
        
        <ImmigrationNewsGrid 
          news={sampleNews}
          visaStatus={visaStatus}
          onAskQuestion={handleAskQuestion}
        />
      </section>
      
      {/* FAQ Section */}
      <section className="container mx-auto px-4 py-16" id="faq">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        
        <FAQ />
      </section>
      
      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-purple-900/30 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Simplify Your Immigration Journey?</h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-8">
            Join thousands of immigrants who have used Donna to navigate their immigration process with confidence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-purple-600 hover:bg-purple-700">
              <Link to="/chat">Start Free Consultation</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-gray-600 text-white hover:bg-gray-800">
              <Link to="/onboarding">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="container mx-auto px-4 py-10 border-t border-gray-800">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-3">Donna AI</h3>
            <p className="text-gray-400 text-sm">
              AI-powered immigration assistance making legal support accessible to everyone.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-3">Services</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link to="/chat" className="hover:text-white">AI Consultation</Link></li>
              <li><Link to="/ai-document" className="hover:text-white">Document Preparation</Link></li>
              <li><Link to="/video-consultation" className="hover:text-white">Legal Consultation</Link></li>
              <li><Link to="/chat" className="hover:text-white">Case Tracking</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-3">Resources</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#faq" className="hover:text-white">FAQs</a></li>
              <li><a href="#" className="hover:text-white">Blog</a></li>
              <li><a href="#" className="hover:text-white">Immigration News</a></li>
              <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-3">Contact</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>Email: contact@donna-ai.com</li>
              <li>Phone: (800) 123-4567</li>
              <li>Hours: 24/7 AI Support</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-10 pt-6 border-t border-gray-800 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Donna AI. All rights reserved.</p>
          <p className="mt-2">Disclaimer: Donna AI provides information and document preparation assistance but is not a substitute for legal advice from a licensed attorney.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
