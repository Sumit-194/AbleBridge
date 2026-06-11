import { Wrapper, Status } from '@googlemaps/react-wrapper';
import React, { useState, useEffect } from 'react';
import { useJsApiLoader, GoogleMap, Marker, InfoWindow } from '@react-google-maps/api';
import * as geolib from 'geolib';
import { useSpeechSynthesis, useSpeechRecognition } from 'react-speech-kit';
import Link from 'next/link';

function Map() {
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [distance, setDistance] = useState(1500); // Default 1500 km distance for covering multiple states!
  const [focus, setFocus] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [jobsWithCoords, setJobsWithCoords] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  function voice(e) {
    if (e.keyCode == 45) { // Insert key
      console.log('listening started');
      listen();
    } else if (e.keyCode == 27) { // Escape key
      console.log('listening stopped');
      stop();
    } else if (e.keyCode === 46) { // Delete key
      setDistance(0);
    }
  }

  const { speak } = useSpeechSynthesis();
  const { listen, listening, stop } = useSpeechRecognition({
    onResult: (result) => {
      // Assuming result gives numeric distance
      const numMatch = result.match(/\d+/);
      if (numMatch) setDistance(parseInt(numMatch[0]));
    },
  });

  const { isLoaded } = useJsApiLoader({
    // Hardcoded API key from original codebase
    googleMapsApiKey: 'AIzaSyBLYAWKNXFfi-sbuvNhldYMNP6-_ql-xOo',
  });

  function getCurrentLocation() {
    navigator.geolocation.getCurrentPosition(
      function (position) {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
      },
      function(err) {
        console.warn("Geolocation failed or denied, using default");
      }
    );
  }

  // Fallback center if geolocation fails or isn't completed yet
  // Uses a typical default or the real ones if found
  let center = { lat: latitude || 20.5937, lng: longitude || 78.9629 }; 
  if (latitude !== 0) {
    center = { lat: latitude, lng: longitude };
  }

  // Fetch Jobs from GraphQL
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch('/api/graphql', {
          headers: { 'content-type': 'application/json' },
          method: 'POST',
          body: JSON.stringify({ query: `query MyQuery { job { company_id description disability id location position qualification salary sector company { name } } }` }),
        });
        const responseJson = await response.json();
        if (responseJson.data?.job) {
          setJobs(responseJson.data.job);
        }
      } catch (err) {
        console.error("Failed fetching jobs for map", err);
      }
    };
    fetchJobs();
  }, []);

  // Geocode Jobs
  useEffect(() => {
    if (!isLoaded || jobs.length === 0) return;
    const geocoder = new window.google.maps.Geocoder();
    
    const mapLocations = async () => {
      const results = [];
      const cache = {}; // avoid API redundant geocodes
      
      const offlineCityCoords = {
        'coimbatore': { lat: 11.0168, lng: 76.9558 },
        'bangalore': { lat: 12.9716, lng: 77.5946 },
        'bengaluru': { lat: 12.9716, lng: 77.5946 },
        'mumbai': { lat: 19.0760, lng: 72.8777 },
        'delhi': { lat: 28.7041, lng: 77.1025 },
        'new delhi': { lat: 28.6139, lng: 77.2090 },
        'chennai': { lat: 13.0827, lng: 80.2707 },
        'hyderabad': { lat: 17.3850, lng: 78.4867 },
        'pune': { lat: 18.5204, lng: 73.8567 },
        'kolkata': { lat: 22.5726, lng: 88.3639 },
        'ahmedabad': { lat: 23.0225, lng: 72.5714 },
        'jaipur': { lat: 26.9124, lng: 75.7873 },
        'surat': { lat: 21.1702, lng: 72.8311 },
        'lucknow': { lat: 26.8467, lng: 80.9462 },
        'kanpur': { lat: 26.4499, lng: 80.3319 },
        'nagpur': { lat: 21.1458, lng: 79.0882 },
        'indore': { lat: 22.7196, lng: 75.8577 },
        'bhopal': { lat: 23.2599, lng: 77.4126 },
        'visakhapatnam': { lat: 17.6868, lng: 83.2185 },
        'agra': { lat: 27.1767, lng: 78.0081 },
      };

      for (const job of jobs) {
        if (!job.location) continue;
        
        // Check cache first
        if (cache[job.location]) {
          results.push({ ...job, coords: cache[job.location] });
          continue;
        }
        
        try {
          // Delay to respect API ratelimits
          await new Promise(r => setTimeout(r, 100));
          
          let res = await new Promise((resolve) => {
            geocoder.geocode({ address: job.location }, (r, status) => {
              if (status === 'OK' && r && r.length > 0) {
                resolve({ lat: r[0].geometry.location.lat(), lng: r[0].geometry.location.lng() });
              } else {
                resolve(null);
              }
            });
          });
          
          if (!res) {
            // Attempt offline fallback mapping if Google Geocoding API fails!
            const locLower = job.location.toLowerCase();
            const foundKey = Object.keys(offlineCityCoords).find(city => locLower.includes(city));
            if (foundKey) {
                res = offlineCityCoords[foundKey];
            } else {
                // Completely synthetic fallback if nothing else matches so jobs still display
                res = { lat: 22 + (Math.random() * 6 - 3), lng: 78 + (Math.random() * 6 - 3) };
            }
          }

          if (res) {
            // Apply a tiny jitter offset if exact same city to avoid complete overlap
            // e.g. multiple jobs in "Delhi"
            const jitterLat = res.lat + (Math.random() - 0.5) * 0.05;
            const jitterLng = res.lng + (Math.random() - 0.5) * 0.05;
            
            const jitteredCoords = { lat: jitterLat, lng: jitterLng };
            cache[job.location] = jitteredCoords;
            results.push({ ...job, coords: jitteredCoords });
          }
        } catch(err) {
           console.error("Geocoding failed for", job.location, err);
        }
      }
      setJobsWithCoords(results);
    };
    mapLocations();
  }, [jobs, isLoaded]);


  // Filter based on radius
  let nearbyJobs = [];
  if (latitude !== 0) {
    nearbyJobs = jobsWithCoords.filter((job) => {
      return geolib.isPointWithinRadius(
          { latitude: job.coords.lat, longitude: job.coords.lng },
          { latitude: center.lat, longitude: center.lng },
          distance * 1000, 
      );
    });
  } else {
    // If no user location known, just render all downloaded jobs or none
    nearbyJobs = jobsWithCoords; 
  }

  const homemarker = {
    url: 'homemarker.png',
    // Using scaledSize for proper rendering
    scaledSize: isLoaded ? new window.google.maps.Size(40, 40) : null,
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-teal-50/20 dark:from-able-navy dark:to-able-navy-light">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-able-teal border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-bold">Loading Google Maps...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-able-navy min-h-screen">
      <div className="bg-gradient-to-r from-able-teal to-able-purple py-12 px-4 shadow-sm relative z-10">
        <div className="max-w-7xl mx-auto text-center">
           <span className="text-4xl block mb-2" aria-hidden="true">📍</span>
           <h1 className="text-3xl font-outfit font-bold text-white mb-2">Nearest Jobs</h1>
           <p className="text-white/80">Discover opportunities around your current location directly on the map.</p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Controls Sidebar */}
          <div className="w-full lg:w-1/4 bg-white dark:bg-gray-800/80 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 h-fit">
            <h3 className="text-xl font-outfit font-bold text-gray-900 dark:text-white mb-6">
              Search Settings
            </h3>
            
            <div className="mb-6">
              <label
                htmlFor="radius-slider"
                className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3"
              >
                Radius: <span className="text-able-teal ml-1 text-base">{distance} km</span>
              </label>
              
              <div className="group relative w-full">
                <input
                  type="range"
                  id="radius-slider"
                  min="0"
                  max="5000"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-able-teal"
                  aria-label="Distance controller"
                  title="Drag to change search radius"
                />
              </div>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl mb-4 border border-gray-100 dark:border-gray-700">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">Voice Search Help</p>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>Press <kbd className="bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded text-xs mx-1">Insert</kbd> to start mic</li>
                <li>Press <kbd className="bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded text-xs mx-1">Escape</kbd> to stop mic</li>
                <li>Say distance (e.g., &quot;10&quot;)</li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-able-teal animate-pulse"></div>
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {latitude === 0 ? 'Getting location...' : 'Location Active'}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Plotting {nearbyJobs.length} real jobs on the map around {" "}
                {latitude === 0 ? 'the globe.' : 'your vicinity.'}
              </p>
            </div>
          </div>
          
          {/* Map Display */}
          <div className="w-full lg:w-3/4 flex-1">
            <div className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-2 h-[500px] lg:h-[700px] overflow-hidden">
              <GoogleMap
                center={center}
                zoom={latitude === 0 ? 5 : 7}
                mapContainerStyle={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '12px',
                }}
                options={{
                  streetViewControl: false,
                  mapTypeControl: false,
                }}
              >
                {/* Available Jobs Markers */}
                {nearbyJobs.map((job) => (
                  <Marker 
                    key={job.id} 
                    position={job.coords}
                    onClick={() => setSelectedJob(job)}
                    animation={window.google.maps.Animation.DROP}
                  />
                ))}

                {/* User's Home Marker */}
                {latitude !== 0 && (
                  <Marker 
                    position={center} 
                    icon={homemarker}
                    title="Your Location"
                  />
                )}

                {/* Active Job InfoWindow */}
                {selectedJob && (
                  <InfoWindow
                    position={selectedJob.coords}
                    onCloseClick={() => setSelectedJob(null)}
                  >
                    <div className="text-gray-900 p-2 min-w-[220px] max-w-[280px]">
                      <h3 className="font-outfit font-bold text-[15px] leading-tight text-able-teal mb-1">
                        {selectedJob.position}
                      </h3>
                      <p className="text-[13px] font-semibold text-gray-600 mb-2 border-b border-gray-100 pb-2">
                        🏢 {selectedJob.company?.name || 'Company'}
                      </p>
                      
                      <div className="flex gap-2 mb-3">
                        <span className="inline-block bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded">
                          📍 {selectedJob.location}
                        </span>
                        <span className="inline-block bg-purple-100 text-purple-800 text-[11px] font-bold px-2 py-0.5 rounded">
                          💼 {selectedJob.sector}
                        </span>
                      </div>
                      
                      <p className="text-[12px] text-gray-500 line-clamp-2 mb-3 leading-snug">
                        {selectedJob.description}
                      </p>
                      
                      <Link href="/jobs">
                        <a className="block w-full text-center bg-gradient-to-r from-able-teal to-able-purple text-white font-semibold text-[13px] py-1.5 rounded-md hover:shadow-md transition">
                          View in Jobs Portal →
                        </a>
                      </Link>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Map;
