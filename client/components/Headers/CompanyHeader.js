import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { useState, useEffect } from 'react';
import Router from 'next/router';
import { supabase } from '../../utils/supabaseClient';
import Sidebar from './CompanySidebar';

function CompanyHeader() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [navbar, setNavbar] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const signOutHandler = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('supabase.auth.token');
    Router.push('/');
  };

  if (!mounted) return null;

  const links = [
    { href: '/', label: 'Home' },
    { href: '/profile', label: 'Profile' },
    { href: '/createJob', label: 'Create Job' },
    { href: '/createdJobs', label: 'Jobs Created' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <div>
      <nav
        className={`nav-glass sticky top-0 z-50 px-4 sm:px-6 py-3 transition-all duration-300 ${scrolled ? 'shadow-lg' : ''}`}
        role="navigation"
        aria-label="Company navigation"
      >
        <div className="max-w-7xl flex flex-wrap justify-between items-center mx-auto">
          {/* Logo */}
          <Link href="/">
            <a className="flex items-center gap-3 group" aria-label="AbleBridge Home">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-able-purple to-able-teal blur-md opacity-40 group-hover:opacity-70 transition-opacity" />
                <Image src="/icon-192x192.png" width={44} height={44} className="relative rounded-full" alt="AbleBridge Logo" />
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="font-outfit font-bold text-xl gradient-text leading-tight">AbleBridge</span>
                <span className="text-xs font-medium text-able-purple dark:text-able-purple-light leading-tight">Company Portal</span>
              </div>
            </a>
          </Link>

          {/* Mobile toggle */}
          <button
            type="button"
            className="inline-flex items-center p-2 rounded-xl md:hidden bg-able-purple/10 hover:bg-able-purple/20 text-able-purple transition focus:outline-none focus:ring-2 focus:ring-able-purple"
            aria-controls="navbar-company" aria-expanded={navbar} aria-label="Toggle menu"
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

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1" id="navbar-company">
            {links.map(({ href, label }) => (
              <Link key={href} href={href}><a className="nav-link">{label}</a></Link>
            ))}
            <button onClick={signOutHandler} aria-label="Sign out" className="nav-link text-red-500 hover:text-red-600">Sign Out</button>
            <button
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              role="switch" aria-checked={theme === 'dark'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="ml-1 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold bg-gradient-to-r from-able-purple/10 to-able-teal/10 border border-able-purple/20 text-able-purple dark:text-able-purple-light hover:from-able-purple/20 transition focus:outline-none focus:ring-2 focus:ring-able-purple"
            >
              <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {navbar && (
          <div className="md:hidden mt-3 pb-3 border-t border-able-purple/10 pt-3 space-y-1">
            {links.map(({ href, label }) => (
              <Link key={href} href={href}><a className="nav-link block">{label}</a></Link>
            ))}
            <button onClick={signOutHandler} className="nav-link block w-full text-left text-red-500">Sign Out</button>
            <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="nav-link w-full text-left flex items-center gap-2">
              <span>{theme === 'light' ? '🌙' : '☀️'}</span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            <Sidebar />
          </div>
        )}
      </nav>
    </div>
  );
}

export default CompanyHeader;
