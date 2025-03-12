
import { Bot, Search, Mic, Volume2 } from "lucide-react";

interface DonnaAvatarProps {
  state: "idle" | "listening" | "searching" | "speaking";
  size?: "sm" | "md" | "lg";
  showStatus?: boolean;
}

export const DonnaAvatar = ({ 
  state, 
  size = "sm", 
  showStatus = true 
}: DonnaAvatarProps) => {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12"
  };
  
  const iconSizeClasses = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-7 h-7"
  };

  return (
    <div className="relative">
      <div className={`${sizeClasses[size]} rounded-full bg-primary flex items-center justify-center ${
        state !== "idle" ? "animate-pulse" : ""
      }`}>
        {state === "idle" && <Bot className={`${iconSizeClasses[size]} text-primary-foreground`} />}
        {state === "listening" && <Mic className={`${iconSizeClasses[size]} text-primary-foreground animate-bounce`} />}
        {state === "searching" && <Search className={`${iconSizeClasses[size]} text-primary-foreground animate-spin`} />}
        {state === "speaking" && <Volume2 className={`${iconSizeClasses[size]} text-primary-foreground animate-pulse`} />}
      </div>
      {showStatus && state !== "idle" && (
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
