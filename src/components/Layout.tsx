import React from 'react';
import { Outlet, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { LogOut, Shield, Award, UserCheck } from 'lucide-react';
import { Footer } from './Footer';

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return <Outlet />;

  const getRoleBadge = (role: string, position?: string) => {
    switch (role) {
      case 'admin':
        return {
          label: 'ผู้ดูแลระบบ',
          bgColor: 'bg-rose-50 text-rose-700 border-rose-200/80',
          icon: <Shield size={12} className="text-rose-600" />
        };
      case 'director':
        return {
          label: position || 'ผู้บริหารสถานศึกษา',
          bgColor: 'bg-amber-50 text-amber-800 border-amber-200/80',
          icon: <Award size={12} className="text-amber-600" />
        };
      default:
        return {
          label: position || 'ครูและบุคลากร',
          bgColor: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
          icon: <UserCheck size={12} className="text-indigo-600" />
        };
    }
  };

  const roleInfo = getRoleBadge(user.role, user.position);

  return (
    <div className="min-h-screen bg-slate-50/70 flex flex-col font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 transition-all duration-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="relative group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-indigo-50 p-1 flex items-center justify-center border border-indigo-100 shadow-xs group-hover:scale-105 transition-transform">
                <img 
                  src="https://www.sp2.go.th/pic/uploads/6a7a910e183bd.png" 
                  alt="โลโก้โรงเรียนบ้านลำดวน" 
                  className="w-full h-full object-contain" 
                  referrerPolicy="no-referrer" 
                />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-slate-900 leading-tight text-base sm:text-lg tracking-tight">
                  โรงเรียนบ้านลำดวน
                </h1>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${roleInfo.bgColor}`}>
                  {roleInfo.icon}
                  {roleInfo.label}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-2.5 bg-slate-100/80 hover:bg-slate-100 p-1.5 pr-3.5 rounded-full border border-slate-200/60 transition-colors">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 overflow-hidden shrink-0 shadow-xs">
                {user.avatar ? (
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover p-0.5" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">
                    {user.firstName?.charAt(0)}
                  </div>
                )}
              </div>
              <div className="hidden sm:block text-left">
                <p className="font-semibold text-slate-800 text-xs leading-none">{user.firstName} {user.lastName}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{user.position}</p>
              </div>
            </div>

            <button 
              onClick={handleLogout}
              className="p-2 sm:p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 active:bg-rose-100 rounded-full transition-all border border-transparent hover:border-rose-100"
              title="ออกจากระบบ"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 pb-12 sm:pb-10">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

