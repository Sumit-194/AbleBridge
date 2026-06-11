import { useState, useEffect } from 'react';
import { Auth } from '@supabase/ui';
import { supabase } from '../utils/supabaseClient';

const JobCard = ({ job, statusColor, statusIcon, statusLabel }) => (
  <div className={`bg-white dark:bg-gray-800/70 rounded-2xl border ${statusColor.border} shadow-sm p-5`}>
    <div className="flex items-start justify-between gap-3 mb-2">
      <div>
        <h3 className="font-outfit font-bold text-gray-900 dark:text-white">{job.job.position}</h3>
        <p className={`text-sm font-semibold ${statusColor.text}`}>{job.job.company.name}</p>
      </div>
      <span className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusColor.badge}`}>
        {statusIcon} {statusLabel}
      </span>
    </div>
    <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-3">{job.job.description}</p>
    <div className="flex flex-wrap gap-2">
      {[{ icon: '📍', val: job.job.location }, { icon: '🏢', val: job.job.sector }, { icon: '♿', val: job.job.disability }]
        .filter(({ val }) => val)
        .map(({ icon, val }) => (
          <span key={val} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-xs">
            {icon} {val}
          </span>
        ))}
    </div>
  </div>
);

function EnrolledJobs() {
  const [enrolledJobs, setEnrolledJobs] = useState([]);
  const [rejectedJobs, setRejectedJobs] = useState([]);
  const [acceptedJobs, setAcceptedJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = Auth.useUser();

  useEffect(() => {
    const fetchJobs = async (status, setter) => {
      if (!user?.id) return;
      const query = JSON.stringify({
        query: `query MyQuery { application(where: {profile_id: {_eq: "${user.id}"}, _and: {status: {_eq: ${status}}}}) { id job_id profile_id status job { company { name id } disability id description location position qualification salary sector } } }`,
      });
      const response = await fetch('/api/graphql', { headers: { 'content-type': 'application/json' }, method: 'POST', body: query });
      const responseJson = await response.json();
      if (responseJson?.data?.application) setter(responseJson.data.application);
    };

    Promise.all([
      fetchJobs(0, setEnrolledJobs),
      fetchJobs(1, setAcceptedJobs),
      fetchJobs(2, setRejectedJobs),
    ]).then(() => setIsLoading(false));
  }, [user?.id]);

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-teal-50/20 dark:from-able-navy dark:to-able-navy-light">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-able-teal border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500">Loading your applications...</p>
      </div>
    </div>
  );

  const sections = [
    {
      label: 'Pending Applications',
      icon: '⏳',
      note: 'These jobs are under review. Check your email for updates.',
      data: enrolledJobs,
      statusLabel: 'Pending',
      statusIcon: '⏳',
      statusColor: {
        header: 'from-amber-500 to-orange-500',
        border: 'border-amber-100 dark:border-amber-900/30',
        badge: 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
        text: 'text-amber-600',
      },
    },
    {
      label: 'Accepted Applications',
      icon: '✅',
      note: 'Congratulations! Check your email to connect with the recruiter.',
      data: acceptedJobs,
      statusLabel: 'Accepted',
      statusIcon: '✅',
      statusColor: {
        header: 'from-emerald-500 to-teal-500',
        border: 'border-emerald-100 dark:border-emerald-900/30',
        badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
        text: 'text-emerald-600',
      },
    },
    {
      label: 'Rejected Applications',
      icon: '💪',
      note: "Don't give up — keep applying! Every rejection is a step closer.",
      data: rejectedJobs,
      statusLabel: 'Rejected',
      statusIcon: '❌',
      statusColor: {
        header: 'from-red-500 to-rose-500',
        border: 'border-red-100 dark:border-red-900/30',
        badge: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400',
        text: 'text-red-500',
      },
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-teal-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy">
      {/* Page header */}
      <div className="bg-gradient-to-r from-able-teal to-able-purple py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-4xl block mb-3">📋</span>
          <h1 className="text-3xl sm:text-4xl font-outfit font-bold text-white mb-2">My Job Applications</h1>
          <p className="text-white/70">Track all your job applications in one place</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10 space-y-12">
        {sections.map(({ label, icon, note, data, statusLabel, statusIcon, statusColor }) => (
          <section key={label} aria-label={label}>
            {/* Section header */}
            <div className={`inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r ${statusColor.header} text-white text-sm font-bold shadow-md mb-5`}>
              <span>{icon}</span> {label} ({data.length})
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{note}</p>
            {data.length === 0 ? (
              <div className="text-center py-10 bg-white dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                <p className="text-gray-400 text-sm">No {label.toLowerCase()} yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {data.map((job) => (
                  <JobCard key={job.id} job={job} statusLabel={statusLabel} statusIcon={statusIcon} statusColor={statusColor} />
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

export default function EnrolledJobsWrapper() {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <EnrolledJobs supabaseClient={supabase}>
        <Auth supabaseClient={supabase} />
      </EnrolledJobs>
    </Auth.UserContextProvider>
  );
}
