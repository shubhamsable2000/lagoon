
import React from 'react';
import { FileText, BookOpen, Scale, Globe, Download } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from '@/components/ui/button';

interface VideoInfoSidebarProps {
  visaType?: string;
  stage?: 'intro' | 'questions' | 'assessment';
}

export function VideoInfoSidebar({ visaType, stage = 'intro' }: VideoInfoSidebarProps) {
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
            <Button variant="outline" className="w-full mb-2 text-white/80 border-white/20 hover:bg-white/5">
              <Download className="mr-2 h-4 w-4" />
              Download O-1 Checklist
            </Button>
          </div>

          <Accordion type="multiple" className="mb-6">
            <AccordionItem value="requirements" className="border-b-0 border-t border-white/10">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center">
                  <Scale className="mr-2 h-4 w-4 text-chat-primary" />
                  <span>O-1 Requirements</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-white/70 space-y-2">
                <p>• Receipt of nationally or internationally recognized prizes/awards</p>
                <p>• Membership in associations requiring outstanding achievement</p>
                <p>• Published material about you in professional publications</p>
                <p>• Participation as a judge of others in your field</p>
                <p>• Original scientific, scholarly, or business-related contributions</p>
                <p>• Authorship of scholarly articles in professional journals</p>
                <p>• Employment in a critical or essential capacity for distinguished organizations</p>
                <p>• High salary or remuneration compared to others in the field</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="process" className="border-b-0 border-t border-white/10">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center">
                  <FileText className="mr-2 h-4 w-4 text-chat-primary" />
                  <span>Application Process</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-white/70 space-y-2">
                <p>• Secure a U.S. employer/agent sponsor</p>
                <p>• Gather evidence of extraordinary ability</p>
                <p>• Obtain consultation letter from peer group or labor organization</p>
                <p>• Sponsor files Form I-129 with USCIS</p>
                <p>• Pay filing fees ($460 standard, $2,500 premium processing)</p>
                <p>• If approved, apply for visa at U.S. consulate (if abroad)</p>
                <p>• Prepare for visa interview</p>
                <p>• Enter U.S. with approved visa</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="documents" className="border-b-0 border-t border-white/10">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center">
                  <BookOpen className="mr-2 h-4 w-4 text-chat-primary" />
                  <span>Required Documents</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-white/70 space-y-2">
                <p>• Form I-129, Petition for Nonimmigrant Worker</p>
                <p>• Consultation letter/peer group opinion</p>
                <p>• Evidence of extraordinary ability (awards, publications, etc.)</p>
                <p>• Contract between you and employer/agent</p>
                <p>• Itinerary of activities in the United States</p>
                <p>• Copy of passport valid for at least 6 months</p>
                <p>• Previous U.S. visa documentation (if applicable)</p>
                <p>• Filing fees payment receipts</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="resources" className="border-b-0 border-t border-white/10">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center">
                  <Globe className="mr-2 h-4 w-4 text-chat-primary" />
                  <span>Official Resources</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-white/70 space-y-2">
                <p>• <a href="https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement" className="text-chat-primary underline" target="_blank" rel="noopener noreferrer">USCIS O-1 Visa Page</a></p>
                <p>• <a href="https://travel.state.gov/content/travel/en/us-visas/employment/visas-members-foreign-media-press-radio.html" className="text-chat-primary underline" target="_blank" rel="noopener noreferrer">Department of State O Visa Information</a></p>
                <p>• <a href="https://www.uscis.gov/i-129" className="text-chat-primary underline" target="_blank" rel="noopener noreferrer">Form I-129 Information</a></p>
                <p>• <a href="https://www.uscis.gov/forms/filing-fees" className="text-chat-primary underline" target="_blank" rel="noopener noreferrer">USCIS Filing Fees</a></p>
                <p>• <a href="https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/forms.html" className="text-chat-primary underline" target="_blank" rel="noopener noreferrer">Visa Application Forms</a></p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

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

          <Accordion type="multiple" className="mb-6">
            <AccordionItem value="overview" className="border-b-0 border-t border-white/10">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center">
                  <BookOpen className="mr-2 h-4 w-4 text-chat-primary" />
                  <span>O-1 Visa Overview</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-white/70 space-y-2">
                <p>The O-1 visa is for individuals who possess extraordinary ability in the sciences, arts, education, business, or athletics, or who have demonstrated a record of extraordinary achievement in the motion picture and television industry.</p>
                <p className="mt-2">O-1A: For individuals with extraordinary ability in sciences, education, business, or athletics.</p>
                <p className="mt-2">O-1B: For individuals with extraordinary ability in the arts or extraordinary achievement in the motion picture or television industry.</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="criteria" className="border-b-0 border-t border-white/10">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center">
                  <Scale className="mr-2 h-4 w-4 text-chat-primary" />
                  <span>Eligibility Criteria</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-white/70 space-y-2">
                <p>To qualify for an O-1 visa, you must meet at least 3 of the following criteria:</p>
                <p>• Received nationally or internationally recognized prizes or awards</p>
                <p>• Member of associations requiring outstanding achievement</p>
                <p>• Published material about you in professional publications</p>
                <p>• Judged the work of others in your field</p>
                <p>• Made original scientific, scholarly, or business-related contributions</p>
                <p>• Authored scholarly articles in professional journals</p>
                <p>• Employed in a critical capacity at distinguished organizations</p>
                <p>• Commanded a high salary in your field</p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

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

        <Accordion type="multiple" className="mb-6">
          <AccordionItem value="sources" className="border-b-0 border-t border-white/10">
            <AccordionTrigger className="hover:no-underline py-3">
              <div className="flex items-center">
                <BookOpen className="mr-2 h-4 w-4 text-chat-primary" />
                <span>Legal Sources</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-sm text-white/70 space-y-2">
              <p>• USCIS Policy Manual</p>
              <p>• Immigration and Nationality Act (INA)</p>
              <p>• Board of Immigration Appeals Decisions</p>
              <p>• Federal Court Decisions on Immigration</p>
              <p>• Department of State Visa Bulletins</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="regulations" className="border-b-0 border-t border-white/10">
            <AccordionTrigger className="hover:no-underline py-3">
              <div className="flex items-center">
                <Scale className="mr-2 h-4 w-4 text-chat-primary" />
                <span>Key Regulations</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-sm text-white/70 space-y-2">
              <p>• 8 CFR - Code of Federal Regulations</p>
              <p>• USCIS Forms and Filing Requirements</p>
              <p>• Employment Authorization Rules</p>
              <p>• Family-Based Immigration Processes</p>
              <p>• Naturalization Requirements</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="resources" className="border-b-0 border-t border-white/10">
            <AccordionTrigger className="hover:no-underline py-3">
              <div className="flex items-center">
                <Globe className="mr-2 h-4 w-4 text-chat-primary" />
                <span>Additional Resources</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-sm text-white/70 space-y-2">
              <p>• American Immigration Lawyers Association</p>
              <p>• Immigration Legal Resource Center</p>
              <p>• National Immigration Law Center</p>
              <p>• Immigrant Legal Resource Center</p>
              <p>• State Bar Association Resources</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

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
