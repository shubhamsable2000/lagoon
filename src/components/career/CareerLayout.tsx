
import { Outlet } from 'react-router-dom';
import { CareerSidebar } from './CareerSidebar';

export const CareerLayout = () => {
  return (
    <div className="flex h-screen bg-gradient-to-br from-[#2A1A1F] via-black to-[#1A1F2C]">
      <CareerSidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
};
