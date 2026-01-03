import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { User, LogOut, LayoutDashboard, Calendar, Users, DoorOpen, Bell } from 'lucide-react';
import { backend } from '../services/mockBackend';
import { User as UserType } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: UserType;
  setUser: (u: UserType | null) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, setUser }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await backend.logout();
    setUser(null);
    navigate('/login');
  };

  const menuItems = user.role === 'admin' 
    ? [
        { icon: LayoutDashboard, label: 'Tableau de bord', path: '/admin' },
        { icon: Users, label: 'Formateurs', path: '/admin/trainers' },
        { icon: DoorOpen, label: 'Salles', path: '/admin/rooms' },
        { icon: Calendar, label: 'Réservations', path: '/admin/reservations' },
      ] 
    : [
        { icon: LayoutDashboard, label: 'Accueil', path: '/trainer' },
        { icon: DoorOpen, label: 'Réserver une salle', path: '/trainer/rooms' },
        { icon: Calendar, label: 'Mes Réservations', path: '/trainer/reservations' },
      ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200">
        <div className="p-6 border-b border-gray-100 flex items-center justify-center">
            {/* Simulated OFPPT Logo */}
            <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-ofppt rounded-full flex items-center justify-center text-white font-bold text-xl mb-2">
                    OF
                </div>
                <h1 className="text-ofppt font-bold text-lg">ISTA Souk Sebt</h1>
                <span className="text-xs text-gray-500 uppercase tracking-wider">Gestion Salles</span>
            </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => {
             const Icon = item.icon;
             const isActive = location.pathname === item.path;
             return (
               <button
                 key={item.path}
                 onClick={() => navigate(item.path)}
                 className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                   isActive 
                     ? 'bg-ofppt/10 text-ofppt font-medium' 
                     : 'text-gray-600 hover:bg-gray-100'
                 }`}
               >
                 <Icon size={20} />
                 <span>{item.label}</span>
               </button>
             );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center space-x-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate capitalize">{user.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
          >
            <LogOut size={16} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header & Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <div className="font-bold text-ofppt">ISTA Souk Sebt</div>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
        </header>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
             <div className="md:hidden bg-white border-b border-gray-200 p-2 space-y-1">
                 {menuItems.map((item) => (
                     <button
                        key={item.path}
                        onClick={() => { navigate(item.path); setIsMobileMenuOpen(false); }}
                        className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                     >
                         {item.label}
                     </button>
                 ))}
                 <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-red-600">
                     Déconnexion
                 </button>
             </div>
        )}

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
            {/* Top Bar for Desktop - Notifications */}
            <div className="hidden md:flex justify-end mb-6">
                 <button className="p-2 text-gray-400 hover:text-ofppt transition-colors relative">
                    <Bell size={20} />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                 </button>
            </div>
            {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
