import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

function GovernmentLogin() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem('accessLevel', 'government');
  }, []);

  const verify = async () => {
    setLoading(true);
    setError('');
    const query = JSON.stringify({
      query: `query MyQuery {
  admin(where: {name: {_eq: "${name}"}, _and: {password: {_eq: "${password}"}}}) {
    name id
  }
}`,
    });

    try {
      const response = await fetch('https://unique-cowbird-70.hasura.app/v1/graphql', {
        headers: {
          'content-type': 'application/json',
          'x-hasura-admin-secret': process.env.NEXT_PUBLIC_HASURA_ADMIN_SECRET,
        },
        method: 'POST',
        body: query,
      });
      const responseJson = await response.json();

      if (!responseJson.data?.admin?.length) {
        setError('Invalid name or password. Please try again.');
        setLoading(false);
        return;
      }
      localStorage.setItem('admin', responseJson.data.admin[0].id);
      router.push('/createdSchemes');
    } catch (err) {
      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  const loginSubmit = (e) => {
    e.preventDefault();
    verify();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-teal-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-able-gold to-amber-600 shadow-lg shadow-amber-500/25 mb-4">
            <span className="text-3xl" aria-hidden="true">🏛️</span>
          </div>
          <h1 className="text-3xl font-outfit font-bold mb-2" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Government Portal
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Official admin access for ministry departments</p>
        </div>

        {/* Badge */}
        <div className="flex justify-center mb-6">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 text-able-gold text-xs font-semibold">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            Secure Government Login
          </span>
        </div>

        {/* Card */}
        <form
          onSubmit={loginSubmit}
          className="bg-white dark:bg-gray-800/70 rounded-3xl border border-amber-100 dark:border-gray-700 shadow-xl shadow-amber-500/5 p-8 space-y-5"
          aria-label="Government login form"
        >
          {/* Error */}
          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Ministry Name</label>
            <input
              type="text"
              id="name"
              required
              placeholder="Ministry of Education"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-gold focus:border-able-gold transition text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Password</label>
            <input
              type="password"
              id="password"
              required
              placeholder="••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-gold focus:border-able-gold transition text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-gradient-to-r from-able-gold to-amber-600 text-white font-outfit font-bold text-base shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-able-gold focus:ring-offset-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Verifying...
              </>
            ) : (
              <>
                <span>Sign In</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-6">
          Regular user?{' '}
          <Link href="/login">
            <a className="text-able-teal hover:text-able-teal-dark font-medium transition-colors">Login here →</a>
          </Link>
        </p>
      </div>
    </div>
  );
}

export default GovernmentLogin;
