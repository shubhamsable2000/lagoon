
import React, { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface RoadmapGeneratorProps {
  visaType: string;
}

const RoadmapGenerator = ({ visaType }: RoadmapGeneratorProps) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time for the roadmap generation
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full bg-gray-800" />
        <Skeleton className="h-20 w-full bg-gray-800" />
        <Skeleton className="h-64 w-full bg-gray-800" />
        <Skeleton className="h-32 w-full bg-gray-800" />
      </div>
    );
  }

  const renderO1Roadmap = () => (
    <div className="text-white animate-fade-in">
      <h2 className="text-2xl font-bold mb-3">O-1 Visa Roadmap</h2>
      <p className="text-gray-400 mb-6">
        The O-1 visa is for individuals with extraordinary ability or achievement in their field.
        Here's a comprehensive roadmap to help you navigate the application process:
      </p>

      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-blue-400">Phase 1: Eligibility Assessment</h3>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-4">
          <h4 className="font-medium mb-2">1. Determine your category:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>O-1A: For individuals with extraordinary ability in sciences, education, business, or athletics</li>
            <li>O-1B: For individuals with extraordinary achievement in arts, motion picture, or television industry</li>
          </ul>
        </div>
        
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
          <h4 className="font-medium mb-2">2. Evaluate your qualifications against the criteria:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>For O-1A: Meet at least 3 of 8 criteria (national/international awards, membership in prestigious associations, publications, etc.)</li>
            <li>For O-1B: Show distinction through critical recognition, high salary/compensation, lead/starring roles, etc.</li>
          </ul>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-yellow-400">Phase 2: Preparation</h3>
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-4">
          <h4 className="font-medium mb-2">1. Find a sponsor/petitioner:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>U.S. employer</li>
            <li>U.S. agent</li>
            <li>Foreign employer through a U.S. agent</li>
          </ul>
        </div>
        
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
          <h4 className="font-medium mb-2">2. Gather evidence demonstrating extraordinary ability:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>Awards and recognition</li>
            <li>Published material about you</li>
            <li>Membership in associations requiring outstanding achievement</li>
            <li>Letters of recommendation from experts in your field</li>
            <li>High salary evidence</li>
            <li>Commercial success (for O-1B)</li>
          </ul>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-green-400">Phase 3: Application Process</h3>
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-4">
          <h4 className="font-medium mb-2">1. File Form I-129:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>Petition for Nonimmigrant Worker</li>
            <li>Submit with all supporting documents</li>
            <li>Pay filing fee ($460)</li>
          </ul>
        </div>
        
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
          <h4 className="font-medium mb-2">2. Complete visa interview:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>After I-129 approval, complete DS-160 form</li>
            <li>Pay visa application fee</li>
            <li>Schedule and attend visa interview at U.S. embassy/consulate</li>
          </ul>
        </div>
      </div>

      <div className="mb-2">
        <h3 className="text-xl font-semibold mb-3 text-purple-400">Phase 4: Post-Approval</h3>
        <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
          <h4 className="font-medium mb-2">Maintain Status:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>Initial validity: Up to 3 years</li>
            <li>Extensions: 1-year increments with no maximum limit</li>
            <li>Work only for the petitioning employer/agent</li>
            <li>File amended petition for material changes in employment</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10 pt-4">
        <p className="text-sm text-gray-400">
          Note: Processing times vary based on USCIS workload and premium processing options.
          Consult with an immigration attorney for personalized guidance.
        </p>
      </div>
    </div>
  );

  const renderH1BRoadmap = () => (
    <div className="text-white animate-fade-in">
      <h2 className="text-2xl font-bold mb-3">H-1B Visa Roadmap</h2>
      <p className="text-gray-400 mb-6">
        The H-1B visa is for professionals in specialty occupations requiring a bachelor's degree or equivalent.
        Here's your roadmap through the application process:
      </p>

      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-blue-400">Phase 1: Eligibility Assessment</h3>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
          <h4 className="font-medium mb-2">Verify eligibility:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>Specialty occupation requiring bachelor's degree or higher</li>
            <li>Have required degree or equivalent experience (3 years experience = 1 year education)</li>
            <li>Job must normally require degree in the specific field</li>
            <li>Employer willing to sponsor and pay prevailing wage</li>
          </ul>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-yellow-400">Phase 2: Employer Preparation</h3>
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-4">
          <h4 className="font-medium mb-2">1. Labor Condition Application (LCA):</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>Employer obtains prevailing wage determination</li>
            <li>Employer files LCA with Department of Labor</li>
            <li>Certification takes approximately 7 business days</li>
          </ul>
        </div>
        
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
          <h4 className="font-medium mb-2">2. H-1B Registration (annual lottery):</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>Registration period: Usually March 1-18 each year</li>
            <li>Pay $10 registration fee per beneficiary</li>
            <li>Wait for lottery results (typically announced late March)</li>
          </ul>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3 text-green-400">Phase 3: Petition Process</h3>
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-4">
          <h4 className="font-medium mb-2">If selected in lottery:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>Employer files I-129 petition with USCIS within 90-day filing period (April-June)</li>
            <li>Include certified LCA and supporting documentation</li>
            <li>Pay filing fees ($460 base fee, $500 ACWIA fee, $4,000 Public Law fee if applicable)</li>
            <li>Optional premium processing ($2,500) for 15-day processing</li>
          </ul>
        </div>
        
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
          <h4 className="font-medium mb-2">Consular processing (if outside U.S.):</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>After I-129 approval, complete DS-160 form</li>
            <li>Pay visa application fee ($190)</li>
            <li>Schedule and attend visa interview</li>
          </ul>
        </div>
      </div>

      <div className="mb-2">
        <h3 className="text-xl font-semibold mb-3 text-purple-400">Phase 4: Employment Period</h3>
        <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
          <h4 className="font-medium mb-2">Maintain Status:</h4>
          <ul className="list-disc list-inside space-y-2 text-gray-300 ml-2">
            <li>Initial period: Up to 3 years</li>
            <li>Maximum stay: 6 years (extensions beyond possible in certain circumstances)</li>
            <li>H-1B portability allows changing employers</li>
            <li>Dependent family members eligible for H-4 status</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10 pt-4">
        <p className="text-sm text-gray-400">
          Important: H-1B visas are subject to annual caps (65,000 regular + 20,000 U.S. advanced degree exemption).
          Cap-exempt employers include higher education institutions, related nonprofit entities, and nonprofit/government research organizations.
        </p>
      </div>
    </div>
  );

  return (
    <div className="h-full overflow-y-auto">
      <div className="border border-white/10 rounded-lg overflow-hidden mb-4">
        <img 
          src="/lovable-uploads/40483f0e-5cc7-4057-a2cc-a116c24d6a68.png" 
          alt="Visa roadmap visualization" 
          className="w-full object-cover"
        />
      </div>

      {visaType === "O-1" && renderO1Roadmap()}
      {visaType === "H-1B" && renderH1BRoadmap()}
    </div>
  );
};

export default RoadmapGenerator;
