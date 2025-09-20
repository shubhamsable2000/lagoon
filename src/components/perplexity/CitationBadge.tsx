import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Source {
  title: string;
  url: string;
  favicon?: string;
}

interface CitationBadgeProps {
  source: Source;
  index: number;
}

export const CitationBadge = ({ source, index }: CitationBadgeProps) => {
  const handleClick = () => {
    window.open(source.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      className="h-8 px-3 text-xs font-medium hover:bg-muted/50 transition-colors flex items-center space-x-2 max-w-xs"
    >
      <span className="flex items-center space-x-2 truncate">
        {source.favicon && (
          <img 
            src={source.favicon} 
            alt="" 
            className="w-3 h-3 flex-shrink-0"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
        <span className="bg-primary text-primary-foreground rounded px-1 py-0.5 text-xs font-bold flex-shrink-0">
          {index}
        </span>
        <span className="truncate">{source.title}</span>
      </span>
      <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-60" />
    </Button>
  );
};