import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  FiPhone,
  FiMail,
  FiTwitter,
  FiInstagram,
  FiYoutube,
  FiLinkedin,
  FiFacebook,
  FiMenu,
  FiX,
  FiChevronDown,
  FiArrowRight,
  FiLogIn,
  FiGrid,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { schoolConfig } from '../config/schoolConfig';

const CURRENT_YEAR = new Date().getFullYear();

const getDashboardPath = (role) => {
  const map = {
    superadmin: '/superadmin/dashboard',
    admin: '/admin/dashboard',
    teacher: '/teacher/dashboard',
    student: '/student/dashboard',
    parent: '/parent/dashboard',
    coordinator: '/coordinator/dashboard',
    examination: '/examination/dashboard',
  };
  return map[role] || '/login';
};

const NAV = [
  { label: 'Home', to: '/', end: true },
  {
    label: 'About Us',
    to: '/about',
    children: [
      { label: 'Our School', to: '/about' },
      { label: "Principal's Message", to: '/about#principal' },
      { label: 'Vision & Mission', to: '/about#vision' },
    ],
  },
  {
    label: 'Academics',
    to: '/academics',
    children: [
      { label: 'Academic Programs', to: '/academics' },
      { label: 'Early Years', to: '/academics/early-years' },
      { label: 'Primary School', to: '/academics/primary-school' },
      { label: 'Middle School', to: '/academics/middle-school' },
      { label: 'Secondary School', to: '/academics/secondary-school' },
      { label: 'Higher Secondary', to: '/academics/higher-secondary' },
    ],
  },
  { label: 'Admissions', to: '/admissions' },
  {
    label: 'Campus Life',
    to: '/campus-life',
    children: [
      { label: 'Campus Life Overview', to: '/campus-life' },
      { label: 'Facilities', to: '/facilities' },
      { label: 'Photo Gallery', to: '/gallery' },
      { label: 'Admissions FAQ', to: '/faq' },
    ],
  },
  { label: 'Faculty', to: '/faculty' },
  { label: 'News & Events', to: '/news' },
  { label: 'Contact Us', to: '/contact' },
];

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Academics', to: '/academics' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'Admissions FAQ', to: '/faq' },
];

