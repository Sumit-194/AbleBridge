const fetch = require('node-fetch');
const crypto = require('crypto');

const HASURA_URL = 'https://unique-cowbird-70.hasura.app/v1/graphql';
const HASURA_SECRET = 'UdLso4khPIpfqz8By4ZPQKOBDzQKWOu0cDDF5CRBIX4Bt8qE9JPrKBgy19Ilv93G';

async function executeGraphQL(query, variables = {}) {
  const response = await fetch(HASURA_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-hasura-admin-secret': HASURA_SECRET
    },
    body: JSON.stringify({ query, variables })
  });
  const data = await response.json();
  if (data.errors) {
    console.error('Error executing query:', JSON.stringify(data.errors, null, 2));
    throw new Error('GraphQL Error');
  }
  return data.data;
}

async function seed() {
  const adminId = crypto.randomUUID();
  console.log('Seeding admin...');
  await executeGraphQL(`
    mutation insertAdmin($adminId: uuid!) {
      insert_admin(objects: {id: $adminId, name: "Ministry of Social Justice", password: "password123"}) {
        returning { id }
      }
    }
  `, { adminId });
  console.log('Admin created:', adminId);

  const companyId = crypto.randomUUID();
  console.log('Seeding company...');
  await executeGraphQL(`
    mutation insertCompany($companyId: uuid!) {
      insert_company(objects: {
        id: $companyId,
        name: "Tech Inclusive Co",
        head: "Jane Doe",
        mobile: "9876543210",
        website: "https://techinclusive.com",
        gstin: "123456789012345"
      }) {
        returning { id }
      }
    }
  `, { companyId });
  console.log('Company created:', companyId);

  console.log('Seeding jobs...');
  await executeGraphQL(`
    mutation insertJobs($companyId: uuid!, $j1: uuid!, $j2: uuid!, $j3: uuid!) {
      insert_job(objects: [
        {
          id: $j1,
          company_id: $companyId,
          position: "Frontend Developer",
          salary: "600000",
          description: "Develop accessible React applications.",
          location: "Remote",
          sector: "IT",
          disability: "Locomotor, Hearing Impairment",
          qualification: "B.Tech/MCA"
        },
        {
          id: $j2,
          company_id: $companyId,
          position: "Data Analyst",
          salary: "500000",
          description: "Analyze datasets and create reports.",
          location: "Bangalore",
          sector: "IT",
          disability: "Visual Impairment (Low Vision)",
          qualification: "B.Sc/B.Tech"
        },
        {
          id: $j3,
          company_id: $companyId,
          position: "Customer Support Executive",
          salary: "300000",
          description: "Handle customer queries via chat and email.",
          location: "Mumbai",
          sector: "BPO",
          disability: "Locomotor",
          qualification: "Any Graduate"
        }
      ]) {
        affected_rows
      }
    }
  `, { companyId, j1: crypto.randomUUID(), j2: crypto.randomUUID(), j3: crypto.randomUUID() });
  console.log('Jobs created');

  console.log('Seeding schemes...');
  await executeGraphQL(`
    mutation insertSchemes($adminId: uuid!, $s1: uuid!, $s2: uuid!, $s3: uuid!) {
      insert_scheme(objects: [
        {
          id: $s1,
          admin_id: $adminId,
          name: "ADIP Scheme",
          description: "Assistance to Disabled Persons for Purchase/Fitting of Aids and Appliances.",
          type: "Financial",
          eligibility: "Indian citizen of any age, holding a 40% disablement certificate."
        },
        {
          id: $s2,
          admin_id: $adminId,
          name: "NHFDC Education Loan",
          description: "Education loans for students with disabilities to pursue higher education.",
          type: "Educational",
          eligibility: "Indian citizen with 40% or more disability, seeking admission to approved courses."
        },
        {
          id: $s3,
          admin_id: $adminId,
          name: "Swavalamban Health Insurance Scheme",
          description: "Health insurance for persons with disabilities.",
          type: "Healthcare",
          eligibility: "Persons with disabilities with family income less than Rs. 3,00,000 per annum."
        }
      ]) {
        affected_rows
      }
    }
  `, { adminId, s1: crypto.randomUUID(), s2: crypto.randomUUID(), s3: crypto.randomUUID() });
  console.log('Schemes created');
  console.log('Seed completed successfully!');
}

seed().catch(console.error);
