import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

interface AttorneyConsultationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AttorneyConsultationModal({ open, onOpenChange }: AttorneyConsultationModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    reason: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate form submission
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Consultation Request Submitted",
        description: "We'll contact you within 24 hours to schedule your consultation.",
      });
      
      // Reset form
      setFormData({ name: '', email: '', phone: '', reason: '' });
      onOpenChange(false);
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

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const reasonExamples = [
    "How to get O-1 visa",
    "Fastest way to get green card",
    "H-1B visa questions",
    "Immigration document review",
    "Family-based immigration",
    "Employment-based immigration"
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white text-black max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-black">
            Schedule Free Attorney Consultation
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-black font-medium">
              Full Name
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="bg-white border-gray-300 text-black"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-black font-medium">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="bg-white border-gray-300 text-black"
              placeholder="Enter your email address"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-black font-medium">
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              className="bg-white border-gray-300 text-black"
              placeholder="Enter your phone number"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-black font-medium">
              Reason for Consultation
            </Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => handleInputChange('reason', e.target.value)}
              className="bg-white border-gray-300 text-black min-h-[100px]"
              placeholder="e.g., How to get O-1 visa, Fastest way to get green card, H-1B questions..."
              required
            />
            <div className="text-sm text-gray-600">
              <p className="mb-1">Common topics:</p>
              <div className="flex flex-wrap gap-1">
                {reasonExamples.map((example, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleInputChange('reason', example)}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-black px-2 py-1 rounded transition-colors"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-gray-300 text-black hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-black text-white hover:bg-gray-800"
            >
              {isSubmitting ? 'Submitting...' : 'Schedule Consultation'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}