const CAMPUS_LINKS = [
  { label: 'Campus Life', to: '/campus-life' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'Faculty', to: '/faculty' },
  { label: 'News & Events', to: '/news' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact Us', to: '/contact' },
];

const SOCIAL_ICONS = {
  facebook: FiFacebook,
  twitter: FiTwitter,
  instagram: FiInstagram,
  youtube: FiYoutube,
  linkedin: FiLinkedin,
};

const DropdownMenu = ({ items }) => (
  <div className="absolute top-full left-0 mt-0.5 w-56 bg-white shadow-xl border border-gray-100 rounded-sm z-50 py-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
    {items.map((c) => (
      <Link
        key={c.to}
        to={c.to}
        className="block px-4 py-2.5 text-sm text-[#0B1739] hover:bg-[#FAF9F6] hover:text-[#C8A45D] transition-colors font-medium"
      >
        {c.label}
      </Link>
    ))}
  </div>
);

const PublicLayout = () => {
  const location = useLocation();
  const [mobileOpenPath, setMobileOpenPath] = useState(null);
  const mobileOpen = mobileOpenPath === location.pathname;
  const setMobileOpen = (open) => setMobileOpenPath(open ? location.pathname : null);
  const [openMobileMenu, setOpenMobileMenu] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();
  const portalHref = user ? getDashboardPath(user.role) : '/login';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  const activeSocial = Object.entries(schoolConfig.social || {}).filter(([, v]) => Boolean(v));

  return (
    <div
      className="min-h-screen flex flex-col bg-white text-[#0B1739] antialiased overflow-x-clip"
      style={{ fontFamily: "'Plus Jakarta Sans', Inter, sans-serif" }}
    >
      {/* Top Info Bar */}
      <div className="bg-[#0B1739] text-white text-xs hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 h-9">
          <div className="flex items-center gap-4 min-w-0">
            {schoolConfig.contact.phone && (
              <a
                href={`tel:${schoolConfig.contact.phone}`}
                className="flex items-center gap-1.5 hover:text-[#C8A45D] transition-colors shrink-0"
              >
                <FiPhone className="w-3 h-3 text-[#C8A45D]" /> {schoolConfig.contact.phone}
              </a>
            )}
            {schoolConfig.contact.email && (
              <a
                href={`mailto:${schoolConfig.contact.email}`}
                className="flex items-center gap-1.5 hover:text-[#C8A45D] transition-colors shrink-0"
              >
                <FiMail className="w-3 h-3 text-[#C8A45D]" /> {schoolConfig.contact.email}
              </a>
            )}
            {schoolConfig.announcements[0] && (
              <span className="text-[#C8A45D] font-semibold hidden lg:inline border-l border-white/15 pl-4 truncate">
                {schoolConfig.announcements[0].label} — {schoolConfig.announcements[0].text}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {activeSocial.map(([k, v]) => {
              const Icon = SOCIAL_ICONS[k] || FiInstagram;
              return (
                <a
                  key={k}
                  href={v}
                  aria-label={k}
                  className="hover:text-[#C8A45D] transition-colors"
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              );
            })}
            <div className="w-px h-4 bg-white/20 mx-1" />
            <Link
              to={portalHref}
              className="flex items-center gap-1.5 px-3 py-1 rounded bg-white/10 hover:bg-[#C8A45D] transition-colors font-semibold"
            >
              {user ? <FiGrid className="w-3 h-3" /> : <FiLogIn className="w-3 h-3" />}
              {user ? 'Portal Dashboard' : 'Portal Login'}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header
        className={`sticky top-0 z-50 bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
          scrolled ? 'shadow-md' : 'border-b border-gray-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16 lg:h-[72px]">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-sm bg-[#0B1739] flex items-center justify-center shadow-sm">
                <svg
                  className="w-5 h-5 text-[#C8A45D]"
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
                <div
                  className="text-base font-bold text-[#0B1739] whitespace-nowrap"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {schoolConfig.name.split(' ')[0]}
                </div>
                <div className="text-[10px] font-semibold text-[#C8A45D] uppercase tracking-wider whitespace-nowrap">
                  International School
                </div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0" aria-label="Main Navigation">
              {NAV.map((item) =>
                item.children ? (
                  <div key={item.label} className="relative group">
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-1 px-2 xl:px-2.5 py-5 text-[12.5px] xl:text-[13px] font-semibold transition-colors whitespace-nowrap ${
                          isActive ? 'text-[#C8A45D]' : 'text-[#0B1739] hover:text-[#C8A45D]'
                        }`
                      }
                    >
                      {item.label} <FiChevronDown className="w-3 h-3" />
                    </NavLink>
                    <DropdownMenu items={item.children} />
                  </div>
                ) : (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `px-2 xl:px-2.5 py-5 text-[12.5px] xl:text-[13px] font-semibold transition-colors whitespace-nowrap ${
                        isActive
                          ? 'text-[#C8A45D] border-b-2 border-[#C8A45D]'
                          : 'text-[#0B1739] hover:text-[#C8A45D]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                )
              )}
            </nav>

            {/* CTA Buttons */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <Link
                to={portalHref}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold border border-[#0B1739] text-[#0B1739] hover:bg-[#0B1739] hover:text-white rounded-sm transition-colors whitespace-nowrap"
              >
                {user ? <FiGrid className="w-3.5 h-3.5" /> : <FiLogIn className="w-3.5 h-3.5" />}
                {user ? 'Dashboard' : 'Portal Login'}
              </Link>
              <Link
                to="/admissions"
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#C8A45D] text-white hover:bg-[#b8923d] rounded-sm transition-colors whitespace-nowrap"
              >
                Apply for Admission <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-[#0B1739]"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white shadow-xl max-h-[82vh] overflow-y-auto">
            <div className="px-4 py-3 space-y-1">
              {NAV.map((item) => (
                <div key={item.label}>
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMobileMenu(openMobileMenu === item.label ? null : item.label)
                        }
                        className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-[#0B1739] hover:text-[#C8A45D]"
                      >
                        {item.label}{' '}
                        <FiChevronDown
                          className={`w-4 h-4 transition-transform ${
                            openMobileMenu === item.label ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {openMobileMenu === item.label && (
                        <div className="pl-5 space-y-1 pb-1">
                          {item.children.map((c) => (
                            <Link
                              key={c.to}
                              to={c.to}
                              className="block py-2 px-3 text-sm text-slate-600 hover:text-[#C8A45D]"
                            >
                              {c.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `block px-3 py-2.5 text-sm font-semibold rounded ${
                          isActive
                            ? 'text-[#C8A45D] bg-[#FAF9F6]'
                            : 'text-[#0B1739] hover:text-[#C8A45D]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  )}
                </div>
              ))}
              <div className="pt-3 border-t border-gray-100 flex flex-col gap-2.5">
                <Link
                  to={portalHref}
                  className="text-center px-4 py-2.5 text-sm font-bold border border-[#0B1739] text-[#0B1739] rounded-sm"
                >
                  {user ? 'Open Dashboard' : 'Portal Login'}
                </Link>
                <Link
                  to="/admissions"
                  className="text-center px-4 py-2.5 text-sm font-bold bg-[#C8A45D] text-white rounded-sm"
                >
                  Apply for Admission
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#0B1739] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-10 border-b border-white/10">
            {/* Brand */}
            <div className="lg:col-span-2 space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-sm bg-[#C8A45D] flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-white"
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
                <div>
                  <div
                    className="text-base font-bold text-white leading-tight"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {schoolConfig.name}
                  </div>
                  <div className="text-[10px] text-[#C8A45D] uppercase tracking-wider font-semibold">
                    International School
                  </div>
                </div>
              </Link>
              <p className="text-sm text-slate-300 leading-relaxed max-w-xs">
                A modern educational institution committed to academic excellence, character
                development, and holistic growth.
              </p>
              {activeSocial.length > 0 && (
                <div className="flex items-center gap-3 pt-1">
                  {activeSocial.map(([k, v]) => {
                    const Icon = SOCIAL_ICONS[k] || FiInstagram;
                    return (
                      <a
                        key={k}
                        href={v}
                        aria-label={k}
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#C8A45D] flex items-center justify-center transition-colors"
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#C8A45D] mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2 text-sm">
                {QUICK_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-slate-300 hover:text-[#C8A45D] transition-colors flex items-center gap-1.5"
                    >
                      <span className="text-[#C8A45D]">›</span> {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Campus Life */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#C8A45D] mb-4">
                Campus &amp; Portal
              </h3>
              <ul className="space-y-2 text-sm">
                {CAMPUS_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-slate-300 hover:text-[#C8A45D] transition-colors flex items-center gap-1.5"
                    >
                      <span className="text-[#C8A45D]">›</span> {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to={portalHref}
                    className="text-slate-300 hover:text-[#C8A45D] transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#C8A45D]">›</span> Portal Login
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#C8A45D] mb-4">
                Get in Touch
              </h3>
              <ul className="space-y-3 text-sm">
                {schoolConfig.contact.phone && (
                  <li className="flex items-start gap-2 text-slate-300">
                    <FiPhone className="w-3.5 h-3.5 mt-1 text-[#C8A45D] shrink-0" />
                    <span>{schoolConfig.contact.phone}</span>
                  </li>
                )}
                {schoolConfig.contact.email && (
                  <li className="flex items-start gap-2 text-slate-300">
                    <FiMail className="w-3.5 h-3.5 mt-1 text-[#C8A45D] shrink-0" />
                    <span className="break-all">{schoolConfig.contact.email}</span>
                  </li>
                )}
                {schoolConfig.contact.address && (
                  <li className="flex items-start gap-2 text-slate-300">
                    <span className="text-[#C8A45D] mt-0.5 shrink-0">📍</span>
                    <span>{schoolConfig.contact.address}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>
              © {CURRENT_YEAR} {schoolConfig.name}. All Rights Reserved.
            </p>
            <div className="flex gap-5">
              <Link to="/privacy-policy" className="hover:text-[#C8A45D] transition-colors">
                Privacy Policy (Draft)
              </Link>
              <Link to="/terms-of-service" className="hover:text-[#C8A45D] transition-colors">
                Terms of Service (Draft)
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
