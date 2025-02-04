
import { ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollButtonsProps } from "@/types/chat";

export const ScrollButtons = ({ 
  showScrollUp, 
  showScrollDown, 
  onScrollTop, 
  onScrollBottom 
}: ScrollButtonsProps) => {
  return (
    <div className="fixed right-4 bottom-24 space-y-2 z-50">
      {showScrollUp && (
        <Button
          variant="secondary"
          size="icon"
          onClick={onScrollTop}
          className="rounded-full shadow-lg bg-chat-primary hover:bg-chat-primary/90 w-10 h-10 transition-all duration-200 ease-in-out"
        >
          <ArrowUp className="h-5 w-5 text-white" />
        </Button>
      )}
      {showScrollDown && (
        <Button
          variant="secondary"
          size="icon"
          onClick={onScrollBottom}
          className="rounded-full shadow-lg bg-chat-primary hover:bg-chat-primary/90 w-10 h-10 transition-all duration-200 ease-in-out"
        >
          <ArrowDown className="h-5 w-5 text-white" />
        </Button>
      )}
    </div>
  );
};
