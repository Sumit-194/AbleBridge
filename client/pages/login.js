import Router from 'next/router';
import Link from 'next/link';
import { Auth } from '@supabase/ui';
import { useRouter } from 'next/router';
import { supabase } from '../utils/supabaseClient';
import { useState } from 'react';

const LoginInner = (props) => {
  const { user } = Auth.useUser();
  const router = useRouter();
  const [type, setType] = useState(null);
  const [selected, setSelected] = useState(null);

  if (user) {
    router.push({ pathname: '/profile', query: { type } }, 'profile');
  }

  const options = [
    {
      id: 'user',
      label: 'Differently-Abled User',
      desc: 'Find jobs, schemes & opportunities tailored for you',
      icon: '🙋',
      color: 'from-able-teal to-cyan-500',
      border: 'border-able-teal',
      ring: 'focus:ring-able-teal',
    },
    {
      id: 'company',
      label: 'Company / Employer',
      desc: 'Post inclusive job listings and find diverse talent',
      icon: '🏢',
      color: 'from-able-purple to-indigo-500',
      border: 'border-able-purple',
      ring: 'focus:ring-able-purple',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-teal-50/30 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Logo area */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-able-teal to-able-purple shadow-lg shadow-able-teal/25 mb-4">
            <span className="text-3xl" aria-hidden="true">♿</span>
          </div>
          <h1 className="text-3xl font-outfit font-bold gradient-text mb-2">Welcome Back</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Sign in to AbleBridge — Who are you?</p>
        </div>

        {/* Role selector */}
        <div className="space-y-3 mb-6">
          {options.map(({ id, label, desc, icon, color, border, ring }) => (
            <label
              key={id}
              htmlFor={`radio-${id}`}
              className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${selected === id
                  ? `${border} bg-gradient-to-r ${color} bg-opacity-5 shadow-md`
                  : 'border-gray-200 dark:border-gray-700 hover:border-able-teal/40 bg-white dark:bg-gray-800/50'
                }`}
            >
              <input
                id={`radio-${id}`}
                type="radio"
                name="role-select"
                className={`w-5 h-5 text-able-teal border-gray-300 ${ring} focus:ring-2`}
                onChange={() => {
                  localStorage.setItem('accessLevel', id);
                  setType(id);
                  setSelected(id);
                }}
              />
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-xl flex-shrink-0 shadow-sm`}>
                {icon}
              </div>
              <div>
                <p className="font-outfit font-semibold text-gray-900 dark:text-white text-sm">{label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            </label>
          ))}
        </div>

        {/* Auth form — rendered by Supabase UI */}
        <div className="bg-white dark:bg-gray-800/70 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-2">
          <article>{props.children}</article>
        </div>

        <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-6">
          Government officials?{' '}
          <Link href="/governmentLogin" className="text-able-gold hover:text-able-gold-dark font-medium transition-colors">
            Admin Login →
          </Link>
        </p>
      </div>
    </div>
  );
};

export default function LoginPage() {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <LoginInner supabaseClient={supabase}>
        <Auth supabaseClient={supabase} />
      </LoginInner>
    </Auth.UserContextProvider>
  );
}
