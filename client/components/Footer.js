import Image from 'next/image';
import Link from 'next/link';

function Footer() {
  const links = [
    { href: '/governmentLogin', label: 'Admin Login' },
    { href: '#', label: 'Privacy Policy' },
    { href: '#', label: 'Licensing' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <footer className="footer-gradient text-white" role="contentinfo">
      {/* Wave top */}
      <div className="w-full overflow-hidden leading-none">
        <svg viewBox="0 0 1440 50" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-8">
          <path d="M0,25 C360,50 1080,0 1440,25 L1440,0 L0,0 Z" className="fill-white dark:fill-able-navy" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-4 pb-10">
        {/* Main footer content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">

          {/* Brand column */}
          <div className="space-y-4">
            <Link href="/">
              <a className="flex items-center gap-3 group w-fit" aria-label="AbleBridge Home">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-able-teal to-able-purple blur-md opacity-50 group-hover:opacity-80 transition-opacity" />
                  <Image src="/icon-256x256.png" width={48} height={48} className="relative rounded-full" alt="AbleBridge Logo" />
                </div>
                <span className="font-outfit font-bold text-2xl gradient-text">AbleBridge</span>
              </a>
            </Link>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              Building bridges for every ability — connecting differently-abled individuals with opportunities, schemes, and community.
            </p>
            {/* Social icons row */}
            <div className="flex items-center gap-3 pt-2">
              {[
                { label: 'Twitter', icon: '𝕏' },
                { label: 'LinkedIn', icon: 'in' },
                { label: 'YouTube', icon: '▶' },
              ].map(({ label, icon }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-9 h-9 rounded-full glass border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:border-able-teal/50 hover:bg-able-teal/10 transition-all duration-200 text-sm font-bold"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links column */}
          <div>
            <h3 className="font-outfit font-semibold text-white/90 mb-4 text-sm uppercase tracking-widest">Quick Links</h3>
            <ul className="space-y-2">
              {links.map(({ href, label }) => (
                <li key={label}>
                  <Link href={href}>
                    <a className="text-white/50 hover:text-able-teal-light text-sm transition-colors flex items-center gap-2 group">
                      <span className="w-1 h-1 rounded-full bg-able-teal opacity-0 group-hover:opacity-100 transition-opacity" />
                      {label}
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Accessibility commitment */}
          <div>
            <h3 className="font-outfit font-semibold text-white/90 mb-4 text-sm uppercase tracking-widest">Accessibility</h3>
            <div className="space-y-3">
              {[
                { icon: '♿', text: 'WCAG 2.1 AA Compliant' },
                { icon: '🔊', text: 'Screen Reader Friendly' },
                { icon: '🎤', text: 'Voice Navigation' },
                { icon: '👁️', text: 'High Contrast Support' },
              ].map(({ icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-white/50 text-sm">
                  <span className="text-base" aria-hidden="true">{icon}</span>
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Gradient divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-able-teal/30 to-transparent mb-6" />

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-white/40 text-sm text-center sm:text-left">
            © 2026{' '}
            <Link href="/">
              <a className="text-able-teal-light hover:text-able-teal transition-colors font-medium">AbleBridge</a>
            </Link>
            {' '}— Empowering Every Ability
          </p>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-able-teal/10 border border-able-teal/20 text-able-teal-light text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-able-teal animate-pulse" />
            Made with ♥ for inclusivity
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
