
import { NavLink } from 'react-router-dom';
import { UserCircle, GraduationCap, Trophy, Home } from 'lucide-react';

const navItems = [
  { icon: Home, label: 'Dashboard', to: '/career' },
  { icon: UserCircle, label: 'Academic Profile', to: '/career/profile' },
  { icon: GraduationCap, label: 'Universities', to: '/career/universities' },
  { icon: Trophy, label: 'Scholarships', to: '/career/scholarships' },
];

export const CareerSidebar = () => {
  return (
    <div className="w-64 bg-black/40 backdrop-blur-lg border-r border-white/10 p-4">
      <div className="text-2xl font-normal bg-gradient-to-r from-white via-purple-200 to-white bg-clip-text text-transparent font-caslon mb-8">
        Career Portal
      </div>
      <nav className="space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-purple-500/20 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
