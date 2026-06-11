const fetch = require('node-fetch');

async function getJobs() {
  const query = `query MyQuery { job { location } }`;
  const response = await fetch('http://localhost:3000/api/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const data = await response.json();
  console.log(data);
}
getJobs();
