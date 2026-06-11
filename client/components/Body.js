import Link from 'next/link';
import Slideshow from './SlideShow';
import Flowchart from './Flowcharts/Flowchart';
import CompanyFlowchart from './Flowcharts/CompanyFlowchart';
import GovtFlowchart from './Flowcharts/GovtFlowchart';
import { useState, useEffect } from 'react';

const AccessibilityIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full" aria-hidden="true">
    <circle cx="12" cy="4" r="2" />
    <path d="M15.89 8.11C15.5 7.72 14.83 7 14 7h-4c-.83 0-1.5.72-1.89 1.11L6 10h2l1.5-1.5V12l-1.45 6.27L10 20l.72-3H13.28l.72 3 1.95-1.73L14.5 12V8.5L16 10h2l-2.11-1.89z" />
  </svg>
);

const features = [
  {
    id: 'dream-job',
    icon: '💼',
    title: 'Get Your Dream Job',
    desc: 'Register yourself for the perfect job opportunities waiting just for you!',
    cta: 'Browse Jobs',
    href: '/jobs',
    img: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=400&h=220&fit=crop&auto=format',
    alt: 'Professional job opportunity',
    gradient: 'from-teal-500 to-cyan-600',
  },

  {
    id: 'nearest-job',
    icon: '📍',
    title: 'Nearest Job',
    desc: 'Find nearby job opportunities available from your current location.',
    cta: 'View on Map',
    href: '/maps',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=220&fit=crop&auto=format',
    alt: 'Map showing nearby job locations',
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'post-job',
    icon: '🏢',
    title: 'Post a Job Offer',
    desc: 'Companies can post job offers and look for inclusive talent.',
    cta: 'Post a Job',
    href: '/createJob',
    img: 'https://images.unsplash.com/photo-1553484771-371a605b060b?w=400&h=220&fit=crop&auto=format',
    alt: 'Company posting a job listing',
    gradient: 'from-blue-500 to-indigo-600',
    showFor: ['company'],
  },
  {
    id: 'add-scheme',
    icon: '📋',
    title: 'Add New Schemes',
    desc: 'Government ministries can add new schemes for the differently-abled.',
    cta: 'Add Schemes',
    href: '/createScheme',
    img: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=400&h=220&fit=crop&auto=format',
    alt: 'Government schemes documentation',
    gradient: 'from-amber-500 to-orange-600',
    showFor: ['government'],
  },
  {
    id: 'gov-schemes',
    icon: '🏛️',
    title: 'Government Schemes',
    desc: 'Benefit yourself from all the government schemes available for you.',
    cta: 'Apply for Schemes',
    href: '/schemes',
    img: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=400&h=220&fit=crop&auto=format',
    alt: 'Government building representing official schemes',
    gradient: 'from-rose-500 to-pink-600',
  },
];

const stats = [
  { value: '10,000+', label: 'Users Empowered' },
  { value: '500+', label: 'Partner Companies' },
  { value: '200+', label: 'Govt. Schemes' },
  { value: '50+', label: 'Cities Covered' },
];

