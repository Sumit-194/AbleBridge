import { useState, useEffect, useCallback } from 'react';
import { Auth } from '@supabase/ui';
import { supabase } from '../../utils/supabaseClient';
import { useDropzone } from 'react-dropzone';

function CompanyProfile({ user }) {
  const [edit, setEdit] = useState(false);
  const [edit2, setEdit2] = useState(false);
  const [newCompany, setNewCompany] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [url, setUrl] = useState('');
  const [phone, setPhone] = useState(8888888888);
  const [date, setDate] = useState('');
  const [head, setHead] = useState('');
  const [gstin, setGstin] = useState('');
  const [about, setAbout] = useState();
  const [publicURL, setPublicURL] = useState('');
  const [base64, setBase64] = useState();

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } =
    useDropzone({});

  const files = acceptedFiles.map((file) => (
    <li key={file.path}>
      {file.path} - {file.size} bytes
    </li>
  ));

  const setupUser = useCallback(async () => {
    console.log(user.id);
    const query = JSON.stringify({
      query: `query MyQuery {
  company(where: {id: {_eq: "${user.id}"}}) {
    gstin
    head
    id
    mobile
    name
    website
    about
    establishment_date
  }
}
`,
    });

    const response = await fetch(
      'https://unique-cowbird-70.hasura.app/v1/graphql',
      {
        headers: {
          'content-type': 'application/json',
          'x-hasura-admin-secret': process.env.NEXT_PUBLIC_HASURA_ADMIN_SECRET,
        },
        method: 'POST',
        body: query,
      },
    );

    const responseJson = await response.json();
    console.log(responseJson);
    setEmail(user.email);

    if (responseJson.data?.company?.length > 0) {
      const u = responseJson.data.company[0];
      setGstin(u.gstin);
      setHead(u.head);
      setPhone(u.mobile);
      setName(u.name);
      setUrl(u.website);
      setAbout(u.about);
      setDate(u.establishment_date);

      const { publicURL: publicurl, error: pubError } = supabase.storage
        .from('association')
        .getPublicUrl(`public/${user.id}.pdf`);

      console.log('Association public URL:', publicurl, pubError);
      if (publicurl) {
        setPublicURL(publicurl);
      }
    } else {
      setNewCompany(true);
      setEdit(true);
      setEdit2(true);
    }
  }, [user]);

  useEffect(() => {
    //fetch the data from database.
    //set the values of the state variables.
    setupUser();
  }, [setupUser]);

  const submitForm = async () => {
    let query;
    if (newCompany) {
      query = JSON.stringify({
        query: `mutation MyMutation {
  insert_company(objects: {id: "${user.id}", head: "${head}", about: "${about}", gstin: "${gstin}", establishment_date: "${date}", mobile: ${phone}, name: "${name}", website: "${url}"}) {
    returning {
      id
    }
  }
}
`,
      });
    } else {
      query = JSON.stringify({
        query: `mutation MyMutation {
  update_company(where: {id: {_eq: "${user.id}"}}, _set: {about: "${about}", establishment_date: "${date}", gstin: "${gstin}", head: "${head}", mobile: ${phone}, name: "${name}", website: "${url}"}) {
    returning {
      id
    }
  }
}
`,
      });
    }
    const response = await fetch(
      'https://unique-cowbird-70.hasura.app/v1/graphql',
      {
        headers: {
          'content-type': 'application/json',
          'x-hasura-admin-secret': process.env.NEXT_PUBLIC_HASURA_ADMIN_SECRET,
        },
        method: 'POST',
        body: query,
      },
    );

    const responseJson = await response.json();
    console.log(responseJson);
  };

  function formResponse(e) {
    e.preventDefault();
    if (edit) {
      setEdit(false);
      // Save Changes into the database;
      const obj = {
        name,
        email,
        url,
        phone,
        date,
        head,
        gstin,
        about,
      };
      console.log(obj);
      //submit the changes made to the database.
      submitForm();
    } else {
      setEdit(true);
    }
  }
  function formResponse2(e) {
    e.preventDefault();
    if (edit2) {
      setEdit2(false);
    } else {
      setEdit2(true);
    }
  }

  async function fileSelectedHandler(event) {
    var cfktFile = event.target.files[0];
    // var reader = new FileReader();
    // reader.onload = function (FileLoadEvent) {
    //   var srcData = FileLoadEvent.target.result;
    //   setBase64(srcData);
    //   console.log(base64);
    // };
    // reader.readAsDataURL(file);
    console.log(event.target);
    const { data, error } = await supabase.storage
      .from('association')
      .upload(`public/${user.id}.pdf`, cfktFile, {
        cacheControl: '3600',
        upsert: true,
      });
    console.log(data);
    console.log(error);
    if (!error) {
      const { publicURL: publicurl } = supabase.storage
        .from('association')
        .getPublicUrl(`public/${user.id}.pdf`);
      if (publicurl) setPublicURL(publicurl);
    }
  }

  return (
    <>
    <div>
      {newCompany && (
        <div className="mx-10 mt-6 flex items-start gap-4 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 p-5 text-white shadow-lg">
          <span className="text-3xl" aria-hidden="true">🏢</span>
          <div className="flex-1">
            <p className="font-bold text-lg">Welcome to AbleBridge!</p>
            <p className="text-sm opacity-90 mt-1">
              Please fill in your company details below to complete your profile and start posting inclusive job listings.
            </p>
          </div>
          <button
            onClick={() => setNewCompany(false)}
            className="text-white/70 hover:text-white text-xl leading-none ml-2"
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      )}
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-zinc-900 dark:to-zinc-800 transition-colors duration-500 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto md:grid md:grid-cols-3 md:gap-8">
        <div className="md:col-span-1 mb-8 md:mb-0">
          <div className="px-4 sm:px-0 sticky top-10">
            <h3 className="text-3xl font-bold leading-8 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-500 mb-2">
              Company Information
            </h3>
            <p className="mt-2 text-base text-gray-600 dark:text-gray-400 leading-relaxed">
              ( This will be the details shown to the other users and
              companies )
            </p>
          </div>
        </div>
        <div className="mt-5 md:mt-0 md:col-span-2">
          <form className="shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm dark:bg-zinc-900/90 border border-white/20 dark:border-zinc-700/50 sm:overflow-hidden p-8 hover:-translate-y-1 transition-transform duration-300">
            <div className="grid gap-6 mb-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="company_name"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
                  >
                    Company name
                  </label>
                  <input
                    type="text"
                    id="company_name"
                    className="bg-gray-50/50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-200 block w-full p-3 dark:bg-zinc-800/80 dark:border-zinc-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="Google"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                    }}
                    disabled={!edit}
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="company_email"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
                  >
                    Company email
                  </label>
                  <input
                    type="email"
                    id="company_email"
                    className="bg-gray-50/50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-200 block w-full p-3 dark:bg-zinc-800/80 dark:border-zinc-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="google@gmail.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                    }}
                    disabled={!edit}
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="company_url"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
                  >
                    Company&apos;s website URL
                  </label>
                  <input
                    type="url"
                    id="company"
                    className="bg-gray-50/50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-200 block w-full p-3 dark:bg-zinc-800/80 dark:border-zinc-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="google.com"
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                    }}
                    disabled={!edit}
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact_number"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
                  >
                    Company&apos;s contact number
                  </label>
                  <input
                    type="tel"
                    id="contact_number"
                    className="bg-gray-50/50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-200 block w-full p-3 dark:bg-zinc-800/80 dark:border-zinc-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="8888888888"
                    pattern="[0-9]{10}"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                    }}
                    disabled={!edit}
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="establishment_date"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
                  >
                    Establishment date
                  </label>
                  <input
                    type="date"
                    id="website"
                    className="bg-gray-50/50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-200 block w-full p-3 dark:bg-zinc-800/80 dark:border-zinc-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="flowbite.com"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                    }}
                    disabled={!edit}
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="head"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
                  >
                    Company Head
                  </label>
                  <input
                    type="text"
                    id="head"
                    className="bg-gray-50/50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-200 block w-full p-3 dark:bg-zinc-800/80 dark:border-zinc-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="Elon Musk"
                    value={head}
                    onChange={(e) => {
                      setHead(e.target.value);
                    }}
                    disabled={!edit}
                    required
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="about"
                  className="block text-sm font-medium text-gray-700 dark:text-white"
                >
                  {' '}
                  About{' '}
                </label>
                <div className="mt-1">
                  <textarea
                    id="about"
                    name="about"
                    rows="3"
                    className="bg-gray-50/50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-200 block w-full p-3 dark:bg-zinc-800/80 dark:border-zinc-600 dark:placeholder-gray-400 dark:text-white"
                    placeholder="About company"
                    value={about}
                    onChange={(e) => {
                      setAbout(e.target.value);
                    }}
                    disabled={!edit}
                  ></textarea>
                </div>
                <br />
              </div>
              <div className="mb-6">
                <label
                  htmlFor="gstin"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
                >
                  Company&apos;s GSTIN Number (15 Digits)
                </label>
                <input
                  type="text"
                  id="gstin"
                  className="bg-gray-50/50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all duration-200 block w-full p-3 dark:bg-zinc-800/80 dark:border-zinc-600 dark:placeholder-gray-400 dark:text-white"
                  placeholder=""
                  value={gstin}
                  onChange={(e) => {
                    setGstin(e.target.value);
                  }}
                  disabled={!edit}
                  required
                />
              </div>
              <div className="px-6 py-4 bg-gray-50/80 text-right sm:px-8 dark:bg-zinc-800/80 backdrop-blur-sm rounded-b-2xl border-t border-gray-200 dark:border-zinc-700">
                <button
                  type="submit"
                  className="inline-flex justify-center py-2.5 px-8 border border-transparent shadow-[0_4px_14px_0_rgb(168,85,247,39%)] hover:shadow-[0_6px_20px_rgba(168,85,247,23%)] rounded-md text-white font-light transition duration-200 ease-linear transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 bg-gradient-to-r from-purple-600 to-indigo-500 hover:from-purple-500 hover:to-indigo-400"
                  onClick={(e) => {
                    formResponse(e);
                  }}
                >
                  {edit ? 'Save' : 'Edit'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="hidden sm:block" aria-hidden="true">
          <div className="py-8">
            <div className="border-t border-purple-200/50 dark:border-zinc-700/50 max-w-7xl mx-auto"></div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto md:grid md:grid-cols-3 md:gap-8 pb-12">
          <div className="md:col-span-1 mb-8 md:mb-0">
            <div className="px-4 sm:px-0 sticky top-10">
              <h1 className="text-3xl font-bold leading-8 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-500 mb-2">
                Company Profile
              </h1>
              <p className="mt-2 text-base text-gray-600 dark:text-gray-400 leading-relaxed">
                This information will be displayed publicly on your job listings, so be careful what you share.
              </p>
            </div>
          </div>
          <div className="mt-5 md:mt-0 md:col-span-2">
            <form action="#" method="POST" className="shadow-2xl rounded-2xl bg-white/90 backdrop-blur-sm dark:bg-zinc-900/90 border border-white/20 dark:border-zinc-700/50 sm:overflow-hidden hover:-translate-y-1 transition-transform duration-300">
              <div>
                <div className="px-6 py-8 space-y-6 sm:p-8">
                  {!publicURL ? (
                    <div {...getRootProps({ className: 'dropzone border-2 border-purple-300 hover:border-purple-500 hover:bg-purple-50/50 border-dashed rounded-lg dark:border-zinc-600 dark:hover:border-purple-500 transition-all duration-300 cursor-pointer mt-2 flex justify-center px-6 pt-5 pb-6' })}>
                      <div className="space-y-1 text-center w-full">
                        <label className="block text-sm font-medium text-gray-700 dark:text-white mb-4 pointer-events-none">
                          {' '}
                          Upload Article of association of the company{' '}
                        </label>
                          <svg
                            className="mx-auto h-12 w-12 text-purple-400"
                            stroke="currentColor"
                            fill="none"
                            viewBox="0 0 48 48"
                            aria-hidden="true"
                          >
                            <path
                              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <div className="flex text-sm text-gray-600">
                            <label
                              htmlFor="file-upload"
                              className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                            >
                              <span>Upload a file</span>
                              <input
                                id="file-upload"
                                {...getInputProps()}
                                name="file-upload"
                                type="file"
                                className="sr-only"
                                onChange={fileSelectedHandler}
                                disabled={!edit2}
                              />
                            </label>
                            <p className="pl-1">
                              {!isDragActive
                                ? 'or drag and drop'
                                : 'release to drop'}
                            </p>
                          </div>
                          <p className="text-xs text-gray-500">
                            PNG, JPG, GIF up to 10MB
                          </p>
                          <aside className="text-xs text-gray-500">
                            <ul>{files}</ul>
                          </aside>
                        </div>
                    </div>
                  ) : (
                    <div>
                      <h2 className="block text-sm font-medium text-gray-700 dark:text-white my-4">
                        Article of Association for Company Uploaded
                      </h2>
                      <object
                        width="100%"
                        height="400"
                        data={publicURL}
                        type="application/pdf"
                      >
                        {' '}
                      </object>
                    </div>
                  )}
                </div>
                <div className="px-6 py-4 bg-gray-50/80 text-right sm:px-8 dark:bg-zinc-800/80 backdrop-blur-sm rounded-b-2xl border-t border-gray-200 dark:border-zinc-700">
                  <button
                    type="submit"
                    className="inline-flex justify-center py-2.5 px-8 border border-transparent shadow-[0_4px_14px_0_rgb(168,85,247,39%)] hover:shadow-[0_6px_20px_rgba(168,85,247,23%)] rounded-md text-white font-light transition duration-200 ease-linear transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 bg-gradient-to-r from-purple-600 to-indigo-500 hover:from-purple-500 hover:to-indigo-400"
                    onClick={formResponse2}
                  >
                    {edit2 ? 'Save' : 'Edit'}
                  </button>
                </div>
              </div>
            </form>
        </div>
      </div>
    </div>
    </div>
    </>
  );
}

export default function logi({ user }) {
  return (
    <Auth.UserContextProvider supabaseClient={supabase}>
      <CompanyProfile supabaseClient={supabase} user={user}>
        <Auth supabaseClient={supabase} />
      </CompanyProfile>
    </Auth.UserContextProvider>
  );
}
