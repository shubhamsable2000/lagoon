
import React from 'react';
import { FileText, BookOpen, Scale, Globe } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from '@/components/ui/button';

export function VideoInfoSidebar() {
  return (
    <div className="h-full w-72 border-l border-chat-accent/10 bg-black/95 backdrop-blur-lg text-white overflow-y-auto p-4">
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
          <li>• Have your documents ready for reference</li>
          <li>• Speak clearly and at a normal pace</li>
          <li>• Ask specific questions for best results</li>
          <li>• Allow time for Donna to process complex questions</li>
        </ul>
      </div>
    </div>
  );
}
