# AbleBridge — Project Setup Guide ⚙️

This guide outlines the step-by-step process for setting up, configuring, and running the complete **AbleBridge** application.

---

## 📋 Prerequisites
Ensure the following tools are installed on your machine:
* **Node.js** (v16.x or higher) & **npm** (v8.x or higher)
* **Python** (v3.9 or higher) & **pip**
* **PostgreSQL** (v12 or higher)
* **Docker** (Optional, for running Hasura locally)
* A device with an integrated webcam (required for Face-Mouse & Gesture controls)

---

## 🛠️ Step-by-Step Setup

### Step 1: Database Setup
AbleBridge uses PostgreSQL to store application data.

1. **Create Database**: Open your PostgreSQL client (e.g., pgAdmin, psql, or DBeaver) and create a database named `ablebridge`.
2. **Apply Schema**: Import and execute the SQL file located at:
   `/backend/schema/schema.sql`
   This will set up all tables, unique indices, foreign key constraints, and configure UUID generation defaults.

---

### Step 2: Hasura Engine Setup
Hasura provides the real-time GraphQL API layer.

#### Option A: Hasura Cloud (Recommended & Simplest)
1. Sign up for a free account at [Hasura Cloud](https://cloud.hasura.io/).
2. Create a new project.
3. Connect your PostgreSQL database using the connection string (ensure your database port is accessible from the internet, e.g., using Neon PostgreSQL, Supabase PostgreSQL, or AWS RDS).
4. Note your **GraphQL Endpoint URL** and **Admin Secret Key**.

#### Option B: Local Docker setup
1. Navigate to `/backend/hasura-graphql-engine`.
2. Deploy the container using Docker:
   ```bash
   docker build -t ablebridge-hasura .
   docker run -p 8080:8080 -e DATABASE_URL=postgres://<username>:<password>@<host>:<port>/ablebridge ablebridge-hasura
   ```
3. Open the Hasura console at [http://localhost:8080](http://localhost:8080) to manage relationships.

---

### Step 3: Third-Party Service Configurations

You will need to set up accounts for the following integrations:

#### A. Supabase (Authentication & Storage)
1. Create a free project at [Supabase](https://supabase.com/).
2. Retrieve your **Project URL** and **API Anon Key** from Project Settings $\rightarrow$ API.
3. Navigate to **Storage** in your Supabase dashboard and create two new buckets:
   * **`resume`**: Must be set to **Public**.
   * **`certificate`**: Must be set to **Public**.
   *(These are used to store and serve candidates' PDF resumes and disability verification certificates).*

#### B. Google Maps API
1. Create a project on the [Google Cloud Console](https://console.cloud.google.com/).
2. Enable the **Maps JavaScript API**.
3. Create an API Key under Credentials and copy it.

#### C. Twilio (SMS Alerts)
1. Create a free trial account at [Twilio](https://www.twilio.com/).
2. Copy your **Account SID**, **Auth Token**, and generate a **Twilio Phone Number**.

---

### Step 4: Frontend Client Setup
1. Open a terminal and navigate to the frontend directory:
   ```bash
   cd client
   ```
2. Copy the environment variables template:
   ```bash
   cp .env.example .env.local
   ```
3. Open `.env.local` in an editor and insert your credentials:
   ```env
   # Hasura GraphQL Engine Config
   NEXT_PUBLIC_HASURA_ADMIN_SECRET=your_hasura_admin_secret_here
   HASURA_ADMIN_SECRET=your_hasura_admin_secret_here

   # Supabase Configurations
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here

   # Google Maps
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

   # Twilio
   TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
   TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
   TWILIO_PHONE_NUMBER=your_twilio_phone_number_here
   ```
4. Install Node dependencies:
   ```bash
   npm install
   ```
5. Launch the Next.js development server:
   ```bash
   npm run dev
   ```
6. The app will be running at [http://localhost:3000](http://localhost:3000).

---

### Step 5: Gesture API Server Setup
The hand gesture recognition service runs as a Python FastAPI service.

1. Navigate to the Python microservice directory:
   ```bash
   cd client/model/ablebridge_gesture_api
   ```
2. Set up a virtual environment:
   * **macOS / Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
   * **Windows**:
     ```cmd
     python -m venv venv
     venv\Scripts\activate
     ```
3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Launch the FastAPI server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   *Note: Pre-trained machine learning weights (`gesture_model.tflite` and `hand_landmarker.task`) are already stored inside the `model/` folder and do not require additional downloads.*

---

### Step 6: Seeding the Database
To populate your tables with mock data (admin accounts, sample companies, inclusive job postings, and welfare schemes):

1. Make sure your local Next.js client is configured with your Hasura credentials in `.env.local`.
2. From the `/client` directory, run the database seeder script:
   ```bash
   node seed_data.js
   ```
3. Once completed, you can log in immediately using these sample accounts:
   * **Admin (Ministry of Social Justice)**: Use the username `Ministry of Social Justice` and password `password123` on `/governmentLogin`.
   * **Company (Tech Inclusive Co)**: Log in or explore company operations.

---

## 🔍 Verifying the Setup

* **Landing Page**: Go to [http://localhost:3000](http://localhost:3000). You should see the homepage.
* **Assistive Features**: 
  1. Click **Get Started Free** or **Login** $\rightarrow$ Click the floating Accessibility icon (blue circular button on the left edge).
  2. Toggle **High Contrast**, scale the typography, and turn on the **Speech Screen Reader**.
  3. Turn on the **Face Mouse**. Follow the calibration steps to move your head to the monitor boundaries.
  4. Ensure your Python server is running on port `8000` and start the webcam gesture interface to verify smooth scrolling.
