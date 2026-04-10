import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ClipboardList,
  BookOpen,
  BarChart2,
  Heart,
  Stethoscope,
  X,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const NAV_ITEMS = [
  { to: '/app',           label: 'Dashboard',       icon: LayoutDashboard },
  { to: '/app/checkin',   label: 'Daily Check-in',  icon: ClipboardList   },
  { to: '/app/journal',   label: 'Journal',         icon: BookOpen        },
  { to: '/app/reports',   label: 'Weekly Reports',  icon: BarChart2       },
  { to: '/app/gratitude', label: 'Gratitude',      icon: Heart           },
  { to: '/app/assistant', label: 'AI Assistant',    icon: Stethoscope      },
];

export default function Sidebar({ open, onClose }) {
  const { hasCrisis } = useApp();

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-7">
        <img src="/logo.png" alt="Heaven Logo" className="w-11 h-11 object-contain drop-shadow-sm" />
        <div>
          <p className="font-bold text-slate-800 dark:text-white leading-tight text-xl tracking-wide font-sans">Heaven</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-medium">Wellness Tracker</p>
        </div>
        {/* Mobile close */}
        <button
          onClick={onClose}
          className="ml-auto lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Crisis badge */}
      {hasCrisis && (
        <div className="mx-4 mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800">
          <p className="text-xs font-semibold text-red-600 dark:text-red-400">⚠️ Support available</p>
          <p className="text-xs text-red-500 dark:text-red-400 mt-0.5">Check your insights</p>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/app'}
            onClick={onClose}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon className="w-4.5 h-4.5 flex-shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-5 border-t border-slate-100 dark:border-slate-800">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Data stored locally on your device.
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          © 2026 Heaven
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-[260px] h-screen sticky top-0 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-[260px] bg-white dark:bg-slate-900 shadow-2xl lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
