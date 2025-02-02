import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface WaitlistModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WaitlistModal({ open, onOpenChange }: WaitlistModalProps) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Here you would typically save the email to your waitlist
      // For now, we'll just simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setIsSubmitted(true);
      toast({
        title: "Success!",
        description: "Thanks for joining! We'll notify you when Lagoon Pro launches.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const features = [
    ["🎁", "Free Lawyer Consultation", "Get expert legal advice at no cost (first 100 sign-ups only!)"],
    ["🔎", "Advanced Case Search", "Find real immigration case outcomes & success rates"],
    ["⚡", "5x Monthly Search Limits", "More searches, deeper insights, better decisions"],
    ["🤖", "AI-Powered Document Review", "Instantly check your visa or green card application for errors"],
    ["👩‍⚖️", "Instant Lawyer Match", "Connect with the best immigration lawyers in seconds"],
    ["📌", "Priority Case Processing", "Skip the line and get faster legal assistance"],
    ["📆", "Personalized 1:1 Strategy Call", "Get a custom immigration game plan from an expert"],
    ["🎟️", "Exclusive Immigration Webinars", "Insider tips & live Q&A with top attorneys"],
    ["📩", "Real-Time USCIS Alerts", "Never miss an important update on your case"],
    ["💬", "24/7 AI Immigration Assistant", "Get answers to your legal questions anytime"]
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-chat-background text-chat-foreground">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center bg-gradient-to-r from-[#9b87f5] to-[#6E59A5] bg-clip-text text-transparent">
            🚀 Join Lagoon Pro – Exclusive Early Access!
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <p className="text-lg text-center text-chat-foreground/80">
            Unlock Premium Immigration Support
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {features.map(([emoji, title, description], index) => (
              <div
                key={index}
                className="p-4 rounded-lg bg-gradient-to-r from-[#9b87f5]/5 to-[#6E59A5]/5 hover:from-[#9b87f5]/10 hover:to-[#6E59A5]/10 transition-all duration-300"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{emoji}</span>
                  <div>
                    <h3 className="font-semibold text-chat-foreground">{title}</h3>
                    <p className="text-sm text-chat-foreground/70">{description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-[#9b87f5]/10 via-[#7E69AB]/10 to-[#6E59A5]/10 p-4 rounded-lg">
            <p className="text-center font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#9b87f5] to-[#6E59A5] animate-pulse">
              🔥 Limited to the first 100 users – Join the Waitlist Now! 🚀
            </p>
          </div>

          {!isSubmitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-chat-background border-chat-accent/20"
                />
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-[#9b87f5] to-[#6E59A5] hover:from-[#8b77e5] hover:to-[#5E4995] text-white"
                >
                  {isSubmitting ? "Joining..." : "Join Waitlist"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold text-chat-primary">Thanks for joining!</h3>
              <p className="text-chat-foreground/80">
                We'll notify you when Lagoon Pro launches and you'll get access to it.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}