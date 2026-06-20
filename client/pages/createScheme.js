import { useEffect, useState } from 'react';
import Image from 'next/image';

function CreateScheme() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('');
  const [admin, setAdmin] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { setAdmin(localStorage.getItem('admin')); }, []);

  const insert_scheme = async () => {
    setSubmitting(true);
    const query = JSON.stringify({
      query: `mutation MyMutation { insert_scheme(objects: {admin_id: "${admin}", description:"${description}", eligibility: "${eligibility}", name: "${name}", type: "${type}"}) { returning { admin_id } } }`,
    });
    const response = await fetch('https://unique-cowbird-70.hasura.app/v1/graphql', {
      headers: { 'content-type': 'application/json', 'x-hasura-admin-secret': process.env.NEXT_PUBLIC_HASURA_ADMIN_SECRET },
      method: 'POST', body: query,
    });
    await response.json();
    setSubmitting(false);
    setSuccess(true);
    setName(''); setDescription(''); setType(''); setEligibility('');
    setTimeout(() => setSuccess(false), 4000);
  };

  const createSchemeFunc = (e) => { e.preventDefault(); insert_scheme(); };

  const fieldClass = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-gold focus:border-able-gold transition text-sm";
  const labelClass = "block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5";

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/30 via-white to-teal-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy">
      {/* Header */}
      <div className="bg-gradient-to-r from-able-gold to-amber-600 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center text-white">
          <span className="text-4xl block mb-3">🏛️</span>
          <h1 className="text-3xl sm:text-4xl font-outfit font-bold mb-2">Create a Government Scheme</h1>
          <p className="text-white/70">Add new welfare schemes for differently-abled citizens</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="grid md:grid-cols-5 gap-8 items-start">
          {/* Form */}
          <form onSubmit={createSchemeFunc} className="md:col-span-3 bg-white dark:bg-gray-800/70 rounded-3xl border border-amber-100 dark:border-gray-700 shadow-xl shadow-amber-500/5 p-8 space-y-5">
            {success && (
              <div role="status" aria-live="polite" className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 text-emerald-700 dark:text-emerald-400 text-sm flex items-center gap-2">
                ✅ Scheme published successfully! It&apos;s now visible to all registered users.
              </div>
            )}

            <div>
              <label htmlFor="scheme_name" className={labelClass}>Scheme Name <span className="text-red-400">*</span></label>
              <input id="scheme_name" type="text" className={fieldClass} placeholder="e.g. NHFDC Education Loan Scheme" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="eligibility" className={labelClass}>Eligibility Criteria <span className="text-red-400">*</span></label>
                <input id="eligibility" type="text" className={fieldClass} placeholder="e.g. PwD certificate holder" value={eligibility} onChange={(e) => setEligibility(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="type" className={labelClass}>Type of Scheme <span className="text-red-400">*</span></label>
                <select id="type" className={fieldClass} value={type} onChange={(e) => setType(e.target.value)} required>
                  <option value="">Select type...</option>
                  <option value="Financial">Financial</option>
                  <option value="Educational">Educational</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Employment">Employment</option>
                  <option value="Housing">Housing</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="schema_description" className={labelClass}>Description <span className="text-red-400">*</span></label>
              <textarea id="schema_description" rows="4" className={fieldClass + ' resize-none'} placeholder="Describe the benefits, amount, duration, and how to avail this scheme..." value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>
            <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-gradient-to-r from-able-gold to-amber-600 text-white font-outfit font-bold text-base shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
              {submitting ? (
                <><svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Publishing...</>
              ) : (<>Publish Scheme <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg></>)}
            </button>
          </form>

          {/* Side panel */}
          <div className="md:col-span-2 space-y-6">
            <div className="flex justify-center">
              <Image src="/icon-384x384.png" width={200} height={200} alt="AbleBridge logo" className="rounded-3xl shadow-xl" />
            </div>
            <div className="bg-white dark:bg-gray-800/70 rounded-2xl border border-amber-100 dark:border-gray-700 p-5 space-y-3">
              <h3 className="font-outfit font-bold text-able-gold">Impact of Your Scheme</h3>
              {[
                { icon: '👥', text: 'Reach thousands of eligible differently-abled citizens' },
                { icon: '🗺️', text: 'Location-aware discovery for beneficiaries' },
                { icon: '📊', text: 'Track applications and approvals in real-time' },
                { icon: '🔔', text: 'Applicants notified automatically by email' },
              ].map(({ icon, text }) => (
                <div key={text} className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-400">
                  <span className="flex-shrink-0 text-base">{icon}</span> {text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateScheme;
