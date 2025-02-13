
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, GraduationCap } from "lucide-react";
import { useState } from "react";

interface Scholarship {
  id: number;
  name: string;
  description: string;
  amount: number;
  deadline: string;
  eligibility_criteria: string;
  application_url: string;
}

export const Scholarships = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: scholarships, isLoading } = useQuery({
    queryKey: ['scholarships'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('scholarships')
        .select('*')
        .order('deadline', { ascending: true });

      if (error) throw error;
      return data as Scholarship[];
    }
  });

  const filteredScholarships = scholarships?.filter(scholarship =>
    scholarship.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scholarship.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Scholarships</h1>
          <p className="text-white/80 mt-2">
            Find scholarships that can help fund your education
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
          <Input
            type="text"
            placeholder="Search scholarships..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-black/40 border-white/10 text-white placeholder:text-white/60 w-full"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-300"></div>
        </div>
      ) : !scholarships?.length ? (
        <div className="text-center py-12 bg-black/20 rounded-lg border border-white/10">
          <GraduationCap className="mx-auto h-12 w-12 text-white/60" />
          <h3 className="mt-4 text-lg font-medium text-white">No scholarships found</h3>
          <p className="mt-2 text-white/60">Check back later for new opportunities</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredScholarships?.map((scholarship) => (
            <div
              key={scholarship.id}
              className="bg-black/20 backdrop-blur-xl rounded-lg border border-white/10 p-6 space-y-4 transition-all duration-300 hover:border-purple-300/30 group"
            >
              <div>
                <h3 className="text-xl font-semibold text-white group-hover:text-purple-200 transition-colors">
                  {scholarship.name}
                </h3>
                <p className="text-white/60 mt-2 line-clamp-2">
                  {scholarship.description}
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-white/60">Amount:</span>
                  <span className="text-white font-medium">
                    ${scholarship.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-white/60">Deadline:</span>
                  <span className="text-white font-medium">
                    {new Date(scholarship.deadline).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <Button
                  asChild
                  className="w-full bg-gradient-to-r from-purple-600 to-purple-900 hover:from-purple-700 hover:to-purple-900"
                >
                  <a
                    href={scholarship.application_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Apply Now
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
