
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeaderActionsProps } from "@/types/chat";

export const HeaderActions = ({ onNewChat }: HeaderActionsProps) => {
  return (
    <div className="md:hidden">
      <Button
        onClick={onNewChat}
        size="sm"
        className="bg-chat-primary hover:bg-chat-primary/90"
      >
        <Plus className="h-4 w-4 mr-2" />
        New Chat
      </Button>
    </div>
  );
};
