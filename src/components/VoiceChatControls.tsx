
import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface VoiceChatControlsProps {
  isProcessing: boolean;
  isConnecting?: boolean;
  isSpeaking?: boolean;
  onStart: () => void;
  onStop: () => void;
  onVolumeChange?: (volume: number) => void;
}

export function VoiceChatControls({
  isProcessing,
  isConnecting = false,
  isSpeaking = false,
  onStart,
  onStop,
  onVolumeChange
}: VoiceChatControlsProps) {
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  
  // Apply volume change
  useEffect(() => {
    if (onVolumeChange) {
      onVolumeChange(volume);
    }
  }, [volume, onVolumeChange]);

  return (
    <div className="flex items-center space-x-2">
      <div className="relative">
        {onVolumeChange && (
          <Button
            variant="ghost"
            size="icon"
            className="text-white relative"
            onClick={() => setShowVolumeSlider(!showVolumeSlider)}
          >
            {volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </Button>
        )}
        
        {showVolumeSlider && onVolumeChange && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-900 p-2 rounded-md shadow-lg w-32 z-50">
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={e => setVolume(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        )}
      </div>
      
      <Button
        onClick={isProcessing ? onStop : onStart}
        disabled={isConnecting}
        className={cn(
          "rounded-full w-12 h-12 flex items-center justify-center",
          isProcessing 
            ? "bg-red-500 hover:bg-red-600" 
            : "bg-green-500 hover:bg-green-600",
          isConnecting && "opacity-50 cursor-not-allowed"
        )}
      >
        {isProcessing ? (
          <MicOff size={20} className="text-white" />
        ) : (
          <Mic size={20} className="text-white" />
        )}
      </Button>

      {isProcessing && (
        <div className={cn(
          "text-xs px-3 py-1.5 rounded-full",
          isSpeaking 
            ? "bg-blue-500/30 text-blue-100 animate-pulse" 
            : "bg-green-500/30 text-green-100"
        )}>
          {isSpeaking ? "Donna is speaking..." : "Listening..."}
        </div>
      )}
    </div>
  );
}
