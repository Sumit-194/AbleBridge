import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import Router from 'next/router';
import { useState, useEffect } from 'react';
import Sidebar from '../Sidebar';

function AdminHeader() {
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

  if (!mounted) return null;

  const handleSignOut = () => {
    localStorage.removeItem('admin');
    Router.push('/');
  };

  const links = [
    { href: '/', label: 'Home' },
    { href: '/createScheme', label: 'Create Scheme' },
    { href: '/createdSchemes', label: 'Created Schemes' },
    { href: '/createJob', label: 'Post Job' },
    { href: '/createdJobs', label: 'Created Jobs' },
  ];

  return (
    <div>
      <nav
        className={`nav-glass sticky top-0 z-50 px-4 sm:px-6 py-3 transition-all duration-300 ${scrolled ? 'shadow-lg' : ''}`}
        role="navigation"
        aria-label="Admin navigation"
      >
        <div className="max-w-7xl flex flex-wrap justify-between items-center mx-auto">
          {/* Logo */}
          <Link href="/">
            <a className="flex items-center gap-3 group" aria-label="AbleBridge Admin Home">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-able-gold to-able-teal blur-md opacity-40 group-hover:opacity-70 transition-opacity" />
                <Image src="/icon-192x192.png" width={44} height={44} className="relative rounded-full" alt="AbleBridge Logo" />
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="font-outfit font-bold text-xl gradient-text leading-tight">AbleBridge</span>
                <span className="text-xs font-medium text-able-gold dark:text-able-gold-light leading-tight">Government Admin</span>
              </div>
            </a>
          </Link>

          {/* Admin badge */}
          <span className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-able-gold/15 text-able-gold border border-able-gold/30">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9 3a1 1 0 012 0v5.5a.5.5 0 001 0V4a1 1 0 112 0v4.5a.5.5 0 001 0V6a1 1 0 112 0v5a7 7 0 11-14 0V9a1 1 0 012 0v2.5a.5.5 0 001 0V4a1 1 0 012 0v4.5a.5.5 0 001 0V3z" clipRule="evenodd" />
            </svg>
            Admin Portal
          </span>

          {/* Mobile toggle */}
          <button
            type="button"
            className="inline-flex items-center p-2 rounded-xl md:hidden bg-able-gold/10 hover:bg-able-gold/20 text-able-gold transition focus:outline-none focus:ring-2 focus:ring-able-gold"
            aria-controls="navbar-admin" aria-expanded={navbar} aria-label="Toggle menu"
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
          <div className="hidden md:flex items-center gap-1" id="navbar-admin">
            {links.map(({ href, label }) => (
              <Link key={href} href={href}><a className="nav-link">{label}</a></Link>
            ))}
            <button onClick={handleSignOut} aria-label="Sign out" className="nav-link text-red-500 hover:text-red-600">Sign Out</button>
            <button
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              role="switch" aria-checked={theme === 'dark'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="ml-1 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold bg-gradient-to-r from-able-gold/10 to-able-teal/10 border border-able-gold/20 text-able-gold dark:text-able-gold-light hover:from-able-gold/20 transition focus:outline-none focus:ring-2 focus:ring-able-gold"
            >
              <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {navbar && (
          <div className="md:hidden mt-3 pb-3 border-t border-able-gold/10 pt-3 space-y-1">
            {links.map(({ href, label }) => (
              <Link key={href} href={href}><a className="nav-link block">{label}</a></Link>
            ))}
            <button onClick={handleSignOut} className="nav-link block w-full text-left text-red-500">Sign Out</button>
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

export default AdminHeader;
