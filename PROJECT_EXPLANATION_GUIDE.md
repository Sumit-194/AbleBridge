# AbleBridge — Project Explanation Guide ♿

Welcome to the **AbleBridge Explanation Guide**. This document provides a comprehensive walkthrough of the application's working principles, system architecture, folder structure, database schema, and a detailed file-by-file breakdown. It is designed to help a reviewer, mentor, or developer understand the entire project inside out.

---

## 📖 Table of Contents

1. [Core Working Concept & Roles](#1-core-working-concept--roles)
2. [Assistive & AI Technology Workflow](#2-assistive--ai-technology-workflow)
3. [Project Directory Structure](#3-project-directory-structure)
4. [File-by-File Breakdown](#4-file-by-file-breakdown)
5. [Database Schema & Data Model](#5-database-schema--data-model)
6. [Key Integration Workflows](#6-key-integration-workflows)

---

## 1. Core Working Concept & Roles

AbleBridge is a web-based, role-based platform designed to bridge the accessibility gap for differently-abled citizens. It is built as a single-page application (using Next.js React framework) connected to a PostgreSQL database via Hasura GraphQL Engine and Supabase services.

The platform supports three core user roles:

| Role | Actions | Purpose |
| :--- | :--- | :--- |
| **Differently-Abled User** | Registers profile, uploads documents (Resume & Disability Certificates), views and applies for jobs & welfare schemes, accesses hands-free navigation systems. | Secure employment, receive financial/educational support, and browse independent of motor-impairment limitations. |
| **Company / Recruiter** | Creates corporate profile, posts inclusive job openings, specifies required qualifications & compatible disability types, reviews applicant profiles & resumes. | Source diverse, inclusive talent and manage job applications. |
| **Government Admin** | Logs in, publishes welfare schemes (financial, educational, healthcare, housing), manages active beneficiaries, tracks applicants. | Distribute benefits, track applications, and publish initiatives directly to target demographics. |

---

## 2. Assistive & AI Technology Workflow

Beyond database CRUD operations, the defining feature of AbleBridge is its **native assistive toolbar**. This enables users with severe motor impairments or visual/auditory impairments to use the website hands-free.

### A. Head-Tracking Face-Mouse

* **Engine**: MediaPipe Face Mesh on the frontend client.
* **How it works**:
  1. The webcam feeds video frames to the browser.
  2. `FaceTrackerEngine.js` detects facial landmarks, specifically tracking head rotation/displacement relative to a calibrated center point.
  3. The movement vectors are translated into cursor displacement coordinates.
  4. Hovering over interactive elements for a configurable duration (dwell-click) triggers a mouse click.
  5. The `CalibrationScreen.js` enables users to define their head movement range, sensitivity, and click delays.

### B. Webcam Hand-Gesture Navigation

* **Engine**: TensorFlow Lite Neural Network running on a Python FastAPI WebSocket server.
* **How it works**:
  1. The React webcam component (`Video.js`) sends base64 image frames over a WebSocket pipeline at 5 Frames Per Second (FPS) to `ws://127.0.0.1:8000/get_gesture`.
  2. The FastAPI server (`main.py`) processes the frame through **MediaPipe Hand Landmarker** to extract 21 hand keypoints.
  3. The coordinates are passed into `keypoint_classifier.py` which executes predictions against a custom trained TFLite model (`gesture_model.tflite`).
  4. The model classifies the gesture:
     * `0`: Scroll Down
     * `1`: Scroll Up
     * `2`: Left Menu (Swipe/Select)
     * `3`: Right Menu
  5. The prediction is returned over the WebSocket to the browser, which dynamically scrolls the window or navigates menus.

### C. Voice Assistant (TTS & STT)

* **Text-To-Speech (TTS)**: Built using the `google-tts-api` and a local API proxy (`/pages/api/speech.js`). It reads labels, job descriptions, and scheme eligibility out loud.
* **Speech-To-Text / Voice Command (STT)**: Built with `react-speech-recognition` and custom React hooks (`useGlobalVoiceCommand.js`). Users can speak command phrases like "Open Jobs", "Go to Profile", or search listings using their voice.

---

## 3. Project Directory Structure

Below is a simplified tree structure of the repository:

```text
AbleBridge/
├── client/                              # NEXT.JS FRONTEND & PYTHON MICROSERVICE
│   ├── components/                      # Modular React UI Components
│   │   ├── Accessibility/               # Face-Mouse and Calibration Panels
│   │   │   ├── CalibrationScreen.js     # Screen-edge calibration for Face-Mouse
│   │   │   ├── FaceMouseCursor.js       # Virtual visual cursor component
│   │   │   └── FaceMouseSettingsPanel.js# Controls sensitivity, dwell time, etc.
│   │   ├── Flowcharts/                  # Process workflow SVGs / flow charts
│   │   │   ├── CompanyFlowchart.js
│   │   │   ├── Flowchart.js
│   │   │   └── GovtFlowchart.js
│   │   ├── Headers/                     # Role-based headers and navigation
│   │   │   ├── AdminHeader.js
│   │   │   ├── AdminSidebar.js
│   │   │   ├── CompanyHeader.js
│   │   │   ├── CompanySidebar.js
│   │   │   ├── UserHeader.js
│   │   │   └── UserSidebar.js
│   │   ├── PopUpModals/                 # Dynamic popups for details and confirms
│   │   │   ├── PopUpModalConfirm.js
│   │   │   ├── PopUpModalJobs.js
│   │   │   └── PopUpModalScheme.js
│   │   ├── Profiles/                    # Profile views & edit states
│   │   │   ├── AdminProfile.js
│   │   │   ├── CompanyProfile.js
│   │   │   └── UserProfile.js
│   │   ├── AccessibilityToolbar.js      # Global options (color theme, text sizes, TTS, Face Mouse toggle)
│   │   ├── Body.js                      # Home/landing page layout
│   │   ├── Dropdown.js                  # Custom dropdown menu UI
│   │   ├── Footer.js                    # Footer links
│   │   ├── Header.js                    # Guest landing header
│   │   ├── Sidebar.js                   # Navigation sidebar
│   │   ├── SlideShow.js                 # Homepage image carousel
│   │   ├── ToastNotification.js         # Notification alerts
│   │   └── Video.js                     # Webcam capture and gesture WebSocket client
│   ├── context/                         # React Global State providers
│   │   ├── AccessibilityContext.js      # Settings (font scale, contrast, voices)
│   │   └── FaceMouseContext.js          # Face-mouse coordinates and active configurations
│   ├── hooks/                           # Custom React hooks
│   │   ├── useGlobalVoiceCommand.js     # Voice action router
│   │   └── useVoiceSearch.js            # Voice search filters
│   ├── model/                           # MACHINE LEARNING MODULE FOR GESTURE RECOGNITION
│   │   └── ablebridge_gesture_api/      # Python FastAPI Gesture Server
│   │       ├── model/                   # Pre-trained models (.tflite and .task)
│   │       │   ├── gesture_model.tflite # Hand gesture classifier
│   │       │   └── hand_landmarker.task # MediaPipe landmark detector
│   │       ├── Dockerfile               # Python server container description
│   │       ├── requirements.txt         # Python library list
│   │       ├── main.py                  # API endpoints and WebSockets server
│   │       └── keypoint_classifier.py   # Runs inferences using TF Lite Interpreter
│   ├── pages/                           # NEXT.JS ROUTER FILES (Web pages)
│   │   ├── api/                         # Next.js API Routes (serverless functions)
│   │   │   ├── graphql.js               # Admin secret proxy for GraphQL queries
│   │   │   ├── hello.js                 # Sample testing endpoint
│   │   │   ├── sendMessage.js           # Twilio SMS notification route
│   │   │   └── speech.js                # Google Text-to-Speech proxy
│   │   ├── Gesture/                     # Legacy or custom snapshot routes
│   │   │   ├── checkSnapshot.js
│   │   │   └── saveSnapshot.js
│   │   ├── createdJob/                  # Dynamic paths for job listings
│   │   │   └── [...id].js               # View applicants, approve resumes
│   │   ├── createdScheme/               # Dynamic paths for government schemes
│   │   │   └── [...id].js               # Manage applications for a scheme
│   │   ├── _app.js                      # Root application layout provider
│   │   ├── _document.js                 # Root HTML builder (sets font link headers)
│   │   ├── 404.js                       # Custom 404 page
│   │   ├── contact.js                   # Informational contact page
│   │   ├── createJob.js                 # Form to post jobs
│   │   ├── createScheme.js              # Form to post welfare schemes
│   │   ├── createdJobs.js               # Listings of jobs created by a recruiter
│   │   ├── createdSchemes.js            # Listings of schemes created by an administrator
│   │   ├── enrolledJobs.js              # List of jobs user applied for
│   │   ├── enrolledSchemes.js           # List of schemes user registered for
│   │   ├── governmentLogin.js           # Admin login page
│   │   ├── index.js                     # Root router page (renders Body.js)
│   │   ├── jobs.js                      # Searchable list of all jobs for user
│   │   ├── login.js                     # Unified login / signup portal (User/Company)
│   │   ├── maps.js                      # Google maps search area
│   │   ├── profile.js                   # Gateway to display correct user dashboard
│   │   └── schemes.js                   # Searchable list of government schemes for user
│   ├── utils/                           # Custom utility libraries
│   │   ├── cursor/                      # Cursor graphic asset cursors (.cur, .png)
│   │   ├── FaceEventDispatcher.js       # Dispatches mouse clicks on dwell click
│   │   ├── FaceTrackerEngine.js         # MediaPipe calculation controller
│   │   └── supabaseClient.js            # Instantiates Supabase connection
│   ├── seed_data.js                     # Database Seeder script
│   └── test_jobs.js                     # Helper GraphQL query check script
│
└── backend/                             # DATABASE & API ENGINE
    ├── hasura-graphql-engine/           # Deploy folders
    │   ├── Dockerfile                   # Configures Hasura image
    │   ├── app.json                     # Heroku quick-deploy template
    │   └── heroku.yml                   # Heroku build stack settings
    └── schema/
        └── schema.sql                   # Database SQL Tables definition
```

---

## 4. File-by-File Breakdown

### Root Directory

* [README.md](file:///Users/sumit/projects/AbleBrigde%20for%20s/README.md): Primary developer documentation for local installation and structure.
* [.gitignore](file:///Users/sumit/projects/AbleBrigde%20for%20s/.gitignore): Prevents check-in of dependency directories, local config credentials (`.env.local`), compiled files (`.next/`), OS junk, and python virtual environments.
* [.env.example](file:///Users/sumit/projects/AbleBrigde%20for%20s/.env.example): Environment variable template.

### Backend Component

* [schema.sql](file:///Users/sumit/projects/AbleBrigde%20for%20s/backend/schema/schema.sql): PostgreSQL instructions establishing indices, schemas, tables, and foreign keys. Employs UUIDs for unique IDs.
* [backend/hasura-graphql-engine/Dockerfile](file:///Users/sumit/projects/AbleBrigde%20for%20s/backend/hasura-graphql-engine/Dockerfile): Configures container environment, console access, development mode, and database pool sizing.

### Frontend - Pages Router (`client/pages`)

* [index.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/index.js): Serves as the index page. Renders `Body.js` content.
* [_app.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/_app.js): Entry wrapper supplying the client with context providers (`AccessibilityProvider`, `FaceMouseProvider`). Integrates global layouts like headers and sidebars.
* [_document.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/_document.js): Customizes root documents to load custom fonts (Google Fonts Outfit/Inter) and scripts.
* [login.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/login.js): Integrates Supabase Auth for registration and authentication of users and recruiters.
* [governmentLogin.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/governmentLogin.js): Portal for government administrative login using username/password checks.
* [profile.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/profile.js): Reads localStorage `accessLevel` and routes the user dashboard to `UserProfile.js`, `CompanyProfile.js`, or `AdminProfile.js`.
* [jobs.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/jobs.js): Main job listing index. Enables filters based on sector, salary, location, and compatible disability.
* [createJob.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createJob.js): Form for corporate entities to post new job listings.
* [createdJobs.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createdJobs.js): Shows all job posts submitted by the currently logged-in company.
* [enrolledJobs.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/enrolledJobs.js): Dashboard showing applied positions and statuses for job seekers.
* [createdJob/\[...id\].js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createdJob/%5B...id%5D.js): Recruiter dashboard displaying candidates applied to a specific job. Allows recruiters to download and view uploaded PDF resumes and accept/reject candidates.
* [schemes.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/schemes.js): Searchable dashboard where users find public schemes.
* [createScheme.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createScheme.js): Portal for government officials to publish new benefit schemes.
* [createdSchemes.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createdSchemes.js): Dashboard tracking schemes generated by government administrators.
* [enrolledSchemes.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/enrolledSchemes.js): List of schemes applied to by the user.
* [createdScheme/\[...id\].js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/createdScheme/%5B...id%5D.js): Tracks all registered beneficiaries for a specific scheme and displays uploaded disability validation certificates.
* [maps.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/maps.js): Geolocation search tool mapping corporate postings relative to user coordinates.
* [contact.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/contact.js): Support and feedback form.
* [404.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/404.js): Informative error fallback.

### Frontend - Pages API Router (`client/pages/api`)

* [graphql.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/api/graphql.js): Node proxy endpoint routing GraphQL requests to Hasura and appending the admin secrets securely from environment variables.
* [sendMessage.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/api/sendMessage.js): Connects to Twilio SMS API. Sends text updates to candidate phone numbers (e.g. when application status changes).
* [speech.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/pages/api/speech.js): Back-end route for speech synthesis, using `google-tts-api` to output mp3 base64 strings played in the client browser.

### Frontend - Modular React UI Components (`client/components`)

* [AccessibilityToolbar.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/AccessibilityToolbar.js): Floating accessibility drawer enabling high contrast, font size scale control, TTS speech speeds, and toggling the Face-mouse.
* [Body.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Body.js): Main homepage styling showcasing metrics, carousel slides, dynamic role routing diagrams, and platform features.
* [Video.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Video.js): Embeds the webcam box, captures video frames periodically, and transmits frames via WebSocket to the Python server to scroll the screen based on hand gestures.
* [Sidebar.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Sidebar.js) / [Header.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Header.js): Layout elements for general navigation.
* [Dropdown.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Dropdown.js) / [SlideShow.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/SlideShow.js) / [ToastNotification.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/ToastNotification.js): Interactive UI visual elements.

### Frontend - Assistive Controls Subcomponents (`client/components/Accessibility`)

* [FaceMouseCursor.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Accessibility/FaceMouseCursor.js): Renders the circular target cursor following face vector movements.
* [FaceMouseSettingsPanel.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Accessibility/FaceMouseSettingsPanel.js): Side-sheet control panel displaying settings like dwell click time, cursor velocity sensitivity, and dead zones.
* [CalibrationScreen.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Accessibility/CalibrationScreen.js): Setup panel guiding users to move their head to all four edges of the monitor to align coordinates correctly.

### Frontend - Headers & Profiles Subcomponents

* **Headers Directory**: Renders custom, role-specific navigations (e.g. `AdminSidebar.js`, `CompanyHeader.js`) based on permissions.
* **Profiles Directory**:
  * [UserProfile.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Profiles/UserProfile.js): The central dashboard for job seekers, holding application histories and document upload widgets using Dropzone.
  * [CompanyProfile.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Profiles/CompanyProfile.js): The corporate console for recruiters to update business info, address, contact details, and GSTIN.
  * [AdminProfile.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Profiles/AdminProfile.js): Government administrative panel summarizing site metrics.

### Frontend - Contexts & Custom Hooks

* [AccessibilityContext.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/context/AccessibilityContext.js): Global state wrapper managing settings (contrast, zoom scales, text-to-speech toggles, reading audio velocity).
* [FaceMouseContext.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/context/FaceMouseContext.js): Centralizes state variables tracking facial tracker calibrations, speed settings, clicking thresholds, active cursor positions, and error statuses.
* [useGlobalVoiceCommand.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/hooks/useGlobalVoiceCommand.js): Voice recognition commands routing vocal controls (e.g. speaking "scroll down", "show schemes") to script triggers.
* [useVoiceSearch.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/hooks/useVoiceSearch.js): Enables voice inputs inside search bar filters.

### Frontend - Helper Utilities

* [supabaseClient.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/utils/supabaseClient.js): Configures connection to Supabase storage.
* [FaceTrackerEngine.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/utils/FaceTrackerEngine.js): Core MediaPipe FaceMesh engine. Responsible for loading landmarks, computing face vectors, checking eye-gaze and head motion, and calculating dwell click time.
* [FaceEventDispatcher.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/utils/FaceEventDispatcher.js): Simulates hardware click events onto coordinates when the FaceMouse cursor triggers a dwell click.

### Machine Learning - Python Gesture Service (`client/model/ablebridge_gesture_api`)

* [main.py](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/model/ablebridge_gesture_api/main.py): WebSocket endpoint (`/get_gesture`) accepting camera frame coordinates, decoding base64 graphics, calling classifier scripts, and piping integer prediction codes back.
* [keypoint_classifier.py](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/model/ablebridge_gesture_api/keypoint_classifier.py): Uses TensorFlow Lite Interpreter. Loads the TFLite neural net weight model (`gesture_model.tflite`) and runs inference on computed hand keypoints.
* [requirements.txt](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/model/ablebridge_gesture_api/requirements.txt): Lists Python packages (FastAPI, OpenCV-Python, MediaPipe, NumPy, websockets, TensorFlow-macOS) required to launch.
* [Dockerfile](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/model/ablebridge_gesture_api/Dockerfile): Bundles the Python service into a portable image using Debian-based Python base setups and installing core system bindings (`ffmpeg`, `libsm6`, `libxext6`).

---

## 5. Database Schema & Data Model

Here is how data is modeled in PostgreSQL (restored via `schema.sql` and served via Hasura):

### Data Schema Map

```mermaid
erDiagram
    ADMIN {
        uuid id PK
        text name
        text password
    }
    PROFILE {
        uuid id PK
        text first_name
        text last_name
        bigint aadhar "Unique"
        bigint mobile "Unique"
        int age
        text place
        text disability_type
        text disability
        int severity "Severity %"
        text qualifications
    }
    COMPANY {
        uuid id PK
        text name
        text head
        bigint mobile
        text website
        bigint gstin "Unique"
    }
    JOB {
        uuid id PK
        uuid company_id FK
        text position
        int salary
        text description
        text location
        text sector
        text disability "Compatible disability types"
        text qualification
    }
    APPLICATION {
        uuid id PK
        uuid job_id FK
        uuid profile_id FK
    }
    SCHEME {
        uuid id PK
        uuid admin_id FK
        text name
        text description
        text type
        text eligibility
    }
    BENEFICIARY {
        uuid id PK
        uuid scheme_id FK
        uuid profile_id FK
        int status "Application status"
    }
    GRIEVANCE {
        uuid id PK
        uuid admin_id FK
        uuid profile_id FK
    }

    COMPANY ||--o{ JOB : posts
    PROFILE ||--o{ APPLICATION : submits
    JOB ||--o{ APPLICATION : receives
    ADMIN ||--o{ SCHEME : registers
    PROFILE ||--o{ BENEFICIARY : applies
    SCHEME ||--o{ BENEFICIARY : registers
    ADMIN ||--o{ GRIEVANCE : reviews
    PROFILE ||--o{ GRIEVANCE : registers
```

### Table Definitions & Purpose

1. **`profile`**: Stores profile information of the job seekers. Contains details about the user's name, Aadhar ID, age, and critical disability statistics (type of disability, specific disability name, and severity percentage).
2. **`company`**: Stores information of the recruiter company including their legal name, lead coordinator, website, and GSTIN number.
3. **`admin`**: Stores administrative credentials for ministry officers.
4. **`job`**: Stores job postings containing salary ranges, description, location details, and the type of disability profiles compatible with the job.
5. **`application`**: Links `profile` and `job` tables, tracking candidate applications.
6. **`scheme`**: Stores welfare schemes generated by administrative accounts.
7. **`beneficiary`**: Links `profile` and `scheme` tables, tracking the approval process (e.g. status code: applied, reviewed, approved, rejected).
8. **`grievance`**: Allows users to register complaints/support tickets that are tracked by administrators.

---

## 6. Key Integration Workflows

### Dynamic SMS Alerts on Application Updates

1. The recruiter reviews resumes on the dynamically loaded page: `/createdJob/[...id].js`.
2. When the status is modified, the frontend triggers a POST request to Next.js serverless route `/api/sendMessage`.
3. The serverless route instantiates Twilio, sending an SMS to the user's phone (e.g. *"Hello Sumit, your job application for Frontend Developer at Tech Inclusive Co has been Approved! Contact HR for details."*).

### Document Upload Pipeline

1. Candidate uploads documents (PDF Resume/Disability certificate) inside [UserProfile.js](file:///Users/sumit/projects/AbleBrigde%20for%20s/client/components/Profiles/UserProfile.js) using Dropzone.
2. Frontend converts documents and posts them directly to **Supabase Storage buckets** (`resume` and `certificate` buckets) under the naming convention `{user_uuid}.pdf`.
3. Recruiter/Admin pulls the direct link matching the applicant's UUID directly from the Supabase bucket.
