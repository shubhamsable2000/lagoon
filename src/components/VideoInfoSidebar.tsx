
import React from 'react';
import { FileText, Download, ExternalLink } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from '@/components/ui/button';

interface VideoInfoSidebarProps {
  visaType?: string;
  stage?: 'intro' | 'questions' | 'assessment';
  resources?: {
    title: string;
    description?: string;
    url?: string;
    downloadable?: boolean;
  }[];
}

export function VideoInfoSidebar({ visaType, stage = 'intro', resources = [] }: VideoInfoSidebarProps) {
  const renderContent = () => {
    // If we're in the assessment stage and have a visa type, show specific resources
    if (stage === 'assessment' && visaType === 'O-1') {
      return (
        <>
          <h3 className="text-lg font-semibold mb-4">O-1 Visa Resources</h3>
          
          <div className="mb-6">
            <p className="text-white/70 mb-4">
              Based on your consultation, here are key resources for your O-1 visa application.
            </p>
            <Button variant="outline" className="w-full mb-2 text-chat-primary border-chat-primary/30 hover:bg-chat-primary/10">
              <FileText className="mr-2 h-4 w-4" />
              Save consultation recording
            </Button>
            
            {resources.length > 0 ? (
              <div className="mt-4 space-y-2">
                {resources.map((resource, index) => (
                  <div key={index} className="p-3 border border-white/10 rounded-md bg-white/5 hover:bg-white/10 transition-colors">
                    <h4 className="font-medium text-chat-primary">{resource.title}</h4>
                    {resource.description && (
                      <p className="text-sm text-white/70 mt-1">{resource.description}</p>
                    )}
                    <div className="mt-2 flex gap-2">
                      {resource.url && (
                        <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" asChild>
                          <a href={resource.url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="mr-1 h-3 w-3" />
                            View
                          </a>
                        </Button>
                      )}
                      {resource.downloadable && (
                        <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
                          <Download className="mr-1 h-3 w-3" />
                          Download
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Button variant="outline" className="w-full mb-2 text-white/80 border-white/20 hover:bg-white/5">
                <Download className="mr-2 h-4 w-4" />
                Download O-1 Checklist
              </Button>
            )}
          </div>

          <div className="mt-6 p-3 border border-chat-primary/20 rounded-md bg-chat-primary/5">
            <h4 className="font-medium mb-2 text-chat-primary">Next Steps</h4>
            <ul className="text-sm text-white/70 space-y-2">
              <li>• Gather evidence of your extraordinary ability</li>
              <li>• Identify potential U.S. sponsors</li>
              <li>• Contact relevant peer groups for consultation letters</li>
              <li>• Consider consulting an immigration attorney</li>
            </ul>
          </div>
        </>
      );
    }
    
    // During questions stage for O-1
    if (stage === 'questions' && visaType === 'O-1') {
      return (
        <>
          <h3 className="text-lg font-semibold mb-4">O-1 Visa Consultation</h3>
          
          <div className="mb-6">
            <p className="text-white/70 mb-4">
              Donna is assessing your eligibility for an O-1 visa for individuals with extraordinary ability. Please answer her questions honestly for an accurate assessment.
            </p>
            <Button variant="outline" className="w-full mb-2 text-chat-primary border-chat-primary/30 hover:bg-chat-primary/10">
              <FileText className="mr-2 h-4 w-4" />
              Save consultation recording
            </Button>
          </div>

          <div className="mt-6 p-3 border border-chat-primary/20 rounded-md bg-chat-primary/5">
            <h4 className="font-medium mb-2 text-chat-primary">Consultation Tips</h4>
            <ul className="text-sm text-white/70 space-y-2">
              <li>• Answer questions with specific examples when possible</li>
              <li>• Mention any awards or recognition you've received</li>
              <li>• Include details about publications or media coverage</li>
              <li>• Be honest about your qualifications and achievements</li>
            </ul>
          </div>
        </>
      );
    }
    
    // Default sidebar content (intro stage)
    return (
      <>
        <h3 className="text-lg font-semibold mb-4">Consultation Information</h3>
        
        <div className="mb-6">
          <p className="text-white/70 mb-4">
            Your video consultation with Donna AI connects you with a legal assistant trained in immigration law. All information is confidential and secure.
          </p>
          <Button variant="outline" className="w-full mb-2 text-chat-primary border-chat-primary/30 hover:bg-chat-primary/10">
            <FileText className="mr-2 h-4 w-4" />
            Save consultation recording
          </Button>
        </div>

        <div className="mt-6 p-3 border border-chat-primary/20 rounded-md bg-chat-primary/5">
          <h4 className="font-medium mb-2 text-chat-primary">Consultation Tips</h4>
          <ul className="text-sm text-white/70 space-y-2">
            <li>• Tell Donna what visa you're interested in (e.g., "O-1", "H-1B")</li>
            <li>• Ask specific questions about eligibility requirements</li>
            <li>• Share relevant details about your background</li>
            <li>• Be prepared to answer follow-up questions</li>
          </ul>
        </div>
      </>
    );
  };

  return (
    <div className="h-full w-72 border-l border-chat-accent/10 bg-black/95 backdrop-blur-lg text-white overflow-y-auto p-4">
      {renderContent()}
    </div>
  );
}
