import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-chat-background text-chat-foreground flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold text-chat-primary">Lagoon Legal</div>
            <nav className="hidden md:flex space-x-8">
              <a href="#features" className="hover:text-chat-primary transition-colors">Features</a>
              <a href="#about" className="hover:text-chat-primary transition-colors">About</a>
              <a href="#contact" className="hover:text-chat-primary transition-colors">Contact</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-chat-primary to-chat-accent bg-clip-text text-transparent">
              Your AI Immigration Legal Assistant
            </h1>
            <p className="text-xl mb-8 text-gray-400">
              Get instant, personalized immigration guidance powered by advanced AI technology.
              Navigate your legal journey with confidence.
            </p>
            <Button 
              onClick={() => navigate("/onboarding")}
              className="bg-chat-primary hover:bg-chat-accent text-white px-8 py-6 text-lg rounded-lg"
            >
              Get Started
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4 text-chat-primary">About Lagoon</h3>
              <p className="text-gray-400">
                Empowering immigrants with AI-powered legal assistance.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-chat-primary">Contact</h3>
              <p className="text-gray-400">support@lagoon-legal.com</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4 text-chat-primary">Legal</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;