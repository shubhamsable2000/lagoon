import { X, ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";

interface BrowserPreviewProps {
  url: string;
  onClose: () => void;
}

export const BrowserPreview = ({ url, onClose }: BrowserPreviewProps) => {
  const [isLoading, setIsLoading] = useState(false);

  // Use a proxy service to bypass X-Frame-Options
  const getProxiedUrl = (originalUrl: string) => {
    // Using allorigins.win as a CORS proxy
    return `https://api.allorigins.win/raw?url=${encodeURIComponent(originalUrl)}`;
  };

  const handleRefresh = () => {
    setIsLoading(true);
    // Reload the iframe
    const iframe = document.getElementById('preview-iframe') as HTMLIFrameElement;
    if (iframe) {
      iframe.src = getProxiedUrl(url);
    }
    setIsLoading(false);
  };

  return (
    <div className="fixed top-0 right-0 w-1/2 h-screen bg-black/95 border-l border-white/10 shadow-xl animate-slide-up">
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-2 bg-chat-background border-b border-white/10">
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-gray-400 hover:text-white"
              onClick={handleRefresh}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          <div className="flex-1 mx-4">
            <div className="bg-black/40 rounded-md px-3 py-1.5 text-sm text-gray-300 truncate">
              {url}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex-1 w-full bg-white">
          <iframe
            id="preview-iframe"
            src={getProxiedUrl(url)}
            className="w-full h-full border-none"
            sandbox="allow-scripts allow-same-origin allow-forms"
            title="Website Preview"
          />
        </div>
      </div>
    </div>
  );
};