"use client";

import { useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type OnboardingValues = {
  countryOfOrigin: string;
  currentStatus: string;
};

type StatusOption = {
  category: string;
  label: string;
};

const STATUS_OPTIONS: StatusOption[] = [
  { category: "Common", label: "F-1 – Academic student" },
  { category: "Common", label: "H-1B – Specialty occupation" },
  { category: "Common", label: "B-1/B-2 – Combined visitor" },
  { category: "Common", label: "O-1 – Extraordinary ability" },
  { category: "Common", label: "Green Card (LPR) – Status, not a visa" },
  { category: "Common", label: "Outside the U.S." },
  { category: "Common", label: "OPT / STEM OPT – Work authorization, not a visa" },
  { category: "Common", label: "ESTA – Travel authorization, not a visa" },
  { category: "Student & Exchange Visas", label: "F-1 – Academic student" },
  { category: "Student & Exchange Visas", label: "F-2 – Dependent of F-1" },
  { category: "Student & Exchange Visas", label: "M-1 – Vocational student" },
  { category: "Student & Exchange Visas", label: "M-2 – Dependent of M-1" },
  { category: "Student & Exchange Visas", label: "J-1 – Exchange visitor" },
  { category: "Student & Exchange Visas", label: "J-2 – Dependent of J-1" },
  { category: "Temporary Work Visas", label: "H-1B – Specialty occupation" },
  { category: "Temporary Work Visas", label: "H-1B1 – Chile/Singapore specialty occupation" },
  { category: "Temporary Work Visas", label: "H-2A – Temporary agricultural worker" },
  { category: "Temporary Work Visas", label: "H-2B – Temporary non-agricultural worker" },
  { category: "Temporary Work Visas", label: "H-3 – Trainee or special education visitor" },
  { category: "Temporary Work Visas", label: "L-1A – Intracompany transferee (manager/executive)" },
  { category: "Temporary Work Visas", label: "L-1B – Intracompany transferee (specialized knowledge)" },
  { category: "Temporary Work Visas", label: "O-1 – Extraordinary ability" },
  { category: "Temporary Work Visas", label: "O-2 – Support staff for O-1" },
  { category: "Temporary Work Visas", label: "O-3 – Dependents of O-1" },
  { category: "Temporary Work Visas", label: "P-1 – Athletes / entertainers" },
  { category: "Temporary Work Visas", label: "P-2 – Artists under reciprocal exchange" },
  { category: "Temporary Work Visas", label: "P-3 – Culturally unique artists" },
  { category: "Temporary Work Visas", label: "Q-1 – Cultural exchange" },
  { category: "Temporary Work Visas", label: "R-1 – Religious worker" },
  { category: "Temporary Work Visas", label: "TN – USMCA professionals (Canada/Mexico)" },
  { category: "Temporary Work Visas", label: "E-3 – Australian specialty occupation" },
  { category: "Treaty / Investor / Trade Visas", label: "E-1 – Treaty trader" },
  { category: "Treaty / Investor / Trade Visas", label: "E-2 – Treaty investor" },
  { category: "Family-Based Immigrant Visas", label: "IR-1 / CR-1 – Spouse of U.S. citizen" },
  { category: "Family-Based Immigrant Visas", label: "IR-2 / CR-2 – Child of U.S. citizen" },
  { category: "Family-Based Immigrant Visas", label: "IR-5 – Parent of U.S. citizen" },
  { category: "Family-Based Immigrant Visas", label: "F1 – Unmarried adult children of U.S. citizens" },
  { category: "Family-Based Immigrant Visas", label: "F2A – Spouse/children of green card holders" },
  { category: "Family-Based Immigrant Visas", label: "F2B – Unmarried adult children of green card holders" },
  { category: "Family-Based Immigrant Visas", label: "F3 – Married children of U.S. citizens" },
  { category: "Family-Based Immigrant Visas", label: "F4 – Siblings of U.S. citizens" },
  { category: "Employment-Based Immigrant Visas", label: "EB-1 – Priority workers" },
  { category: "Employment-Based Immigrant Visas", label: "EB-1A – Extraordinary ability" },
  { category: "Employment-Based Immigrant Visas", label: "EB-1B – Outstanding professor/researcher" },
  { category: "Employment-Based Immigrant Visas", label: "EB-1C – Multinational manager" },
  { category: "Employment-Based Immigrant Visas", label: "EB-2 – Advanced degree / exceptional ability" },
  { category: "Employment-Based Immigrant Visas", label: "NIW – National Interest Waiver" },
  { category: "Employment-Based Immigrant Visas", label: "EB-3 – Skilled workers / professionals" },
  { category: "Employment-Based Immigrant Visas", label: "EB-4 – Special immigrants" },
  { category: "Employment-Based Immigrant Visas", label: "EB-5 – Immigrant investor" },
  { category: "Diversity & Special Programs", label: "DV – Diversity Visa (Green Card Lottery)" },
  { category: "Diversity & Special Programs", label: "S – Informants" },
  { category: "Diversity & Special Programs", label: "T – Victims of human trafficking" },
  { category: "Diversity & Special Programs", label: "U – Victims of qualifying crimes" },
  { category: "Diversity & Special Programs", label: "VAWA – Abuse victims (self-petition)" },
  { category: "Tourism, Business & Transit", label: "B-1 – Business visitor" },
  { category: "Tourism, Business & Transit", label: "B-2 – Tourist / visitor" },
  { category: "Tourism, Business & Transit", label: "B-1/B-2 – Combined" },
  { category: "Tourism, Business & Transit", label: "C-1 – Transit" },
  { category: "Tourism, Business & Transit", label: "D – Crew member" },
  { category: "Diplomatic & Government", label: "A-1 / A-2 – Diplomats & officials" },
  { category: "Diplomatic & Government", label: "G-1 to G-5 – International organization employees" },
  { category: "Diplomatic & Government", label: "NATO-1 to NATO-7 – NATO personnel" },
];

export function OnboardingGate() {
  const { user, isLoaded, isSignedIn } = useUser();
  const [values, setValues] = useState<OnboardingValues>({
    countryOfOrigin: "",
    currentStatus: "",
  });
  const [statusQuery, setStatusQuery] = useState("");
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const isComplete = useMemo(() => {
    return values.countryOfOrigin.trim().length > 0 && values.currentStatus.trim().length > 0;
  }, [values]);

  const filteredStatusOptions = useMemo(() => {
    const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
    const query = statusQuery.trim().toLowerCase();
    const normalizedQuery = normalize(query);
    const categoryOrder = ["Common"];

    const withScore = STATUS_OPTIONS.map((option) => {
      const normalizedLabel = normalize(option.label);
      const normalizedCategory = normalize(option.category);
      let score = 0;

      if (!normalizedQuery) {
        score = 1;
      } else if (normalizedLabel.startsWith(normalizedQuery)) {
        score = 100;
      } else if (normalizedLabel.includes(normalizedQuery)) {
        score = 80;
      } else if (normalizedCategory.includes(normalizedQuery)) {
        score = 40;
      } else {
        score = 0;
      }

      return { option, score };
    }).filter((entry) => entry.score > 0);

    return withScore
      .sort((a, b) => {
        const categoryRankA = categoryOrder.includes(a.option.category) ? 0 : 1;
        const categoryRankB = categoryOrder.includes(b.option.category) ? 0 : 1;
        if (categoryRankA !== categoryRankB) return categoryRankA - categoryRankB;
        return b.score - a.score;
      })
      .map((entry) => entry.option);
  }, [statusQuery]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return;

    const metadata = user.publicMetadata as Partial<Record<string, string>>;
    const countryOfOrigin = metadata.onboardingCountry ?? "";
    const currentStatus = metadata.onboardingCurrentStatus ?? "";

    setValues({ countryOfOrigin, currentStatus });

    const hasAll =
      countryOfOrigin.trim().length > 0 && currentStatus.trim().length > 0;

    if (hasAll && typeof document !== "undefined") {
      document.cookie = `onboarding_country=${encodeURIComponent(
        countryOfOrigin.trim()
      )}; path=/; SameSite=Lax`;
      document.cookie = `onboarding_status=${encodeURIComponent(
        currentStatus.trim()
      )}; path=/; SameSite=Lax`;
    }

    setIsOpen(!hasAll);
  }, [isLoaded, isSignedIn, user]);

  const handleSave = async () => {
    if (!user || !isComplete) return;
    setIsSaving(true);
    try {
      const country = values.countryOfOrigin.trim();
      const status = values.currentStatus.trim();
      if (typeof document !== "undefined") {
        document.cookie = `onboarding_country=${encodeURIComponent(
          country
        )}; path=/; SameSite=Lax`;
        document.cookie = `onboarding_status=${encodeURIComponent(
          status
        )}; path=/; SameSite=Lax`;
      }

      await fetch("/api/profile/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          email: user.primaryEmailAddress?.emailAddress || "",
          name: user.fullName || user.username || "User",
          countryOfOrigin: country,
          visaStatus: status,
        }),
      });
      setIsOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 px-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <h2 className="text-2xl font-semibold text-black">
            Help Donna personalize your answers
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            These 2 questions help keep your guidance accurate and relevant.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-700">
              What is your country of citizenship?
            </label>
            <p className="mt-1 text-xs text-gray-500">
              Affects country caps, treaty eligibility, and Visa Bulletin timelines.
            </p>
            <Input
              value={values.countryOfOrigin}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, countryOfOrigin: event.target.value }))
              }
              placeholder="e.g., India"
              className="mt-2"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              What is your current U.S. immigration status?
            </label>
            <p className="mt-1 text-xs text-gray-500">
              Determines what you’re allowed to do right now.
            </p>
            <Input
              value={statusQuery}
              onChange={(event) => {
                setStatusQuery(event.target.value);
                setIsStatusOpen(true);
              }}
              onFocus={() => setIsStatusOpen(true)}
              onBlur={() => {
                // Delay to allow click selection before closing
                setTimeout(() => setIsStatusOpen(false), 100);
              }}
              placeholder="Search visa or status (e.g., F-1, H-1B, O-1)"
              className="mt-2"
            />
            {isStatusOpen && statusQuery.trim().length > 0 ? (
              <div className="mt-2 max-h-56 sm:max-h-64 overflow-y-auto rounded-2xl border border-gray-200 bg-white">
                {filteredStatusOptions.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-gray-500">No matches found.</div>
                ) : (
                  filteredStatusOptions.map((option, index) => {
                    const showCategory =
                      index === 0 || option.category !== filteredStatusOptions[index - 1].category;
                    return (
                      <div key={`${option.category}-${option.label}`}>
                        {showCategory && (
                          <div className="bg-gray-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                            {option.category}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setValues((prev) => ({ ...prev, currentStatus: option.label }));
                            setStatusQuery(option.label);
                            setIsStatusOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-gray-100 text-gray-900"
                        >
                          {option.label}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            ) : null}
            {values.currentStatus ? (
              <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                Selected: <span className="font-medium text-gray-800">{values.currentStatus}</span>
              </div>
            ) : null}
          </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={!isComplete || isSaving}
            className="mt-6 w-full rounded-2xl py-3 text-sm font-medium"
          >
            {isSaving ? "Saving..." : "Continue"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
