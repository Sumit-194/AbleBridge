import React, { useEffect, useState } from 'react';
import { Auth } from '@supabase/ui';
import { supabase } from '../utils/supabaseClient';
import PopUpModalScheme from '../components/PopUpModals/PopUpModalScheme';

const BASE_QUERY = `query MyQuery { scheme { description eligibility id name type admin { name } } }`;

function Schemes() {
  const [isLoading, setIsLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [present, setPresent] = useState(true);
  const [selected, setSelected] = useState({});
  const [schemes, setSchemes] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const { user } = Auth.useUser();

  const get_schemes = async (ans) => {
    const response = await fetch('/api/graphql', { headers: { 'content-type': 'application/json' }, method: 'POST', body: JSON.stringify({ query: ans }) });
    const responseJson = await response.json();
    if (responseJson.errors) { setIsLoading(false); return; }
    if (responseJson.data?.scheme) setSchemes(responseJson.data.scheme);
    setIsLoading(false);
  };

  useEffect(() => { get_schemes(BASE_QUERY); }, []);

  const changePopUpState = () => setModal(!modal);

  const get_details = async (scheme) => {
    if (!user) return;
    setSelected(scheme);
    const query = `query MyQuery { beneficiary(where: {profile_id: {_eq: "${user.id}"}, scheme_id: {_eq: "${scheme.id}"}}) { id profile_id scheme_id status } }`;
    const response = await fetch('/api/graphql', { headers: { 'content-type': 'application/json' }, method: 'POST', body: JSON.stringify({ query }) });
    const responseJson = await response.json();
    if (responseJson.data?.beneficiary?.length === 0) setPresent(false);
    setIsLoading(false);
    changePopUpState();
  };

  function filteration_02(e) {
    const val = e.target.value;
    setSearch(val);
    if (category === 'All' || !val) { get_schemes(BASE_QUERY); return; }
    const field = category === 'scheme_name' ? 'name' : category === 'type_of_scheme' ? 'type' : 'eligibility';
    get_schemes(`query MyQuery { scheme(where: {${field}: {_ilike: "%${val}%"}}) { admin_id description eligibility id name type admin { name } } }`);
  }

  const typeColors = {
    Financial: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
    Educational: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
    Healthcare: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
    Employment: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
  };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-purple-50/20 dark:from-able-navy dark:to-able-navy-light">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-able-purple border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading schemes...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy">
      {/* Header */}
      <div className="bg-gradient-to-r from-able-purple to-able-teal py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-4xl block mb-3" aria-hidden="true">🏛️</span>
          <h1 className="text-3xl sm:text-4xl font-outfit font-bold text-white mb-2">Government Schemes</h1>
          <p className="text-white/70 max-w-lg mx-auto">Welfare programmes and benefits available for differently-abled individuals</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search */}
        <div className="bg-white dark:bg-gray-800/70 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 mb-8 flex flex-col sm:flex-row gap-3">
          <select
            aria-label="Filter schemes by category"
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-able-purple transition sm:w-48"
          >
            <option value="All">All Categories</option>
            <option value="scheme_name">Scheme Name</option>
            <option value="type_of_scheme">Type of Scheme</option>
            <option value="eligibility">Eligibility</option>
          </select>
          <div className="relative flex-1">
            <svg className="absolute left-3 inset-y-0 my-auto w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              value={search}
              aria-label="Search schemes"
              placeholder="Search by name, type, or eligibility..."
              className="w-full pl-10 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-purple transition text-sm"
              onChange={filteration_02}
            />
          </div>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Showing <span className="font-semibold text-able-purple">{schemes.length}</span> scheme{schemes.length !== 1 ? 's' : ''}
        </p>

        {schemes.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <span className="text-5xl block mb-4" aria-hidden="true">📋</span>
            <p className="text-lg font-medium">No schemes found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {schemes.map((scheme) => (
              <div
                key={scheme.id}
                className="bg-white dark:bg-gray-800/70 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-able-purple/30 transition-all duration-200 p-6"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h2 className="font-outfit font-bold text-gray-900 dark:text-white text-lg">{scheme.name}</h2>
                    <p className="text-able-purple font-medium text-sm">{scheme.admin?.name || 'Government Ministry'}</p>
                  </div>
                  <span className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${typeColors[scheme.type] || 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-400'}`}>
                    {scheme.type || 'General'}
                  </span>
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-3">{scheme.description}</p>
                <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-900/20 mb-4">
                  <p className="text-xs font-semibold text-purple-600 dark:text-purple-400 mb-1">Eligibility</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{scheme.eligibility}</p>
                </div>
                <button
                  onClick={() => get_details(scheme)}
                  disabled={!user}
                  title={!user ? 'Please sign in to apply' : ''}
                  aria-label={`Apply for ${scheme.name}`}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-able-purple to-able-teal text-white font-semibold text-sm shadow-md shadow-purple-500/20 hover:shadow-purple-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-purple-500/20"
                >
                  {user ? 'Apply for Scheme →' : 'Sign in to Apply'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && <PopUpModalScheme selected={selected} func={changePopUpState} setP={setPresent} registered={present} user={user} />}
    </div>
  );
}

export default function SchemesWrapper() {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <Schemes supabaseClient={supabase}>
        <Auth supabaseClient={supabase} />
      </Schemes>
    </Auth.UserContextProvider>
  );
}
