
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Toaster } from '@/components/ui/toaster';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Send, ExternalLink, Clock, DollarSign, Globe, Users, BrainCircuit, ShieldCheck, MessageSquare, Award, Sparkle, Zap, Star, ThumbsUp, Quote, Heart, Lightbulb, Check, X, BadgeCheck, BadgeAlert, Info, Dices, Gavel, Briefcase } from 'lucide-react';
import { useState, useEffect } from 'react';
import { AppFooter } from '@/components/AppFooter';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { ChatWithDonna } from '@/components/ChatWithDonna';

const testimonials = [
  {
    id: 1,
    name: 'Aisha Khan',
    title: 'Immigration Attorney',
    testimonial: "Donna has revolutionized how we manage client inquiries. The AI's ability to quickly provide case statuses and basic information has freed up our team to focus on more complex legal work.",
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb7e86ef8?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8M3x8cGVvcGxlfGVufDB8fDB8fA%3D%3D',
  },
  {
    id: 2,
    name: 'Raj Patel',
    title: 'Legal Assistant',
    testimonial: "The natural language processing is incredibly accurate. Donna understands the nuances of our cases and provides relevant information instantly. It's like having an experienced assistant available 24/7.",
    avatar: 'https://images.unsplash.com/photo-1500648767791-00d0cb3dfaf5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Nnx8cGVvcGxlfGVufDB8fDB8fA%3D%3D',
  },
  {
    id: 3,
    name: 'Carlos Rodriguez',
    title: 'Case Manager',
    testimonial: "I'm impressed with how Donna integrates into our existing systems. It pulls data from various sources and presents it in a clear, concise manner. This has significantly improved our efficiency and client satisfaction.",
    avatar: 'https://images.unsplash.com/photo-1534528741702-a0cfae562c9c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8MTB8fHBlb3BsZXxlbnwwfHwwfHw%3D%3D',
  },
];

const features = [
  {
    name: 'Instant Case Status Updates',
    description: 'Get real-time updates on your case status without having to call or email. Donna provides immediate access to the latest information, keeping you informed every step of the way.',
    icon: Clock,
  },
  {
    name: 'Financial Overview',
    description: 'Stay on top of your finances with a clear overview of your pending balance, payment history, and upcoming fees. Donna helps you manage your legal expenses with ease.',
    icon: DollarSign,
  },
  {
    name: 'Global Accessibility',
    description: 'Access Donna from anywhere in the world, 24/7. Whether you're at home or traveling, Donna is always available to answer your questions and provide support.',
    icon: Globe,
  },
  {
    name: 'Multilingual Support',
    description: 'Communicate with Donna in your preferred language. Our AI-powered translation ensures seamless communication, breaking down language barriers and making legal support accessible to everyone.',
    icon: Users,
  },
  {
    name: 'AI-Powered Insights',
    description: 'Leverage the power of AI to gain deeper insights into your case. Donna analyzes data and provides personalized recommendations, helping you make informed decisions.',
    icon: BrainCircuit,
  },
  {
    name: 'Secure and Confidential',
    description: 'Your data is protected with state-of-the-art security measures. Donna ensures that your information remains confidential and secure at all times.',
    icon: ShieldCheck,
  },
];

const immigrationServices = [
  {
    name: 'Visa Applications',
    description: 'Guidance and support for various visa types, including student visas, work visas, and family visas.',
    icon: MessageSquare,
  },
  {
    name: 'Green Card Assistance',
    description: 'Expert assistance with green card applications, renewals, and adjustments of status.',
    icon: Award,
  },
  {
    name: 'Citizenship and Naturalization',
    description: 'Comprehensive support for citizenship and naturalization processes, including eligibility assessments and application assistance.',
    icon: Sparkle,
  },
  {
    name: 'Deportation Defense',
    description: 'Aggressive and effective deportation defense strategies to protect your rights and keep you in the country.',
    icon: Zap,
  },
  {
    name: 'Asylum and Refugee Status',
    description: 'Compassionate and dedicated representation for individuals seeking asylum or refugee status.',
    icon: Star,
  },
  {
    name: 'Appeals and Waivers',
    description: 'Experienced legal representation for appeals and waivers, ensuring your case receives a fair review.',
    icon: ThumbsUp,
  },
];

const howItWorksSteps = [
  {
    step: 1,
    title: 'Sign Up',
    description: 'Create an account and provide basic information about your legal needs.',
    icon: Quote,
  },
  {
    step: 2,
    title: 'Ask Donna',
    description: 'Ask Donna any questions you have about your case or legal matters.',
    icon: Heart,
  },
  {
    step: 3,
    title: 'Get Instant Answers',
    description: 'Receive instant, AI-powered answers and insights to help you navigate the legal process.',
    icon: Lightbulb,
  },
  {
    step: 4,
    title: 'Connect with Experts',
    description: 'Connect with experienced legal professionals for personalized advice and representation.',
    icon: Check,
  },
];

