import { Auth } from '@supabase/ui';
import { supabase } from '../../utils/supabaseClient';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const Job = () => {
  const router = useRouter();
  const { user } = Auth.useUser();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [debugState, setDebugState] = useState(null);
  const [showDocModal, setShowDocModal] = useState(false);
  const [docUrl, setDocUrl] = useState('');
  const [isImgError, setIsImgError] = useState(false);

  const getApplications = async () => {
    if (!router.isReady || !user) return;
    const jobId = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id;
    const query = `query MyQuery {
  job(where: {id: {_eq: "${jobId}"}, company_id: {_eq: "${user.id}"}}) {
    applications(where: {status: {_eq: 0}}) {
      id
      job_id
      profile {
        id
        first_name
        last_name
      }
      status
    }
  }
}`;

    console.log("SENDING QUERY: ", query);
    const response = await fetch('/api/graphql', {
      headers: {
        'content-type': 'application/json',
      },
      method: 'POST',
      body: JSON.stringify({ query }),
    });

    const responseJson = await response.json();
    console.log("GRAPHQL RESPONSE:", JSON.stringify(responseJson, null, 2));
    
    // Safety check just in case responseJson has errors
    if (responseJson.errors) {
      console.error("GRAPHQL ERROR:", responseJson.errors);
      setApplications([]);
      setDebugState({ error: responseJson.errors, query, userId: user?.id, queryId: jobId });
      setIsLoading(false);
      return;
    }
    
    const fetchedApps = responseJson?.data?.job?.[0]?.applications || [];
    console.log("Setting applications to:", fetchedApps);
    setApplications(fetchedApps);
    setDebugState({ dataLength: fetchedApps.length, rawData: responseJson.data, userId: user?.id, queryId: jobId });
    setIsLoading(false);
  };

  useEffect(() => {
    if (router.isReady && user) {
      getApplications();
    }
  }, [router.isReady, router.query.id, user?.id]);

  const accept = async (id) => {
    const query = `mutation MyMutation {
  update_application(where: {id: {_eq: "${id}"}}, _set: {status: 1}) {
    returning {
      id
    }
  }
}`;

    const response = await fetch('/api/graphql', {
      headers: {
        'content-type': 'application/json',
      },
      method: 'POST',
      body: JSON.stringify({ query }),
    });

    const responseJson = await response.json();
    console.log(responseJson);
  };

  const reject = async (id) => {
    const query = `mutation MyMutation {
  update_application(where: {id: {_eq: "${id}"}}, _set: {status: 2}) {
    returning {
      id
    }
  }
}`;

    const response = await fetch('/api/graphql', {
      headers: {
        'content-type': 'application/json',
      },
      method: 'POST',
      body: JSON.stringify({ query }),
    });

    const responseJson = await response.json();
    console.log(responseJson);
  };

  if (isLoading) {
    return <h1 className="text-3xl text-center p-3">Loading...</h1>;
  }

  return (
    <div>
      <div className="overflow-x-auto relative shadow-md sm:rounded-lg m-10">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="py-3 px-6">
                Applicant name
              </th>
              <th scope="col" className="py-3 px-6">
                View Resume
              </th>
              <th scope="col" className="py-3 px-6">
                View Disability Certificate
              </th>
              <th scope="col" className="py-3 px-6">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {applications.map((application) => {
              return (
                <tr
                  key={application.id}
                  className="bg-white border-b dark:bg-gray-900 dark:border-gray-700"
                >
                  <th
                    scope="row"
                    className="py-4 px-6 font-medium text-gray-900 whitespace-nowrap dark:text-white"
                  >
                    {`${application.profile.first_name} ${application.profile.last_name}`}
                  </th>
                  <td className="py-4 px-6">
                    <p
                      className="font-medium text-blue-600 dark:text-blue-500 hover:underline cursor-pointer"
                      onClick={() => {
                        setDocUrl(`https://lcktdnnnvlpykdbxgogz.supabase.co/storage/v1/object/public/resume/public/${application.profile.id}.pdf`);
                        setIsImgError(false);
                        setShowDocModal(true);
                      }}
                    >
                      View Resume
                    </p>
                  </td>
                  <td className="py-4 px-6">
                    <p
                      className="font-medium text-blue-600 dark:text-blue-500 hover:underline cursor-pointer"
                      onClick={() => {
                        setDocUrl(`https://lcktdnnnvlpykdbxgogz.supabase.co/storage/v1/object/public/certificate/public/${application.profile.id}.pdf`);
                        setIsImgError(false);
                        setShowDocModal(true);
                      }}
                    >
                      View Disability Certificate
                    </p>
                  </td>
                  <td className="py-4 px-6">
                    <p
                      onClick={() => {
                        if (application.status === 0) {
                          application.status = 1;
                          accept(application.id);
                        }
                      }}
                      className={`font-medium text-blue-600 dark:text-blue-500 hover:underline ${
                        application.status !== 0
                          ? 'cursor-not-allowed'
                          : 'cursor-pointer'
                      }`}
                    >
                      Select <br />
                    </p>
                    <p
                      onClick={() => {
                        if (application.status === 0) {
                          application.status = 2;
                          reject(application.id);
                        }
                      }}
                      className={`font-medium text-blue-600 dark:text-blue-500 hover:underline ${
                        application.status !== 0
                          ? 'cursor-not-allowed'
                          : 'cursor-pointer'
                      }`}
                    >
                      Reject
                    </p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showDocModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black bg-opacity-70">
          <div className="bg-white rounded-xl shadow-2xl p-4 w-full max-w-5xl h-[85vh] flex flex-col dark:bg-zinc-800">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold dark:text-white">Document Viewer</h2>
              <button 
                onClick={() => setShowDocModal(false)} 
                className="text-gray-500 hover:text-red-500 transition-colors bg-gray-100 hover:bg-red-100 rounded-full p-2 dark:bg-zinc-700 dark:hover:bg-red-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="flex-grow w-full rounded-lg overflow-hidden bg-gray-50 dark:bg-zinc-900 border-0 shadow-inner flex items-center justify-center">
              {!isImgError ? (
                <img 
                  src={docUrl} 
                  onError={() => setIsImgError(true)} 
                  className="w-full h-full object-contain"
                  alt="Document Preview"
                />
              ) : (
                <iframe 
                  src={docUrl} 
                  className="w-full h-full border-0"
                ></iframe>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function logi() {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <Job supabaseClient={supabase}>
        <Auth supabaseClient={supabase} />
      </Job>
    </Auth.UserContextProvider>
  );
}
