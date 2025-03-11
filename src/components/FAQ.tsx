
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { MessageCircle, CheckCircle2, HelpCircle, ArrowDown, Sparkle } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  icon: JSX.Element;
  category: 'general' | 'technical' | 'pricing' | 'support';
}

const FAQ = () => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'general' | 'technical' | 'pricing' | 'support'>('all');
  const [expandedFAQs, setExpandedFAQs] = useState<Set<number>>(new Set());

  const faqItems: FAQItem[] = [
    {
      question: "Is Donna a replacement for an immigration lawyer?",
      answer: "Donna is designed to provide accurate information and guidance, but for complex cases or final legal review, we recommend consulting with an immigration attorney. Donna can help you prepare and save money on initial consultations.",
      icon: <MessageCircle className="h-5 w-5 text-purple-400" />,
      category: 'general'
    },
    {
      question: "How is Donna different from ChatGPT?",
      answer: "Donna is specifically trained on immigration law, policies, and case histories with constant updates. Unlike ChatGPT, Donna doesn't provide outdated or generalized information that could jeopardize your immigration status.",
      icon: <HelpCircle className="h-5 w-5 text-blue-400" />,
      category: 'technical'
    },
    {
      question: "How up-to-date is Donna's information?",
      answer: "Donna's database is updated daily with the latest USCIS policies, immigration law changes, and processing times to ensure you receive the most current information for your situation.",
      icon: <CheckCircle2 className="h-5 w-5 text-green-400" />,
      category: 'technical'
    },
    {
      question: "Is my information secure?",
      answer: "Yes, we take privacy seriously. All conversations are encrypted, and we don't share your information with third parties. You can ask questions anonymously without creating an account.",
      icon: <CheckCircle2 className="h-5 w-5 text-amber-400" />,
      category: 'general'
    },
    {
      question: "What visa types does Donna cover?",
      answer: "Donna covers all major U.S. visa types including F-1, J-1, H-1B, L-1, O-1, EB-1, EB-2, EB-3, and family-based immigration processes like marriage-based green cards and citizenship applications.",
      icon: <MessageCircle className="h-5 w-5 text-rose-400" />,
      category: 'support'
    },
    {
      question: "How do I get started with Donna?",
      answer: "Simply click the 'Try Donna Free' button, create an account, and start asking your immigration questions. No credit card required to get started.",
      icon: <HelpCircle className="h-5 w-5 text-indigo-400" />,
      category: 'general'
    }
  ];

  const handleToggleFAQ = (index: number) => {
    const newExpanded = new Set(expandedFAQs);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedFAQs(newExpanded);
  };

  const categories = [
    { id: 'all', label: 'All Questions', color: 'bg-gray-600' },
    { id: 'general', label: 'General', color: 'bg-purple-600' },
    { id: 'technical', label: 'Technical', color: 'bg-blue-600' },
    { id: 'pricing', label: 'Pricing', color: 'bg-green-600' },
    { id: 'support', label: 'Support', color: 'bg-amber-600' }
  ];

  const filteredFAQs = faqItems.filter(
    item => activeCategory === 'all' || item.category === activeCategory
  );

  return (
    <div className="py-24 bg-[#1a1b26]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="inline-block bg-[#8b5cf6]/20 px-4 py-1 rounded-full mb-4">
            <span className="text-[#8b5cf6] text-sm font-medium flex items-center">
              <Sparkle className="h-4 w-4 mr-2" /> Frequently Asked Questions
            </span>
          </div>
          <h2 className="text-4xl font-bold text-white text-center mb-6">
            Have Questions? We've Got Answers
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Browse through our most common questions or filter by category to find the information you need.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map((category) => (
            <Button
              key={category.id}
              onClick={() => setActiveCategory(category.id as typeof activeCategory)}
              variant={activeCategory === category.id ? "default" : "secondary"}
              className={`${
                activeCategory === category.id 
                ? "bg-[#8b5cf6] hover:bg-[#7c3aed]" 
                : "bg-[#2a2b3d] hover:bg-[#3a3b4d]"
              } transition-all duration-300`}
            >
              {category.label}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {filteredFAQs.map((faq, index) => (
            <Collapsible
              key={index}
              open={expandedFAQs.has(index)}
              onOpenChange={() => handleToggleFAQ(index)}
              className={`
                transform transition-all duration-300 
                ${expandedFAQs.has(index) ? 'scale-[1.02]' : 'scale-100'}
              `}
            >
              <Card className={`
                bg-[#1e1f2e] border-gray-800 overflow-hidden
                transition-all duration-300
                ${expandedFAQs.has(index) ? 'shadow-lg shadow-[#8b5cf6]/20' : ''}
              `}>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full p-6 flex items-center justify-between text-left hover:bg-[#2a2b3d]"
                  >
                    <div className="flex items-center gap-3">
                      {faq.icon}
                      <span className="text-white font-medium">{faq.question}</span>
                    </div>
                    <ArrowDown className={`
                      h-4 w-4 text-gray-400 transition-transform duration-300
                      ${expandedFAQs.has(index) ? 'rotate-180' : ''}
                    `} />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="p-6 pt-0 text-gray-400">
                    {faq.answer}
                  </div>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
