import Link from 'next/link';
import Head from 'next/head';

export default function Custom404() {
  return (
    <>
      <Head>
        <title>Page Not Found — AbleBridge</title>
        <meta name="description" content="Sorry, this page could not be found." />
      </Head>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-teal-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy flex items-center justify-center px-4">
        <div className="max-w-lg text-center">
          {/* Giant 404 */}
          <div className="relative mb-4 select-none">
            <div className="text-[10rem] font-outfit font-extrabold leading-none gradient-text opacity-20 select-none">404</div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-able-teal to-able-purple flex items-center justify-center text-5xl shadow-2xl shadow-able-teal/30 animate-float">
                ♿
              </div>
            </div>
          </div>

          {/* Text */}
          <h1 className="text-3xl sm:text-4xl font-outfit font-bold text-gray-900 dark:text-white mb-3 mt-4">
            Page Not Found
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-lg leading-relaxed mb-10">
            Sorry, the path you&apos;re looking for doesn&apos;t exist. Let&apos;s get you back on track!
          </p>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 justify-center mb-10">
            <Link href="/">
              <a className="btn-primary text-base px-8 py-3">
                <span>Go Home</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l9-9 9 9M5 10v10h14V10" />
                </svg>
              </a>
            </Link>
            <Link href="/contact">
              <a className="btn-secondary text-base px-8 py-3">Report an Issue</a>
            </Link>
          </div>

          {/* Quick links */}
          <div className="bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
            <p className="text-xs uppercase tracking-widest font-semibold text-gray-400 mb-4">Quick Links</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { icon: '💼', label: 'Browse Jobs', href: '/jobs' },
                { icon: '🏛️', label: 'Govt Schemes', href: '/schemes' },
                { icon: '🗺️', label: 'Nearby Jobs', href: '/maps' },
                { icon: '👤', label: 'My Profile', href: '/profile' },
                { icon: '📞', label: 'Contact', href: '/contact' },
                { icon: '🔐', label: 'Login', href: '/login' },
              ].map(({ icon, label, href }) => (
                <Link key={href} href={href}>
                  <a className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 hover:bg-able-teal/10 dark:hover:bg-able-teal/10 text-gray-700 dark:text-gray-300 hover:text-able-teal text-sm font-medium transition group">
                    <span className="text-base">{icon}</span> {label}
                    <svg className="w-3.5 h-3.5 ml-auto text-gray-300 group-hover:text-able-teal transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
