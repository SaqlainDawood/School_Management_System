import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
  FiArrowRight,
  FiLogIn,
  FiGrid,
  FiShield,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/features', label: 'Features' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/about', label: 'About Us' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact Us' },
];

const getDashboardPath = (role) => {
  switch (role) {
    case 'superadmin':
      return '/superadmin/dashboard';
    case 'admin':
      return '/admin/dashboard';
    case 'teacher':
      return '/teacher/dashboard';
    case 'student':
      return '/student/dashboard';
    case 'parent':
      return '/parent/dashboard';
    case 'coordinator':
      return '/coordinator/dashboard';
    case 'examination':
      return '/examination/dashboard';
    default:
      return '/login';
  }
};

const PublicLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const portalHref = user ? getDashboardPath(user.role) : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#070D19] text-slate-900 dark:text-slate-100 antialiased selection:bg-indigo-600 selection:text-white">
      {/* Sticky Navbar */}
      <header
        className={`sticky top-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'bg-white/90 dark:bg-[#091122]/90 backdrop-blur-lg border-b border-slate-200/80 dark:border-slate-800/80 shadow-sm'
            : 'bg-white/80 dark:bg-[#070D19]/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800/40'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-[72px]">
            {/* Brand Logo */}
            <Link
              to="/"
              className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#4F46E5] flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </div>
              <div className="leading-tight">
                <span className="block text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  EduManage
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  School ERP
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/80 dark:bg-indigo-950/40 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {isDark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
              </button>

              <Link
                to={portalHref}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
              >
                {user ? <FiGrid className="w-4 h-4 text-indigo-500" /> : <FiLogIn className="w-4 h-4" />}
                <span>{user ? 'Portal Dashboard' : 'Login'}</span>
              </Link>

              <Link
                to="/request-demo"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#1E3A8A] to-[#4F46E5] hover:from-[#1E40AF] hover:to-[#4338CA] shadow-md shadow-indigo-600/20 transition-all active:scale-[0.98]"
              >
                <span>Request a Demo</span>
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Mobile Controls */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {isDark ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {mobileOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#091122] px-4 py-4 space-y-2 shadow-xl">
            <nav className="space-y-1" aria-label="Mobile Navigation">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2.5">
              <Link
                to={portalHref}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {user ? <FiGrid className="w-4 h-4 text-indigo-500" /> : <FiLogIn className="w-4 h-4" />}
                <span>{user ? 'Go to Dashboard' : 'Login to Portal'}</span>
              </Link>
              <Link
                to="/request-demo"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#1E3A8A] to-[#4F46E5]"
              >
                <span>Request a Demo</span>
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#070E1D] text-slate-300 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand Column */}
            <div className="space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1E3A8A] to-[#4F46E5] flex items-center justify-center text-white">
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                  </svg>
                </div>
                <span className="text-lg font-bold text-white tracking-tight">EduManage</span>
              </Link>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                A unified School Management System built to streamline academic administration, attendance, timetables, examinations, fee management, and role-based school portals.
              </p>
              <div className="inline-flex items-center gap-2 text-xs text-slate-400 pt-1">
                <FiShield className="text-indigo-400 shrink-0" />
                <span>Role-Based Portal Architecture</span>
              </div>
            </div>

            {/* Product Links */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                Platform
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/features" className="text-slate-400 hover:text-white transition-colors">
                    Features & Modules
                  </Link>
                </li>
                <li>
                  <Link to="/solutions" className="text-slate-400 hover:text-white transition-colors">
                    Role-Based Solutions
                  </Link>
                </li>
                <li>
                  <Link to="/request-demo" className="text-slate-400 hover:text-white transition-colors">
                    Request a Demo
                  </Link>
                </li>
                <li>
                  <Link to={portalHref} className="text-slate-400 hover:text-white transition-colors">
                    {user ? 'Open Portal Dashboard' : 'Portal Login'}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Quick Navigation */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                Company & Support
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/about" className="text-slate-400 hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="text-slate-400 hover:text-white transition-colors">
                    Frequently Asked Questions
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-slate-400 hover:text-white transition-colors">
                    Contact Our Team
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact & Legal */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
                Get in Touch & Legal
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Interested in deploying EduManage for your institution? Submit a demo request or message our onboarding team directly through our online forms.
              </p>
              <div className="flex flex-col gap-2 text-sm">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                >
                  <span>Contact Form</span>
                  <FiArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/privacy-policy"
                  className="text-slate-400 hover:text-white transition-colors text-xs pt-2"
                >
                  Privacy Policy (Draft)
                </Link>
                <Link
                  to="/terms-of-service"
                  className="text-slate-400 hover:text-white transition-colors text-xs"
                >
                  Terms of Service (Draft)
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} EduManage School Management System. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy-policy" className="hover:text-slate-300 transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms-of-service" className="hover:text-slate-300 transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
