import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiFileText,
  FiBriefcase,
  FiCpu,
  FiMic,
  FiClock,
  FiLogOut,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', icon: FiHome, label: 'Dashboard' },
  { to: '/resume', icon: FiFileText, label: 'Resume' },
  { to: '/job-description', icon: FiBriefcase, label: 'Job Description' },
  { to: '/interview', icon: FiCpu, label: 'AI Questions' },
  { to: '/mock-interview', icon: FiMic, label: 'Mock Interview' },
  { to: '/history', icon: FiClock, label: 'History' },
];

const Sidebar = ({ mobileOpen, setMobileOpen }) => {
  const { user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-primary-600 text-white'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  const content = (
    <>
      <div className="border-b border-slate-700 px-4 py-5">
        <h1 className="text-lg font-bold text-white">SmartPrep AI</h1>
        <p className="text-xs text-slate-400">Interview Prep Assistant</p>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={linkClass} onClick={() => setMobileOpen(false)}>
            <Icon className="h-5 w-5 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-700 p-4">
        <div className="mb-3 rounded-lg bg-slate-800 px-3 py-3">
          <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <FiLogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 lg:flex">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex h-full w-64 flex-col bg-slate-900 shadow-xl">
            <button
              type="button"
              className="absolute right-3 top-4 text-slate-400 hover:text-white"
              onClick={() => setMobileOpen(false)}
            >
              <FiX className="h-6 w-6" />
            </button>
            {content}
          </aside>
        </div>
      )}
    </>
  );
};

export const MobileHeader = ({ setMobileOpen }) => (
  <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
    <button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg p-2 hover:bg-slate-100">
      <FiMenu className="h-6 w-6" />
    </button>
    <span className="font-bold text-primary-600">SmartPrep AI</span>
    <div className="w-10" />
  </header>
);

export default Sidebar;
