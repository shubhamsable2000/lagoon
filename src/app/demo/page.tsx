"use client";

import { Plan } from "@/components/tool-ui/plan";

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Tool UI Components Demo
          </h1>
          <p className="text-slate-600">
            Interactive components for AI chat interfaces
          </p>
        </div>

        {/* Immigration Plan Example */}
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Immigration Application Plan
          </h2>
          <Plan
            id="plan-h1b"
            title="H-1B Visa Application Process"
            description="Step-by-step guide for your H-1B visa application"
            todos={[
              {
                id: "1",
                label: "Verify employer sponsorship",
                status: "completed",
                description:
                  "Confirmed that your employer is willing to sponsor your H-1B visa and has the necessary documentation.",
              },
              {
                id: "2",
                label: "Gather required documents",
                status: "completed",
                description:
                  "Collected passport, educational credentials, employment verification letters, and job offer letter.",
              },
              {
                id: "3",
                label: "File Labor Condition Application (LCA)",
                status: "in_progress",
                description:
                  "Employer is filing LCA with Department of Labor. This typically takes 7-14 business days for certification.",
              },
              {
                id: "4",
                label: "Submit Form I-129 petition",
                status: "pending",
                description:
                  "Once LCA is certified, employer will file I-129 petition with USCIS.",
              },
              {
                id: "5",
                label: "Wait for USCIS decision",
                status: "pending",
              },
              {
                id: "6",
                label: "Schedule visa interview (if abroad)",
                status: "pending",
                description:
                  "If you're outside the US, you'll need to schedule a visa interview at a US consulate.",
              },
              {
                id: "7",
                label: "Receive visa stamp and enter US",
                status: "pending",
              },
            ]}
          />
        </div>

        {/* Feature Implementation Plan Example */}
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Feature Implementation Plan
          </h2>
          <Plan
            id="plan-comprehensive"
            title="Authentication System Implementation"
            description="Step-by-step guide for implementing the new authentication system"
            todos={[
              {
                id: "1",
                label: "Review existing auth flow",
                status: "completed",
                description:
                  "Analyzed current session-based auth and identified pain points",
              },
              {
                id: "2",
                label: "Design new token structure",
                status: "completed",
                description:
                  "Created JWT schema with access/refresh token separation",
              },
              {
                id: "3",
                label: "Implement JWT middleware",
                status: "in_progress",
                description:
                  "Adding token validation and refresh logic to API routes",
              },
              {
                id: "4",
                label: "Add refresh token logic",
                status: "pending",
              },
              {
                id: "5",
                label: "Update user model",
                status: "pending",
              },
              {
                id: "6",
                label: "Write integration tests",
                status: "pending",
                description: "Cover auth flows, token expiry, and edge cases",
              },
              {
                id: "7",
                label: "Update API documentation",
                status: "pending",
              },
              {
                id: "8",
                label: "Deploy to staging",
                status: "pending",
              },
            ]}
          />
        </div>

        {/* Green Card Plan Example */}
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Green Card Application Timeline
          </h2>
          <Plan
            id="plan-greencard"
            title="EB-2 Green Card Process"
            description="Employment-based second preference green card application"
            todos={[
              {
                id: "1",
                label: "PERM Labor Certification",
                status: "completed",
                description:
                  "Department of Labor certified the PERM application after recruitment process.",
              },
              {
                id: "2",
                label: "I-140 Immigrant Petition",
                status: "completed",
                description:
                  "USCIS approved the I-140 petition filed by employer.",
              },
              {
                id: "3",
                label: "Wait for priority date",
                status: "in_progress",
                description:
                  "Your priority date is March 2023. Current processing dates are advancing. Check the Visa Bulletin monthly.",
              },
              {
                id: "4",
                label: "File I-485 Adjustment of Status",
                status: "pending",
                description:
                  "Once your priority date becomes current, file I-485 along with I-765 (EAD) and I-131 (Advance Parole).",
              },
              {
                id: "5",
                label: "Biometrics appointment",
                status: "pending",
              },
              {
                id: "6",
                label: "Interview (if required)",
                status: "pending",
              },
              {
                id: "7",
                label: "Receive green card",
                status: "pending",
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

