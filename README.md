# 🏥 MediRemind - Medication Reminder & Prescription Management

MediRemind is a premium, full-stack digital healthcare ecosystem designed to automate, track, and optimize patient medication adherence. 

By leveraging **Google Gemini AI** for prescription recognition, background **Cron scheduling**, and modern **Web Push Notifications**, MediRemind bridges the gap between medical prescriptions and daily patient compliance, supporting both independent patients and dedicated caretakers.

---

## 🌟 Key Features

*   🤖 **AI Prescription Scanner**: Automatically analyze handwritten or printed prescription images using **Google Gemini AI (`gemini-2.5-flash`)** to instantly extract medication names, exact dosages, frequencies, specific time schedules, duration, and doctor's notes.
*   🔔 **Web Push Notifications**: Real-time push alerts sent directly to the browser (powered by `web-push` and background **Service Workers**), ensuring patients receive reminders even when the application tab is closed.
*   📅 **Automated Daily Chronological Timelines**: Hour-by-hour medication checklists that dynamically mark individual schedules as `pending`, `taken`, or `missed`.
*   👥 **Caretaker Role Partnership**: Dual-role support allows caretakers to manage multiple patients, upload prescriptions on their behalf, and monitor their live medication compliance timeline.
*   ⏰ **Automated Server Cron Jobs**: A background runner that checks schedules every minute to trigger push alerts and automatically marks pending medicines as "missed" if left untaken for over an hour.
*   📧 **Nodemailer Fallback Alerts**: Built-in email alerts using SMTP (or Ethereal fallback for local development) to send secondary medication status updates.
*   🔒 **Enterprise Security Middleware**: Hardened Express backend featuring `helmet`, `express-rate-limit`, `mongo-sanitize`, and `xss-clean` to protect sensitive healthcare data.

---

## 🏗️ System Architecture

The following diagram illustrates how the frontend client, secure backend API server, MongoDB database, Gemini AI service, and browser push notification services interact:

```mermaid
graph TD
    %% User Roles & UI
    Caretaker["👥 Caretaker Client"] -->|Uploads / Manages| FE["💻 React Frontend (Vite)"]
    Patient["🏥 Patient Client"] -->|Tracks / Takes Meds| FE
    
    %% Frontend to Backend
    FE -->|API Requests / JWT Auth| BE["⚙️ Express Backend API"]
    FE -.->|Subscribes to Notifications| PushService["🔔 Browser Push Service (VAPID)"]

    %% Backend Integrations
    BE -->|1. Processes Prescription Image| Gemini["🤖 Google Gemini API (2.5-Flash)"]
    Gemini -->|2. Returns Structured JSON Data| BE
    
    BE -->|Stores & Queries| DB[("🍃 MongoDB Database")]
    
    %% Background Work & Notifications
    BE -->|Starts| Cron["⏰ Background Cron Runner (Every Min)"]
    Cron -->|Checks Pending Schedules| DB
    Cron -->|Sends Push Trigger| PushService
    PushService -->|Delivers Notification| SW["⚙️ Service Worker (Background)"]
    SW -->|Triggers Browser Alert| Patient
    
    %% Email Fallback
    BE -->|Sends Fallback Mail| SMTP["📧 SMTP/Ethereal Mailer"]
    SMTP -->|Delivers Email Alert| Patient
```

---

## 🛠️ Technology Stack

| Layer | Technology | Key Libraries / Services |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite | React Router DOM v6, Axios, Custom Responsive CSS |
| **Backend** | Node.js, Express | Mongoose ODM, JWT, Multer (Prescription file uploads) |
| **Database** | MongoDB | Atlas Cloud Hosting / Local Community Server |
| **Integrations** | Google Gemini AI | `@google/generative-ai` (`gemini-2.5-flash` model) |
| **Automation** | Node-Cron | Back-end scheduler executing every minute |
| **Notifications** | Web-Push, Nodemailer | Service Worker (PWA push standard), SMTP mail delivery |
| **Security** | Express Hardening | Helmet, Express-Rate-Limit, Express-Mongo-Sanitize, XSS-Clean, BcryptJS |

---

## 🚀 Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/) (Local server or Atlas cloud cluster)
- Google AI Studio API Key (Get a free one [here](https://aistudio.google.com/))

### Step 1: Clone the Repository
```bash
git clone https://github.com/your-username/mediremind.git
cd mediremind/mediremind
```

### Step 2: Configure Environment Variables
Create a `.env` file inside the `backend/` directory (`mediremind/backend/.env`) and copy the template below, replacing the values with your credentials:

```env
# ==========================================
# MediRemind Backend Environment Configuration
# ==========================================

# Server Port Setup
PORT=5000
CLIENT_URL=http://localhost:5173

# Database Connection (MongoDB local or MongoDB Atlas)
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/mediremind?retryWrites=true&w=majority

# JWT Authentication Secrets
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRE=7d

# Prescription Upload Directory
UPLOAD_PATH=./uploads

# Google Gemini API Settings (For Automated Prescription Scanning)
# Generate your key at: https://aistudio.google.com/
GEMINI_API_KEY=your_google_gemini_api_key_here

# Web Push Notification VAPID Credentials
# You can generate these keys by running: npx web-push generate-vapid-keys
VAPID_PUBLIC_KEY=your_vapid_public_key_here
VAPID_PRIVATE_KEY=your_vapid_private_key_here
VAPID_EMAIL=mailto:admin@mediremind.com

# SMTP Email Configuration (Optional - Fallbacks to Ethereal Mail for testing if left blank)
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-password
FROM_EMAIL=noreply@mediremind.com
FROM_NAME=MediRemind
```

### Step 3: Install Backend Dependencies & Start Backend
```bash
cd backend
npm install
# Start backend in development mode (using nodemon)
npm run dev
```

### Step 4: Install Frontend Dependencies & Start Frontend
Open a new terminal window:
```bash
cd mediremind
npm install
# Start both frontend & backend concurrently (dev mode)
npm run dev
```

> 💡 **Tip:** Running `npm run dev` at the root of the frontend will use `concurrently` to start the frontend server (`http://localhost:5173`) and launch the backend server (`http://localhost:5000`) at the same time automatically!

---

## 🔒 Security & Git Prep Notice

To prevent your secret database credentials and Google API keys from being exposed on GitHub, we have configured a comprehensive double-layer `.gitignore` setup:
- A workspace-level `.gitignore` at the parent directory.
- A project-level `.gitignore` inside the main `mediremind/` directory.

**Ignored assets include:**
- `.env` files (contains Gemini API key and MongoDB Atlas password).
- `node_modules/` (development dependencies).
- `dist/` & `build/` (production bundle outputs).
- `backend/uploads/*` (patient medical history/prescriptions).

---

## 🛠️ Verification & Build Commands

Before pushing, you can verify your frontend builds properly and start the production-ready bundle:

```bash
# Build the production optimized react bundle
npm run build

# Preview the local production build
npm run preview
```

---

## 🩺 License
This project is licensed under the MIT License.
