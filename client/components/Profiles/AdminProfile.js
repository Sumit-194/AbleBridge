import { Auth } from '@supabase/ui';
import { supabase } from '../../utils/supabaseClient';

function AdminProfile({ user }) {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-zinc-900 dark:to-zinc-800 transition-colors duration-500">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold leading-8 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-500 mb-2">
            Administrator Profile
          </h1>
          <p className="mt-2 text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Welcome to the NGO/Government Admin dashboard view.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <div className="shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm dark:bg-zinc-900/90 border border-white/20 dark:border-zinc-700/50 p-8 hover:-translate-y-1 transition-transform duration-300">
              <div className="flex items-center justify-center h-24 w-24 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-4xl mx-auto mb-4 shadow-lg shadow-purple-500/30">
                A
              </div>
              <h2 className="text-xl font-semibold text-center text-gray-900 dark:text-white mb-2">
                {user?.email || "Admin User"}
              </h2>
              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                System Administrator
              </p>
            </div>
          </div>
          
          <div className="md:col-span-2">
            <div className="shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm dark:bg-zinc-900/90 border border-white/20 dark:border-zinc-700/50 p-8 h-full hover:-translate-y-1 transition-transform duration-300">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Quick Actions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-purple-300 hover:border-purple-500 hover:bg-purple-50/50 rounded-xl transition-all duration-300 group dark:border-zinc-600 dark:hover:border-purple-500">
                  <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">📊</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">View Analytics</span>
                </button>
                <button className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-indigo-300 hover:border-indigo-500 hover:bg-indigo-50/50 rounded-xl transition-all duration-300 group dark:border-zinc-600 dark:hover:border-indigo-500">
                  <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">⚙️</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">System Settings</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminProfileWrapper({ user }) {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <AdminProfile user={user} />
    </Auth.UserContextProvider>
  );
}