export const Index = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [demoState, setDemoState] = useState<'initial' | 'chatting' | 'done'>('initial');
  const [demoMessage, setDemoMessage] = useState('');
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleWaitlistSubmit = async () => {
    if (!waitlistEmail) {
      toast({
        title: 'Error',
        description: 'Please enter your email address.',
        variant: 'destructive',
      });
      return;
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(waitlistEmail)) {
      toast({
        title: 'Error',
        description: 'Please enter a valid email address.',
        variant: 'destructive',
      });
      return;
    }

    setWaitlistSubmitted(true);
    toast({
      title: 'Success',
      description: 'You have been added to the waitlist!',
    });
  };

  const startDemo = () => {
    setDemoMode(true);
    setDemoState('initial');
    setDemoMessage('');
    setShowChat(true);
  };

  const handleDemoMessage = async () => {
    if (!demoMessage.trim()) return;

    setDemoState('chatting');
    // Simulate AI response after a short delay
    setTimeout(() => {
      setDemoState('done');
      toast({
        title: 'AI Response',
        description: `Donna says: "Great question! Based on your input, here's some helpful information..."`,
      });
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Toaster />
      
      {/* Hero section with navigation */}
      <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white text-black shadow-md py-3' : 'bg-transparent text-white py-5'}`}>
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="text-lg font-bold">
            <a href="/" className="flex items-center gap-2">
              <img src="/logo.svg" alt="Donna AI Logo" className="h-6 w-6" />
              Donna AI
            </a>
          </div>
          <div className="space-x-5 hidden md:flex">
            <a href="#how-it-works" className="hover:text-gray-300 transition-colors">How it Works</a>
            <a href="#why-we-started" className="hover:text-gray-300 transition-colors">Why We Started</a>
            <a href="#" className="hover:text-gray-300 transition-colors">Contact</a>
          </div>
          <div>
            <Button onClick={() => navigate('/login')} variant="outline" size="sm">
              Log In
            </Button>
          </div>
        </div>
      </div>

      {/* Main hero section */}
      <div className="relative pt-28 pb-20 md:py-36 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                Your AI Legal Assistant{' '}
                <span className="text-primary">Donna</span>
              </h1>
              <p className="text-gray-300 text-lg mb-8">
                Revolutionizing legal assistance with AI. Get instant answers, case updates, and expert insights, all in one place.
              </p>
              <div className="flex space-x-4">
                <Button onClick={() => navigate('/sign-up')} size="lg">
                  Get Started <ArrowRight className="ml-2" />
                </Button>
                {/* Waitlist form */}
                {!waitlistSubmitted ? (
                  <div className="flex items-center">
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={waitlistEmail}
                      onChange={(e) => setWaitlistEmail(e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400 rounded-full"
                    />
                    <Button onClick={handleWaitlistSubmit} size="lg" className="rounded-full -ml-16">
                      Join Waitlist
                    </Button>
                  </div>
                ) : (
                  <div className="text-green-500 font-semibold">
                    <Check className="inline-block mr-2" />
                    You're on the waitlist!
                  </div>
                )}
              </div>
            </div>
            <div className="relative">
              <img
                src="/hero-image.png"
                alt="AI Legal Assistant"
                className="rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Features section */}
      <div className="py-28 bg-gradient-to-b from-black to-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white/70 text-sm font-medium flex items-center">
                <Zap className="h-4 w-4 mr-2" /> Key Features
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white mb-6">Empowering Your Legal Journey</h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Discover how Donna simplifies legal processes and provides you with the tools you need to succeed.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div key={feature.name} className="bg-white/5 rounded-2xl p-6 hover:bg-white/10 transition-colors duration-300">
                <feature.icon className="h-6 w-6 text-primary mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">{feature.name}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How it works section */}
      <div id="how-it-works" className="py-28 bg-white text-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <div className="inline-block bg-black/10 px-4 py-1 rounded-full mb-4">
              <span className="text-black/70 text-sm font-medium flex items-center">
                <Lightbulb className="h-4 w-4 mr-2" /> How It Works
              </span>
            </div>
            <h2 className="text-4xl font-bold text-black mb-6">Unlock the Power of AI Legal Assistance</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Follow these simple steps to get started with Donna and revolutionize your legal experience.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howItWorksSteps.map((step) => (
              <div key={step.title} className="text-center">
                <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold">{step.step}</span>
                </div>
                <h3 className="text-xl font-semibold text-black mb-2">{step.title}</h3>
                <p className="text-gray-500">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Immigration Services section */}
      <div className="py-28 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <div className="inline-block bg-black/10 px-4 py-1 rounded-full mb-4">
              <span className="text-black/70 text-sm font-medium flex items-center">
                <Gavel className="h-4 w-4 mr-2" /> Immigration Services
              </span>
            </div>
            <h2 className="text-4xl font-bold text-black mb-6">Comprehensive Immigration Support</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore our wide range of immigration services designed to meet your unique needs and goals.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {immigrationServices.map((service) => (
              <div key={service.name} className="bg-white rounded-2xl p-6 hover:shadow-lg transition-shadow duration-300">
                <service.icon className="h-6 w-6 text-primary mb-4" />
                <h3 className="text-xl font-semibold text-black mb-2">{service.name}</h3>
                <p className="text-gray-500">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Why we started section */}
      <div id="why-we-started" className="py-28 bg-black">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <div className="inline-block bg-white/10 px-4 py-1 rounded-full mb-4">
              <span className="text-white/70 text-sm font-medium flex items-center">
                <Heart className="h-4 w-4 mr-2" /> Our Mission
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white mb-6">Why We Started Donna</h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Donna was born from our personal experiences with the complex world of immigration and legal services.
            </p>
          </div>
        </div>
      </div>

      <AppFooter />
    </div>
  );
};

export default Index;
