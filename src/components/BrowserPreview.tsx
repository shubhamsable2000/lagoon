import React from 'react';
import { X } from 'lucide-react';
import { Button } from './ui/button';

interface BrowserPreviewProps {
  url: string;
  onClose: () => void;
}

export const BrowserPreview = ({ url, onClose }: BrowserPreviewProps) => {
  return (
    <div className="fixed right-0 top-0 h-screen w-1/3 bg-chat-background border-l border-gray-800 shadow-xl z-50">
      <div className="flex items-center justify-between p-2 bg-chat-secondary border-b border-gray-800">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <p className="text-sm text-gray-400 truncate">{url}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="hover:bg-gray-800"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <iframe
        src={url}
        className="w-full h-[calc(100vh-40px)]"
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
      />
    </div>
  );
};