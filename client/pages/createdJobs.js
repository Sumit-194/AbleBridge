import { useState, useEffect } from 'react';
import { Auth } from '@supabase/ui';
import { supabase } from '../utils/supabaseClient';
import Link from 'next/link';

function CreatedJobs() {
  const [isLoading, setIsLoading] = useState(true);
  const [createdJobs, setCreatedJobs] = useState([]);
  const { user } = Auth.useUser();
  const [adminId, setAdminId] = useState(null);

  useEffect(() => {
    setAdminId(localStorage.getItem('admin'));
  }, []);

  useEffect(() => {
    const get_jobs = async () => {
      const finalId = user?.id || adminId;
      if (!finalId) return;
      const query = `query MyQuery { job(where: {company_id: {_eq: "${finalId}"}}) { description disability id location position qualification salary sector company_id } }`;
      const response = await fetch('/api/graphql', { headers: { 'content-type': 'application/json' }, method: 'POST', body: JSON.stringify({ query }) });
      const responseJson = await response.json();
      setCreatedJobs(responseJson.data?.job ?? []);
      setIsLoading(false);
    };
    get_jobs();
  }, [user?.id, adminId]);

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-purple-50/20 dark:from-able-navy dark:to-able-navy-light">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-able-purple border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500">Loading your jobs...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy">
      <div className="bg-gradient-to-r from-able-purple to-able-teal py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-white">
          <div>
            <span className="text-3xl block mb-2">🏢</span>
            <h1 className="text-3xl font-outfit font-bold">Jobs You Created</h1>
            <p className="text-white/70 mt-1">View and manage your job listings. Click to see applicants.</p>
          </div>
          <Link href="/createJob">
            <a className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/15 border border-white/30 text-white font-semibold text-sm hover:bg-white/25 transition">
              + Post New Job
            </a>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {createdJobs.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
            <span className="text-5xl block mb-4">📭</span>
            <p className="text-gray-500 font-medium">No jobs posted yet</p>
            <Link href="/createJob">
              <a className="mt-4 inline-block btn-card text-sm">Post Your First Job →</a>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {createdJobs.map((job) => (
              <div key={job.id} className="bg-white dark:bg-gray-800/70 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-able-purple/30 transition-all p-6">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h2 className="font-outfit font-bold text-gray-900 dark:text-white text-lg">{job.position}</h2>
                  <span className="flex-shrink-0 px-3 py-1 rounded-full bg-able-purple/10 text-able-purple text-xs font-semibold border border-able-purple/20">
                    {job.sector || 'General'}
                  </span>
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-4">{job.description}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {[{ icon: '📍', val: job.location }, { icon: '💰', val: job.salary }, { icon: '🎓', val: job.qualification }, { icon: '♿', val: job.disability }]
                    .filter(({ val }) => val)
                    .map(({ icon, val }) => (
                      <span key={val} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs">
                        {icon} {val}
                      </span>
                    ))}
                </div>
                <Link href={`/createdJob/${job.id}`}>
                  <a className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-able-purple to-able-teal text-white font-semibold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all">
                    View Applicants →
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

export default function CreatedJobsWrapper() {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <CreatedJobs supabaseClient={supabase}>
        <Auth supabaseClient={supabase} />
      </CreatedJobs>
    </Auth.UserContextProvider>
  );
}
