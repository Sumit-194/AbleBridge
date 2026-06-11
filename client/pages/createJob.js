import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Auth } from '@supabase/ui';
import { supabase } from '../utils/supabaseClient';

function CreateJobPage() {
  const [jobPosition, setJobPosition] = useState('');
  const [salary, setSalary] = useState('');
  const [description, setDescription] = useState('');
  const [qualification, setQualification] = useState('');
  const [sector, setSector] = useState('');
  const [disability, setDisability] = useState('');
  const [location, setLocation] = useState('');
  const [id, setId] = useState('');
  const [adminId, setAdminId] = useState('');
  const [isHydrated, setIsHydrated] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user } = Auth.useUser();

  useEffect(() => {
    setIsHydrated(true);
    if (user) setId(user.id);
    const admin = localStorage.getItem('admin');
    if (admin) setAdminId(admin);
  }, [user]);

  const insert_job = async () => {
    setSubmitting(true);
    const finalId = id || adminId;
    const query = `mutation MyMutation { insert_job(objects: {company_id: "${finalId}", description: "${description}", disability: "${disability}", location: "${location}", position: "${jobPosition}", qualification: "${qualification}", salary: "${salary}", sector: "${sector}"}) { returning { company_id } } }`;
    const response = await fetch('/api/graphql', { headers: { 'content-type': 'application/json' }, method: 'POST', body: JSON.stringify({ query }) });
    const responseJson = await response.json();
    setSubmitting(false);
    if (responseJson.errors) { alert('Error creating job.'); return; }
    if (responseJson.data) {
      setSuccess(true);
      setJobPosition(''); setSalary(''); setDescription(''); setQualification(''); setSector(''); setDisability(''); setLocation('');
      setTimeout(() => setSuccess(false), 4000);
    }
  };

  const createJobFunc = (e) => {
    e.preventDefault();
    if (!user && !adminId) { alert('Please log in as a company or admin first'); return; }
    insert_job();
  };

  if (!isHydrated) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-purple-50/20 dark:from-able-navy dark:to-able-navy-light">
      <div className="w-10 h-10 border-4 border-able-purple border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user && !adminId) return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-gray-50 to-purple-50/20 dark:from-able-navy dark:to-able-navy-light">
      <div className="text-center">
        <span className="text-5xl block mb-4">🔐</span>
        <h1 className="text-2xl font-outfit font-bold text-gray-900 dark:text-white mb-2">Please log in</h1>
        <p className="text-gray-500">You need an authorized account to post jobs.</p>
        <Link href="/login">
          <a className="mt-6 inline-block btn-primary text-sm px-6 py-3">Login Now →</a>
        </Link>
      </div>
    </div>
  );

  const fieldClass = "w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-able-purple focus:border-able-purple transition text-sm";
  const labelClass = "block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50/20 dark:from-able-navy dark:via-able-navy-light dark:to-able-navy">
      {/* Header */}
      <div className="bg-gradient-to-r from-able-purple to-able-teal py-12 px-4">
        <div className="max-w-4xl mx-auto text-center text-white">
          <span className="text-4xl block mb-3">💼</span>
          <h1 className="text-3xl sm:text-4xl font-outfit font-bold mb-2">Post a Job Offer</h1>
          <p className="text-white/70">Create inclusive job listings for differently-abled individuals</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="grid md:grid-cols-5 gap-8 items-start">
          {/* Form */}
          <form onSubmit={createJobFunc} className="md:col-span-3 bg-white dark:bg-gray-800/70 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl shadow-purple-500/5 p-8 space-y-5">
            {/* Success banner */}
            {success && (
              <div role="status" aria-live="polite" className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 text-emerald-700 dark:text-emerald-400 text-sm flex items-center gap-2">
                ✅ Job posted successfully! It&apos;s now visible to all registered users.
              </div>
            )}

            <div>
              <label htmlFor="job_position" className={labelClass}>Job Position <span className="text-red-400">*</span></label>
              <input id="job_position" type="text" className={fieldClass} placeholder="e.g. Software Engineer" value={jobPosition} onChange={(e) => setJobPosition(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="salary" className={labelClass}>Salary <span className="text-red-400">*</span></label>
              <input id="salary" type="text" className={fieldClass} placeholder="e.g. ₹4-6 LPA" value={salary} onChange={(e) => setSalary(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="description" className={labelClass}>Job Description <span className="text-red-400">*</span></label>
              <textarea id="description" rows="3" className={fieldClass + ' resize-none'} placeholder="Describe the role, responsibilities, and work environment..." value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="qualification" className={labelClass}>Qualification Required <span className="text-red-400">*</span></label>
                <input id="qualification" type="text" className={fieldClass} placeholder="e.g. B.Tech / Any Graduate" value={qualification} onChange={(e) => setQualification(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="sector" className={labelClass}>Sector <span className="text-red-400">*</span></label>
                <input id="sector" type="text" className={fieldClass} placeholder="e.g. IT, Healthcare, Finance" value={sector} onChange={(e) => setSector(e.target.value)} required />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="disability_type" className={labelClass}>Disability Types Supported <span className="text-red-400">*</span></label>
                <input id="disability_type" type="text" className={fieldClass} placeholder="e.g. Visual, Hearing, Physical" value={disability} onChange={(e) => setDisability(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="location" className={labelClass}>Location <span className="text-red-400">*</span></label>
                <input id="location" type="text" className={fieldClass} placeholder="e.g. Mumbai / Remote" value={location} onChange={(e) => setLocation(e.target.value)} required />
              </div>
            </div>
            <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-gradient-to-r from-able-purple to-able-teal text-white font-outfit font-bold text-base shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
              {submitting ? (
                <><svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Posting...</>
              ) : (<>Post Job <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg></>)}
            </button>
          </form>

          {/* Side panel */}
          <div className="md:col-span-2 space-y-6">
            <div className="flex justify-center">
              <Image src="/icon-384x384.png" width={200} height={200} alt="AbleBridge logo" className="rounded-3xl shadow-xl" />
            </div>
            <div className="bg-white dark:bg-gray-800/70 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 space-y-3">
              <h3 className="font-outfit font-bold gradient-text">Why post on AbleBridge?</h3>
              {[
                { icon: '🎯', text: 'Reach thousands of talented differently-abled candidates' },
                { icon: '✅', text: 'Show your commitment to inclusive hiring' },
                { icon: '🔍', text: 'Smart disability-type matching with your job' },
                { icon: '📊', text: 'Track applications in real-time' },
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

export default function CreateJob() {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <CreateJobPage supabaseClient={supabase}>
        <Auth supabaseClient={supabase} />
      </CreateJobPage>
    </Auth.UserContextProvider>
  );
}
