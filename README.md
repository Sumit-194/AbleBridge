# AbleBridge ♿

> **Empowering Every Ability — Bridging the Gap**

AbleBridge is a next-generation, inclusive platform designed to empower differently-abled individuals. By combining modern web features with cutting-edge assistive technologies, AbleBridge connects users with tailored job opportunities, government welfare schemes, and custom interfaces suited to their accessibility needs.

---

## 🌟 Key Features

### 💼 Inclusive Job Portal
- Browse and apply for job listings curated for specific disability suitability.
- Recruiters/Companies can post job openings and discover diverse, inclusive talent.
- Automated application and status tracking.

### 🏛️ Government Schemes Directory
- Access, view, and apply for central and state government schemes.
- Filter schemes by categories (Educational, Financial, Healthcare, Housing, etc.).
- Admin panel for ministries to create and publish new welfare schemes.

### 📍 Interactive Geolocation Maps
- Find jobs and schemes based on proximity to the user's current location.
- Visual mapping integrated with Google Maps API.

### 👁️ Face-Mouse Cursor Control
- An advanced, hands-free navigation tool that tracks head movements using the webcam.
- Calibrate cursor speed, threshold, and range to match comfort levels.
- Powered by MediaPipe Face Mesh on the frontend.

### 🖐️ Hand Gesture Navigation
- Scroll and navigate through web pages using custom webcam hand gesture signals (Scroll Up, Scroll Down, Left Menu, Right Menu).
- Backed by a TensorFlow Lite neural network running on a FastAPI microservice.

### 🗣️ Voice Assistance
- Real-time text-to-speech (TTS) conversion for screen reader support.
- Voice Search and global voice-command recognition to trigger key actions vocally.

---

## 🏗️ Project Architecture

```
AbleBridge/
├── client/                      # Next.js Frontend Application
│   ├── components/              # React UI & Assistive components
│   │   ├── Accessibility/       # Face Mouse & Calibration panels
│   │   └── Flowcharts/          # Visual guide flowcharts
│   ├── pages/                   # Next.js Route handlers & API routes
│   └── model/                   # Machine learning models & Gesture API
│       └── ablebridge_gesture_api/  # Python FastAPI Gesture Server
│
└── backend/                     # Hasura Backend Engine
    ├── hasura-graphql-engine/   # Hasura Docker deployment files
    └── schema/                  # PostgreSQL Schema file
```

---

## ⚙️ Setup & Installation Guide

Follow these steps to run the complete AbleBridge application locally.

### 1. Database & GraphQL Backend Setup
AbleBridge uses **Hasura** on top of a **PostgreSQL** database.

1. Create a database in your PostgreSQL instance.
2. Run the SQL schema from `backend/schema/schema.sql` on your database to set up all tables (`profile`, `job`, `scheme`, `application`, `beneficiary`, etc.).
3. Configure Hasura pointing to your PostgreSQL instance. You can run it via Docker using the configuration in `backend/hasura-graphql-engine/Dockerfile`.
4. Ensure your Hasura admin secret is set up.

### 2. Frontend Client Setup
The frontend is a **Next.js** application.

1. Navigate to the `client/` directory:
   ```bash
   cd client
   ```
2. Copy the environment template file:
   ```bash
   cp .env.example .env.local
   ```
3. Open `.env.local` and fill in the configuration values:
   - **Hasura credentials**: `NEXT_PUBLIC_HASURA_ADMIN_SECRET`
   - **Supabase credentials** (used for file/resume uploads and authentication): `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`
   - **Google Maps API**: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (used for the map features)
   - **Twilio credentials**: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` (used for SMS alerts)
4. Install the required Node dependencies:
   ```bash
   npm install
   ```
5. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the application.

### 3. Gesture API Server Setup
The hand gesture recognition runs as a separate Python FastAPI microservice.

1. Navigate to the gesture API directory:
   ```bash
   cd client/model/ablebridge_gesture_api
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install the Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   *Note: Ensure the server runs on port `8000` as the frontend webcam component (`client/components/Video.js`) connects to `ws://127.0.0.1:8000/get_gesture`.*

---

## 🗄️ Seeding Sample Data

To make testing easier, a seeding script is provided. Running this will populate your database with:
- A sample admin account (`Ministry of Social Justice` / Password: `password123`)
- A sample company (`Tech Inclusive Co`)
- Sample job listings (Frontend Developer, Data Analyst, Customer Support Executive)
- Sample government schemes (ADIP Scheme, NHFDC Education Loan, Swavalamban Health Insurance Scheme)

To run the seeding script:
1. Ensure your `.env.local` contains the valid `NEXT_PUBLIC_HASURA_ADMIN_SECRET`.
2. From the `client/` directory, run:
   ```bash
   node seed_data.js
   ```

---

## 🛠️ Tech Stack

- **Frontend**: React, Next.js, Tailwind CSS, MediaPipe (Face Mesh/Landmarks), Sass
- **Backend (API)**: Hasura GraphQL Engine, PostgreSQL, Supabase JS (Auth & Storage)
- **AI Microservice**: Python, FastAPI, MediaPipe (Hand Landmarker), TensorFlow Lite, OpenCV
- **Integrations**: Google Maps Javascript SDK, Twilio SMS API, Google Translate TTS API

---

## 💡 Notes for Evaluators / Mentors

1. **Webcam Permissions**: The **Face-Mouse Cursor** and **Hand Gesture** features require browser webcam permissions. Make sure to allow webcam access when prompted.
2. **Hardcoded URLs**:
   - The application is pre-configured to point to a cloud Hasura endpoint (`https://unique-cowbird-70.hasura.app/v1/graphql`). If you setup your own Hasura instance, update the URLs in:
     - [createdSchemes.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createdSchemes.js)
     - [governmentLogin.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/governmentLogin.js)
     - [createScheme.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createScheme.js)
     - [api/graphql.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/api/graphql.js)
     - [CompanyProfile.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Profiles/CompanyProfile.js)
     - [seed_data.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/seed_data.js)
   - The Supabase storage endpoints for PDF uploads are configured in:
     - [createdJob/[...id].js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createdJob/[...id].js)
     - [createdScheme/[...id].js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createdScheme/[...id].js)
     Update them if you migrate to your own Supabase project storage buckets.
3. **ESLint and Formatting**: This project builds with strict typing checks. You can verify compilation by running `npm run build` in the `client/` directory.
