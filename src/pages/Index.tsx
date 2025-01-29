import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Menu, ArrowRight, CheckCircle2, MessageSquare, Shield, Users, Globe2, Clock, Award, ArrowUpRight, Sparkles, Target, Rocket } from "lucide-react";
import { useState, useEffect } from "react";
import { Separator } from "@/components/ui/separator";

const Index = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: <Shield className="w-6 h-6 text-chat-primary" />,
      title: "Secure & Confidential",
      description: "Your information is protected with enterprise-grade security"
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-chat-primary" />,
      title: "24/7 Support",
      description: "Get instant answers to your immigration questions anytime"
    },
    {
      icon: <CheckCircle2 className="w-6 h-6 text-chat-primary" />,
      title: "Expert Guidance",
      description: "Powered by advanced AI trained on immigration law"
    }
  ];

  const stats = [
    { number: "15+", label: "Countries Served", icon: <Globe2 className="w-8 h-8" /> },
    { number: "500+", label: "Happy Clients", icon: <Users className="w-8 h-8" /> },
    { number: "24/7", label: "Support Available", icon: <Clock className="w-8 h-8" /> },
    { number: "98%", label: "Success Rate", icon: <Award className="w-8 h-8" /> }
  ];

  const services = [
    {
      icon: <Target className="w-12 h-12 text-chat-primary" />,
      title: "Visa Consultation",
      description: "Expert guidance on visa applications and requirements"
    },
    {
      icon: <Rocket className="w-12 h-12 text-chat-primary" />,
      title: "Fast Processing",
      description: "Efficient handling of your immigration matters"
    },
    {
      icon: <Sparkles className="w-12 h-12 text-chat-primary" />,
      title: "Success Guarantee",
      description: "Committed to achieving your immigration goals"
    }
  ];

  const trustedBy = [
    "Government Agencies", "Fortune 500 Companies", "Leading Universities", 
    "Global Corporations", "Tech Startups", "International Organizations"
  ];

  return (
    <div className="min-h-screen bg-chat-background text-white">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm bg-chat-background/80 fixed w-full z-50 top-0">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent">
              Lagoon Legal
            </div>
            
            <button 
              className="md:hidden text-white hover:text-chat-primary transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-6 w-6" />
            </button>

            <nav className="hidden md:flex space-x-8">
              <a href="#features" className="text-white/80 hover:text-white transition-colors">Features</a>
              <a href="#how-it-works" className="text-white/80 hover:text-white transition-colors">How It Works</a>
              <a href="#testimonials" className="text-white/80 hover:text-white transition-colors">Testimonials</a>
              <a href="#contact" className="text-white/80 hover:text-white transition-colors">Contact</a>
            </nav>
          </div>

          {isMenuOpen && (
            <nav className="md:hidden py-4 space-y-4">
              <a href="#features" className="block text-white/80 hover:text-white transition-colors">Features</a>
              <a href="#how-it-works" className="block text-white/80 hover:text-white transition-colors">How It Works</a>
              <a href="#testimonials" className="block text-white/80 hover:text-white transition-colors">Testimonials</a>
              <a href="#contact" className="block text-white/80 hover:text-white transition-colors">Contact</a>
            </nav>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <div className="relative overflow-hidden pt-32 pb-20">
          <div className="container mx-auto px-4">
            <div className={`max-w-4xl mx-auto text-center transform transition-all duration-700 ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
            }`}>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 md:mb-8 bg-gradient-to-r from-chat-primary via-purple-400 to-chat-accent bg-clip-text text-transparent leading-tight">
                Taking Immigration Legal Services to the Next Level
              </h1>
              <p className="text-xl md:text-2xl mb-8 md:mb-10 text-white/80 px-4 leading-relaxed">
                Gain control of your immigration journey with AI-powered legal assistance 
                that works across all visa types and countries.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button 
                  onClick={() => navigate("/onboarding")}
                  className="group bg-white hover:bg-chat-primary text-chat-background hover:text-white px-8 py-6 text-lg rounded-lg transition-all duration-300 transform hover:scale-105 w-full sm:w-auto"
                >
                  Start Your Journey
                  <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate("/chat")}
                  className="group px-8 py-6 text-lg rounded-lg border-white text-white hover:bg-white hover:text-chat-background transition-all duration-300 w-full sm:w-auto"
                >
                  Try Demo
                  <ArrowUpRight className="ml-2 group-hover:rotate-45 transition-transform" />
                </Button>
              </div>
            </div>
          </div>

          {/* Trusted By Section */}
          <div className="mt-20 bg-white/5 py-12 backdrop-blur-sm">
            <div className="container mx-auto px-4">
              <p className="text-center text-white/60 mb-8 text-sm uppercase tracking-wider">Trusted By Industry Leaders</p>
              <div className="relative overflow-hidden">
                <div className="flex space-x-8 animate-marquee whitespace-nowrap">
                  {trustedBy.concat(trustedBy).map((company, index) => (
                    <span key={index} className="text-white/80 text-lg font-medium">
                      {company}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="container mx-auto px-4 mt-20">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {stats.map((stat, index) => (
                <div 
                  key={index} 
                  className="text-center p-6 bg-white/5 rounded-lg backdrop-blur-sm hover:bg-white/10 transition-all duration-300 transform hover:scale-105"
                >
                  <div className="flex justify-center mb-4 text-chat-primary">{stat.icon}</div>
                  <div className="text-3xl md:text-4xl font-bold text-white mb-2">{stat.number}</div>
                  <div className="text-white/60">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="py-20 relative">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                Why Choose Lagoon Legal
              </h2>
              <p className="text-white/60 max-w-2xl mx-auto">
                Experience the future of immigration assistance with our cutting-edge AI technology
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className={`bg-white/5 p-8 rounded-lg backdrop-blur-sm transition-all duration-500 border border-white/10 hover:border-chat-primary group ${
                    activeFeature === index ? 'scale-105 border-chat-primary' : ''
                  }`}
                >
                  <div className="mb-4 transform group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3 text-white">{feature.title}</h3>
                  <p className="text-white/60">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-gray-900/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent">
                Our Services
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto">
                Comprehensive immigration solutions tailored to your needs
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {services.map((service, index) => (
                <div 
                  key={index}
                  className="relative group overflow-hidden"
                >
                  <div className="absolute inset-0 bg-chat-primary/10 transform scale-95 group-hover:scale-100 transition-transform duration-300 rounded-lg"></div>
                  <div className="relative bg-gray-800/30 p-8 rounded-lg backdrop-blur-sm border border-gray-700 group-hover:border-chat-primary transition-all duration-300">
                    <div className="mb-6 transform group-hover:scale-110 transition-transform duration-300">
                      {service.icon}
                    </div>
                    <h3 className="text-xl font-semibold mb-4 text-chat-primary">{service.title}</h3>
                    <p className="text-gray-400">{service.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works and Footer sections */}
        <section id="how-it-works" className="py-20 bg-gray-900/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent">
                How It Works
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto">
                Simple steps to get started with your immigration journey
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-chat-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-chat-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Create Account</h3>
                <p className="text-gray-400">Sign up and tell us about your immigration needs</p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-chat-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe2 className="w-8 h-8 text-chat-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Get Guidance</h3>
                <p className="text-gray-400">Receive personalized immigration advice from our AI</p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-chat-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-chat-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Track Progress</h3>
                <p className="text-gray-400">Monitor your immigration journey in real-time</p>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent">
                Success Stories
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto">
                See what our clients say about their experience
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="bg-gray-800/30 p-8 rounded-lg backdrop-blur-sm border border-gray-700">
                <div className="flex items-center mb-4">
                  <Award className="w-6 h-6 text-chat-primary mr-2" />
                  <div className="text-chat-primary">Student Visa Success</div>
                </div>
                <p className="text-gray-400 mb-4">
                  "Lagoon Legal made my student visa application process incredibly smooth. The AI guidance was spot-on and saved me countless hours of research."
                </p>
                <div className="text-sm text-gray-500">- Sarah K., International Student</div>
              </div>
              <div className="bg-gray-800/30 p-8 rounded-lg backdrop-blur-sm border border-gray-700">
                <div className="flex items-center mb-4">
                  <Award className="w-6 h-6 text-chat-primary mr-2" />
                  <div className="text-chat-primary">Work Permit Guidance</div>
                </div>
                <p className="text-gray-400 mb-4">
                  "The instant responses and accurate information helped me secure my work permit without any complications. Highly recommended!"
                </p>
                <div className="text-sm text-gray-500">- Michael R., Software Engineer</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with updated styling */}
      <footer className="border-t border-white/10 bg-chat-background/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">About Lagoon</h3>
              <p className="text-white/60">
                Empowering immigrants with AI-powered legal assistance for a brighter future.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">Quick Links</h3>
              <ul className="space-y-2 text-white/60">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">Contact</h3>
              <p className="text-white/60">support@lagoon-legal.com</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-white">Legal</h3>
              <ul className="space-y-2 text-white/60">
                <li className="hover:text-white transition-colors cursor-pointer">Privacy Policy</li>
                <li className="hover:text-white transition-colors cursor-pointer">Terms of Service</li>
              </ul>
            </div>
          </div>
          <Separator className="my-8 bg-white/10" />
          <div className="text-center text-white/40 text-sm">
            © {new Date().getFullYear()} Lagoon Legal. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
