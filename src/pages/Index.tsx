
import { ArrowRight, Check, Lock, MessageSquare, ShieldCheck, Star, User } from "lucide-react";
import { AppFooter } from "@/components/AppFooter";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";
import { TestimonialSlider } from "@/components/TestimonialSlider";

export default function Index() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  // Define the testimonials with more engaging and creative content
  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "International Student (F-1 Visa)",
      text: "OMG! Donna literally saved my academic future! 🎓 My visa was about to expire during finals week, and I was panicking. Donna walked me through every step at 2 AM when no one else could help! Not only did I get my extension, but I also aced my exams. Best. Tool. Ever!",
      rating: 5,
      country: "India",
      visa: "F-1 Student"
    },
    {
      name: "Miguel Rodriguez",
      role: "Tech Worker (H-1B Visa)",
      text: "Working in Silicon Valley while navigating H-1B renewals was a NIGHTMARE until I found Donna! 💻 My company's lawyers couldn't answer my questions for weeks, but Donna gave me precise answers in seconds. I've shared it with my entire team - we're all Donna converts now!",
      rating: 5,
      country: "Brazil",
      visa: "H-1B"
    },
    {
      name: "Aisha Patel",
      role: "Healthcare Professional (J-1 Visa)",
      text: "As a doctor in a rural hospital, I couldn't take time off to deal with visa issues. Donna was like having an immigration expert in my pocket! 🏥 During my night shifts, I'd chat with Donna and by morning I had all my paperwork sorted. Literally life-changing for healthcare workers!",
      rating: 5,
      country: "Pakistan",
      visa: "J-1 Exchange"
    },
    {
      name: "Li Wei",
      role: "Researcher (O-1 Visa)",
      text: "The O-1 visa process is INTENSELY complicated for scientists like me! 🧪 Donna explained exactly what evidence I needed for 'extraordinary ability' status. My application was approved in half the usual time! My colleagues at the lab couldn't believe it. Donna understands the scientific community's unique challenges!",
      rating: 5,
      country: "China",
      visa: "O-1 Extraordinary Ability"
    },
    {
      name: "Elena Petrova",
      role: "Arts Professional (P-3 Visa)",
      text: "As a ballet dancer touring with international companies, visa issues used to keep me up at night! 💃 Donna understood the unique requirements for performing artists instantly. I could focus on my art instead of paperwork. Now our entire dance company uses Donna before every international tour!",
      rating: 5,
      country: "Russia",
      visa: "P-3 Artist"
    }
  ];

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Logic for submitting to waitlist
    alert(`Thank you for joining our waitlist! We'll contact you at ${email} soon.`);
    setEmail("");
  };

  return (
    <div className="bg-black min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-24 md:pt-32 md:pb-36">
        <div className="container px-4 mx-auto relative z-10">
          <div className="flex flex-col items-center text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 max-w-4xl">
              Your Personal Immigration Assistant Powered by AI
            </h1>
            <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl">
              Get accurate, personalized immigration guidance without the legal fees.
              Donna uses advanced AI to provide reliable visa advice tailored just for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
              <Button 
                onClick={() => navigate("/login")} 
                className="bg-chat-primary hover:bg-chat-primary/90 text-white px-6 py-5 rounded-lg flex-1 text-base"
              >
                Try Donna Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate("/login")}
                className="border-white/20 text-white hover:bg-white/10 px-6 py-5 rounded-lg flex-1 text-base"
              >
                Learn More
              </Button>
            </div>
            <div className="flex items-center gap-2 mt-6 text-gray-400">
              <Lock className="h-4 w-4" />
              <span className="text-sm">No credit card required</span>
            </div>
          </div>
        </div>
        
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-transparent"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-6xl max-h-6xl bg-chat-primary/20 rounded-full blur-3xl"></div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 relative">
        <div className="container px-4 mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              How Donna Helps You Navigate Immigration
            </h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Our AI assistant provides personalized guidance for your unique immigration journey
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-gradient-to-br from-black to-gray-900 p-6 rounded-xl border border-gray-800 hover:border-gray-700 transition-all">
              <div className="w-12 h-12 bg-chat-primary/20 rounded-lg flex items-center justify-center mb-4">
                <MessageSquare className="h-6 w-6 text-chat-primary" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Personalized Advice
              </h3>
              <p className="text-gray-400">
                Get immigration guidance tailored to your specific visa type, country of origin, and unique situation
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="bg-gradient-to-br from-black to-gray-900 p-6 rounded-xl border border-gray-800 hover:border-gray-700 transition-all">
              <div className="w-12 h-12 bg-chat-primary/20 rounded-lg flex items-center justify-center mb-4">
                <ShieldCheck className="h-6 w-6 text-chat-primary" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Always Up-to-Date
              </h3>
              <p className="text-gray-400">
                Access the latest immigration policy information, requirements, and deadline changes as they happen
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="bg-gradient-to-br from-black to-gray-900 p-6 rounded-xl border border-gray-800 hover:border-gray-700 transition-all">
              <div className="w-12 h-12 bg-chat-primary/20 rounded-lg flex items-center justify-center mb-4">
                <User className="h-6 w-6 text-chat-primary" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                24/7 Availability
              </h3>
              <p className="text-gray-400">
                Ask questions anytime, day or night, and get immediate responses to your immigration concerns
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 md:py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 via-black to-black"></div>
        <div className="container px-4 mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              What Our Users Say
            </h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Hear from immigrants around the world who have simplified their visa journey with Donna
            </p>
          </div>
          
          {/* Testimonial slider component */}
          <TestimonialSlider testimonials={testimonials} />
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 md:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 via-black to-black"></div>
        <div className="container px-4 mx-auto relative z-10">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-gray-800 rounded-2xl p-8 md:p-12 max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to simplify your immigration journey?
              </h2>
              <p className="text-gray-300 max-w-2xl mx-auto">
                Join thousands of immigrants who trust Donna for accurate and personalized guidance
              </p>
            </div>
            
            <form onSubmit={handleWaitlistSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-black border border-gray-800 text-white px-4 py-3 rounded-lg flex-1"
                required
              />
              <Button 
                type="submit"
                className="bg-chat-primary hover:bg-chat-primary/90 text-white px-6 py-3 rounded-lg"
              >
                Join Waitlist
              </Button>
            </form>
            
            <div className="mt-8">
              <h4 className="text-white font-medium mb-4 text-center">Donna helps with all visa types:</h4>
              <div className="flex flex-wrap justify-center gap-3">
                {["F-1 Student", "H-1B Work", "J-1 Exchange", "B-2 Visitor", "K-1 Fiancé", "L-1 Transfer", "O-1 Extraordinary Ability"].map((visa) => (
                  <span key={visa} className="bg-gray-800 text-white px-3 py-1 rounded-full text-sm">
                    {visa}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <AppFooter />
    </div>
  );
}
