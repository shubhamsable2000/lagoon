import { X, ArrowLeft, ArrowRight, RefreshCw, ExternalLink } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";

interface BrowserPreviewProps {
  url: string;
  onClose: () => void;
}

export const BrowserPreview = ({ url, onClose }: BrowserPreviewProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleRefresh = () => {
    setIsLoading(true);
    window.open(url, 'preview-window', `
      width=${window.innerWidth / 2},
      height=${window.innerHeight},
      left=${window.innerWidth / 2},
      top=0,
      toolbar=yes,
      location=yes,
      status=yes,
      menubar=yes,
      scrollbars=yes
    `);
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
        <div className="flex-1 w-full bg-gray-100 flex items-center justify-center">
          <div className="text-center p-8">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">
              Website Preview
            </h3>
            <p className="text-gray-600 mb-6">
              Click the button below to open this website in a side window while keeping your chat visible.
            </p>
            <Button
              onClick={handleRefresh}
              className="bg-chat-primary hover:bg-chat-primary/90 text-white"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open Preview Window
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};