function Body() {
  const [level, setLevel] = useState('');

  useEffect(() => {
    setLevel(localStorage.getItem('accessLevel'));
  }, []);

  return (
    <div className="bg-white dark:bg-able-navy font-inter">

      {/* ── Hero Section ─────────────────────────────────────── */}
      <section className="hero-bg relative min-h-[90vh] flex items-center justify-center overflow-hidden" aria-label="Welcome hero">
        {/* Decorative orbs */}
        <div className="hero-orb w-96 h-96 bg-able-teal top-10 -left-20" style={{ animationDelay: '0s' }} />
        <div className="hero-orb w-72 h-72 bg-able-purple bottom-20 -right-10" style={{ animationDelay: '3s' }} />
        <div className="hero-orb w-48 h-48 bg-able-gold top-1/2 right-1/4" style={{ animationDelay: '1.5s' }} />

        {/* Floating accessibility icons */}
        <div className="absolute top-16 right-16 w-16 h-16 text-white/20 animate-float hidden lg:block" style={{ animationDelay: '0s' }}>
          <AccessibilityIcon />
        </div>
        <div className="absolute bottom-24 left-24 w-12 h-12 text-white/15 animate-float hidden lg:block" style={{ animationDelay: '2s' }}>
          <AccessibilityIcon />
        </div>
        <div className="absolute top-1/3 left-12 w-8 h-8 text-white/10 animate-float hidden lg:block" style={{ animationDelay: '4s' }}>
          <AccessibilityIcon />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          {/* Tag line badge */}
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full glass border border-white/20 text-white/80 text-sm font-medium animate-fade-in-up">
            <span className="w-2 h-2 rounded-full bg-able-teal-light animate-pulse" />
            Empowering Every Ability — Bridging the Gap
          </div>

          {/* Main headline */}
          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-outfit font-extrabold text-white mb-6 leading-tight animate-fade-in-up"
            style={{ animationDelay: '0.1s' }}
          >
            Ability is for{' '}
            <span className="relative inline-block">
              <span className="gradient-text">Everyone</span>
            </span>
          </h1>

          {/* Subtext */}
          <p
            className="text-lg sm:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up"
            style={{ animationDelay: '0.2s' }}
          >
            AbleBridge connects differently-abled individuals with dream jobs, government welfare schemes, and a community that understands their needs.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-wrap justify-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Link href="/login">
              <a className="btn-primary text-base px-8 py-3.5">
                <span>Get Started Free</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
            </Link>
            <Link href="/contact">
              <a className="btn-secondary text-base px-8 py-3.5">Learn More</a>
            </Link>
          </div>

          {/* Stats row */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            {stats.map(({ value, label }) => (
              <div key={label} className="glass rounded-2xl p-4 text-center border border-white/10">
                <div className="text-2xl sm:text-3xl font-outfit font-bold text-white mb-1">{value}</div>
                <div className="text-xs sm:text-sm text-white/60">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-12 fill-white dark:fill-able-navy">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
          </svg>
        </div>
      </section>

      {/* ── Slideshow ─────────────────────────────────────────── */}
      <div className="w-full">
        <Slideshow />
      </div>

      {/* ── Flowchart (role-based) ───────────────────────────── */}
      {(level === 'user' || level === 'company' || level === 'government') && (
        <section className="bg-gradient-to-b from-white to-gray-50 dark:from-able-navy dark:to-able-navy-light py-8">
          <div className="max-w-7xl mx-auto px-4">
            {level === 'user' && <Flowchart />}
            {level === 'company' && <CompanyFlowchart />}
            {level === 'government' && <GovtFlowchart />}
          </div>
        </section>
      )}

      {/* ── Features Section ─────────────────────────────────── */}
      <section
        className="bg-gradient-to-b from-white to-gray-50 dark:from-able-navy dark:to-able-navy-light py-20 px-4"
        aria-label="Platform features"
      >
        <div className="max-w-7xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-14">
            <span className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold bg-able-teal/10 text-able-teal dark:text-able-teal-light border border-able-teal/20 mb-4">
              Everything You Need
            </span>
            <h2 className="text-3xl sm:text-4xl font-outfit font-bold text-gray-900 dark:text-white mb-4">
              Features of{' '}
              <span className="gradient-text">AbleBridge</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed">
              After logging in, users can avail various government schemes and apply for jobs available for them — all in one accessible platform.
            </p>
          </div>

          {/* Feature cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.filter(f => !f.showFor || f.showFor.includes(level)).map(({ id, icon, title, desc, cta, href, img, alt, gradient }) => (
              <div key={id} className="feature-card group" id={`feature-${id}`}>
                {/* Card image */}
                <div className="relative overflow-hidden h-32">
                  <img src={img} alt={alt} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className={`absolute inset-0 bg-gradient-to-t ${gradient} opacity-50`} />
                  <div className="absolute top-4 left-4 w-10 h-10 rounded-xl glass flex items-center justify-center text-xl shadow-lg">
                    {icon}
                  </div>
                </div>

                {/* Card body */}
                <div className="p-6">
                  <h3 className="text-xl font-outfit font-bold text-gray-900 dark:text-white mb-2 group-hover:text-able-teal dark:group-hover:text-able-teal-light transition-colors">
                    {title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-5">
                    {desc}
                  </p>
                  <Link href={href}>
                    <a className="btn-card inline-flex items-center gap-2 text-sm">
                      {cta}
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </a>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Empowerment Banner ───────────────────────────────── */}
      <section className="relative overflow-hidden py-20 px-4 bg-gradient-to-r from-able-teal via-able-purple to-able-teal bg-size-200 animate-gradient-shift" aria-label="Call to action">
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <div className="text-5xl mb-4" aria-hidden="true">♿</div>
          <h2 className="text-3xl sm:text-4xl font-outfit font-bold text-white mb-4">
            Ready to Build Your Future?
          </h2>
          <p className="text-white/75 text-lg mb-8 leading-relaxed">
            Join thousands of differently-abled individuals who are already discovering jobs and schemes tailored for them.
          </p>
          <Link href="/login">
            <a className="inline-flex items-center gap-2 px-10 py-4 rounded-full bg-white text-able-teal font-outfit font-bold text-lg shadow-2xl hover:shadow-white/25 hover:-translate-y-1 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-white/50">
              Join AbleBridge Today
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Body;
