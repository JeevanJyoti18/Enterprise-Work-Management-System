import { Search, Moon, Sun } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { setTheme } from '../../store/slices/authSlice';
import NotificationDropdown from '../common/NotificationDropdown';

const Topbar = () => {
  const dispatch = useDispatch();
  const { user, theme } = useSelector((state) => state.auth);

  const toggleTheme = () => {
    dispatch(setTheme(theme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 bg-[#09090b]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-10">
      <div className="flex-1 flex items-center">
        <div className="relative w-full max-w-md group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-white/40 group-focus-within:text-emerald-400 transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-white/10 rounded-xl leading-5 bg-white/5 text-white/90 placeholder-white/40 focus:outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 sm:text-sm transition-all"
            placeholder="Search tasks, projects, or users..."
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full text-white/60 hover:bg-white/10 hover:text-emerald-400 transition-all focus:outline-none"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        <NotificationDropdown />

        <div className="h-8 w-px bg-white/10 mx-2" />

        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="flex flex-col items-end">
            <span className="text-sm font-medium text-white/90 group-hover:text-emerald-400 transition-colors">
              {user?.name || 'Jane Doe'}
            </span>
            <span className="text-xs text-white/40">{user?.role || 'Admin'}</span>
          </div>
          <div className="h-9 w-9 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'J'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
