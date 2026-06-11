import React, { useState, useEffect } from 'react';
import Link from 'next/link';

function CreatedSchemes() {
  const [isLoading, setIsLoading] = useState(true);
  const [schemes, setSchemes] = useState([]);

  useEffect(() => { get_schemes(); }, []);

  const get_schemes = async () => {
    const adminId = localStorage.getItem('admin');
    const query = JSON.stringify({
      query: `query MyQuery { scheme(where: {admin_id: {_eq: "${adminId}"}}) { admin_id description eligibility id name type } }`,
    });
    const response = await fetch('https://unique-cowbird-70.hasura.app/v1/graphql', {
      headers: { 'content-type': 'application/json', 'x-hasura-admin-secret': process.env.NEXT_PUBLIC_HASURA_ADMIN_SECRET },
      method: 'POST', body: query,
    });
    const responseJson = await response.json();
    setSchemes(responseJson.data.scheme);
    setIsLoading(false);
  };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-teal-50/20 dark:from-able-navy dark:to-able-navy-light">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-able-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500">Loading schemes...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/30 via-white to-teal-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy">
      <div className="bg-gradient-to-r from-able-gold to-amber-600 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-white">
          <div>
            <span className="text-3xl block mb-2">🏛️</span>
            <h1 className="text-3xl font-outfit font-bold">Government Schemes Created</h1>
            <p className="text-white/70 mt-1">Manage welfare programmes for differently-abled citizens</p>
          </div>
          <Link href="/createScheme">
            <a className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/15 border border-white/30 text-white font-semibold text-sm hover:bg-white/25 transition">
              + Add New Scheme
            </a>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {schemes.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
            <span className="text-5xl block mb-4">📋</span>
            <p className="text-gray-500 font-medium">No schemes created yet</p>
            <Link href="/createScheme">
              <a className="mt-4 inline-block px-6 py-2.5 rounded-full bg-gradient-to-r from-able-gold to-amber-600 text-white font-semibold text-sm">Add First Scheme →</a>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {schemes.map((scheme) => (
              <div key={scheme.id} className="bg-white dark:bg-gray-800/70 rounded-2xl border border-amber-100 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-amber-300/50 transition-all p-6">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h2 className="font-outfit font-bold text-gray-900 dark:text-white text-lg">{scheme.name}</h2>
                  <span className="flex-shrink-0 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-900/20 text-able-gold text-xs font-semibold border border-amber-200 dark:border-amber-800">
                    {scheme.type || 'General'}
                  </span>
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-3">{scheme.description}</p>
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 mb-4">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">Eligibility</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{scheme.eligibility}</p>
                </div>
                <Link href={`/createdScheme/${scheme.id}`}>
                  <a className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-able-gold to-amber-600 text-white font-semibold text-sm shadow-md hover:shadow-amber-500/30 hover:-translate-y-0.5 transition-all">
                    View Beneficiaries →
                  </a>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CreatedSchemes;
