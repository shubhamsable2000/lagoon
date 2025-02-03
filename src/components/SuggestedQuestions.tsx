import { MessageSquare, XOctagon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SuggestedQuestionsProps {
  onQuestionSelect: (question: string) => void;
  onDismiss: () => void;
}

export const SuggestedQuestions = ({ onQuestionSelect, onDismiss }: SuggestedQuestionsProps) => {
  const commonQuestions = [
    "What are the requirements for extending my current visa status?",
    "Can I work while being on my current visa status?"
  ];

  return (
    <div className="bg-black/40 backdrop-blur-xl rounded-lg p-4 mb-4 border border-white/10">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-chat-primary" />
          <span className="text-chat-foreground font-medium">Suggested Questions</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onDismiss}
          className="hover:bg-chat-primary/20"
        >
          <XOctagon className="w-5 h-5 text-chat-muted-foreground" />
        </Button>
      </div>
      <div className="space-y-2">
        {commonQuestions.map((question, index) => (
          <Button
            key={index}
            variant="outline"
            className="w-full justify-start text-left bg-black/20 hover:bg-chat-primary/20 hover:text-chat-foreground border-white/10"
            onClick={() => onQuestionSelect(question)}
          >
            {question}
          </Button>
        ))}
      </div>
    </div>
  );
};