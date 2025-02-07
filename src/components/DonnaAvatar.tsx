
import { Bot, Search, Mic, SpeakerWave } from "lucide-react";

interface DonnaAvatarProps {
  state: "idle" | "listening" | "searching" | "speaking";
}

export const DonnaAvatar = ({ state }: DonnaAvatarProps) => {
  return (
    <div className="relative">
      <div className={`w-8 h-8 rounded-full bg-primary flex items-center justify-center ${
        state !== "idle" ? "animate-pulse" : ""
      }`}>
        {state === "idle" && <Bot className="w-5 h-5 text-primary-foreground" />}
        {state === "listening" && <Mic className="w-5 h-5 text-primary-foreground animate-bounce" />}
        {state === "searching" && <Search className="w-5 h-5 text-primary-foreground animate-spin" />}
        {state === "speaking" && <SpeakerWave className="w-5 h-5 text-primary-foreground animate-pulse" />}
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
