import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';
import { LogOut, User, Utensils, Shield } from 'lucide-react';

interface NavbarProps {
  user: UserProfile | null;
}

export default function Navbar({ user }: NavbarProps) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await auth.signOut();
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error("Logout error:", error);
    }
    window.location.href = '/login';
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 h-16 shrink-0">
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold group-hover:bg-blue-700 transition-colors">
            RM
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">Rat Millo</span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              {user.role === UserRole.ADMIN && (
                <Link 
                  to="/admin" 
                  className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors px-3 py-2 rounded-md hover:bg-blue-50"
                >
                  <Shield size={18} />
                  <span>Admin</span>
                </Link>
              )}
              <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-800 leading-none">{user.displayName}</p>
                  <p className="text-[10px] text-blue-600 font-bold uppercase mt-1 tracking-wider">{user.role}</p>
                </div>
                <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold border-2 border-blue-500">
                  {user.displayName.charAt(0).toUpperCase()}
                </div>
                <button
                  id="logout-button"
                  onClick={handleLogout}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm"
                >
                  Log Out
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link 
                to="/login" 
                className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
              >
                Log In
              </Link>
              <Link 
                to="/signup" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm"
              >
                Join Now
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
