
import React from 'react';
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface VoiceChatControlsProps {
  isProcessing: boolean;
  onStart: () => void;
  onStop: () => void;
  className?: string;
  disabled?: boolean;
  isConnecting?: boolean;
}

export const VoiceChatControls = ({
  isProcessing,
  onStart,
  onStop,
  className,
  disabled = false,
  isConnecting = false
}: VoiceChatControlsProps) => {
  const handleClick = () => {
    if (isProcessing) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <Button
      onClick={handleClick}
      disabled={disabled || isConnecting}
      className={cn(
        "rounded-full p-3 flex items-center justify-center transition-all",
        isProcessing ? "bg-red-500 hover:bg-red-600" : "bg-green-600 hover:bg-green-700",
        (disabled || isConnecting) && "opacity-50 cursor-not-allowed",
        className
      )}
      style={{
        width: "48px",
        height: "48px"
      }}
    >
      {isConnecting ? (
        <Loader2 size={20} className="text-white animate-spin" />
      ) : isProcessing ? (
        <MicOff size={20} className="text-white" />
      ) : (
        <Mic size={20} className="text-white" />
      )}
    </Button>
  );
};
