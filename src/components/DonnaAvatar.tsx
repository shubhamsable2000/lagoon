
import { Bot, Search, Mic, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DonnaAvatarProps {
  state: "idle" | "listening" | "searching" | "speaking";
  className?: string; // Add optional className prop
}

export const DonnaAvatar = ({ state, className }: DonnaAvatarProps) => {
  return (
    <div className="relative">
      <div className={cn(`w-8 h-8 rounded-full bg-primary flex items-center justify-center ${
        state !== "idle" ? "animate-pulse" : ""
      }`, className)}>
        {state === "idle" && <Bot className="w-5 h-5 text-primary-foreground" />}
        {state === "listening" && <Mic className="w-5 h-5 text-primary-foreground animate-bounce" />}
        {state === "searching" && <Search className="w-5 h-5 text-primary-foreground animate-spin" />}
        {state === "speaking" && <Volume2 className="w-5 h-5 text-primary-foreground animate-pulse" />}
      </div>
      {state !== "idle" && (
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="text-xs text-primary animate-pulse">
            {state === "listening" && "Listening..."}
            {state === "searching" && "Processing..."}
            {state === "speaking" && "Speaking..."}
          </span>
        </div>
      )}
    </div>
  );
};
