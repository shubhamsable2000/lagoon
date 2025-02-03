import { X, ArrowLeft, ArrowRight, RefreshCw, ExternalLink } from "lucide-react";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";

interface BrowserPreviewProps {
  url: string;
  onClose: () => void;
}

export const BrowserPreview = ({ url, onClose }: BrowserPreviewProps) => {
  const [iframeError, setIframeError] = useState(false);

  useEffect(() => {
    setIframeError(false);
  }, [url]);

  const handleIframeError = () => {
    setIframeError(true);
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
            <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
              <RefreshCw className="h-4 w-4" />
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
          {iframeError ? (
            <div className="flex flex-col items-center justify-center h-full bg-gray-100 text-gray-800 p-8">
              <p className="text-lg mb-4 text-center">
                This website cannot be displayed in the preview window due to security restrictions.
              </p>
              <Button
                onClick={() => window.open(url, '_blank')}
                className="bg-chat-primary hover:bg-chat-primary/90 text-white"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open in New Tab
              </Button>
            </div>
          ) : (
            <iframe
              src={url}
              className="w-full h-full border-none"
              sandbox="allow-scripts allow-same-origin allow-forms"
              title="Website Preview"
              onError={handleIframeError}
            />
          )}
        </div>
      </div>
    </div>
  );
};