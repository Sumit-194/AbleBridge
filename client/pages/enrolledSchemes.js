import { useState, useEffect } from 'react';
import { Auth } from '@supabase/ui';
import { supabase } from '../utils/supabaseClient';

const SchemeCard = ({ entry, statusColor, statusIcon, statusLabel }) => (
  <div className={`bg-white dark:bg-gray-800/70 rounded-2xl border ${statusColor.border} shadow-sm p-5`}>
    <div className="flex items-start justify-between gap-3 mb-2">
      <div>
        <h3 className="font-outfit font-bold text-gray-900 dark:text-white">{entry.scheme.name}</h3>
        <p className={`text-sm font-semibold ${statusColor.text}`}>{entry.scheme.admin?.name || 'Government Ministry'}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusColor.badge}`}>
          {statusIcon} {statusLabel}
        </span>
        <span className="px-2 py-0.5 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-xs">
          {entry.scheme.type}
        </span>
      </div>
    </div>
    <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-3">{entry.scheme.description}</p>
    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Eligibility</p>
      <p className="text-sm text-gray-700 dark:text-gray-300">{entry.scheme.eligibility}</p>
    </div>
    {entry.justification && (
      <div className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20">
        <p className="text-xs font-semibold text-red-600 dark:text-red-400 mb-1">Justification</p>
        <p className="text-sm text-gray-700 dark:text-gray-300">{entry.justification}</p>
      </div>
    )}
  </div>
);

function EnrolledSchemes() {
  const [pending, setPending] = useState([]);
  const [accepted, setAccepted] = useState([]);
  const [rejected, setRejected] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = Auth.useUser();

  useEffect(() => {
    const fetchSchemes = async (status, setter) => {
      if (!user?.id) return;
      const query = JSON.stringify({
        query: `query MyQuery { beneficiary(where: {profile_id: {_eq: "${user.id}"}, _and: {status: {_eq: "${status}"}}}) { id justification profile_id scheme_id status scheme { admin { name id } eligibility description id name type } } }`,
      });
      const response = await fetch('/api/graphql', { headers: { 'content-type': 'application/json' }, method: 'POST', body: query });
      const responseJson = await response.json();
      if (responseJson?.data?.beneficiary) setter(responseJson.data.beneficiary);
    };

    Promise.all([
      fetchSchemes(0, setPending),
      fetchSchemes(1, setAccepted),
      fetchSchemes(2, setRejected),
    ]).then(() => setIsLoading(false));
  }, [user?.id]);

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-purple-50/20 dark:from-able-navy dark:to-able-navy-light">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-able-purple border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500">Loading your scheme applications...</p>
      </div>
    </div>
  );

  const sections = [
    {
      label: 'Pending Applications', icon: '⏳', note: 'These schemes are under review.',
      data: pending, statusLabel: 'Pending', statusIcon: '⏳',
      statusColor: { header: 'from-amber-500 to-orange-500', border: 'border-amber-100 dark:border-amber-900/30', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400', text: 'text-amber-600' },
    },
    {
      label: 'Approved Applications', icon: '✅', note: 'Check your email for details on how to avail your benefits.',
      data: accepted, statusLabel: 'Approved', statusIcon: '✅',
      statusColor: { header: 'from-emerald-500 to-teal-500', border: 'border-emerald-100 dark:border-emerald-900/30', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400', text: 'text-emerald-600' },
    },
    {
      label: 'Rejected Applications', icon: '📄', note: 'Rejection reason is provided below. You may reapply after reviewing eligibility.',
      data: rejected, statusLabel: 'Rejected', statusIcon: '❌',
      statusColor: { header: 'from-red-500 to-rose-500', border: 'border-red-100 dark:border-red-900/30', badge: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400', text: 'text-red-500' },
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy">
      <div className="bg-gradient-to-r from-able-purple to-able-teal py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-4xl block mb-3">📋</span>
          <h1 className="text-3xl sm:text-4xl font-outfit font-bold text-white mb-2">My Scheme Applications</h1>
          <p className="text-white/70">Track all your government scheme applications in one place</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10 space-y-12">
        {sections.map(({ label, icon, note, data, statusLabel, statusIcon, statusColor }) => (
          <section key={label} aria-label={label}>
            <div className={`inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r ${statusColor.header} text-white text-sm font-bold shadow-md mb-3`}>
              <span>{icon}</span> {label} ({data.length})
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{note}</p>
            {data.length === 0 ? (
              <div className="text-center py-10 bg-white dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                <p className="text-gray-400 text-sm">No {label.toLowerCase()} yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {data.map((entry) => (
                  <SchemeCard key={entry.id} entry={entry} statusLabel={statusLabel} statusIcon={statusIcon} statusColor={statusColor} />
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

export default function EnrolledSchemesWrapper() {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <EnrolledSchemes supabaseClient={supabase}>
        <Auth supabaseClient={supabase} />
      </EnrolledSchemes>
    </Auth.UserContextProvider>
  );
}
