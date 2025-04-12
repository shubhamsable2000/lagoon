import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { CheckCircle, X, ChevronUp, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TypeformModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Step = {
  id: string;
  title: string;
  description?: string;
  component: React.ReactNode;
};

type FormData = {
  name: string;
  email: string;
  phone: string;
  visaType: string;
  helpNeeded: string[];
};

const visaTypes = [
  "H-1B Visa",
  "F-1 Visa (Student)",
  "L-1 Visa",
  "O-1 Visa",
  "Green Card",
  "E-2 Visa",
  "B-1/B-2 Visa",
  "Other"
];

const helpOptions = [
  { id: "visa", label: "Visa-related assistance" },
  { id: "attorney", label: "Finding an attorney" },
  { id: "roadmaps", label: "Immigration roadmaps" },
  { id: "contracts", label: "Contract review" }
];

export function TypeformModal({ isOpen, onClose }: TypeformModalProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    visaType: "",
    helpNeeded: []
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleCheckboxChange = (option: string) => {
    setFormData(prev => {
      const newHelpNeeded = prev.helpNeeded.includes(option)
        ? prev.helpNeeded.filter(item => item !== option)
        : [...prev.helpNeeded, option];
      
      return { ...prev, helpNeeded: newHelpNeeded };
    });
  };

  const handleSubmit = () => {
    // Save form data to localStorage for potential future use
    localStorage.setItem("donnaProFormData", JSON.stringify(formData));
    
    // Close the modal
    onClose();
    
    // Show success toast
    toast({
      title: "Welcome to Donna Pro!",
      description: "Your information has been submitted successfully.",
      variant: "default",
    });
    
    // Navigate to video consultation page instead of chat page
    navigate("/video-consultation", { state: { fromProSignup: true } });
  };
  
  const goToNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };
  
  const goToPrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const steps: Step[] = [
    {
      id: "name",
      title: "What's your name?",
      component: (
        <div className="space-y-4">
          <Input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter your full name"
            className="w-full bg-transparent border-0 border-b-2 border-white/30 focus:border-white/60 rounded-none px-0 text-lg text-white placeholder:text-white/50"
            required
          />
          <div className="flex justify-between mt-8">
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-white/70 hover:text-white"
            >
              Cancel
            </Button>
            <Button 
              onClick={goToNextStep}
              disabled={!formData.name}
              className="bg-white text-black hover:bg-white/90"
            >
              Continue
            </Button>
          </div>
        </div>
      )
    },
    {
      id: "email",
      title: "What's your email address?",
      component: (
        <div className="space-y-4">
          <Input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Enter your email address"
            className="w-full bg-transparent border-0 border-b-2 border-white/30 focus:border-white/60 rounded-none px-0 text-lg text-white placeholder:text-white/50"
            required
          />
          <div className="flex justify-between mt-8">
            <Button
              variant="ghost"
              onClick={goToPrevStep}
              className="text-white/70 hover:text-white"
            >
              Back
            </Button>
            <Button 
              onClick={goToNextStep} 
              disabled={!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)}
              className="bg-white text-black hover:bg-white/90"
            >
              Continue
            </Button>
          </div>
        </div>
      )
    },
    {
      id: "phone",
      title: "What's your phone number?",
      description: "We'll only use this to contact you if needed",
      component: (
        <div className="space-y-4">
          <Input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder="Enter your phone number"
            className="w-full bg-transparent border-0 border-b-2 border-white/30 focus:border-white/60 rounded-none px-0 text-lg text-white placeholder:text-white/50"
            required
          />
          <div className="flex justify-between mt-8">
            <Button
              variant="ghost"
              onClick={goToPrevStep}
              className="text-white/70 hover:text-white"
            >
              Back
            </Button>
            <Button 
              onClick={goToNextStep} 
              disabled={!formData.phone}
              className="bg-white text-black hover:bg-white/90"
            >
              Continue
            </Button>
          </div>
        </div>
      )
    },
    {
      id: "visaType",
      title: "What type of visa are you interested in?",
      component: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 mt-4 max-h-[300px] overflow-y-auto pr-2">
            {visaTypes.map((type) => (
              <button
                key={type}
                className={`text-left px-4 py-3 rounded-lg transition-all ${
                  formData.visaType === type 
                    ? "bg-white text-black" 
                    : "bg-black/20 text-white hover:bg-white/10"
                } border border-white/20`}
                onClick={() => setFormData({...formData, visaType: type})}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="flex justify-between mt-8">
            <Button
              variant="ghost"
              onClick={goToPrevStep}
              className="text-white/70 hover:text-white"
            >
              Back
            </Button>
            <Button 
              onClick={goToNextStep}
              disabled={!formData.visaType}
              className="bg-white text-black hover:bg-white/90"
            >
              Continue
            </Button>
          </div>
        </div>
      )
    },
    {
      id: "helpNeeded",
      title: "What type of help do you need?",
      description: "Select all that apply",
      component: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 mt-4">
            {helpOptions.map((option) => (
              <div
                key={option.id}
                className={`flex items-center px-4 py-3 rounded-lg transition-all ${
                  formData.helpNeeded.includes(option.id)
                    ? "bg-white/20 border-white"
                    : "bg-black/20 border-white/20"
                } border hover:bg-white/10 cursor-pointer`}
                onClick={() => handleCheckboxChange(option.id)}
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center mr-3 transition-all ${
                  formData.helpNeeded.includes(option.id)
                    ? "bg-white text-black"
                    : "bg-black/50 border border-white/50"
                }`}>
                  {formData.helpNeeded.includes(option.id) && (
                    <CheckCircle className="w-4 h-4" />
                  )}
                </div>
                <span className="text-white">{option.label}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-8">
            <Button
              variant="ghost"
              onClick={goToPrevStep}
              className="text-white/70 hover:text-white"
            >
              Back
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={formData.helpNeeded.length === 0}
              className="bg-white text-black hover:bg-white/90"
            >
              Submit
            </Button>
          </div>
        </div>
      )
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-gradient-to-br from-gray-900 to-black border border-white/10 text-white p-0 w-full max-w-lg mx-auto">
        <div className="relative">
          <Button 
            className="absolute right-2 top-2 p-1 h-auto w-auto bg-transparent hover:bg-white/10 text-white/70 hover:text-white rounded-full"
            onClick={onClose}
            variant="ghost"
            size="icon"
          >
            <X className="w-5 h-5" />
          </Button>
          
          <div className="p-6 md:p-8">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center">
                <span className="text-xs text-white/50 mr-2">
                  {currentStep + 1} / {steps.length}
                </span>
                <div className="w-24 h-1 bg-white/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-white"
                    style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="flex">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-white/70 hover:text-white"
                  disabled={currentStep === 0}
                  onClick={goToPrevStep}
                >
                  <ChevronUp className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-white/70 hover:text-white"
                  disabled={currentStep === steps.length - 1}
                  onClick={goToNextStep}
                >
                  <ChevronDown className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <h2 className="text-2xl font-bold mb-2">{steps[currentStep].title}</h2>
            {steps[currentStep].description && (
              <p className="text-white/70 mb-6">{steps[currentStep].description}</p>
            )}
            
            {steps[currentStep].component}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
