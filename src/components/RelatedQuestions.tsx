import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RelatedQuestionsProps {
  currentQuestion: string;
  onQuestionSelect: (question: string) => void;
}

export const RelatedQuestions = ({ currentQuestion, onQuestionSelect }: RelatedQuestionsProps) => {
  // This function generates related questions based on the current question
  const getRelatedQuestions = (question: string): string[] => {
    const visaRelatedQuestions = {
      "visa denial": [
        "What are the most common reasons for visa denial in the U.S",
        "How long does it typically take to process a U.S. visa",
        "What documents are required for a U.S. tourist visa",
        "Are there any expedited visa options for urgent travel to the U.S",
        "How can I check the current wait times for U.S. visa interviews"
      ],
      "visa process": [
        "How long does it typically take to process a U.S. visa",
        "What documents are required for a U.S. tourist visa",
        "Are there any expedited visa options for urgent travel to the U.S",
        "How can I check the current wait times for U.S. visa interviews",
        "What is the visa application fee?"
      ],
      "default": [
        "What are the requirements for extending my current visa status?",
        "Can I work while being on my current visa status?",
        "How can I change my visa status?",
        "What happens if my visa expires?",
        "How can I maintain my visa status?"
      ]
    };

    const lowerQuestion = question.toLowerCase();
    if (lowerQuestion.includes("denial") || lowerQuestion.includes("denied")) {
      return visaRelatedQuestions["visa denial"];
    } else if (lowerQuestion.includes("process") || lowerQuestion.includes("time")) {
      return visaRelatedQuestions["visa process"];
    }
    return visaRelatedQuestions["default"];
  };

  const relatedQuestions = getRelatedQuestions(currentQuestion);

  return (
    <div className="w-full max-w-full space-y-3 py-4">
      <h3 className="text-chat-foreground font-medium flex items-center gap-2 px-4 text-base">
        Related
      </h3>
      <div className="space-y-2">
        {relatedQuestions.map((question, index) => (
          <Button
            key={index}
            variant="ghost"
            className="w-full justify-between text-left bg-black/40 backdrop-blur-xl border border-white/10 hover:bg-chat-primary/20 group px-4 h-auto min-h-[2.5rem] py-2"
            onClick={() => onQuestionSelect(question)}
          >
            <span className="text-chat-foreground text-sm leading-normal whitespace-normal text-left line-clamp-2 flex-1 pr-3">
              {question}
            </span>
            <Plus className="w-5 h-5 shrink-0 text-chat-primary" />
          </Button>
        ))}
      </div>
    </div>
  );
};