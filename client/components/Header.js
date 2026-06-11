import { useState, useEffect } from 'react';
import UserHeader from './Headers/UserHeader';
import CompanyHeader from './Headers/CompanyHeader';
import AdminHeader from './Headers/AdminHeader';
import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import Sidebar from './Sidebar';

function Header() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [navbar, setNavbar] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!mounted) return null;

  const visitor = localStorage.getItem('accessLevel');

  if (visitor === 'user' && localStorage.getItem('supabase.auth.token')) {
    return <div><UserHeader /></div>;
  } else if (visitor === 'company' && localStorage.getItem('supabase.auth.token')) {
    return <div><CompanyHeader /></div>;
  } else if (visitor === 'government' && localStorage.getItem('admin')) {
    return <div><AdminHeader /></div>;
  }

  return (
    <div>
      <nav
        className={`nav-glass sticky top-0 z-50 px-4 sm:px-6 py-3 transition-all duration-300 ${scrolled ? 'shadow-lg' : ''}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl flex flex-wrap justify-between items-center mx-auto">
          {/* Logo */}
          <Link href="/">
            <a className="flex items-center gap-3 group" aria-label="AbleBridge Home">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-able-teal to-able-purple blur-md opacity-40 group-hover:opacity-70 transition-opacity" />
                <Image
                  src="/icon-192x192.png"
                  width={44}
                  height={44}
                  className="relative rounded-full"
                  alt="AbleBridge Logo"
                />
              </div>
              <span className="font-outfit font-bold text-xl gradient-text hidden sm:block">
                AbleBridge
              </span>
            </a>
          </Link>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="inline-flex items-center p-2 rounded-xl md:hidden bg-able-teal/10 hover:bg-able-teal/20 text-able-teal dark:text-able-teal-light transition focus:outline-none focus:ring-2 focus:ring-able-teal"
            aria-controls="navbar-guest"
            aria-expanded={navbar}
            aria-label="Toggle menu"
            onClick={() => setNavbar(!navbar)}
          >
            {navbar ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1" id="navbar-guest">
            <Link href="/"><a className="nav-link">Home</a></Link>
            <Link href="/login"><a className="nav-link">Login</a></Link>
            <Link href="/governmentLogin"><a className="nav-link">Admin Login</a></Link>
            <Link href="/contact"><a className="nav-link">Contact</a></Link>

            {/* Dark mode toggle */}
            <button
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              role="switch"
              aria-checked={theme === 'dark'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="ml-2 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-able-teal/10 to-able-purple/10 border border-able-teal/20 text-able-teal dark:text-able-teal-light hover:from-able-teal/20 hover:to-able-purple/20 transition focus:outline-none focus:ring-2 focus:ring-able-teal"
            >
              <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
              <span className="hidden lg:inline">{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>

            {/* CTA */}
            <Link href="/login">
              <a className="ml-2 btn-primary text-sm py-2 px-5">
                <span>Get Started</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
            </Link>
          </div>
        </div>

        {/* Mobile menu */}
        {navbar && (
          <div className="md:hidden mt-3 pb-3 border-t border-able-teal/10 pt-3 space-y-1" id="navbar-guest">
            <Link href="/"><a className="nav-link block w-full">Home</a></Link>
            <Link href="/login"><a className="nav-link block w-full">Login</a></Link>
            <Link href="/governmentLogin"><a className="nav-link block w-full">Admin Login</a></Link>
            <Link href="/contact"><a className="nav-link block w-full">Contact</a></Link>
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="nav-link w-full text-left flex items-center gap-2"
            >
              <span>{theme === 'light' ? '🌙' : '☀️'}</span>
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            {navbar && <Sidebar />}
          </div>
        )}
      </nav>
    </div>
  );
}

export default Header;
