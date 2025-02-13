
import { Routes, Route, Navigate } from 'react-router-dom';
import { CareerLayout } from '@/components/career/CareerLayout';
import { CareerDashboard } from '@/components/career/CareerDashboard';
import { AcademicProfile } from '@/components/career/AcademicProfile';
import { UniversityRecommendations } from '@/components/career/UniversityRecommendations';
import { Scholarships } from '@/components/career/Scholarships';

const Career = () => {
  return (
    <Routes>
      <Route element={<CareerLayout />}>
        <Route index element={<CareerDashboard />} />
        <Route path="profile" element={<AcademicProfile />} />
        <Route path="universities" element={<UniversityRecommendations />} />
        <Route path="scholarships" element={<Scholarships />} />
      </Route>
    </Routes>
  );
};

export default Career;
