import { useState, useEffect, useCallback } from 'react';
import { Auth } from '@supabase/ui';
import { supabase } from '../utils/supabaseClient';
import PopUpModalJobs from '../components/PopUpModals/PopUpModalJobs';
import { useVoiceSearch } from '../hooks/useVoiceSearch';
import { useAccessibility } from '../context/AccessibilityContext';

function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [category, setCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [present, setPresent] = useState(true);
  const [selected, setSelected] = useState({});
  const { user } = Auth.useUser();
  const { showToast } = useAccessibility();

  const handleVoiceResult = useCallback((transcript) => {
    setSearch(transcript);
    showToast(`🎤 Searching for: "${transcript}"`, 'info');
  }, [showToast]);

  const { listening, supported: voiceSupported, startListening } = useVoiceSearch(handleVoiceResult);

  const get_jobs = async (ans) => {
    const response = await fetch('/api/graphql', {
      headers: { 'content-type': 'application/json' },
      method: 'POST',
      body: JSON.stringify({ query: ans }),
    });
    const responseJson = await response.json();
    if (responseJson.errors) { setIsLoading(false); return; }
    if (responseJson.data?.job) setJobs(responseJson.data.job);
    setIsLoading(false);
  };

  useEffect(() => {
    get_jobs(`query MyQuery { job { company_id description disability id location position qualification salary sector company { name } } }`);
  }, []);

  function changePopUpState() { setModal(!modal); }

  const get_details = async (job) => {
    setSelected(job);
    const query = `query MyQuery { application(where: {job_id: {_eq: "${job.id}"}, _and: {profile_id: {_eq: "${user.id}"}}}) { id job_id profile_id job { description company { name } } } }`;
    const response = await fetch('/api/graphql', { headers: { 'content-type': 'application/json' }, method: 'POST', body: JSON.stringify({ query }) });
    const responseJson = await response.json();
    if (responseJson.data.application.length === 0) setPresent(false);
    setIsLoading(false);
    changePopUpState();
  };

  function filteration_01(e) { setCategory(e.target.value); }
  function filteration_02(e) {
    const val = e.target.value;
    if (category === 'All' || !val) {
      get_jobs(`query MyQuery { job { company_id description disability id location position qualification salary sector company { name } } }`);
    } else {
      const q = category === 'company'
        ? `query MyQuery { job(where: {${category}: {name: {_ilike: "%${val}%"}}}) { company_id description disability id location position qualification salary sector company { name id } } }`
        : `query MyQuery { job(where: {${category}: {_ilike: "%${val}%"}}) { company_id description disability id location position qualification salary sector company { name id } } }`;
      get_jobs(q);
    }
  }

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-teal-50/20 dark:from-able-navy dark:to-able-navy-light">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-able-teal border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading jobs...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-teal-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy">
      {/* Page header */}
      <div className="bg-gradient-to-r from-able-teal to-able-purple py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <span className="inline-block text-4xl mb-3" aria-hidden="true">💼</span>
          <h1 className="text-3xl sm:text-4xl font-outfit font-bold text-white mb-2">Find Your Dream Job</h1>
          <p className="text-white/70 max-w-lg mx-auto">Browse jobs from inclusive employers who value diverse abilities</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search & filter bar */}
        <div role="search" aria-label="Job search and filter" className="bg-white dark:bg-gray-800/70 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 mb-8 flex flex-col sm:flex-row gap-3">
          <select
            id="category-select"
            aria-label="Filter jobs by category"
            value={category}
            onChange={filteration_01}
            className="px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-able-teal transition sm:w-48"
          >
            <option value="All">All Categories</option>
            <option value="company">Company</option>
            <option value="position">Job Position</option>
            <option value="disability">Disability Type</option>
            <option value="location">Location</option>
          </select>

          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="search"
              id="job-search"
              value={search}
              aria-label="Search jobs"
              placeholder="Search by company, position, disability type..."
              className="w-full pl-10 pr-24 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-teal transition text-sm"
              onChange={(e) => { setSearch(e.target.value); filteration_02(e); }}
            />
            {voiceSupported && (
              <button
                type="button"
                onClick={startListening}
                aria-label={listening ? 'Listening...' : 'Voice search'}
                aria-pressed={listening}
                className={`absolute right-14 inset-y-0 my-auto h-8 w-8 flex items-center justify-center rounded-full text-white transition focus:outline-none focus:ring-2 focus:ring-red-400 ${listening ? 'bg-red-600 animate-mic-pulse' : 'bg-red-500 hover:bg-red-600'}`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
              </button>
            )}
            <button
              type="button"
              aria-label="Search"
              className="absolute right-2 inset-y-0 my-auto h-8 px-3 btn-card text-xs rounded-lg py-0"
            >Search</button>
          </div>
        </div>

        {/* Jobs count badge */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing <span className="font-semibold text-able-teal">{jobs.length}</span> job{jobs.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Jobs as cards */}
        {jobs.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <span className="text-5xl block mb-4" aria-hidden="true">🔍</span>
            <p className="text-lg font-medium">No jobs found matching your search</p>
            <p className="text-sm mt-1">Try a different search term or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="bg-white dark:bg-gray-800/70 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-able-teal/30 transition-all duration-200 p-6"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h2 className="font-outfit font-bold text-gray-900 dark:text-white text-lg">{job.position}</h2>
                    <p className="text-able-teal font-semibold text-sm">{job.company.name}</p>
                  </div>
                  <span className="flex-shrink-0 px-3 py-1 rounded-full bg-able-teal/10 text-able-teal text-xs font-semibold border border-able-teal/20">
                    {job.sector || 'General'}
                  </span>
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-4">{job.description}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {[
                    { icon: '📍', val: job.location },
                    { icon: '💰', val: job.salary },
                    { icon: '🎓', val: job.qualification },
                    { icon: '♿', val: job.disability },
                  ].filter(({ val }) => val).map(({ icon, val }) => (
                    <span key={val} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs">
                      {icon} {val}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => get_details(job)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') get_details(job); }}
                  aria-label={`Apply for ${job.position} at ${job.company.name}`}
                  className="btn-card text-sm w-full justify-center"
                >
                  Apply Now →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <PopUpModalJobs selected={selected} func={changePopUpState} setP={setPresent} registered={present} user={user} />
      )}
    </div>
  );
}

export default function JobsPageWrapper() {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <JobsPage supabaseClient={supabase}>
        <Auth supabaseClient={supabase} />
      </JobsPage>
    </Auth.UserContextProvider>
  );
}
